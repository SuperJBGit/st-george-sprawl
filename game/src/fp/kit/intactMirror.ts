import {MeshPhongMaterial, DoubleSide} from 'three';

// Coarse, static reflection proxies in game metres. Opposite towers use their City bounds.
// Ray intersections move with both the player and the local tangent of the curved glass.
export function intactMirror(tint:string){
  const mat=new MeshPhongMaterial({color:tint,shininess:90,specular:0x7899a5,side:DoubleSide});
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 intactPosition;\nvarying vec3 intactNormal;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <worldpos_vertex>',
      '#include <worldpos_vertex>\nintactPosition=(modelMatrix*vec4(transformed,1.)).xyz; intactNormal=normalize(mat3(modelMatrix)*objectNormal);');
    shader.fragmentShader=`
      varying vec3 intactPosition;
      varying vec3 intactNormal;
      void reflectBlock(vec3 origin, vec3 ray, vec3 lo, vec3 hi, vec3 tint,
                        inout float nearest, inout vec3 color) {
        vec3 t0=(lo-origin)/ray,t1=(hi-origin)/ray;
        vec3 entry=min(t0,t1),exitFace=max(t0,t1);
        float t=max(entry.x,max(entry.y,entry.z));
        if(t<=0. || t>=nearest || t>min(exitFace.x,min(exitFace.y,exitFace.z)))return;
        nearest=t;
        vec3 p=origin+t*ray;
        if(entry.y>=max(entry.x,entry.z)){color=tint*.78;return;}
        float u=entry.x>entry.z?p.z-lo.z:p.x-lo.x;
        vec2 uv=vec2(u/2.5,p.y/3.75);
        vec2 line=abs(fract(uv+.5)-.5);
        vec2 width=max(vec2(.015),fwidth(uv));
        vec2 pane=smoothstep(vec2(.022,.055)-width,vec2(.022,.055)+width,line);
        float variation=.93+.07*sin(dot(floor(uv),vec2(4.3,8.7)));
        color=mix(tint*1.35,tint*variation,pane.x*pane.y);
      }
    `+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 sight=normalize(intactPosition-cameraPosition);
      vec3 ray=reflect(sight,normalize(intactNormal));
      ray+=vec3(.000012,.000017,.000011);
      vec3 sky=mix(vec3(.53,.68,.78),vec3(.18,.38,.61),smoothstep(.01,.87,ray.y));
      vec3 reflected=mix(vec3(.16,.22,.24),sky,smoothstep(-.08,.06,ray.y));
      float distanceToFacade=1800.;
      reflectBlock(intactPosition,ray,vec3(1232.,0.,1487.),vec3(1284.,95.,1558.),vec3(.082,.19,.24),distanceToFacade,reflected);
      reflectBlock(intactPosition,ray,vec3(1222.,0.,1479.),vec3(1256.,86.,1551.),vec3(.13,.26,.29),distanceToFacade,reflected);
      reflectBlock(intactPosition,ray,vec3(1288.,0.,1394.),vec3(1314.,65.,1423.),vec3(.25,.32,.33),distanceToFacade,reflected);
      reflectBlock(intactPosition,ray,vec3(1068.,0.,1389.),vec3(1110.,53.,1424.),vec3(.29,.38,.39),distanceToFacade,reflected);
      reflectBlock(intactPosition,ray,vec3(1268.,0.,1313.),vec3(1316.,35.,1366.),vec3(.29,.27,.24),distanceToFacade,reflected);
      reflectBlock(intactPosition,ray,vec3(1076.,0.,1586.),vec3(1153.,92.,1647.),vec3(.20,.31,.34),distanceToFacade,reflected);
      outgoingLight=mix(outgoingLight,reflected*mix(vec3(.78),diffuseColor.rgb,.22),.82);
      #include <opaque_fragment>
    `);
  };
  return {tile:1,mat};
}
