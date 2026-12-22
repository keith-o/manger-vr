/* Two hands, drawn as a thin silver edge and almost nothing inside it.
   Model: the generic hand from the WebXR Input Profiles project (MIT). It is modelled in WebXR "grip" space,
   so with a controller it sits where your hand really is. With bare hands every joint follows yours. */
import * as T from './three.module.min.js';
const D=Math.PI/180,dec=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
/* finger bends in degrees at the three knuckles: resting round a controller, then fully squeezed */
const REST=[[16,24,14],[34,46,26],[38,50,28],[42,52,30]],SHUT=[[52,72,40],[66,84,46],[68,86,48],[70,84,48]],THUMB=[[4,8,10],[10,26,30]];
const VS=`attribute vec4 j,w;uniform mat4 bones[25];varying vec3 vn,vp;varying float arm;invariant gl_Position;
void main(){mat4 m=bones[int(j.x+.5)]*w.x+bones[int(j.y+.5)]*w.y+bones[int(j.z+.5)]*w.z+bones[int(j.w+.5)]*w.w;
vec4 e=viewMatrix*modelMatrix*m*vec4(position,1.);vp=e.xyz;vn=mat3(viewMatrix)*mat3(modelMatrix)*mat3(m)*normal;arm=position.y;gl_Position=projectionMatrix*e;}`;
const FS=`uniform float t,fade;varying vec3 vn,vp;varying float arm;
void main(){float cuff=smoothstep(.074,.030,arm);if(cuff<.02)discard;
#ifdef DEPTH
gl_FragColor=vec4(0.);
#else
float r=1.-abs(dot(normalize(vn),normalize(vp)));
float edge=smoothstep(.52,.86,r),mist=.045+.12*r*r;
float drift=.88+.12*sin(arm*70.+t*.9+vp.x*20.);
float a=(edge*.80*drift+mist)*cuff*fade;
gl_FragColor=vec4(mix(vec3(.60,.68,.80),vec3(.90,.94,1.),edge)*a,a);
#endif
}`;
export async function makeHands(rig,U){
  const d=await fetch('./hands.json').then(r=>r.json()),names=d.joints,parent=names.map((n,i)=>i===0?-1:/metacarpal/.test(n)?0:i-1),hands={};
  for(const side of['left','right']){
    const h=d[side],g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(dec(h.p)),3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(dec(h.n)),4,true));g.setAttribute('j',new T.BufferAttribute(new Uint8Array(dec(h.j)),4));g.setAttribute('w',new T.BufferAttribute(new Uint8Array(dec(h.w)),4,true));g.setIndex(new T.BufferAttribute(new Uint16Array(dec(h.i)),1));
    const f=new Float32Array(dec(h.b)),inv=names.map((_,i)=>new T.Matrix4().fromArray(f,i*16)),bind=inv.map(m=>m.clone().invert()),local=bind.map((m,i)=>parent[i]<0?m.clone():m.clone().premultiply(inv[parent[i]]));
    const bones=names.map(()=>new T.Matrix4),fade={value:0},u={bones:{value:bones},t:U.t,fade};
    /* first pass writes depth only, so far fingers and the inside of the hand never show through */
    const m0=new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:FS,defines:{DEPTH:1},colorWrite:false}),m1=new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor});
    const box=new T.Group;[m0,m1].forEach((m,i)=>{m.transparent=true;const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=20+i;box.add(o)});box.visible=false;rig.add(box);
    hands[side]={box,inv,local,bones,world:names.map(()=>new T.Matrix4),fade,idx:0,grip:0};
  }
  const M=new T.Matrix4,X=new T.Matrix4;
  /* fr: this frame, ref: the play space the rig stands for */
  return function update(fr,ref,sources,dt){
    const seen={};
    for(const s of sources){
      const h=hands[s.handedness];if(!h||seen[s.handedness])continue;let ok=false;
      if(s.hand&&fr.getJointPose){ok=true;names.forEach((n,i)=>{const j=s.hand.get(n),p=j&&fr.getJointPose(j,ref);if(p)h.world[i].fromArray(p.transform.matrix);else ok=false})}
      if(!ok&&s.gripSpace){const p=fr.getPose(s.gripSpace,ref);if(p){ok=true;M.fromArray(p.transform.matrix);
        const b=s.gamepad?s.gamepad.buttons:[],v=i=>b[i]?b[i].value:0,k=1-Math.exp(-dt*22);h.idx+=(v(0)-h.idx)*k;h.grip+=(v(1)-h.grip)*k;
        names.forEach((n,i)=>{const w=h.world[i];if(parent[i]<0){w.multiplyMatrices(M,h.local[i]);return}
          w.multiplyMatrices(h.world[parent[i]],h.local[i]);let a=0;
          if(i<5){if(i<4)a=T.MathUtils.lerp(THUMB[0][i-1],THUMB[1][i-1],h.grip)}else{const f=(i-5)/5|0,q=(i-5)%5-1;if(q>=0&&q<3)a=T.MathUtils.lerp(REST[f][q],SHUT[f][q],f?h.grip:h.idx)}
          if(a)w.multiply(X.makeRotationX(-a*D))})}}
      if(ok){seen[s.handedness]=1;for(let i=0;i<25;i++)h.bones[i].multiplyMatrices(h.world[i],h.inv[i])}
    }
    for(const k in hands){const h=hands[k];h.fade.value+=((seen[k]?U.fade.value:0)-h.fade.value)*(1-Math.exp(-dt*(seen[k]?6:14)));h.box.visible=h.fade.value>.01}
  };
}
