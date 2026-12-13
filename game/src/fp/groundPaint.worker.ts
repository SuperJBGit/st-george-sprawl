import {createGroundPainter} from './massing';
import type {World} from '../world/types';

let paint:ReturnType<typeof createGroundPainter>['paintTile'];
let canvas:OffscreenCanvas;
self.onmessage=({data})=>{
  if(data.world){
    paint=createGroundPainter(data.world as World).paintTile;
    canvas=new OffscreenCanvas(data.pixels,data.pixels);
    return;
  }
  const {x,z,size,border,ppm}=data;
  const ctx=canvas.getContext('2d',{willReadFrequently:true})!;
  ctx.resetTransform();
  paint(ctx as unknown as CanvasRenderingContext2D,x*size-border/ppm,z*size-border/ppm,
    canvas.width/ppm,canvas.height/ppm,ppm);
  const image=ctx.getImageData(0,0,canvas.width,canvas.height);
  self.postMessage({x,z,image},{transfer:[image.data.buffer]});
};
