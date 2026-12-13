import type { SegmentGrid } from '../world/SegmentGrid';
import { CAR, type Car } from './Car';
import { PLAYER, type Player } from './Player';

const tmp = { x: 0, y: 0 };

// Project the body onto a separating axis. A zero-width wall is a
// finite segment, so its endpoints also catch the side between the axles.
function extent(c:Car, fx:number, fy:number, nx:number, ny:number) {
  return c.halfLength*Math.abs(fx*nx+fy*ny)+c.halfWidth*Math.abs(fx*ny-fy*nx);
}

/** Resolve each contact separately. Combining corner normals can send a
 * car through the other wall. The fixed 120 Hz step travels <= 30 cm at MAX. */
export function carVsWalls(car:Car,grid:SegmentGrid):number {
  const fx=Math.cos(car.h),fy=Math.sin(car.h);
  let impact=0,moved=false;
  function contact(ax:number,ay:number,bx:number,by:number){
    const dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy);
    let depth=Infinity,nx=0,ny=0,entry=Infinity;
    function axis(x:number,y:number){
      const u=(car.x-ax)*x+(car.y-ay)*y, v=u-dx*x-dy*y;
      const r=extent(car,fx,fy,x,y);
      const plus=r-Math.min(u,v),minus=r+Math.max(u,v);
      if(plus<=0 || minus<=0)return false;
      // Prefer the last plane crossed during this step. Minimum depth
      // alone lets a fast bumper slip sideways around a thin post.
      const delta=car.stepX*x+car.stepY*y;
      const overlap=Math.min(plus,minus), sign=plus<minus?1:-1;
      const fraction=-overlap/(delta*sign);
      if(fraction>=0 && fraction<=1 && fraction<entry){
        entry=fraction;depth=overlap;nx=x*sign;ny=y*sign;
      }else if(entry===Infinity && overlap<depth){
        depth=overlap;nx=x*sign;ny=y*sign;
      }
      return true;
    }
    if((len && !axis(-dy/len,dx/len)) || !axis(fx,fy) || !axis(-fy,fx))return;
    car.x+=nx*(depth+1e-6); car.y+=ny*(depth+1e-6);
    moved=true;
    const inward=-(car.vx*nx+car.vy*ny);
    // Stop residual spin pushing a corner into a wall. A glancing hit
    // aligns the car with the wall, with no fixed percentage scrape tax.
    const forward=fx*nx+fy*ny, side=fx*ny-fy*nx;
    const turn=-forward*side;
    if(car.w*turn<0)car.w=0;
    if(inward<=0)return;
    impact=Math.max(impact,inward);
    const impulse=inward+Math.min(1.5,Math.max(0,inward-2)*.08);
    const friction=Math.max(-inward*.18,Math.min(inward*.18,car.vy*nx-car.vx*ny));
    car.vx+=nx*impulse+ny*friction;
    car.vy+=ny*impulse-nx*friction;
    car.w=Math.max(-1.6,Math.min(1.6,car.w+turn*Math.min(4,inward*1.8)));
  }
  for(let i=0;i<3;i++){
    moved=false;
    grid.nearbySegments(car.x,car.y,Math.hypot(car.halfLength,car.halfWidth),contact);
    if(!moved)break;
  }
  return impact;
}

/** Oriented body against body. Equal masses share the correction and
 * normal impulse. Tangential motion survives a sideswipe. */
export function carVsCar(a:Car,b:Car):number {
  const dx=a.x-b.x,dy=a.y-b.y;
  if(Math.abs(dx)>5.5 || Math.abs(dy)>5.5)return 0;
  const ax=Math.cos(a.h),ay=Math.sin(a.h),bx=Math.cos(b.h),by=Math.sin(b.h);
  let depth=Infinity,nx=0,ny=0,entry=Infinity;
  function axis(x:number,y:number){
    const d=dx*x+dy*y;
    const overlap=extent(a,ax,ay,x,y)+extent(b,bx,by,x,y)-Math.abs(d);
    if(overlap<=0)return false;
    const sign=d<0?-1:1;
    const delta=(a.stepX-b.stepX)*x+(a.stepY-b.stepY)*y;
    const fraction=-overlap/(delta*sign);
    if(fraction>=0 && fraction<=1 && fraction<entry){
      entry=fraction;depth=overlap;nx=x*sign;ny=y*sign;
    }else if(entry===Infinity && overlap<depth){
      depth=overlap;nx=x*sign;ny=y*sign;
    }
    return true;
  }
  if(!axis(ax,ay)||!axis(-ay,ax)||!axis(bx,by)||!axis(-by,bx))return 0;
  const push=(depth+1e-6)*.5;
  a.x+=nx*push;a.y+=ny*push;b.x-=nx*push;b.y-=ny*push;
  const inward=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;
  if(inward<=0)return 0;
  const j=.5*(inward+Math.min(2,.12*Math.max(0,inward-1)));
  a.vx+=nx*j;a.vy+=ny*j;b.vx-=nx*j;b.vy-=ny*j;
  a.awake=b.awake=true;
  return inward;
}

export function playerVsWalls(p: Player, grid: SegmentGrid) {
  if (grid.resolveCircle(p.x, p.y, PLAYER.R, tmp)) { p.x += tmp.x; p.y += tmp.y; }
}

/** Player vs a car: pushed out; a fast car knocks the player flying. Returns true on a knockdown. */
export function playerVsCar(p: Player, car: Car): boolean {
  if (Math.abs(p.x - car.x) > 3.5 || Math.abs(p.y - car.y) > 3.5) return false;
  const fx = Math.cos(car.h), fy = Math.sin(car.h);
  let hit = false;
  for (const o of CAR.OFFS) {
    const cx = car.x + fx * o, cy = car.y + fy * o;
    const dx = p.x - cx, dy = p.y - cy, d = Math.hypot(dx, dy), min = PLAYER.R + CAR.R;
    if (d >= min || d < 1e-6) continue;
    const nx = dx / d, ny = dy / d;
    p.x += nx * (min - d); p.y += ny * (min - d);
    const rel = (car.vx - p.vx) * nx + (car.vy - p.vy) * ny;
    if (rel > 4 && p.stun <= 0) {
      p.vx = car.vx * 0.8 + nx * 6; p.vy = car.vy * 0.8 + ny * 6;
      p.stun = 0.9;
      hit = true;
    }
  }
  return hit;
}
