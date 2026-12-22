/* The night outside, heard from inside. Almost nothing: that is the point.
   Every outdoor sound comes in through the doorway or the small window, so it grows as you walk toward them. */
const CLIPS={sheep:[[.35,2.46],[3.16,2.72],[6.23,2.88],[9.46,2.82],[12.63,2.45]],bell:[[15.43,3.6],[19.38,3.6]],owl:[[.35,1.8],[2.5,1.81],[4.66,1.81]]};
const LEVEL={sheep:.06,owl:.05,bell:.022},DOOR=[-2.7,1.1,.95],WINDOW=[-2.6,1.85,-.12];
const rnd=(a,b)=>a+Math.random()*(b-a);
export async function makeSound(ac,flames,dir='./'){
  const out=ac.createGain();out.connect(ac.destination);
  const at=(p,ref,roll)=>{const n=ac.createPanner();n.panningModel='HRTF';n.distanceModel='inverse';n.refDistance=ref;n.rolloffFactor=roll;n.positionX.value=p[0];n.positionY.value=p[1];n.positionZ.value=p[2];n.connect(out);return n};
  const door=at(DOOR,1.6,.55),win=at(WINDOW,1.6,.55);
  /* air: a soft low breath, no whistle */
  const N=ac.sampleRate*13,nb=ac.createBuffer(1,N,ac.sampleRate),d=nb.getChannelData(0);let l=0,m=0;
  for(let i=0;i<N;i++){l=l*.985+(Math.random()*2-1)*.015;m=m*.9+l*.1;d[i]=m*7*Math.min(1,i/9000,(N-i)/9000)}
  const air=(f,g,to)=>{const s=ac.createBufferSource();s.buffer=nb;s.loop=true;const b=ac.createBiquadFilter();b.type='lowpass';b.frequency.value=f;b.Q.value=.3;const v=ac.createGain();v.gain.value=g;s.connect(b).connect(v).connect(to);s.start(0,Math.random()*12);return v.gain};
  const breeze=air(260,.007,door);air(120,.003,out);
  /* each lamp: a faint flutter you only notice when you lean in */
  const cb=ac.createBuffer(1,ac.sampleRate*17,ac.sampleRate),c=cb.getChannelData(0);
  for(let k=0;k<46;k++){const a=Math.random()*(c.length-900)|0,v=Math.random()**3*.5,z=60+Math.random()*300;for(let i=0;i<800;i++)c[a+i]+=(Math.random()*2-1)*Math.exp(-i/z)*v}
  flames.forEach((f,i)=>{const s=ac.createBufferSource();s.buffer=cb;s.loop=true;const b=ac.createBiquadFilter();b.type='bandpass';b.frequency.value=2100;b.Q.value=.6;const v=ac.createGain();v.gain.value=.028;s.connect(b).connect(v).connect(at(f,.22,1.7));s.start(0,i*5.3)});
  const load=f=>fetch(dir+f).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).catch(()=>null);
  const[clips,owl]=await Promise.all([load('night.mp3'),load('owl.mp3')]);
  function play(kind,when=0,{pitch=1,gain=1,i=Math.random()*CLIPS[kind].length|0}={}){
    const file=kind==='owl'?owl:clips;if(!file)return;const[a,n]=CLIPS[kind][i],s=ac.createBufferSource(),g=ac.createGain();s.buffer=file;s.playbackRate.value=pitch;g.gain.value=LEVEL[kind]*gain;
    s.connect(g).connect(kind==='owl'?win:door);s.start(when,Math.max(0,a-.04),n+.2);
  }
  /* what happens out there, with long gaps between */
  const night={
    sheep(t){play('sheep',t,{pitch:rnd(.93,1.05),gain:rnd(.45,1)});if(Math.random()<.35)play('sheep',t+rnd(2.2,4.5),{pitch:rnd(1.12,1.22),gain:rnd(.3,.6)});return rnd(22,60)},
    bell(t){play('bell',t,{pitch:rnd(.96,1.04),gain:rnd(.4,1)});return rnd(28,75)},
    owl(t){const n=3+(Math.random()*3|0),p=rnd(.98,1.02),e=rnd(2.5,3.2);for(let k=0;k<n;k++)play('owl',t+k*e+rnd(-.25,.25),{pitch:p*rnd(.99,1.01),gain:rnd(.7,1)});return n*e+rnd(55,120)}
  };
  let timers=[],gust=null;
  const api={out,play,night,breeze,
    start(){api.stop();const go=(k,s)=>{const t=timers.length;timers[t]=setTimeout(function f(){const g=night[k](ac.currentTime+.1);timers[t]=setTimeout(f,g*1000)},s*1000)};go('sheep',rnd(7,12));go('owl',rnd(20,34));go('bell',rnd(14,26));
      gust=setInterval(()=>breeze.setTargetAtTime(rnd(.004,.012),ac.currentTime,5),11000)},
    stop(){timers.forEach(clearTimeout);timers=[];clearInterval(gust)}
  };
  return api;
}
