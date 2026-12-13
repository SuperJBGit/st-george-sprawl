import {Car} from '../entities/Car';
import type {World} from '../world/types';
import {traceStreetcarTrack,type makeStreetcars} from './streetcars';
import {phase} from './signalClock';

import {makeCampusLanes,measure,distance,type Point,type TrafficPath} from './campusTraffic';
type Transit=ReturnType<typeof makeStreetcars>;
const clamp=(x:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,x));


// Baked road indices, negative for reversed ways. Follow the through lane on
// College (shared with rail), avoiding the intermittent curb parking lane.
function routes(world:World){
  const north=[546,513,296,389,-277,278,641];
  function road(ids:number[]){
    const points:Point[]=[];
    for(const id of ids){
      const r=world.roads[Math.abs(id)];
      if(!r?.n?.startsWith('Spadina'))throw Error('Recheck Spadina lanes after rebake');
      const p=Array.from({length:r.p.length/2},(_,i)=>({x:r.p[2*i],y:r.p[2*i+1]}));
      if(id<0)p.reverse();
      if(points.length&&distance(points.at(-1)!,p[0])>.3)throw Error('Disconnected lane '+id);
      points.push(...p.slice(points.length?1:0));
    }
    return points.map(({x,y},i)=>{
      const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
      const h=Math.atan2(b.y-a.y,b.x-a.x),shift=y<=476?2:1.45;
      return {x:x-shift*Math.sin(h),y:y+shift*Math.cos(h)};
    });
  }
  const lines=[
    ...(['College eastbound','College westbound'] as const).map(d=>traceStreetcarTrack(world,d).points.map(p=>({x:p.x,y:p.z}))),
    road([256,911,910,516,242,476,19,194,849,520,247,248,...north.slice().reverse().map(i=>-i)]),
    road([...north,67,249,360,250,193,638,31,517,646,243,908,909])
  ];
  return lines.map((line,i)=>{
    const eastWest=i<2;
    const lights=eastWest?[126,386,539,715,930,1175,1443,1572]:[154,420,660,842,1046,1432,1673];
    const {length,at}=measure(line);
    const stops=lights.map(z=>{
      let lo=0,hi=length;
      for(let j=0;j<18;j++){
        const s=(lo+hi)/2,p=at(s);
        if(((eastWest?p.x:p.y)<z)===(i===0||i===3))lo=s;else hi=s;
      }
      return lo-((eastWest?z===386:z===1432||z===842)?24:13);
    });
    return {at,length,stops:stops.map(s=>({s,eastWest})),road:eastWest?'College':'Spadina'};
  });
}

export function makeTraffic(world:World,cars:Car[]){
  const {lanes,starts}=makeCampusLanes(world);
  // A subset of the baked curb spots actually occupy the new travel lanes.
  // Reuse those vehicles before allocating any more. Keep spawn and all
  // unobstructed parking, and leave world.cars (including Classic) untouched.
  const stock=cars.filter(c=>lanes.some(l=>l.project(c).d<2.48));
  function driver(path:TrafficPath,start:number,colour:number,reuse=false){
    const p=path.at(start),q=path.at(start+2),h=Math.atan2(q.y-p.y,q.x-p.x);
    const car=(reuse&&stock.pop())||new Car(p.x,p.y,h,colour);
    car.x=p.x;car.y=p.y;car.h=h;
    const i=cars.indexOf(car),index=i<0?cars.push(car)-1:i;
    return {path,car,index,s:start,goal:0,wraps:0,blocks:0,turns:0,seed:(index+1)*7919};
  }
  const agents=routes(world).flatMap((path,i)=>Array.from({length:4},(_,j)=>{
    const start=[[50,190,710,1200],[80,350,800,1090],[108,173,502,1170],[200,670,1100,1280]][i][j];
    return driver(path,start,(3*i+j)%10);
  }));
  starts.forEach(({path,s},i)=>agents.push(driver(path,s,i%10,true)));
  const moving=new Set(agents.map(a=>a.car));
  // College cycle tracks and boarding areas. Move only these baked City
  // placements after traffic allocation so fleet slots and driver seeds stay put.
  // Toronto 2025 orthophoto rows, adjusted to the model's walls and service aisles.
  // [slot, original X, Z, parking X, Z, heading in radians]
  const collegeParking = [
    [76, 1470.2, 1436.2, 1521.05, 1418.2, 3.142],
    [99, 1249.5, 1437.9, 1336.2, 1369, 1.571],
    [100, 1348.5, 1437, 1406.6, 1414.55, 2.85],
    [101, 1384.6, 1448.2, 1406.6, 1417.5, 2.85],
    [148, 858.6, 1451.8, 887.4, 1490.2, 1.571],
    [149, 867.4, 1440.1, 890.2, 1488.6, 1.571],
    [150, 117.1, 1418.9, 154.55, 1449.15, -1.571],
    [151, 152.9, 1431.2, 182.5, 1479.2, 0],
    [152, 216, 1420.1, 182.5, 1482.1, 0],
    [160, 259.9, 1431.7, 182.5, 1485.3, 0],
    [164, 1154.6, 1438.9, 1063.5, 1460.4, 0],
    [173, 464.3, 1429, 428, 1393.5, 0],
  ];
  for (const [i,oldX,oldZ,x,z,h] of collegeParking) {
    const car=cars[i];
    if (!car || moving.has(car) || car.x!==oldX || car.y!==oldZ) continue;
    car.x=x; car.y=z; car.h=h;
  }
  let time=0,decision=0;
  function step(dt:number,tram:Transit,focus:Point,heights:Float32Array,ground:number){
    time+=dt;decision-=dt;
    const plan=decision<=0;
    if(plan)decision+=.075;
    for(const a of agents){
      const {car}=a;
      let path=a.path;
      if(a.s>=path.length+(path.next?0:14)){
        const wrap=!path.next||path.exitsMap;
        let next=path;
        if(path.next){
          // Each car has its own reproducible decisions. Lanes reference
          // precomputed exits, so no route geometry is built during a frame.
          next=path.next[(a.seed>>>8)%path.next.length];
        }
        if(wrap){
          const start=path.next?0:-14;
          const p=next.at(start),q=next.at(start+3);
          if(cars.some(c=>c!==car&&distance(c,p)<12))continue;
          Object.assign(car,{x:p.x,y:p.y,h:Math.atan2(q.y-p.y,q.x-p.x),vx:0,vy:0,steer:0,w:0});
          a.s=start;a.wraps++;
        }else a.s-=path.length;
        if(path.next){
          a.seed=(Math.imul(a.seed,1664525)+1013904223)>>>0;
        }
        path=a.path=next;
      }
      const p=path.at(a.s),q=path.at(a.s+1);
      const dx=q.x-p.x,dy=q.y-p.y;
      a.s+=clamp((car.x-p.x)*dx+(car.y-p.y)*dy,-.25,.25);
      const junction=path.junction;
      const toLine=(path.entry??Infinity)-5-a.s;
      const clear=path.clear??-Infinity;
      const inTurn=path.bend&&toLine<10&&a.s<clear+2;
      if(junction?.owner===a.index&&a.s>clear+1){
        junction.owner=-1;
        a.blocks++;
        if(path.bend)a.turns++;
      }
      if(plan){
        let gap=Infinity;
        for(const stop of path.stops){
          const d=stop.s-a.s;
          if(d<-.2||d>36||d<car.speed*car.speed/12-.25)continue;
          let blocked=phase(time,stop.eastWest)!==2;
          const rail=stop.rail;
          if(rail&&!blocked){
            for(const train of tram.group.children)for(const mesh of train.children){
              const {x,z}=mesh.position;
              if(Math.abs(z-rail.y)<6&&Math.abs(x-rail.x)<53)blocked=true;
            }
          }
          if(blocked)gap=Math.min(gap,d);
        }
        const watch=(x:number,y:number,pad:number,width:number)=>{
          const u=x-car.x,v=y-car.y;
          if(Math.abs(u)>35||Math.abs(v)>35)return;
          if(junction&&toLine<12&&a.s<clear+5){
            // A straight sight line cuts across a corner. Check the actual
            // turning arc instead, including the first metres after the exit.
            if(u*dx+v*dy<-.5)return;
            for(let d=1;d<=17;d+=1.5){
              const at=path.at(a.s+d),ex=x-at.x,ey=y-at.y;
              if(ex*ex+ey*ey<width*width){gap=Math.min(gap,d-pad+1);break}
            }
          }else{
            const forward=u*dx+v*dy;
            if(forward>0&&Math.abs(u*dy-v*dx)<width)gap=Math.min(gap,forward-pad);
          }
        };
        for(let k=0;k<cars.length;k++){
          const c=cars[k];
          if(c!==car&&Math.abs(c.x-car.x)<35&&Math.abs(c.y-car.y)<35&&Math.abs(heights[k]-heights[a.index])<2)
            watch(c.x,c.y,car.halfLength+c.halfLength+2.2,car.halfWidth+c.halfWidth+.24);
        }
        if(Math.abs(ground-heights[a.index])<2)watch(focus.x,focus.y,5,2.25);
        for(const train of tram.group.children)for(const mesh of train.children){
          const {x,y,z}=mesh.position;
          if(Math.abs(y-heights[a.index])<2)watch(x,z,9,2.47);
        }
        // Only one movement at a time through each campus junction. The
        // stop line is behind the turning envelope, even for an SUV.
        if(junction&&toLine>=-.2&&toLine<11){
          // Check for a lead vehicle before claiming a green. A follower
          // reserving the junction while its leader waits would deadlock it.
          if(gap<=toLine+.4){
            if(junction.owner===a.index)junction.owner=-1;
          }else if(junction.owner<0)junction.owner=a.index;
          if(junction.owner!==a.index)gap=Math.min(gap,toLine);
        }
        const cruise=junction?7.2+(a.index%6)*.25:8.7;
        const limit=path.bend&&a.s<clear+1?Math.sqrt(16+4*Math.max(0,toLine+1)):cruise;
        a.goal=Math.min(cruise,limit,Math.sqrt(5.6*Math.max(0,gap)),Math.max(0,gap*1.15));
      }
      // Recover using steering and limited throttle. Never assign the lane pose after impact.
      const error=distance(car,p);
      if(error>1.25)a.goal=Math.min(a.goal,3.2);
      const aim=path.at(a.s+(inTurn?3.8:5.2));
      const err=Math.atan2(aim.y-car.y,aim.x-car.x)-car.h;
      const delta=a.goal-car.forward;
      if(Math.abs(car.w)>1||car.forward<-.6){
        car.step(dt,null);car.awake=true;continue;
      }
      car.step(dt,{steer:clamp((inTurn?2.5:2.04)*Math.sin(err),-1,1),throttle:a.goal>.02?clamp((car.speed<.04?.52:.12+delta*.24),0,.52):0,
        brake:car.forward>.5?clamp(-delta*.14,0,.39):0,handbrake:false});
      car.awake=true;
    }
  }
  return {agents,moving,step,get time(){return time}};
}
