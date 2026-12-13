import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {withCapturePage,localUrl} from './capture-page.mjs';

const out='map-pipeline/reference/bike-share-trip';
await mkdir(out,{recursive:true});
async function trip(){
 const f=window.__fp,rental=f.bikes,all=rental.docks,scene=f.scene,r=f.renderer,p=f.player;
 const states=()=>all.map(d=>d.bike);
 const frames=async(n=1)=>{for(let i=0;i<n;i++)await new Promise(requestAnimationFrame);};
 const event=(type,code)=>window.dispatchEvent(new KeyboardEvent(type,{code}));
 async function press(code){event('keydown',code);await frames(2);event('keyup',code);await frames(2);}
 const from=all.filter(d=>d.station==='7600'&&d.bike!==null).at(-1);
 const dest=all.filter(d=>d.station==='7250'&&d.bike===null).at(4);
 const images={};
 function render(key,camera){
  r.setPixelRatio(1);r.setSize(800,480);camera.aspect=800/480;camera.updateProjectionMatrix();r.render(scene,camera);
  images[key]=r.domElement.toDataURL('image/jpeg',.90).split(',')[1];
 }
 function stationView(key,d){
  const c=f.camera.clone(),ux=Math.cos(d.heading),uz=Math.sin(d.heading);
  c.position.set(d.x+ux*3.6+uz*2.5,1.65,d.z+uz*3.6-ux*2.5);c.lookAt(d.x-ux*.9,.64,d.z-uz*.9);c.fov=53;render(key,c);
 }
 function instances(d){
  const lod=scene.getObjectByName('Bike Share '+d.station);lod.updateWorldMatrix(true,true);
  const out={near:[],far:[]};
  for(let level=0;level<=1;level++){const kids=lod.levels[level].object.children;
   for(const m of kids.filter(m=>/bicycles/i.test(m.name))){
    const a=m.instanceMatrix.array;
    for(let i=0;i<m.count;i++){
     const pos=m.position.clone().set(a[i*16+12],a[i*16+13],a[i*16+14]).applyMatrix4(lod.matrixWorld);
     const x=d.x-Math.cos(d.heading)*1.98,z=d.z-Math.sin(d.heading)*1.98;
     if(Math.hypot(pos.x-x,pos.z-z)<.02)out[level?'far':'near'].push(m.name);
    }
   }
  }return out;
 }
 Object.assign(p,{x:from.x,y:from.z,vx:0,vy:0});
 f.look(from.heading,-.12);await frames(5);const before=states(),modelBefore=instances(from);stationView('checkout-before',from);
 // Save the entire second station so the eventual exact return slot can be compared.
 const initialDestination=Object.fromEntries(all.filter(d=>d.station===dest.station).map(d=>[d.index,instances(d)]));
 await press('KeyE');
 if(!rental.mounted||from.bike!==null)throw Error('checkout failed at '+[from.x,from.z,from.index]);
 const modelOut=instances(from);stationView('checkout-after',from);
 const route=[[from.x+1.2,from.z+3.8],[627,1236.4],[650,1236.4],[667,1245.5],[dest.x,1245.4],[dest.x,dest.z+.55]];
 const record=[],start=[p.x,p.y];let distance=0,prev=[...start],peak=0,checkedBrake=false;
 for(let j=0;j<route.length;j++){
  const [x,z]=route[j],final=j===route.length-1;let reached=false;
  for(let i=0;i<1100;i++){
   f.keys.clear();
   const d=Math.hypot(x-p.x,z-p.y);if(d<(final?.65:1.30)){reached=true;break;}
   const target=Math.atan2(z-p.y,x-p.x),err=Math.atan2(Math.sin(target-rental.heading),Math.cos(target-rental.heading));
   if(Math.abs(err)>.045)f.keys.add(err>0?'KeyD':'KeyA');
   const desired=Math.min(final?1.5:5,Math.max(.60,d*.9));
   if(Math.abs(err)<.70&&rental.speed<desired)f.keys.add('KeyW');
   if(Math.abs(err)>.85||rental.speed>desired+.1)f.keys.add('KeyS');
   await frames();distance+=Math.hypot(p.x-prev[0],p.y-prev[1]);prev=[p.x,p.y];peak=Math.max(peak,rental.speed);
   if(j===2 && !checkedBrake && rental.speed>3){
    const speed=rental.speed;await press('KeyE');if(!rental.mounted)throw Error('Moving dismount');
    f.keys.clear();f.keys.add('Space');while(rental.speed>.08)await frames();f.keys.clear();
    record.push({brakeFrom:speed,to:rental.speed,x:p.x,z:p.y});render('riding',f.camera);checkedBrake=true;
   }
  }
  if(!reached)throw Error('Route stopped '+JSON.stringify({j,pos:[p.x,p.y],target:[x,z],speed:rental.speed}));
  record.push({j,x:p.x,z:p.y});
 }
 f.keys.clear();f.keys.add('Space');while(rental.speed>.03)await frames();f.keys.clear();
 await press('KeyE');if(rental.mounted||!rental.mesh.visible)throw Error('Dismount failed');
 const beforeReturn=states();stationView('return-before',dest);
 await press('KeyE');const after=states();
 const changed=all.filter((d,i)=>after[i]!==beforeReturn[i]);
 if(changed.length!==1||rental.mounted||rental.mesh.visible)throw Error('Return failed: '+JSON.stringify({changes:changed.map(d=>d.index),prompt:document.querySelector('#prompt').textContent,pos:[p.x,p.y]}));
 const to=changed[0];if(to.station!==dest.station||to.bike!==before[all.indexOf(from)])throw Error('Wrong destination or type');
 stationView('return-after',dest);
 const modelBack=instances(to),targetWas=initialDestination[to.index];const count=s=>s.filter(x=>x!==null).length;
 const ids=all.filter((d,i)=>after[i]!==before[i]);if(ids.length!==2||count(before)!==count(after))throw Error('Bike inventory drift');
 return {images,start,end:[p.x,p.y],distance,peak,record,origin:[from.station,from.index],destination:[to.station,to.index],
  modelBefore,modelOut,targetWas,modelBack,beforeCount:count(before),afterCount:count(after),checkedBrake};
}
await withCapturePage(async({page,navigate,waitFor,evaluate})=>{
 console.log('Shared renderer acquired');
 await page('Emulation.setDeviceMetricsOverride',{width:800,height:480,deviceScaleFactor:1,mobile:false},120000);
 await navigate(localUrl(52946,'fp.html?mode=city').href);
 await waitFor("!!window.__fp?.bikes && !!window.__fp.scene.getObjectByName('Bike Share Toronto')",'City bicycle fleet',240000);
 console.log('City and physical docks ready');
 const result=await evaluate('('+trip.toString()+')()',300000);
 for(const [name,bytes] of Object.entries(result.images))await writeFile(out+'/'+name+'.jpg',Buffer.from(bytes,'base64'));
 delete result.images;
 for(const check of [result.modelBefore,result.modelBack])assert.ok(check.near.length===1&&check.far.length===1);
 for(const check of [result.targetWas,result.modelOut])assert.ok(check.near.length===0&&check.far.length===0);
 assert.ok(result.checkedBrake&&result.distance>60);await writeFile(out+'/trip.json',JSON.stringify(result,null,2));console.log(result);
});
