import * as THREE from 'three';
import type { SegmentGrid } from '../world/SegmentGrid';
import type { MassingPart } from './massing';

// The three rectangles meet underneath the court planting strips and adjoining wall faces.
export const graduateFloorRects = [[415.91,778.65,434.73,800.49], [409.28,800.49,434.73,808.02],
  [429.35,808.02,434.73,817.42], [416.07,808.02,429.35,809.03]] as const;
export const courtFloor = -2.38;
export const courtOverlook = {west:409.28, east:416.08, north:800.49, south:807.80};
export const harbordSteps = {west:424.04, east:425.44, north:828.0, south:831.35, count:4};

export function graduateGroundTile(x:number,z:number,w:number,h:number) {
  const hit=graduateFloorRects.filter(([a,b,c,d])=>c>x && d>z && a<x+w && b<z+h);
  const geometry=new THREE.PlaneGeometry(w,h);
  if (!hit.length) return geometry;
  const xs=[...new Set([x,x+w,...hit.flatMap(([a,,c])=>[Math.max(x,a),Math.min(x+w,c)])])].sort((a,b)=>a-b);
  const zs=[...new Set([z,z+h,...hit.flatMap(([,b,,d])=>[Math.max(z,b),Math.min(z+h,d)])])].sort((a,b)=>a-b);
  const pos:number[]=[],uv:number[]=[],ix:number[]=[];
  for(let j=0;j<zs.length-1;j++)for(let i=0;i<xs.length-1;i++) {
    const a=xs[i],b=zs[j],c=xs[i+1],d=zs[j+1],cx=(a+c)/2,cz=(b+d)/2;
    if(hit.some(([west,north,east,south])=>cx>west && cx<east && cz>north && cz<south))continue;
    const start=pos.length/3;
    for(const [px,pz] of [[a,b],[a,d],[c,d],[c,b]]) {
      pos.push(px-x-w/2,z+h/2-pz,0);
      uv.push((px-x)/w,1-(pz-z)/h);
    }
    ix.push(start,start+1,start+2,start,start+2,start+3);
  }
  geometry.setIndex(ix);
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geometry.deleteAttribute('normal');geometry.computeVertexNormals();
  return geometry;
}

export function graduateWalkHeight(x:number,z:number) {
  const s=courtOverlook;
  if(x>=s.west && x<=s.east && z>=s.north && z<=s.south) return .04;
  if(graduateFloorRects.some(([a,b,c,d])=>x>=a && x<=c && z>=b && z<=d))return courtFloor+.06;
  const h=harbordSteps;
  if(z>=h.north && z<=h.south && x>=h.west && x<435.35)
    return x<h.east ? .16*(1+Math.floor((x-h.west)/(h.east-h.west)*h.count)) : .64;
}

export function addGraduateWalkWalls(grid:SegmentGrid,part:MassingPart) {
  const r=part.r[0];
  if(part.n==='Graduate House' && part.h===16.8 && r[0]===415.95 && r.length===12) return true;
  if(!part.n && part.h===27.9 && r[0]===421.57 && r[1]===830.13 && r.length===14) return true;
  if(part.n==='Graduate House' && part.h===20.4 && r[0]===415.92 && r.length===38) {
    grid.add(courtOverlook.east,courtOverlook.north,courtOverlook.east,courtOverlook.south);
    // Keep the two street blocks bounded individually. The cut between them reaches the court.
    grid.addPolyline([406.82,800.47,406.82,773.98,...r.slice(28),...r.slice(0,8),406.82,800.47],false);
    grid.addPolyline([406.84,807.8,406.85,825.85,421.30,827.38,421.30,826.34,434.73,826.34,
      ...r.slice(18,20),...r.slice(16,18),...r.slice(14,16),...r.slice(12,14),409.33,807.80,406.84,807.80],false);
    return true;
  }
  if(part.n==='Graduate House' && part.h===27.9 && r[0]===434.73 && r.length===14) {
    grid.addPolyline([434.73,827.27,...r.slice(2,10),448.31,827.27],true);
    return true;
  }
  return false;
}
