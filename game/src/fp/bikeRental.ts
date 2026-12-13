import * as THREE from 'three';
import {painted} from './light-fixtures';
import {playerVsCar} from '../entities/physics';
import type {Car} from '../entities/Car';
import type {Player} from '../entities/Player';
import type {SegmentGrid} from '../world/SegmentGrid';

export type BikeType = 0 | 1;
export interface RentalDock {
  station: string;
  index: number;
  x: number; z: number; // Reach point on the open side of the rear wheel.
  heading: number;
  bike: BikeType | null;
  setBike(type: BikeType | null): void;
}

// One shared, low-poly rider silhouette. The hands and shoes meet the existing
// handlebar grips and offset pedals on both Toronto frame templates.
function cyclist() {
  type XYZ=[number,number,number];
  const parts:[THREE.BufferGeometry,number][]=[];
  const oval=(at:XYZ,size:XYZ,colour:number)=>{
    parts.push([new THREE.SphereGeometry(1,10,7).scale(...size).translate(...at),colour]);
  };
  const limb=(a:XYZ,b:XYZ,r:number,colour:number)=>{
    const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b);
    const dir=end.clone().sub(start);
    const shape=new THREE.CylinderGeometry(r*.85,r,dir.length(),8);
    shape.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize()));
    const centre=start.lerp(end,.5);parts.push([shape.translate(centre.x,centre.y,centre.z),colour]);
  };
  const jacket=0x38666c,trousers=0x394047,skin=0xa97155;
  oval([0,1.10,.96],[.185,.16,.19],trousers);
  limb([0,1.10,.96],[0,1.54,.76],.195,jacket);
  oval([0,1.71,.71],[.112,.145,.111],skin);
  oval([0,1.80,.72],[.128,.087,.135],0xd5d6bd);
  for(const side of [-1,1]){
    limb([side*.16,1.50,.75],[side*.22,1.26,.63],.071,jacket);
    limb([side*.22,1.26,.63],[side*.246,1.12,.297],.045,skin);
    const leg=side<0 ? [.56,.225,.612] : [.40,.49,.471];
    limb([side*.11,1.06,.96],[side*.126,.72,leg[0]],.091,trousers);
    limb([side*.126,.72,leg[0]],[side*.13,leg[1]+.054,leg[2]+.045],.065,trousers);
    oval([side*.13,leg[1]+.035,leg[2]],[.062,.047,.123],0x292d2e);
  }
  return new THREE.Mesh(painted(parts),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9}));
}

export class BikeRental {
  readonly docks: RentalDock[] = [];
  readonly mesh: THREE.Mesh<THREE.BufferGeometry,THREE.Material>;
  private readonly rider=cyclist();
  mounted = false;
  heading = 0;
  speed = 0;
  private origin: RentalDock | null = null;
  private type: BikeType = 0;
  private parked = new THREE.Vector2();

  constructor(private shapes: THREE.BufferGeometry[], material: THREE.Material) {
    this.mesh = new THREE.Mesh(shapes[0], material);
    this.mesh.add(this.rider);
    this.mesh.name = 'Checked out Bike Share bicycle';
    this.mesh.visible = false;
    this.mesh.castShadow = this.mesh.receiveShadow = true;
  }

  private reachable(player: Player, x: number, z: number, walls: SegmentGrid, barrier?:SegmentGrid) {
    return walls.raycast(player.x,player.y,x,z)===1 && (!barrier || barrier.raycast(player.x,player.y,x,z)===1);
  }

  private nearest(player: Player, empty: boolean, walls: SegmentGrid, barrier?:SegmentGrid) {
    let best: RentalDock | undefined, limit = 1.75 ** 2;
    for (const dock of this.docks) {
      if ((dock.bike === null) !== empty) continue;
      const distance = (dock.x-player.x)**2 + (dock.z-player.y)**2;
      if (distance < limit && this.reachable(player,dock.x,dock.z,walls,barrier)) {
        best = dock; limit = distance;
      }
    }
    return best;
  }

  prompt(player: Player, walls: SegmentGrid, barrier?:SegmentGrid) {
    if (this.mounted) return this.speed > 1.4 ? 'S / Space  Brake to dismount' : 'E  Dismount bike';
    if (!this.origin) return this.nearest(player,false,walls,barrier) ? 'E  Take bike' : '';
    if (Math.hypot(player.x-this.parked.x,player.y-this.parked.y)>1.9 ||
        !this.reachable(player,this.parked.x,this.parked.y,walls,barrier)) return '';
    return this.returnDock(player,walls,barrier) ? 'E  Return bike' : 'E  Ride bike';
  }

  private returnDock(player:Player,walls:SegmentGrid,barrier?:SegmentGrid) {
    const dock=this.nearest(player,true,walls,barrier);
    if (dock && Math.hypot(dock.x-this.parked.x,dock.z-this.parked.y)<2.5 &&
        walls.raycast(this.parked.x,this.parked.y,dock.x,dock.z)===1) return dock;
  }

  interact(player: Player, walls: SegmentGrid, barrier?:SegmentGrid) {
    if (this.mounted) {
      if (this.speed<=1.4) {
        const sideX=-Math.sin(this.heading),sideZ=Math.cos(this.heading);
        const spot=[.80,-.80].map(d=>[player.x+d*sideX,player.y+d*sideZ]).find(([x,z])=>
          this.reachable(player,x,z,walls,barrier) && walls.nearestTag(x,z,.40)<0 &&
          (!barrier || barrier.nearestTag(x,z,.40)<0));
        if (!spot) return true;
        this.parked.set(player.x,player.y);
        [player.x,player.y]=spot;
        this.rider.visible=false;
        this.mounted=false; this.speed=0;
        player.vx=player.vy=0;
      }
      return true;
    }
    if (this.origin) {
      if (!this.prompt(player,walls,barrier)) return false;
      const dock=this.returnDock(player,walls,barrier);
      if (dock) { this.finish(dock); return true; }
      player.x=this.parked.x; player.y=this.parked.y;
    } else {
      const dock=this.nearest(player,false,walls,barrier);
      if (!dock || dock.bike === null) return false;
      this.type=dock.bike; this.origin=dock;
      this.mesh.geometry=this.shapes[this.type];
      this.heading=dock.heading;
      dock.setBike(null);
    }
    this.mounted=true; this.mesh.visible=true;
    player.vx=player.vy=this.speed=0;
    return true;
  }

  private finish(dock: RentalDock) {
    dock.setBike(this.type);
    this.origin=null; this.mounted=false; this.speed=0; this.mesh.visible=false;
  }

  reset() { if (this.origin) this.finish(this.origin); }

  step(player: Player, dt: number, pedal: boolean, brake: boolean, steer: number) {
    if(player.stun>0){ this.speed=0;player.step(dt,0,0,false);return; }
    const acceleration=brake ? -6.8 : pedal ? 2.35-.031*this.speed*this.speed : -.48-.012*this.speed*this.speed;
    this.speed=THREE.MathUtils.clamp(this.speed+dt*acceleration,0,8.2);
    this.heading+=steer*dt*(.72+Math.min(this.speed,3.2)*.42)/(1+.085*this.speed);
    player.vx=Math.cos(this.heading)*this.speed; player.vy=Math.sin(this.heading)*this.speed;
    player.x+=dt*player.vx; player.y+=dt*player.vy;
  }

  resolveWheels(player: Player, walls: SegmentGrid, barrier?:SegmentGrid) {
    const dx=Math.cos(this.heading),dz=Math.sin(this.heading),push={x:0,y:0};
    for (const grid of [walls,barrier]) {
      if (!grid) continue;
      for (const offset of [-.62,.62]) {
        if (grid.resolveCircle(player.x+dx*offset,player.y+dz*offset,.29,push)) {
          player.x+=push.x; player.y+=push.y;
          const length=Math.hypot(push.x,push.y);
          if (length>0 && (dx*push.x+dz*push.y)/length<-.35) this.speed=0;
        }
      }
    }
  }

  contactCar(player:Player, car:Car) {
    if(Math.abs(player.x-car.x)>4.5 || Math.abs(player.y-car.y)>4.5) return;
    const dx=Math.cos(this.heading), dz=Math.sin(this.heading);
    for(const offset of [-.62,0,.62]){
      const x=player.x+dx*offset,z=player.y+dz*offset;
      player.x=x;player.y=z;
      const hit=playerVsCar(player,car);
      if(hit || (player.x-x)*dx+(player.y-z)*dz < -.00001) this.speed=0;
      player.x-=dx*offset;player.y-=dz*offset;
    }
  }

  sync(player:Player, height:number, showRider=true) {
    if (!this.mounted) return;
    this.rider.visible=showRider;
    // Template faces local -Z and its axle midpoint is +0.5155 m from its origin.
    const dx=Math.cos(this.heading),dz=Math.sin(this.heading);
    this.mesh.position.set(player.x+dx*.5155,height,player.y+dz*.5155);
    this.mesh.rotation.y=-this.heading-Math.PI/2;
  }
}
