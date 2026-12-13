import {stage,startCampusData} from './launchProgress';

const el=(id:string)=>document.getElementById(id)!;
const phase=(state:string)=>{document.documentElement.dataset.phase=state;};
const settings=el('settings') as HTMLDialogElement;
const quality=el('quality') as HTMLSelectElement;
const key=el('key') as HTMLInputElement;
let busy=false;
try{
  key.value=localStorage.getItem('sgs.googleKey')??'';
  if(localStorage.getItem('campus.graphics')==='performance')quality.value='performance';
}catch{ /* Use the session controls when browser storage is unavailable. */ }
quality.addEventListener('change',()=>{
  try{localStorage.setItem('campus.graphics',quality.value);}catch{ /* session only */ }
  window.dispatchEvent(new Event('campus-quality-change'));
});
for(const id of ['menu-settings','game-settings'])el(id).addEventListener('click',()=>{
  if(document.pointerLockElement)document.exitPointerLock();
  window.dispatchEvent(new Event('campus-settings-open'));
  settings.showModal();
});
el('close-settings').addEventListener('click',()=>settings.close());
async function start(mode:'city'|'osm'|'google'){
  if(busy)return;
  if(mode==='google'&&!key.value.trim()){key.focus();return;}
  busy=true;if(settings.open)settings.close();
  const url=new URL(location.href);url.searchParams.set('mode',mode);history.replaceState(null,'',url);
  phase('loading');stage(0,'Opening the campus…');
  try{
    startCampusData(mode);
    const {begin}=await import('./main');
    await begin(mode);
    phase('playing');el('start').style.display='none';performance.mark('campus-playable');
  }catch(e){
    phase('failed');el('load-step').textContent=e instanceof Error?e.message:'The campus could not start.';
    el('retry').focus();
  }
}
el('go-osm').addEventListener('click',()=>void start('city'));
el('go-google').addEventListener('click',()=>void start('google'));
el('retry').addEventListener('click',()=>location.reload());
const params=new URLSearchParams(location.search),mode=params.get('mode');
if(mode==='city'||mode==='osm'||(mode==='google'&&key.value.trim()))void start(mode);
else if(params.has('place'))void start('city');
else phase('menu');
