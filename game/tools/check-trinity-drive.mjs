import { withCapturePage } from './capture-page.mjs';

const base = new URL(process.argv[2] ?? 'http://127.0.0.1:5173');
function drive() {
  const fp=window.__fp;
  fp.toggleCar();
  const car=fp.driving;
  if (!car || Math.hypot(car.x-1001,car.y-813.3)>1) throw Error('Missing Hoskin start car');
  // Advance the game's own animation callback and input state at a fixed rate.
  // Skip GPU draws during fast-forward. Physics, collisions and ground sampling run normally.
  const originalRender=fp.renderer.render, originalRaf=window.requestAnimationFrame;
  let tick=window.lastDriveTick, time=performance.now();
  fp.renderer.render=()=>{};
  window.requestAnimationFrame=cb=>{tick=cb;return 1;};
  const advance=()=>tick(time+=1000/60);
  try {
    const route=[[1001,804.7],[1001,791.9],[1001.4,777.6],[1004.9,766.9],[1009,741],[1009,735],
      [1008,731],[1005,728.5],[999,726],[993,725],[987,724.895],[982,724.895],[974,724.895],[963.2,724.895]];
    for (const [x,z] of route) {
      for(let i=0;Math.hypot(car.x-x,car.y-z)>1.05;i++){
        if(i>1200) throw Error('Blocked approaching '+[x,z]+' at '+[car.x,car.y,car.h]);
        fp.keys.clear();
        const error=Math.atan2(Math.sin(Math.atan2(z-car.y,x-car.x)-car.h), Math.cos(Math.atan2(z-car.y,x-car.x)-car.h));
        if(Math.abs(error)>.012) fp.keys.add(error>0?'KeyD':'KeyA');
        if(car.speed<(x<988?2.2:3.8)) fp.keys.add('KeyW');
        advance();
      }
    }
    fp.keys.clear();fp.keys.add('KeyS');
    let nearest=car.x;
    for(let i=0;i<1800 && car.x<985;i++){
      const heading=Math.PI-Math.atan2(car.y-724.895,5);
      const err=Math.atan2(Math.sin(heading-car.h),Math.cos(heading-car.h));
      fp.keys.clear();
      if(car.forward> -2.2)fp.keys.add('KeyS');
      if(Math.abs(err)>.012)fp.keys.add(err>0?'KeyA':'KeyD');
      advance();nearest=Math.min(nearest,car.x);
    }
    if(nearest+2.25>967.18 || car.x-2.25<981.19)throw Error('Round trip failed '+[nearest,car.x,car.y]);
    return {start:'Hoskin Avenue',insideX:nearest,exitX:car.x,exitZ:car.y};
  } finally {fp.keys.clear();window.requestAnimationFrame=originalRaf;fp.renderer.render=originalRender;}
}
await withCapturePage(async({page,navigate,waitFor,evaluate})=>{
  await page('Page.enable');
  await page('Page.addScriptToEvaluateOnNewDocument',{source:"window.driveErrors=[];addEventListener('error',e=>driveErrors.push(String(e.message)));addEventListener('unhandledrejection',e=>driveErrors.push(String(e.reason)));"});
  await page('Emulation.setDeviceMetricsOverride',{width:480,height:320,deviceScaleFactor:1,mobile:false});
  await navigate(new URL('/fp.html?mode=city&place=trinity-quad',base));
  await waitFor('window.driveErrors?.length || !!window.__fp?.scene.getObjectByName("Trinity College")','City initialization',90000);
  const errors=await evaluate('window.driveErrors'); if(errors?.length) throw Error(errors.join('\n'));
  await evaluate('window.nativeDriveFrame=window.requestAnimationFrame.bind(window); window.requestAnimationFrame=cb=>window.nativeDriveFrame(t=>{window.lastDriveTick=cb;cb(t);}); true');
  await waitFor('!!window.lastDriveTick','Game animation callback');
  console.log(await evaluate('('+drive.toString()+')()',120000));
});

