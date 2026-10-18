import type { NativeBox } from './nativeVision';

/** Maps actual image coordinates to an object-fit:cover preview.
 * Portrait picture EXIF rotation is applied by Expo Camera before inference.
 * Inputs must have matching physical orientation. Mirroring is only for front camera.
 */
export function fitDetectionBox(
 box: Pick<NativeBox,'x'|'y'|'width'|'height'>,
 frame:{width:number;height:number},
 view:{width:number;height:number},
 mirror=false,
):{left:number;top:number;width:number;height:number}|null{
 if(frame.width<=0||frame.height<=0||view.width<=0||view.height<=0)return null;
 const scale=Math.max(view.width/frame.width,view.height/frame.height);
 const padX=(view.width-frame.width*scale)/2;
 const padY=(view.height-frame.height*scale)/2;
 const imageX=mirror?frame.width-box.x-box.width:box.x;
 const left=imageX*scale+padX,top=box.y*scale+padY;
 const right=left+box.width*scale,bottom=top+box.height*scale;
 const clipL=Math.max(0,left),clipT=Math.max(0,top);
 const clipR=Math.min(view.width,right),clipB=Math.min(view.height,bottom);
 if(clipR<=clipL||clipB<=clipT)return null;
 return {left:clipL,top:clipT,width:clipR-clipL,height:clipB-clipT};
}
export function sceneSignature(objects:NativeBox[]):string{
 return objects.filter(o=>o.hasClass).map(o=>o.label.toLowerCase())
  .sort().join('|')||'unclassified';
}
export function shouldAnnounceScene(
 signature:string,
 previous:string,
 now:number,
 lastAt:number,
):boolean{
 if(!lastAt)return signature!=='unclassified';
 const elapsed=now-lastAt;
 return signature!==previous?elapsed>=8500:elapsed>=35000;
}
