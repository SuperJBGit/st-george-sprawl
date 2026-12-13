import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {createServer} from 'vite';
import {BoxGeometry,MeshBasicMaterial} from 'three';
const vite=await createServer({root:resolve('game'),configFile:false,server:{middlewareMode:true,watch:null,ws:false},optimizeDeps:{noDiscovery:true}});
try {
 const {BikeRental}=await vite.ssrLoadModule('/src/fp/bikeRental.ts');
 const {SegmentGrid}=await vite.ssrLoadModule('/src/world/SegmentGrid.ts');
 const {Car}=await vite.ssrLoadModule('/src/entities/Car.ts');
 const {Player}=await vite.ssrLoadModule('/src/entities/Player.ts');
 const rental=new BikeRental([new BoxGeometry(),new BoxGeometry()],new MeshBasicMaterial()),walls=new SegmentGrid(8);
 const occupied=walls.switchableLoop([-2,-.22,-.40,-.22,-.40,.22,-2,.22],true);
 walls.add(7,-3,7,3);walls.finalize();
 const origin={station:'A',index:0,x:0,z:0,heading:0,bike:1,setBike(t){this.bike=t;occupied(t!==null);}};
 const target={station:'B',index:0,x:4,z:0,heading:0,bike:null,setBike(t){this.bike=t;}};
 rental.docks.push(origin,target);const player=new Player(0,0);
 assert.ok(walls.nearestTag(-.40,0,.3)>=0);assert.equal(rental.interact(player,walls),true);
 assert.equal(origin.bike,null);assert.equal(walls.nearestTag(-.40,0,.3),-1);
 for(let i=0;i<900;i++){rental.step(player,1/120,true,false,0);rental.resolveWheels(player,walls);}
 assert.ok(player.x>5.9 && player.x<6.10,'front wheel against building');
 assert.equal(rental.speed,0);
 // The original game car circles constrain both ends of the moving bike.
 const car=new Car(4.5,0,Math.PI/2,0);player.x=0;player.y=0;
 for(let i=0;i<1500;i++){rental.step(player,1/120,true,false,0);rental.contactCar(player,car);}
 assert.ok(player.x>2 && player.x<2.65,'front wheel against parked car');
 player.x=4;player.y=0;rental.speed=3;rental.interact(player,walls);assert.equal(rental.mounted,true);
 rental.speed=0;rental.sync(player,.02);rental.interact(player,walls);assert.equal(rental.mounted,false);
 assert.equal(rental.mesh.visible,true);rental.interact(player,walls);assert.equal(target.bike,1);assert.equal(rental.mesh.visible,false);
 player.x=4;player.y=0;rental.interact(player,walls);rental.reset();assert.equal(target.bike,1);assert.equal(origin.bike,null);
 const wall=new SegmentGrid(8);wall.add(3.5,-5,3.5,5);wall.finalize();player.x=3;assert.equal(rental.interact(player,wall),false);
 console.log('Passed dock barriers, building and car contact, brake gate, dismount, return, respawn and through-wall rejection.');
} finally {await vite.close();}
