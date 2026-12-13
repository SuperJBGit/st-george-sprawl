import * as THREE from 'three';
import type { SegmentGrid } from '../world/SegmentGrid';
import { painted } from './light-fixtures';
import { block, fixtureLettering, bikeTemplate, dockTemplate, terminalTemplate } from './bikeShareFixtures';
import { bridgeHeight } from './wellesleyGrade';
import {BikeRental, type RentalDock, type BikeType} from './bikeRental';
import snapshot from './bikeShareStations.json';

const pitch = .75;
type Pose = [u: number, height: number, v: number, turn: number, width?: number];

export function buildBikeShareStations(walls: SegmentGrid, ready?:(rental:BikeRental)=>void) {
  const group = new THREE.Group();
  group.name = 'Bike Share Toronto';
  const material = new THREE.MeshLambertMaterial({vertexColors:true});
  const printed = new THREE.MeshLambertMaterial({vertexColors:true,map:fixtureLettering()});
  const dock = dockTemplate(), bikes = [bikeTemplate(false),bikeTemplate(true)];
  const rental = new BikeRental(bikes,printed);
  const kiosk = terminalTemplate(true,true), wired = terminalTemplate(true,false), map = terminalTemplate(false,true);
  const plate = painted([[block(1,.039,.8,0,.0195,0),0x787a78]]);
  const distantDock = painted([[block(.20,.75,.37,0,.407,-.026),0x838584]]);
  const distantBike = painted([[block(.067,.29,1.10,0,.46,.63),0xba652f],
    [block(.087,.22,.59,0,.50,1.16),0x503c30]]);
  const transform = new THREE.Object3D();
  function batch(parent: THREE.Group,name: string,geometry: THREE.BufferGeometry,poses: Pose[], finish:THREE.Material=material) {
    if (!poses.length) return;
    const mesh = new THREE.InstancedMesh(geometry,finish,poses.length);
    mesh.name = name;
    for (const [i,[u,y,v,turn,width]] of poses.entries()) {
      transform.position.set(u,y,v);
      transform.rotation.y = -turn;
      transform.scale.set(width ?? 1,1,1);
      transform.updateMatrix();
      mesh.setMatrixAt(i,transform.matrix);
    }
    mesh.computeBoundingSphere();
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  for (const station of snapshot.stations) {
    const {x,z,heading,rows,capacity} = station;
    const lod = new THREE.LOD();
    lod.name = 'Bike Share '+station.id;
    lod.position.set(x,0,z);
    lod.rotation.y = -heading;
    const near = new THREE.Group(), far = new THREE.Group();
    const pads: Pose[] = [], locks: Pose[] = [];
    const slots: {dock:RentalDock,position:Pose}[]=[];
    const cos = Math.cos(heading), sin = Math.sin(heading);
    function plan(u: number,v: number): [number,number] {
      return [x+u*cos-v*sin,z+u*sin+v*cos];
    }
    function pose(u: number,v: number,turn=0,width=1): Pose {
      const [px,pz] = plan(u,v);
      return [u,bridgeHeight(px,pz,0,.013),v,turn,width];
    }
    function barrier(u0: number,v0: number,u1: number,v1: number) {
      walls.addPolyline([...plan(u0,v0),...plan(u1,v0),...plan(u1,v1),...plan(u0,v1)],true);
    }
    const start = -(.5 + Math.ceil(capacity/rows)*pitch/2);
    for (let row=0;row<rows;row++) {
      const count = row===0 ? Math.ceil(capacity/rows) : Math.floor(capacity/rows);
      const sign = row===0 ? 1 : -1;
      const v = rows===1 ? -.48 : sign*.46;
      for (let i=0;i<count;i+=4) {
        const length = Math.min(4,count-i)*pitch;
        pads.push(pose(start+i*pitch+length/2,v,0,length-.012));
      }
      barrier(start,v-.21,start+count*pitch,v+.21);
      for (let j=0;j<count;j++) {
        const u = start+(j+.5)*pitch;
        const position = pose(u,v,row*Math.PI);
        locks.push(position);
        // Fixed display choices. The close pair at Major follows the dated comparison.
        const isMajor = station.id==='7078';
        const occupied = isMajor ? j<2 : (j+Number(station.id)+row)%9<3;
        const low=Math.min(v-.23*sign,v+1.53*sign), high=Math.max(v-.23*sign,v+1.53*sign);
        const active=walls.switchableLoop([...plan(u-.21,low),...plan(u+.21,low),...plan(u+.21,high),...plan(u-.21,high)],occupied);
        const [px,pz]=plan(u,v+1.98*sign);
        const dock:RentalDock={station:station.id,index:slots.length,x:px,z:pz,heading:heading+sign*Math.PI/2,
          bike:occupied ? (isMajor || (j+row)%3===0 ? 1 : 0) : null,
          setBike(type:BikeType|null){this.bike=type;active(type!==null);refreshBikes();}
        };
        slots.push({dock,position});rental.docks.push(dock);
      }
    }
    let visibleBatches: THREE.InstancedMesh[]=[];
    function refreshBikes(){
      const distantFinish=visibleBatches.find(m=>m.name==='Distant bicycles')?.material as THREE.Material | undefined;
      for(const mesh of visibleBatches){mesh.removeFromParent();mesh.dispose();}
      const display: [Pose[],Pose[]]=[[],[]];
      for(const {dock,position} of slots)if(dock.bike!==null)display[dock.bike].push(position);
      visibleBatches=[
        batch(near,'Classic bicycles',bikes[0],display[0],rental.mesh.material),
        batch(near,'EFIT bicycles',bikes[1],display[1],rental.mesh.material),
        batch(far,'Distant bicycles',distantBike,[...display[0],...display[1]],distantFinish??material)
      ].filter(m=>m!==undefined);
    }
    batch(near,'3 m dock plates',plate,pads);
    batch(near,'Wheel locks',dock,locks);
    refreshBikes();
    batch(far,'Distant locks',distantDock,locks);
    // GBFS distinguishes the card reader, the smart map frame, and cardless VAULT.
    const terminal = station.creditCard ? (station.type==='ELECTRICBIKESTATION' ? wired : kiosk)
      : station.type==='SMARTMAPFRAME' ? map : undefined;
    if (terminal) {
      const u = start+Math.ceil(capacity/rows)*pitch+.51;
      const at = [pose(u,0)];
      batch(near,'Station terminal',terminal,at,printed);
      batch(far,'Distant terminal',terminal,at,printed);
      barrier(u-.445,-.395,u+.39,.395);
    }
    lod.addLevel(near,0);
    lod.addLevel(far,85,.08);
    lod.addLevel(new THREE.Group(),260,.08);
    group.add(lod);
  }
  ready?.(rental);
  return group;
}
