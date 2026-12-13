import {tramY,inbound,outbound} from './spadinaPortal';
import {resolveTrain,sameLevel,type Surroundings} from './trainContact';
import {phase} from './signalClock';
import * as THREE from 'three';
import { painted } from './light-fixtures';
import type { World } from '../world/types';

type Point = {x:number; z:number};
type Track = {points:Point[]; metres:number[]; length:number; crossing:number; portal:'start'|'end'|null};
type Direction = 'College eastbound'|'College westbound'|'Spadina northbound'|'Spadina southbound';
const distance = (a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z);
const junction = {x:386,z:1431};

export function traceStreetcarTrack(world:World, direction:Direction):Track {
  const east={x:world.w,z:1446},west={x:0,z:1423},south={x:387,z:world.h};
  const ends:Record<Direction,[Point,Point]> = {
    'College eastbound':[west,east], 'College westbound':[east,west],
    'Spadina northbound':[south,{x:386.6,z:557.8}], 'Spadina southbound':[{x:380.2,z:535.3},south],
  };
  const [from,to]=ends[direction];
  // Directed OSM tram ways share rounded endpoints. At switches, only follow a path
  // that reaches this corridor's actual exit; the turning tracks are separate ways.
  const lines=world.rails.map(p=>Array.from({length:p.length/2},(_,i)=>({x:p[2*i],z:p[2*i+1]}))).filter(p=>p.length>1);
  function follow(line:Point[],used:Set<Point[]>):Point[]|undefined {
    const end=line[line.length-1];
    if(distance(end,to)<5)return line;
    const visited=new Set(used).add(line);
    for(const next of lines){
      if(visited.has(next)||distance(end,next[0])>.25)continue;
      const tail=follow(next,visited);
      if(tail)return line.concat(tail.slice(1));
    }
  }
  let route:Point[]|undefined;
  for(const line of lines){
    if(distance(line[0],from)<5)route=follow(line,new Set());
    if(route)break;
  }
  if(!route)throw Error('Disconnected streetcar track: '+direction);
  const points=route.filter((p,i)=>!i||distance(p,route![i-1])>.001);
  const metres=[0];let nearest=Infinity,crossing=0;
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],len=distance(a,b),dx=b.x-a.x,dz=b.z-a.z;
    const t=THREE.MathUtils.clamp(((junction.x-a.x)*dx+(junction.z-a.z)*dz)/(len*len),0,1);
    const error=distance(junction,{x:a.x+t*dx,z:a.z+t*dz});
    if(error<nearest){nearest=error;crossing=metres[i-1]+t*len;}
    metres.push(metres[i-1]+len);
  }
  const portal=direction==='Spadina northbound'?'end':direction==='Spadina southbound'?'start':null;
  return {points,metres,length:metres[metres.length-1],crossing,portal};
}

function sample(track:Track,d:number):Point {
  let lo=0,hi=track.points.length-1;
  while(hi-lo>1){const mid=(hi+lo)>>1;if(track.metres[mid]<=d)lo=mid;else hi=mid;}
  const a=track.points[lo],b=track.points[hi],f=(d-track.metres[lo])/(track.metres[hi]-track.metres[lo]);
  return {x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f};
}

// TTC A/D/C/E/B arrangement. Local +Z points ahead, -X faces the platform.
// A single atlas per service keeps the lettering in the section draw.
function serviceMap(line:string,id:number){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256;
  const ctx=canvas.getContext('2d')!;
  ctx.fillStyle='#fff';ctx.fillRect(0,0,512,256);
  ctx.fillStyle='#101319';ctx.fillRect(0,0,512,80);
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle='#ffb436';ctx.font='bold 62px sans-serif';ctx.fillText(line,256,42,486);
  ctx.fillStyle='#ce1b25';ctx.fillRect(0,80,512,80);ctx.fillStyle='#fff';ctx.fillText(String(id),256,122);
  ctx.fillStyle='#181920';ctx.fillText(String(id),256,202);
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
  return map;
}

function section(cab:'front'|'rear'|'middle'|'collector') {
  const parts:[THREE.BufferGeometry,number][]=[];
  const add=(g:THREE.BufferGeometry,color:number,row=-1)=>{
    const uv=g.getAttribute('uv');
    for(let i=0;i<uv.count;i++)uv.setXY(i,row<0?.05:row===0?uv.getX(i):.31+.38*uv.getX(i),row<0?.06:1-(80*row+80-80*uv.getY(i))/256);
    parts.push([g,color]);
  };
  const box=(x:number,y:number,z:number,w:number,h:number,l:number,color:number)=>
    add(new THREE.BoxGeometry(w,h,l).translate(x,y,z),color);
  const panel=(x:number,y:number,z:number,w:number,h:number,yaw:number,color:number,row=-1,pitch=0)=>
    add(new THREE.PlaneGeometry(w,h).rotateX(pitch).rotateY(yaw).translate(x,y,z),color,row);
  const red=0xce1b25,white=0xf7f6ee,dark=0x151820,glass=0x334451;
  const front=cab==='front',rear=cab==='rear',end=front||rear,sign=rear?-1:1;
  const half=end?2.65:2.62;
  box(0,.44,0,2.08,.4,half*2,dark);
  for(const [lo,hi,c] of [[.26,.91,red],[.91,1.32,white],[1.32,2.98,dark],[2.98,3.37,white],[3.37,3.65,red]])
    box(0,(lo+hi)/2,0,2.5,hi-lo,half*2,c);
  box(0,3.68,0,1.88,.12,3.6,0x646767);
  for(const side of [-1,1]){
    const yaw=side*Math.PI/2;
    const plane=(z:number,y:number,w:number,h:number,c:number,d=1.255,row=-1)=>panel(side*d,y,z,w,h,yaw,c,row);
    const door=end?sign*1.63:0, width=end?1.03:1.64;
    const spans=side===1||cab==='collector'?[[-half,half]]:[[-half,door-width/2],[door+width/2,half]];
    for(const [a,b] of spans){
      const count=Math.ceil((b-a)/2.65),w=(b-a)/count;
      for(let i=0;i<count;i++){
        const z=a+(i+.5)*w;
        plane(z,2.02,w-.13,1.31,glass);
        plane(z,2.55,w-.13,.18,0x425764,1.259);
      }
    }
    if(side===-1&&cab!=='collector'){
      plane(door,1.6,width,2.69,dark,1.27);
      const n=end?1:2;
      for(let i=0;i<n;i++){
        const z=door+width*((i+.5)/n-.5);
        plane(z,1.69,width/n-.105,1.75,0x263541,1.28);
        plane(z,.71,width/n-.08,.14,0x66696a,1.28);
        plane(z,2.68,.36,.064,0xffcc48,1.28);
        plane(z-.24,1.19,.083,.083,0x75b473,1.29);
      }
      if(!end)plane(door+.39,1.07,.16,.16,0x2062b5,1.29);
      plane(door,.28,width,.045,0xbabbba,1.28);
    }
    if(cab!=='middle'){
      const bogie=end?-.51*sign:0;
      plane(bogie,2.82,1.64,.253,0xffffff,1.266,0);
      box(side*1.251,.57,bogie,.024,.68,3.02,0x981824);
      box(side*1.269,.566,bogie,.022,.604,2.94,red);
      for(const z of [bogie-.91,bogie+.91])
        add(new THREE.CylinderGeometry(.315,.315,.16,12).rotateZ(Math.PI/2).translate(side*.82,.314,z),0x393d42);
      if(end)plane(sign*2.4,1.14,.39,.176,0xffffff,1.269,2);
    }
    plane(-2.46,1.13,.08,.08,0xffae45);
  }

  if(end){
    // Elliptical cheeks between the straight body and raked face.
    const rake=front?.145:.065;
    const tip=(y:number)=>3.84-rake*Math.max(0,y-1.32);
    const ring=(y:number,i:number)=>{
      const t=i*Math.PI/2/5;
      return [Math.sign(i)*(.84+.41*Math.sin(Math.abs(t))),y,sign*(half+(tip(y)-half)*Math.cos(t))];
    };
    for(const [lo,hi,col] of [[.26,.35,red],[.35,.9,front?white:red],[.9,1.32,front?red:white],
      [1.32,2.67,glass],[2.67,2.98,dark],[2.98,3.37,front?red:white],[3.37,3.65,red]]){
      for(let i=-5;i<5;i++){
        const left=i, right=i+1;
        const edge=(y:number,k:number)=>k===0?[i<0?-.84:.84,y,sign*tip(y)]:ring(y,k);
        const g=new THREE.PlaneGeometry();
        g.setAttribute('position',new THREE.Float32BufferAttribute([edge(hi,left),edge(hi,right),edge(lo,left),edge(lo,right)].flat(),3));
        if(rear)g.setIndex([0,1,2,1,3,2]);g.computeVertexNormals();
        add(g,col===glass&&Math.abs(i+.5)<1.1?dark:col);
      }
      const y=(lo+hi)/2;
      panel(0,y,sign*tip(y),1.681,Math.hypot(hi-lo,tip(lo)-tip(hi)),front?0:Math.PI,col,-1,lo>=1.32?-Math.atan(rake):0);
    }
    for(const y of [.26,3.65]){
      const shape=new THREE.Shape();
      shape.moveTo(-1.25,-half);
      for(let i=-5;i<=5;i++){
        if(!i){shape.lineTo(-.84,-tip(y));shape.lineTo(.84,-tip(y));continue;}
        const [x,,z]=ring(y,i);shape.lineTo(x,-sign*z);
      }
      shape.closePath();
      const cap=new THREE.ShapeGeometry(shape).rotateX(-Math.PI/2);
      if(y<1)cap.rotateZ(Math.PI);
      if(rear)cap.rotateY(Math.PI);
      add(cap.translate(0,y,0),y<1?dark:red);
    }
    const face=(y:number,w:number,h:number,row:number)=>panel(0,y,sign*(tip(y)+.012),w,h,front?0:Math.PI,0xffffff,row,-Math.atan(rake));
    face(2.82,1.62,.249,0);face(3.22,.48,.195,front?1:2);
    box(0,.883,sign*3.85,1.72,.075,.087,0x464345);
    for(const s of [-1,1]){
      box(.61*s,1.132,sign*3.85,.42,.159,.034,dark);
      for(const x of [.51,.697])add(new THREE.CylinderGeometry(.067,.067,.035,12).rotateX(Math.PI/2).translate(s*x,1.14,sign*3.88),front?0xfff5cd:0xf43128);
      box(s*.79,3.19,sign*tip(3.19),.074,.074,.07,front?0x639fff:0xff4332);
      if(front){
        const arm=(x:number,y:number,l:number,a:number)=>add(new THREE.BoxGeometry(l,.026,.022).rotateZ(a).rotateX(-Math.atan(rake)).translate(x,y,tip(y)+.035),0x111418);
        arm(s*.4-.1,1.55,.49,-.88);arm(s*.4,1.74,.708,.085);
      }
    }
  }
  if(cab==='collector'){
    for(const x of [-.34,.34]){
      for(const [a,b,c,d] of [[3.72,-.85,4.41,.71],[4.41,.71,5.08,-.45]])
        add(new THREE.CylinderGeometry(.035,.035,Math.hypot(c-a,d-b),6).rotateX(Math.atan2(d-b,c-a)).translate(x,(a+c)/2,(b+d)/2),dark);
    }
    for(const z of [-.54,-.36])box(0,5.1,z,1.8,.047,.05,dark);
  }
  if(!rear){
    box(0,1.94,-3.08,2.12,3.24,1.19,dark);
    for(let i=0;i<9;i++)box(0,1.94,-2.69-i*.092,2.24,3.3,.049,0x464449);
  }
  return painted(parts);
}


export function makeStreetcars(world:World,heightAt:(x:number,z:number)=>number) {
  const group=new THREE.Group();group.name='Moving streetcars';
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.68});
  // Clip only this material at the playable boundary, so the tail follows the nose off-map.
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 transitXZ;\n'+shader.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>\ntransitXZ=(modelMatrix*vec4(transformed,1.)).xz;');
    shader.fragmentShader='varying vec2 transitXZ;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',
      '#include <clipping_planes_fragment>\nif(transitXZ.x<0.||transitXZ.y<0.||transitXZ.x>'+world.w.toFixed(2)+'||transitXZ.y>'+world.h.toFixed(2)+')discard;');
  };
  const shapes={front:section('front'),rear:section('rear'),middle:section('middle'),collector:section('collector')};
  const directions:Direction[]=['College eastbound','College westbound','Spadina northbound','Spadina southbound'];
  const materials=['506 CARLTON','510 SPADINA'].map((line,i)=>{
    const paint=mat.clone();
    paint.onBeforeCompile=mat.onBeforeCompile;
    paint.map=serviceMap(line,i?4660:4647);
    return paint;
  });
  const cars=directions.map((direction,i)=>{
    const track=traceStreetcarTrack(world,direction),car=new THREE.Group();car.name=direction;
    for(let j=0;j<5;j++)car.add(new THREE.Mesh(j===0?shapes.front:j===4?shapes.rear:j===2?shapes.collector:shapes.middle,materials[i<2?0:1]));
    group.add(car);
    // The track and street surfaces are static. Sample the grade once per four metres.
    const count=Math.ceil(track.length/4),spacing=track.length/count;
    const heights=Array.from({length:count+1},(_,j)=>{
      const p=sample(track,j*spacing);
      return heightAt(p.x,p.z);
    });
    function elevation(station:number){
      const u=THREE.MathUtils.clamp(station/spacing,0,count),j=Math.min(Math.floor(u),count-1);
      if(track.portal && (track.portal==='end'?track.length-station:station)<120){
        const z=sample(track,station).z;
        if(z<=643)return tramY(track.portal==='end'?inbound:outbound,z);
      }
      return THREE.MathUtils.lerp(heights[j],heights[j+1],u-j);
    }
    return {car,track,elevation,college:i<2,d:track.crossing+[-120,270,-155,330][i],v:7.2};
  });

  let time=0;
  function update(dt:number,env?:Surroundings){
    time+=dt;
    for(const c of cars){
      const remaining=c.track.crossing-24-c.d;
      const green=phase(time,c.college)===2;
      const target=!green&&remaining>-.01?Math.min(7.5,Math.sqrt(2*1.7*Math.max(0,remaining))):7.5;
      c.v=THREE.MathUtils.clamp(target,c.v-1.7*dt,c.v+1.25*dt);
      if(env){
        const nose=sample(c.track,c.d+15.95),next=sample(c.track,c.d+16.95);
        const dx=next.x-nose.x,dz=next.z-nose.z;
        const watch=(x:number,z:number,y:number,pad:number,width:number)=>{
          const u=x-nose.x,v=z-nose.z;
          if(Math.abs(u)>35||Math.abs(v)>35)return;
          const ahead=u*dx+v*dz;
          if(ahead<=0||ahead>32||Math.abs(u*dz-v*dx)>width)return;
          if(sameLevel(c.elevation(c.d+15.95+ahead),y))
            c.v=Math.min(c.v,Math.sqrt(5*Math.max(0,ahead-pad)));
        };
        for(let j=0;j<env.cars.length;j++){
          const body=env.cars[j];
          watch(body.x,body.y,env.heights[j],body.halfLength+2.4,1.45+body.halfWidth);
        }
        if(env.walker)watch(env.walker.x,env.walker.y,env.ground,3,2.15);
        // Do not enter behind a delayed cross-route tram.
        if(remaining>=0&&remaining<25&&cars.some(o=>o.college!==c.college&&Math.abs(o.d-o.track.crossing)<21))
          c.v=Math.min(c.v,Math.sqrt(5*remaining),remaining/dt);
      }
      c.d+=!green&&remaining>=0?Math.min(remaining,c.v*dt):c.v*dt;
      // Reset only after the trailing cab has cleared the 24 m dark return.
      const exit=c.track.portal==='end'?42:25;
      if(c.d>c.track.length+exit)c.d=c.track.portal==='start'?-42:-25;
      for(let i=0;i<5;i++){
        const d=c.d+(2-i)*6.05,a=sample(c.track,d-2.7),b=sample(c.track,d+2.7);
        const y0=c.elevation(d-2.7),y1=c.elevation(d+2.7),mesh=c.car.children[i];
        mesh.position.set((a.x+b.x)/2,(y0+y1)/2+.015,(a.z+b.z)/2);
        mesh.rotation.order='YXZ';mesh.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);
        mesh.rotation.x=-Math.atan2(y1-y0,distance(a,b));
      }
      if(env&&resolveTrain(c.car,c.v,env)>1)c.v*=.55;
    }
  }
  update(0);return {group,update,get time(){return time}};
}
