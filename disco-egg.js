/* ═══ DISCO EGG · egg no. 8 (2026-12-20) ═══
   Trigger: type «disco» on the front page (desktop), or open evers.no/#disco (phones too).
   The egg hunt counts it through the data-disco attribute on <html>.
   Everything is drawn and composed in code: no images, no audio files, no libraries and no
   licensed music. M toggles the sound, Esc or ✕ ends the party, and «disco» again ends it too.

   The room: the lights go down, the mirror ball comes down on its rod and a pin spot finds it,
   throwing its first white reflections on the walls. On the drop the room comes alive: volumetric
   beams in haze, coloured reflections, a glowing dance floor in perspective and a beat in WebAudio.
   The reflections are computed, not faked: every mirror facet reflects three lights onto the wall.

   Photosensitivity (WCAG 2.3.1): nothing strobes. Every change is a fade, floor tiles change at
   most once per two beats (about 1 Hz) and no saturated red is used.
   Reduced motion: one still frame, and sound only when asked for.
   Test hook: discoEgg._render(seconds, sweep) renders the loop offline and resolves an AudioBuffer. */
(function(){
'use strict';
if(window.discoEgg)return;

var BPM=122,BEAT=60/BPM,STEP=BEAT/4,TAU=Math.PI*2,VOL=0.55,PRE=4,SPIN=0.14;
/* gold, magenta, violet, cyan, rose: no saturated red, and status is never carried by colour */
var PAL=[[255,196,107],[255,79,180],[138,92,255],[63,224,255],[255,140,170]];
var WARM=[255,242,224];          /* index 5 in the texture sets */

function clamp(v,a,b){return v<a?a:v>b?b:v;}
function sstep(a,b,v){var k=clamp((v-a)/(b-a),0,1);return k*k*(3-2*k);}
function mix(a,b,k){return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];}
function rgba(c,a){return'rgba('+(clamp(c[0],0,255)|0)+','+(clamp(c[1],0,255)|0)+','+(clamp(c[2],0,255)|0)+','+Math.round(clamp(a,0,1)*1000)/1000+')';}
function hash(i){var x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);}
function mod(n,m){return((n%m)+m)%m;}
function nrm(x,y,z){var l=Math.hypot(x,y,z);return[x/l,y/l,z/l];}
/* palette colour that steps every `period` beats and cross-fades over `fade` beats */
function palAt(beat,period,offset,fade){
  var n=Math.floor(beat/period),k=sstep(0,fade,beat-n*period);
  return mix(PAL[mod(n-1+offset,5)],PAL[mod(n+offset,5)],k);
}
function mkCanvas(w,h){var c=document.createElement('canvas');c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);return c;}
function rrect(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}

/* ───────────── music: 8-bar loop in A minor ─────────────
   Am9 D9 Am9 D9 | Fmaj7 Em7 Dm7 E7. b = bass root (MIDI), p = pad voicing. */
var PROG=[
  {b:33,p:[60,64,67,71]},{b:38,p:[60,64,66,69]},{b:33,p:[60,64,67,71]},{b:38,p:[60,64,66,69]},
  {b:29,p:[60,64,65,69]},{b:28,p:[59,62,64,67]},{b:38,p:[60,62,65,69]},{b:28,p:[59,62,64,68]}
];
/* string hook over bars 5–8: [16th step, MIDI note, length in 16ths] */
var HOOK=[
  [[0,81,3],[3,79,1],[4,81,2],[6,84,4],[12,81,2],[14,79,2]],
  [[0,76,3],[3,74,1],[4,76,2],[6,79,4],[12,76,2],[14,74,2]],
  [[0,77,3],[3,76,1],[4,77,2],[6,81,4],[12,84,2],[14,81,2]],
  [[0,80,4],[4,83,4],[8,86,4],[12,88,4]]
];

/* One synth engine per AudioContext, so the same code plays live and renders offline. */
function Engine(ctx,out){
  var sr=ctx.sampleRate,i,j,ch;
  var noise=ctx.createBuffer(1,sr,sr),nd=noise.getChannelData(0);
  for(i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
  var ir=ctx.createBuffer(2,Math.floor(sr*1.8),sr);
  for(ch=0;ch<2;ch++){var d=ir.getChannelData(ch);for(j=0;j<d.length;j++)d[j]=(Math.random()*2-1)*Math.pow(1-j/d.length,3.4);}

  var comp=ctx.createDynamicsCompressor();
  comp.threshold.value=-16;comp.knee.value=8;comp.ratio.value=4;comp.attack.value=0.004;comp.release.value=0.18;
  var lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=18000;lp.Q.value=0.7;
  lp.connect(comp);comp.connect(out);
  var an=null;
  if(ctx.createAnalyser){an=ctx.createAnalyser();an.fftSize=256;an.smoothingTimeConstant=0.72;comp.connect(an);}
  var drums=ctx.createGain();drums.gain.value=0.9;drums.connect(lp);
  var music=ctx.createGain();music.connect(lp);
  var pump=ctx.createGain();pump.connect(music);            /* side-chain feel: ducks on every kick */
  var verb=ctx.createConvolver();verb.buffer=ir;
  var wet=ctx.createGain();wet.gain.value=0.22;verb.connect(wet);wet.connect(lp);

  function mtof(m){return 440*Math.pow(2,(m-69)/12);}
  function noiseSrc(t,dur){var s=ctx.createBufferSource();s.buffer=noise;s.loop=true;s.start(t,Math.random()*0.7,dur);return s;}
  function send(node,amount){var s=ctx.createGain();s.gain.value=amount;node.connect(s);s.connect(verb);}

  function kick(t){
    var o=ctx.createOscillator(),g=ctx.createGain();
    o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(46,t+0.13);
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(1,t+0.004);g.gain.exponentialRampToValueAtTime(0.001,t+0.42);
    o.connect(g);g.connect(drums);o.start(t);o.stop(t+0.45);
    var n=noiseSrc(t,0.03),f=ctx.createBiquadFilter(),h=ctx.createGain();   /* click, so laptop speakers hear it */
    f.type='highpass';f.frequency.value=1600;
    h.gain.setValueAtTime(0.22,t);h.gain.exponentialRampToValueAtTime(0.001,t+0.018);
    n.connect(f);f.connect(h);h.connect(drums);
    pump.gain.setValueAtTime(0.42,t);pump.gain.linearRampToValueAtTime(1,t+0.26);
  }
  function clap(t,v){
    var n=noiseSrc(t,0.3),f=ctx.createBiquadFilter(),g=ctx.createGain(),k;
    f.type='bandpass';f.frequency.value=1200;f.Q.value=0.8;
    g.gain.setValueAtTime(0.0001,t);
    for(k=0;k<3;k++){var tk=t+k*0.011;g.gain.setValueAtTime(v,tk);g.gain.exponentialRampToValueAtTime(v*0.2,tk+0.009);}
    g.gain.setValueAtTime(v*0.85,t+0.033);g.gain.exponentialRampToValueAtTime(0.001,t+0.24);
    n.connect(f);f.connect(g);g.connect(drums);send(g,0.5);
  }
  function hat(t,open,v){
    var dur=open?0.16:0.035,n=noiseSrc(t,dur+0.02),f=ctx.createBiquadFilter(),g=ctx.createGain();
    f.type='highpass';f.frequency.value=open?6800:8200;
    g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.001,t+dur);
    n.connect(f);f.connect(g);g.connect(drums);
  }
  /* the crash and the riser bypass the filter, so the drop always lands in full */
  function crash(t){
    var n=noiseSrc(t,1.7),f=ctx.createBiquadFilter(),g=ctx.createGain();
    f.type='highpass';f.frequency.value=3800;
    g.gain.setValueAtTime(0.06,t);g.gain.exponentialRampToValueAtTime(0.001,t+1.6);
    n.connect(f);f.connect(g);g.connect(comp);send(g,0.6);
  }
  function riser(t0,t1){
    var n=noiseSrc(t0,t1-t0+0.05),f=ctx.createBiquadFilter(),g=ctx.createGain();
    f.type='bandpass';f.Q.value=2.2;f.frequency.setValueAtTime(350,t0);f.frequency.exponentialRampToValueAtTime(7000,t1);
    g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(0.15,t1-0.02);g.gain.linearRampToValueAtTime(0.0001,t1+0.03);
    n.connect(f);f.connect(g);g.connect(comp);send(g,0.5);
  }
  function bass(t,m,len){
    var o=ctx.createOscillator(),f=ctx.createBiquadFilter(),g=ctx.createGain();
    o.type='sawtooth';o.frequency.value=mtof(m);
    f.type='lowpass';f.Q.value=6;f.frequency.setValueAtTime(1500,t);f.frequency.exponentialRampToValueAtTime(240,t+0.17);
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.3,t+0.006);
    g.gain.exponentialRampToValueAtTime(0.11,t+0.09);g.gain.exponentialRampToValueAtTime(0.0008,t+len);
    o.connect(f);f.connect(g);g.connect(music);o.start(t);o.stop(t+len+0.02);
    var s=ctx.createOscillator(),sg=ctx.createGain();                       /* sine sub for weight */
    s.frequency.value=mtof(m);
    sg.gain.setValueAtTime(0.0001,t);sg.gain.exponentialRampToValueAtTime(0.22,t+0.008);sg.gain.exponentialRampToValueAtTime(0.0008,t+len);
    s.connect(sg);sg.connect(music);s.start(t);s.stop(t+len+0.02);
  }
  function pad(t,notes,dur){
    var f=ctx.createBiquadFilter(),g=ctx.createGain();
    f.type='lowpass';f.frequency.value=1700;f.Q.value=0.6;
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.045,t+0.12);
    g.gain.setValueAtTime(0.045,t+dur-0.05);g.gain.exponentialRampToValueAtTime(0.0005,t+dur+0.3);
    f.connect(g);g.connect(pump);send(g,0.6);
    notes.forEach(function(m){[-8,8].forEach(function(c){
      var o=ctx.createOscillator();o.type='sawtooth';o.frequency.value=mtof(m);o.detune.value=c;
      o.connect(f);o.start(t);o.stop(t+dur+0.35);
    });});
  }
  function stab(t,notes,v){
    var f=ctx.createBiquadFilter(),g=ctx.createGain();
    f.type='lowpass';f.Q.value=2;f.frequency.setValueAtTime(2600,t);f.frequency.exponentialRampToValueAtTime(700,t+0.12);
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+0.004);g.gain.exponentialRampToValueAtTime(0.0005,t+0.14);
    f.connect(g);g.connect(pump);send(g,0.3);
    notes.forEach(function(m){var o=ctx.createOscillator();o.type='square';o.frequency.value=mtof(m+12);o.connect(f);o.start(t);o.stop(t+0.16);});
  }
  function lead(t,m,dur){
    var f=ctx.createBiquadFilter(),g=ctx.createGain(),lfo=ctx.createOscillator(),lg=ctx.createGain();
    f.type='lowpass';f.frequency.value=3400;f.Q.value=0.8;
    lfo.frequency.value=5.6;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(9,t+Math.min(0.25,dur));lfo.connect(lg);
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.06,t+0.03);
    g.gain.setValueAtTime(0.055,t+dur);g.gain.exponentialRampToValueAtTime(0.0005,t+dur+0.18);
    f.connect(g);g.connect(pump);send(g,0.45);
    [-6,6].forEach(function(c){
      var o=ctx.createOscillator();o.type='sawtooth';o.frequency.value=mtof(m);o.detune.value=c;
      lg.connect(o.detune);o.connect(f);o.start(t);o.stop(t+dur+0.22);
    });
    lfo.start(t);lfo.stop(t+dur+0.22);
  }

  /* one 16th step: s counts from the start of the loop, t is when it sounds */
  function step(s,t){
    var bar=Math.floor(s/16),i=s%16,sec=bar%8,c=PROG[sec],k;
    var swing=(i%2)?STEP*0.12:0;
    if(i%4===0)kick(t);
    if(i===4||i===12)clap(t,0.55);
    if(sec===7&&i>12)clap(t,0.18+0.12*(i-12));                  /* roll back into the loop */
    if(i%4===2)hat(t,true,0.085);else if(i%2===1)hat(t+swing,false,(i%4===3)?0.045:0.03);
    if(i%2===0){var m=(i%4===0)?c.b:c.b+12;if(i===14&&bar%2===1)m=c.b+7;bass(t,m,STEP*1.7);}
    if(i===0)pad(t,c.p,BEAT*4);
    if(i%4===2)stab(t,c.p,0.03);
    if(sec>=4){var h=HOOK[sec-4];for(k=0;k<h.length;k++)if(h[k][0]===i)lead(t,h[k][1],h[k][2]*STEP);}
    if(i===0&&sec===0&&bar>0)crash(t);
  }
  return{step:step,lp:lp,an:an,riser:riser,crash:crash};
}

/* ───────────── live audio ───────────── */
var A=null;   /* {ctx, eng, master, timer, step, start, live, stale, buf}; stale = clock paused while the room went on */
function audioBuild(ctx){
  var master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
  A={ctx:ctx,eng:Engine(ctx,master),master:master,timer:0,step:0,start:0,live:false,stale:false,buf:null};
}
function lat(){return A.ctx.outputLatency||A.ctx.baseLatency||0;}
function seqTick(){
  if(!A||!A.live||A.stale)return;
  var now=A.ctx.currentTime,t=A.start+A.step*STEP;
  while(t<now-0.02){A.step++;t=A.start+A.step*STEP;}            /* throttled tab: skip, never pile up */
  while(t<now+0.15){A.eng.step(A.step,t);A.step++;t=A.start+A.step*STEP;}
}
/* Start on the next beat of the room's clock, so sound and light stay in step.
   From the intro: a riser into the drop. Switched on mid-party: the filter opens over two beats. */
function seqStart(){
  var ctx=A.ctx,vb=perfBeat(),L=lat(),b=Math.ceil(vb+0.001),now=ctx.currentTime;
  if((b-vb)*BEAT<L+0.06)b+=1;
  if(b<0)b=0;
  A.start=now-L-vb*BEAT;A.step=b*4;A.live=true;
  var t1=A.start+b*BEAT,f=A.eng.lp.frequency;
  f.cancelScheduledValues(0);
  if(vb<0){
    f.setValueAtTime(18000,now);
    if(t1-now>0.4)A.eng.riser(now+0.02,t1);
    A.eng.crash(t1);
  }else{
    f.setValueAtTime(900,now);f.setValueAtTime(900,t1);f.exponentialRampToValueAtTime(18000,t1+BEAT*2);
  }
  A.timer=setInterval(seqTick,25);seqTick();
}
function audible(){return!!(A&&wantSound&&A.ctx.state==='running');}
function soundOn(){
  if(!A){try{var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;audioBuild(new AC());}catch(e){return;}}
  wantSound=true;
  var go=function(){
    if(!wantSound||!on||leaving||!A)return;
    if(!A.live)seqStart();
    else if(A.stale){                                            /* rejoin the room's beat after a pause */
      var vb=perfBeat(),L=lat();
      A.start=A.ctx.currentTime-L-vb*BEAT;A.step=Math.ceil((vb+(L+0.06)/BEAT)*4);A.stale=false;
    }
    var g=A.master.gain,n=A.ctx.currentTime;
    g.cancelScheduledValues(n);g.setValueAtTime(g.value,n);g.linearRampToValueAtTime(VOL,n+0.3);
    updatePill();
  };
  if(A.ctx.state==='running')go();else A.ctx.resume().then(go,function(){});
  updatePill();
}
function soundOff(){
  wantSound=false;
  if(A){var g=A.master.gain,n=A.ctx.currentTime;g.cancelScheduledValues(n);g.setValueAtTime(g.value,n);g.linearRampToValueAtTime(0,n+0.25);}
  updatePill();
}
function toggleSound(){if(audible())soundOff();else soundOn();}

/* ───────────── the room ───────────── */
var html=document.documentElement;
var on=false,leaving=false,reduce=false,wantSound=false,small=false;
var root=null,cv=null,g=null,vig=null,ballWrap=null,hang=null,rod=null,ballCv=null,bg=null,pill=null,sndBtn=null,eqCv=null,eqG=null;
var W=0,H=0,DPR=1,BDPR=1,BX=0,BY=0,BS=0,BSZ=0,FH=0,DW=0;
var beamCv=null,beamG=null,hazePat=null,floorCv=null,floorG=null,floorKey='',fsCv=null,fsG=null;
var TEX=null,facets=[],glitter=[],eqLv=[0,0,0,0,0],o0=[0,0,0,0],o1=[0,0,0,0];
var t0=0,b0=0,tSpin=0,lastT=0,raf=0,resyncT=0,teardownT=0,outT=0,dropped=false;
var COLS=14,ROWS=6,FT=56;
/* lights that the mirror facets reflect onto the wall: d = direction from the light to the ball */
var LIGHTS=[
  {d:nrm(-0.8,-0.9,-1.6),k:1.0},    /* warm pin spot from the upper right: on from the intro */
  {d:nrm(0,0.4,-1.5),k:0.8},        /* colour from below the ball */
  {d:nrm(1.2,-0.3,-0.9),k:0.7}      /* colour from the left */
];
/* beam fixtures along the ceiling: x as a share of the width, which side they lean from */
var FIX=[[0.06,-1],[0.27,-1],[0.73,1],[0.94,1]];

function perfBeat(){return b0+(performance.now()-t0)/1000/BEAT;}
function beatNow(){
  if(A&&A.live&&!A.stale&&A.ctx.state==='running'){
    var b=(A.ctx.currentTime-lat()-A.start)/BEAT;
    t0=performance.now();b0=b;                                    /* keep the fallback clock in step */
    return b;
  }
  return perfBeat();
}

var CSS=[
'html[data-disco]:not([data-theme="medieval"]){--bg:#0a0812;--bg-raised:#141120;--text:#ecebe8;--text-2:#b3b1ad;--muted:#9c9a96;--rule:rgba(236,235,232,.14);--rule-strong:rgba(236,235,232,.5);--accent:#5fd8ff;--accent2:#3b82f6;--accent3:#2a2440;--accent4:#8bb8ff;--pale:#15112a;--ground:#120c24;--on-ground:#ecebe8;--on-ground-2:#b4aacf;--card-bg:#151222;--card-shadow:0 1px 2px rgba(0,0,0,.5);color-scheme:dark}',
'html[data-disco]:not([data-theme="medieval"]) .btn{background:#3a2160;border-color:#3a2160}',
'html[data-disco]:not([data-theme="medieval"]) .btn:hover{background:#4d2b7c;border-color:#4d2b7c}',
'html[data-disco]:not([data-theme="medieval"]) .theme-toggle::before{opacity:.5}',
'html[data-disco] body::after{opacity:.04}',
'html[data-disco] #heroHeadline{background:linear-gradient(100deg,#ffc46b 0%,#ff4fb4 25%,#8a5cff 50%,#3fe0ff 75%,#ffc46b 100%);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent;filter:drop-shadow(0 0 26px rgba(138,92,255,.32));animation:discoShine calc(var(--disco-beat) * 16) linear infinite}',
'html[data-disco] .nav-logo svg{filter:drop-shadow(0 0 10px rgba(63,224,255,.45))}',
'html[data-disco] .sec-title{text-shadow:0 0 28px rgba(255,79,180,.22)}',
'html[data-disco] .portrait{animation:discoGlow calc(var(--disco-beat) * 24) linear infinite}',
'html[data-disco] .portrait img{filter:brightness(.9)}',
'@keyframes discoShine{to{background-position:200% 0}}',
'@keyframes discoGlow{0%,100%{box-shadow:0 0 70px 4px rgba(255,79,180,.3)}33%{box-shadow:0 0 70px 4px rgba(63,224,255,.3)}66%{box-shadow:0 0 70px 4px rgba(255,196,107,.28)}}',
/* the page dances: dip on the beat, sway across two beats. Text blocks tilt less than cards. */
'html[data-disco="party"] :is(.p3>li,.tl>li,.kt .row,.prose>article){--disco-tilt:.3deg}',
'html[data-disco="party"] :is(.pers>article,.vid,.bk-book,.portrait){--disco-tilt:1.1deg}',
'html[data-disco="party"] :is(.p3>li,.tl>li,.kt .row,.prose>article,.pers>article,.vid,.bk-book,.portrait){animation-name:discoSway;animation-duration:calc(var(--disco-beat) * 2);animation-timing-function:ease-in-out;animation-iteration-count:infinite;transform-origin:50% 100%}',
'html[data-disco="party"] :is(.p3>li,.tl>li,.kt .row,.prose>article,.pers>article,.vid,.bk-book):nth-child(even){animation-name:discoSwayR}',
'html[data-disco="party"] .portrait{animation-name:discoSway,discoGlow;animation-duration:calc(var(--disco-beat) * 2),calc(var(--disco-beat) * 24);animation-timing-function:ease-in-out,linear}',
'@keyframes discoSway{0%,100%{transform:translateY(2px) rotate(calc(var(--disco-tilt) * -1))}25%,75%{transform:translateY(-3px) rotate(0deg)}50%{transform:translateY(2px) rotate(var(--disco-tilt))}}',
'@keyframes discoSwayR{0%,100%{transform:translateY(2px) rotate(var(--disco-tilt))}25%,75%{transform:translateY(-3px) rotate(0deg)}50%{transform:translateY(2px) rotate(calc(var(--disco-tilt) * -1))}}',
'#discoRoom{position:fixed;inset:0;z-index:35;pointer-events:none;opacity:1;transition:opacity .9s ease}',
'#discoRoom canvas{position:absolute;inset:0;width:100%;height:100%;display:block}',
'#discoRoom .disco-vig{position:absolute;inset:0;background:radial-gradient(ellipse 90% 80% at 50% 40%,rgba(4,3,9,0) 58%,rgba(4,3,9,.4) 100%);opacity:0;transition:opacity 1.4s ease}',
'#discoBall{position:fixed;top:0;z-index:36;pointer-events:none;transition:transform 1.6s cubic-bezier(.22,1.12,.36,1)}',
'#discoBall .disco-hang{position:absolute;inset:0;transform-origin:50% 0}',
'#discoBall .disco-rod{position:absolute;top:0;width:3px;margin-left:-1.5px;background:linear-gradient(90deg,#2c2a36,#d8d5e4 45%,#6b6879 70%,#26242e)}',
'#discoBall canvas{position:absolute;left:0}',
'#discoPill{position:fixed;left:50%;bottom:calc(var(--disco-floor,96px) + 16px);transform:translateX(-50%);z-index:46;display:flex;align-items:center;gap:2px;padding:5px 5px 5px 12px;border-radius:999px;background:rgba(18,14,32,.62);-webkit-backdrop-filter:blur(14px) saturate(1.5);backdrop-filter:blur(14px) saturate(1.5);border:1px solid rgba(255,255,255,.14);color:#f1eef8;font:500 14px/1 var(--font-sans,system-ui,sans-serif);box-shadow:0 12px 32px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.1);opacity:0;transition:opacity .6s ease;-webkit-user-select:none;user-select:none;white-space:nowrap}',
'#discoPill .disco-mini{width:16px;height:16px;border-radius:50%;flex:none;margin-right:9px;background:radial-gradient(circle at 34% 30%,rgba(255,255,255,.95) 0 8%,transparent 13%),repeating-linear-gradient(0deg,rgba(12,10,20,.6) 0 1px,transparent 1px 3.2px),repeating-linear-gradient(90deg,rgba(12,10,20,.6) 0 1px,transparent 1px 3.2px),radial-gradient(circle at 40% 35%,#f7f5ff,#a7a3bd 60%,#4b4860);box-shadow:0 0 12px rgba(255,196,107,.4);animation:discoMini 2.4s linear infinite}',
'@keyframes discoMini{to{background-position:0 0,0 0,12.8px 0,0 0}}',
'#discoPill .disco-title{font-weight:600;letter-spacing:.01em}',
'#discoPill .disco-eq{width:28px;height:16px;margin:0 8px 0 10px;flex:none}',
'#discoPill button{width:36px;height:36px;border-radius:50%;border:0;padding:0;background:transparent;color:inherit;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background .2s}',
'#discoPill button:hover{background:rgba(255,255,255,.12)}',
'#discoPill button:focus-visible{outline:2px solid #3fe0ff;outline-offset:1px}',
'#discoPill svg{width:19px;height:19px;display:block}'
].join('\n');

var ICON={
  on:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
  off:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>',
  close:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>'
};
function words(){
  var no=/^(no|nb|nn|medieval)/.test(html.lang||'no');
  return no?{room:'Discomodus',mute:'Skru av lyden (M)',unmute:'Skru på lyden (M)',close:'Avslutt disco (Esc)'}
           :{room:'Disco mode',mute:'Mute (M)',unmute:'Sound on (M)',close:'End disco (Esc)'};
}
function updatePill(){
  if(!sndBtn)return;
  var w=words(),a=audible();
  sndBtn.innerHTML=a?ICON.on:ICON.off;
  sndBtn.setAttribute('aria-pressed',a?'true':'false');
  sndBtn.setAttribute('aria-label',a?w.mute:w.unmute);sndBtn.title=a?w.mute:w.unmute;
}

/* ───────────── textures, built once ───────────── */
function makeHaze(N){
  var c=mkCanvas(N,N),x=c.getContext('2d'),im=x.createImageData(N,N),d=im.data,acc=new Float32Array(N*N),amp=1,tot=0,oct,k,yy,xx;
  for(oct=0;oct<4;oct++){
    var per=4<<oct,lt=new Float32Array(per*per);
    for(k=0;k<lt.length;k++)lt[k]=Math.random();
    for(yy=0;yy<N;yy++)for(xx=0;xx<N;xx++){
      var fx=xx/N*per,fy=yy/N*per,ix=Math.floor(fx),iy=Math.floor(fy),tx=fx-ix,ty=fy-iy;
      tx=tx*tx*(3-2*tx);ty=ty*ty*(3-2*ty);
      var r0=(iy%per)*per,r1=((iy+1)%per)*per,c0=ix%per,c1=(ix+1)%per;
      acc[yy*N+xx]+=amp*((lt[r0+c0]*(1-tx)+lt[r0+c1]*tx)*(1-ty)+(lt[r1+c0]*(1-tx)+lt[r1+c1]*tx)*ty);
    }
    tot+=amp;amp*=0.5;
  }
  for(k=0;k<N*N;k++){var v=clamp((acc[k]/tot-0.25)/0.5,0,1);d[k*4]=d[k*4+1]=d[k*4+2]=255;d[k*4+3]=(0.3+0.7*v)*255;}
  x.putImageData(im,0,0);return c;
}
function buildTextures(){
  var cols=PAL.concat([WARM]);
  TEX={spot:[],glow:[],beam:[],haze:makeHaze(256),ray:null};
  cols.forEach(function(c){
    var s=mkCanvas(32,32),x=s.getContext('2d'),gr=x.createRadialGradient(16,16,0,16,16,16);
    gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(0.14,rgba(mix(c,[255,255,255],0.6),1));
    gr.addColorStop(0.3,rgba(c,0.55));gr.addColorStop(0.62,rgba(c,0.12));gr.addColorStop(1,rgba(c,0));
    x.fillStyle=gr;x.fillRect(0,0,32,32);TEX.spot.push(s);
    var gl=mkCanvas(128,128),y=gl.getContext('2d'),g2=y.createRadialGradient(64,64,0,64,64,64);
    g2.addColorStop(0,rgba(c,1));g2.addColorStop(0.35,rgba(c,0.45));g2.addColorStop(1,rgba(c,0));
    y.fillStyle=g2;y.fillRect(0,0,128,128);TEX.glow.push(gl);
  });
  /* a light cone: soft edges, a hot spot at the lens and a long falloff into the haze */
  var BW=384,BH=96,al=new Float32Array(BW*BH),i,j;
  for(j=0;j<BH;j++)for(i=0;i<BW;i++){
    var u=i/(BW-1),v=Math.abs((j+0.5)/BH*2-1),e=v/(0.05+0.95*u);
    var edge=1-sstep(0.45,1,e),core=Math.exp(-e*e*4);
    var fall=sstep(0,0.025,u)*Math.pow(1-u,1.25),hot=Math.exp(-u*22)*(1-sstep(0.3,1,e));
    al[j*BW+i]=clamp(edge*(0.45+0.55*core)*fall+hot*0.9,0,1);
  }
  cols.forEach(function(c){
    var cb=mkCanvas(BW,BH),x=cb.getContext('2d'),im=x.createImageData(BW,BH),d=im.data;
    for(var k=0;k<al.length;k++){d[k*4]=c[0];d[k*4+1]=c[1];d[k*4+2]=c[2];d[k*4+3]=al[k]*255;}
    x.putImageData(im,0,0);TEX.beam.push(cb);
  });
  /* a star-filter ray for the glints on the ball */
  var r=mkCanvas(128,8),rx=r.getContext('2d'),rg=rx.createLinearGradient(0,0,128,0);
  rg.addColorStop(0,'rgba(255,255,255,0)');rg.addColorStop(0.5,'rgba(255,255,255,1)');rg.addColorStop(1,'rgba(255,255,255,0)');
  rx.fillStyle=rg;rx.fillRect(0,3,128,2);rx.globalAlpha=0.35;rx.fillRect(0,2,128,4);
  TEX.ray=r;
}
function buildFacets(){
  facets=[];
  var NL=small?16:20,NC=small?32:40,i,j;
  for(i=0;i<NL;i++){
    var la0=-Math.PI/2+Math.PI*i/NL,la1=la0+Math.PI/NL,lm=(la0+la1)/2,n=Math.max(4,Math.round(NC*Math.cos(lm)));
    for(j=0;j<n;j++){
      var id=i*97+j;
      facets.push({la0:la0,la1:la1,lm:lm,lo0:TAU*j/n,lo1:TAU*(j+1)/n,lom:TAU*(j+0.5)/n,
        jx:(hash(id)-0.5)*0.05,jy:(hash(id+0.5)-0.5)*0.05,h:hash(id+0.25)});
    }
  }
}

/* The ball hangs midway between the name and the portrait, so it covers neither. */
function ballSpot(){
  var h=document.getElementById('heroHeadline'),p=document.querySelector('.portrait');
  if(!h||!p)return Math.round(W*0.62);
  var r=document.createRange();r.selectNodeContents(h);
  return Math.round((r.getBoundingClientRect().right+p.getBoundingClientRect().left)/2);
}

function layout(){
  W=window.innerWidth;H=window.innerHeight;
  var wasSmall=small;small=W<=900;
  DPR=Math.min(window.devicePixelRatio||1,1.5);BDPR=Math.min(window.devicePixelRatio||1,2);
  FH=Math.round(clamp(H*0.11,52,112));
  if(small){BS=Math.round(clamp(W*0.2,64,96));BX=Math.round(W*0.42);BY=150;}
  else{BS=Math.round(clamp(Math.min(W,H)*0.16,92,150));BX=ballSpot();BY=Math.round(clamp(H*0.24,170,230));}
  BSZ=Math.round(BS*2.7);DW=Math.max(W,H)*0.46;
  html.style.setProperty('--disco-floor',FH+'px');
  cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);
  fsCv.width=Math.round(W*DPR);fsCv.height=Math.round(FH*DPR);
  beamCv.width=Math.max(1,Math.round(W*0.42));beamCv.height=Math.max(1,Math.round(H*0.42));
  hazePat=beamG.createPattern(TEX.haze,'repeat');
  ballCv.width=Math.round(BSZ*BDPR);ballCv.height=Math.round(BSZ*BDPR);
  ballCv.style.width=BSZ+'px';ballCv.style.height=BSZ+'px';ballCv.style.top=(BY-BSZ/2)+'px';
  ballWrap.style.left=(BX-BSZ/2)+'px';ballWrap.style.width=BSZ+'px';ballWrap.style.height=(BY+BSZ/2)+'px';
  rod.style.left=(BSZ/2)+'px';rod.style.height=(BY-BS/2-8)+'px';
  if(wasSmall!==small||!facets.length)buildFacets();
}

/* ───────────── drawing ───────────── */
function cone(x,y,ang,len,half,ci,alpha){
  var sc=beamCv.width/W,c=Math.cos(ang),s=Math.sin(ang),hh=len*Math.tan(half);
  beamG.setTransform(sc*c,sc*s,-sc*s,sc*c,sc*x,sc*y);
  beamG.globalAlpha=clamp(alpha,0,1);beamG.drawImage(TEX.beam[ci],0,-hh,len,hh*2);
}
function beamAngle(k,beat){return-FIX[k][1]*0.3+0.36*Math.sin(TAU*beat/16+k*1.9)+0.07*Math.sin(TAU*beat/8+k);}
/* beams live in their own low-resolution layer above the room (the browser scales it up),
   multiplied by drifting haze so they read as light in smoke */
function drawBeams(beat,time,K,kick){
  var bw=beamCv.width,bh=beamCv.height,L=Math.hypot(W,H)*1.05,k;
  beamG.setTransform(1,0,0,1,0,0);beamG.globalAlpha=1;beamG.globalCompositeOperation='source-over';beamG.clearRect(0,0,bw,bh);
  if(K.pin<0.01&&K.full<0.01)return;
  beamG.globalCompositeOperation='lighter';
  if(K.pin>0.01){var px=W*0.97,py=-30;cone(px,py,Math.atan2(BY-py,BX-px),Math.hypot(BX-px,BY-py)*1.3,0.05,5,0.6*K.pin);}
  if(K.full>0.01){
    var n=Math.floor(beat/16),fk=sstep(0,1.5,beat-n*16);
    for(k=0;k<FIX.length;k++){
      var a=beamAngle(k,beat),dir=Math.PI/2-a,x=FIX[k][0]*W,al=0.44*K.full*(0.94+0.06*kick);
      var cA=mod(n-1+k*2,5),cB=mod(n+k*2,5);
      if(fk<1&&cA!==cB)cone(x,-24,dir,L,0.105,cA,al*(1-fk));
      cone(x,-24,dir,L,0.105,cB,al*(cA===cB?1:fk));
    }
    for(k=0;k<2;k++){                                             /* two uplights from the floor corners */
      var up=0.42+0.2*Math.sin(TAU*beat/32+k*2.3),ux=k?W*0.985:W*0.015,ud=-Math.PI/2+(k?-up:up);
      cone(ux,H+20,ud,L*0.8,0.08,mod(n+3+k,5),0.26*K.full);
    }
  }
  beamG.globalCompositeOperation='destination-in';beamG.globalAlpha=1;
  var ts=small?0.55:0.9,ox=mod(time*9,256*ts),oy=mod(time*3.5,256*ts);
  beamG.setTransform(ts,0,0,ts,-ox,-oy);beamG.fillStyle=hazePat;beamG.fillRect(0,0,(bw+ox)/ts+2,(bh+oy)/ts+2);
  beamG.setTransform(1,0,0,1,0,0);beamG.globalCompositeOperation='source-over';
}
/* where facet f throws light from direction d onto the wall, at ball angle theta */
function reflectAt(f,theta,d,out){
  var la=f.lm+f.jy,lo=f.lom+f.jx+theta,cl=Math.cos(la),nx=cl*Math.sin(lo),ny=Math.sin(la),nz=cl*Math.cos(lo);
  var dn=d[0]*nx+d[1]*ny+d[2]*nz;if(dn>=0)return false;
  var rx=d[0]-2*dn*nx,ry=d[1]-2*dn*ny,rz=d[2]-2*dn*nz;if(rz>-0.1)return false;
  var k=DW/(-rz),x=BX+rx*k,y=BY-ry*k;
  if(x<-40||x>W+40||y<-40||y>H+40)return false;
  out[0]=x;out[1]=y;out[2]=-dn;out[3]=1/(-rz);return true;
}
function drawReflections(theta,beat,K){
  var n=Math.floor(beat/16),fk=sstep(0,1.5,beat-n*16),s0=1.9*clamp(BS/120,0.7,1.25),l,i;
  g.globalCompositeOperation='lighter';
  for(l=0;l<LIGHTS.length;l++){
    var amp=(l===0?K.pin:K.full)*LIGHTS[l].k;if(amp<0.01)continue;
    var d=LIGHTS[l].d,cA=l?mod(n-1+l*2,5):5,cB=l?mod(n+l*2,5):5,two=fk<1&&cA!==cB;
    for(i=0;i<facets.length;i++){
      var f=facets[i];
      if(!reflectAt(f,theta,d,o1))continue;
      if(!reflectAt(f,theta-0.0045,d,o0)){o0[0]=o1[0];o0[1]=o1[1];}
      var dx=o1[0]-o0[0],dy=o1[1]-o0[1],len=Math.hypot(dx,dy),s=s0*clamp(o1[3],1,2.4);
      var a=amp*Math.sqrt(o1[2])*clamp(1.7/o1[3],0.35,1),ca=len>0.01?dx/len:1,sa=len>0.01?dy/len:0;
      g.setTransform(DPR*ca,DPR*sa,-DPR*sa,DPR*ca,DPR*(o0[0]+o1[0])/2,DPR*(o0[1]+o1[1])/2);
      var hw=len/2+s*2.2,hh=s*2.2;
      if(two){g.globalAlpha=clamp(a*(1-fk),0,1);g.drawImage(TEX.spot[cA],-hw,-hh,hw*2,hh*2);}
      g.globalAlpha=clamp(two?a*fk:a,0,1);g.drawImage(TEX.spot[cB],-hw,-hh,hw*2,hh*2);
    }
  }
  g.setTransform(DPR,0,0,DPR,0,0);g.globalAlpha=1;
}
/* the dance floor: tiles change at most once per two beats, and the pattern every 16 beats */
function tileState(r,c,pp,out){
  var q=mod(Math.floor(pp/8),4),ci,lv,dd,ck;
  if(q===0){ci=mod(c+r+pp,5);lv=mod(c+r+pp,2)?0.5:1;}
  else if(q===1){ck=mod(c+r,2);ci=mod(pp+(ck?2:0),5);lv=mod(ck+pp,2)?0.42:1;}
  else if(q===2){dd=Math.round(Math.hypot(c-(COLS-1)/2,(r-(ROWS-1)/2)*1.6));ci=mod(dd+pp,5);lv=mod(dd+pp,2)?0.45:1;}
  else{ci=mod(Math.floor(c/2)+pp,5);lv=mod(c-pp*2,COLS)<3?1:0.45;}
  out[0]=ci;out[1]=lv;
}
function renderFloorTex(p,k){
  var r,c,sA=[0,0],sB=[0,0],T=FT;
  floorG.setTransform(1,0,0,1,0,0);floorG.globalCompositeOperation='source-over';floorG.globalAlpha=1;
  floorG.fillStyle='#08070e';floorG.fillRect(0,0,floorCv.width,floorCv.height);
  for(r=0;r<ROWS;r++)for(c=0;c<COLS;c++){
    tileState(r,c,p-1,sA);tileState(r,c,p,sB);
    var col=mix(PAL[sA[0]],PAL[sB[0]],k),lv=sA[1]+(sB[1]-sA[1])*k,x=c*T,y=r*T;
    var gr=floorG.createRadialGradient(x+T/2,y+T/2,T*0.04,x+T/2,y+T/2,T*0.75);
    gr.addColorStop(0,rgba(mix(col,[255,255,255],0.55),lv));
    gr.addColorStop(0.5,rgba(col,0.82*lv));
    gr.addColorStop(1,rgba(mix(col,[10,8,20],0.55),0.75*lv));
    floorG.fillStyle=gr;rrect(floorG,x+3,y+3,T-6,T-6,5);floorG.fill();
    floorG.strokeStyle=rgba([255,255,255],0.22*lv);floorG.lineWidth=1.2;
    floorG.beginPath();floorG.moveTo(x+4,y+T-5);floorG.lineTo(x+4,y+4);floorG.lineTo(x+T-5,y+4);floorG.stroke();
  }
}
function drawFloor(beat,K,kick){
  if(K.full<0.01)return;
  var p=Math.floor(beat/2),k=Math.round(sstep(0,0.4,beat-p*2)*6)/6,key=p+':'+k,i;
  var fresh=key!==floorKey;
  if(fresh){renderFloorTex(p,k);floorKey=key;}
  var top=H-FH,vy=top-FH*0.65,zF=(H-vy)/(top-vy),tw=floorCv.width,th=floorCv.height,fw=fsCv.width,fh=fsCv.height,sc=fh/FH,N=Math.max(24,fh);
  g.globalCompositeOperation='lighter';                            /* low fog above the floor, lit by it */
  var fog=g.createLinearGradient(0,top-FH*1.6,0,top+FH*0.2),fc=palAt(beat,2,0,0.4);
  fog.addColorStop(0,rgba(fc,0));fog.addColorStop(0.72,rgba(fc,0.1*K.full));fog.addColorStop(1,rgba(fc,0));
  g.fillStyle=fog;g.fillRect(0,top-FH*1.6,W,FH*1.8);
  g.globalCompositeOperation='source-over';
  var sh=g.createLinearGradient(0,top-FH*0.35,0,H);
  sh.addColorStop(0,'rgba(5,4,10,0)');sh.addColorStop(1,rgba([5,4,10],0.55*K.full));
  g.fillStyle=sh;g.fillRect(0,top-FH*0.35,W,FH*1.35);
  if(fresh){                                                       /* re-project only when the tiles change */
  fsG.setTransform(sc,0,0,sc,0,0);fsG.globalCompositeOperation='source-over';fsG.globalAlpha=1;fsG.clearRect(0,0,fw/sc,FH);
  for(i=0;i<N;i++){                                                /* perspective, one slice per pixel row */
    var y0=FH*i/N,y1=FH*(i+1)/N,z0=(H-vy)/(top+y0-vy),z1=(H-vy)/(top+y1-vy),zm=(z0+z1)/2;
    var v0=(1-(z0-1)/(zF-1))*th,v1=(1-(z1-1)/(zF-1))*th,w=W*1.55/zm;
    fsG.drawImage(floorCv,0,v0,tw,Math.max(0.5,v1-v0),W/2-w/2,y0,w,y1-y0+1);
  }
  fsG.setTransform(1,0,0,1,0,0);fsG.globalCompositeOperation='destination-in';  /* the far edge melts into the page */
  var fm=fsG.createLinearGradient(0,0,0,fh);fm.addColorStop(0,'rgba(0,0,0,0)');fm.addColorStop(0.1,'rgba(0,0,0,.04)');fm.addColorStop(0.6,'rgba(0,0,0,.74)');fm.addColorStop(1,'rgba(0,0,0,.92)');
  fsG.fillStyle=fm;fsG.fillRect(0,0,fw,fh);fsG.globalCompositeOperation='source-over';
  }
  g.globalAlpha=K.full*(0.93+0.07*kick);g.drawImage(fsCv,0,top,W,FH);
  /* light on the glossy floor: pools under the beams and the ball's reflection */
  g.globalCompositeOperation='lighter';
  var yf=H-FH*0.42,n=Math.floor(beat/16);
  for(i=0;i<FIX.length;i++){
    var a=beamAngle(i,beat),xh=FIX[i][0]*W+Math.tan(a)*(yf+24);
    if(xh<-200||xh>W+200)continue;
    g.globalAlpha=0.3*K.full;g.drawImage(TEX.glow[mod(n+i*2,5)],xh-150,yf-26,300,52);
  }
  g.globalAlpha=0.22*Math.max(K.pin,K.full);g.drawImage(TEX.glow[5],BX-45,top-FH*0.1,90,FH*1.2);
  g.globalAlpha=1;g.globalCompositeOperation='source-over';
}
/* glitter falls on the drop; drawn in the canvas, so no DOM is left behind */
function spawnGlitter(){
  glitter=[];
  var n=Math.round(clamp(W/10,40,140));
  for(var i=0;i<n;i++)glitter.push({x:Math.random()*W,y:-10-Math.random()*H*0.2,vy:110+Math.random()*150,vx:(Math.random()-0.5)*40,
    d:Math.random()*0.8,ph:Math.random()*TAU,w:3+Math.random()*3.5,h:6+Math.random()*5,rs:2+Math.random()*5,
    c:Math.random()<0.4?[255,246,230]:PAL[Math.random()*5|0],t:0});
}
function drawGlitter(dt){
  if(!glitter.length)return;
  var keep=[],i,p;
  g.globalCompositeOperation='source-over';
  for(i=0;i<glitter.length;i++){
    p=glitter[i];p.t+=dt;
    if(p.t<p.d){keep.push(p);continue;}
    p.y+=p.vy*dt;p.x+=(p.vx+Math.sin(p.t*2+p.ph)*28)*dt;
    if(p.y>H+20)continue;
    keep.push(p);
    var flip=Math.cos(p.t*p.rs+p.ph);                              /* foil catches the light as it turns */
    g.setTransform(DPR,0,0,DPR,DPR*p.x,DPR*p.y);g.rotate(p.ph+p.t*0.8);g.scale(flip,1);
    g.fillStyle=rgba(mix(p.c,[255,255,255],0.35*Math.abs(flip)),0.55+0.4*Math.abs(flip));g.fillRect(-p.w/2,-p.h/2,p.w,p.h);
  }
  g.setTransform(DPR,0,0,DPR,0,0);
  glitter=keep;
}
function drawRoom(beat,theta,time,kick,K,dt){
  g.setTransform(DPR,0,0,DPR,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,W,H);
  if(K.dim>0.003){g.fillStyle=rgba([4,3,9],K.dim);g.fillRect(0,0,W,H);}
  if(K.full>0.003){
    var wash=palAt(beat,8,3,1.5),gr=g.createRadialGradient(BX,BY,0,BX,BY,Math.max(W,H)*0.8);
    gr.addColorStop(0,rgba(wash,0.07*K.full));gr.addColorStop(1,rgba(wash,0));
    g.fillStyle=gr;g.fillRect(0,0,W,H);
  }
  drawBeams(beat,time,K,kick);
  drawReflections(theta,beat,K);
  drawFloor(beat,K,kick);
  drawGlitter(dt);
}
/* the mirror ball: every facet shows what it reflects of the room and the lights */
function drawBall(theta,beat,kick,K){
  var S=BSZ,cx=S/2,cy=S/2,R=BS/2,i,l,f,glints=[],lit=Math.max(K.pin,K.full);
  bg.setTransform(BDPR,0,0,BDPR,0,0);bg.globalCompositeOperation='source-over';bg.globalAlpha=1;bg.clearRect(0,0,S,S);
  bg.globalCompositeOperation='lighter';
  var n=Math.floor(beat/4),hk=sstep(0,1,beat-n*4),ha=(0.18+0.22*kick*K.full)*lit;
  if(K.full>0.01){
    bg.globalAlpha=clamp(ha*(1-hk)*K.full,0,1);bg.drawImage(TEX.glow[mod(n-1,5)],cx-R*2.2,cy-R*2.2,R*4.4,R*4.4);
    bg.globalAlpha=clamp(ha*hk*K.full,0,1);bg.drawImage(TEX.glow[mod(n,5)],cx-R*2.2,cy-R*2.2,R*4.4,R*4.4);
  }
  bg.globalAlpha=clamp(0.16*K.pin*(1-K.full*0.5),0,1);bg.drawImage(TEX.glow[5],cx-R*2,cy-R*2,R*4,R*4);
  bg.globalCompositeOperation='source-over';bg.globalAlpha=1;
  bg.fillStyle='#0c0b14';bg.beginPath();bg.arc(cx,cy,R,0,TAU);bg.fill();
  var amps=[K.pin*1.15,K.full*0.9,K.full*0.8],lcol=[WARM,palAt(beat,16,2,1.5),palAt(beat,16,4,1.5)];
  for(i=0;i<facets.length;i++){
    f=facets[i];
    var lo=f.lom+theta,cl=Math.cos(f.lm),cz=cl*Math.cos(lo);
    if(cz<=0.02)continue;
    var la=f.lm+f.jy,lj=lo+f.jx,cj=Math.cos(la),nx=cj*Math.sin(lj),ny=Math.sin(la),nz=cj*Math.cos(lj);
    var rx=2*nz*nx,ry=2*nz*ny,rz=2*nz*nz-1,col;                    /* what the viewer sees in this mirror */
    var az=Math.atan2(rx,rz);
    if(ry>0.22)col=mix([34,31,50],[62,56,88],clamp((ry-0.22)*1.6,0,1));
    else if(ry>-0.22){var wc=PAL[mod(Math.floor(az*1.6+beat/4),5)];col=mix([40,36,58],mix(wc,[255,255,255],0.2),0.42*K.full);}
    else{var fc=PAL[mod(Math.floor(az*2.5+beat/2),5)];col=mix([28,25,42],fc,clamp((-ry-0.22)*1.8,0,1)*0.72*K.full);}
    col=mix(col,[40,36,58],0.3*(1-K.full));
    var spark=0;
    for(l=0;l<3;l++){
      if(amps[l]<0.01)continue;
      var d=LIGHTS[l].d,sp=-(rx*d[0]+ry*d[1]+rz*d[2]);if(sp<=0)continue;
      var sh=Math.pow(sp,8)*0.3*amps[l],sk=Math.pow(sp,90)*amps[l];
      col=[col[0]+lcol[l][0]*(sh+sk*1.6),col[1]+lcol[l][1]*(sh+sk*1.6),col[2]+lcol[l][2]*(sh+sk*1.6)];
      if(sk>spark)spark=sk;
    }
    var sh2=(0.82+0.36*f.h)*(0.45+0.55*Math.sqrt(cz));
    bg.fillStyle=rgba([col[0]*sh2,col[1]*sh2,col[2]*sh2],1);
    var q=[[f.la0,f.lo0],[f.la0,f.lo1],[f.la1,f.lo1],[f.la1,f.lo0]],px=0,py=0,pts=[];
    for(var v=0;v<4;v++){var X=cx+R*Math.cos(q[v][0])*Math.sin(q[v][1]+theta),Y=cy-R*Math.sin(q[v][0]);pts.push(X,Y);px+=X;py+=Y;}
    px/=4;py/=4;
    bg.beginPath();
    for(v=0;v<4;v++){var ex=px+(pts[v*2]-px)*0.84,ey=py+(pts[v*2+1]-py)*0.84;if(v)bg.lineTo(ex,ey);else bg.moveTo(ex,ey);}
    bg.closePath();bg.fill();
    if(spark>0.35)glints.push([px,py,spark]);
  }
  bg.save();bg.beginPath();bg.arc(cx,cy,R,0,TAU);bg.clip();               /* the sphere: shade toward the edge */
  var gr=bg.createRadialGradient(cx-R*0.3,cy-R*0.35,R*0.1,cx,cy,R*1.05);
  gr.addColorStop(0,'rgba(255,255,255,.07)');gr.addColorStop(0.6,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.55)');
  bg.fillStyle=gr;bg.fillRect(cx-R,cy-R,R*2,R*2);bg.restore();
  bg.strokeStyle='rgba(255,255,255,.12)';bg.lineWidth=1;bg.beginPath();bg.arc(cx,cy,R-0.5,Math.PI*1.05,Math.PI*1.6);bg.stroke();
  var mg=bg.createLinearGradient(cx-8,0,cx+8,0);                     /* the motor cap */
  mg.addColorStop(0,'#24222c');mg.addColorStop(0.45,'#bdbac9');mg.addColorStop(0.7,'#5d5a6b');mg.addColorStop(1,'#1e1c25');
  bg.fillStyle=mg;rrect(bg,cx-8,cy-R-9,16,11,2.5);bg.fill();
  glints.sort(function(a,b){return b[2]-a[2];});
  bg.globalCompositeOperation='lighter';
  for(i=0;i<Math.min(7,glints.length);i++){
    var gl=glints[i],len=R*(0.7+0.9*gl[2]),al=clamp(gl[2]*lit,0,1);
    for(var r=0;r<4;r++){
      var ang=r*Math.PI/4,lr=r%2?len*0.4:len;
      bg.setTransform(BDPR*Math.cos(ang),BDPR*Math.sin(ang),-BDPR*Math.sin(ang),BDPR*Math.cos(ang),BDPR*gl[0],BDPR*gl[1]);
      bg.globalAlpha=al*(r%2?0.55:0.9);bg.drawImage(TEX.ray,-lr,-2,lr*2,4);
    }
    bg.setTransform(BDPR,0,0,BDPR,0,0);bg.globalAlpha=al;bg.drawImage(TEX.spot[5],gl[0]-7,gl[1]-7,14,14);
  }
  bg.globalAlpha=1;bg.globalCompositeOperation='source-over';
}
function drawEq(){
  if(!eqG)return;
  var data=null,i,bins=[1,3,8,20,45];
  if(audible()&&A.eng.an){if(!A.buf)A.buf=new Uint8Array(A.eng.an.frequencyBinCount);A.eng.an.getByteFrequencyData(A.buf);data=A.buf;}
  var ed=eqCv.width/28;
  eqG.setTransform(ed,0,0,ed,0,0);eqG.clearRect(0,0,28,16);eqG.fillStyle='rgba(241,238,248,.88)';
  for(i=0;i<5;i++){
    var v=data?Math.pow(data[bins[i]]/255,1.6):0;eqLv[i]+=(v-eqLv[i])*0.35;
    var bh=2+eqLv[i]*13;rrect(eqG,i*5.7+0.6,15-bh,3.4,bh,1.4);eqG.fill();
  }
}

function roomK(beat,now){
  var out=leaving?clamp(1-(now-outT)/850,0,1):1;
  return{dim:0.55*clamp(sstep(-PRE,-PRE+0.9,beat)-sstep(-0.1,0.6,beat),0,1)*out,
         pin:sstep(-2.7,-1.9,beat)*out,full:sstep(-0.15,0.7,beat)*out};
}
function render(now){
  var dt=Math.min(0.1,Math.max(0,(now-lastT)/1000));lastT=now;
  var beat=beatNow(),K=roomK(beat,now),time=(now-tSpin)/1000,theta=time*SPIN;
  var kick=beat>=0?Math.exp(-(beat-Math.floor(beat))*5):0;
  if(!dropped&&beat>=0&&!leaving){dropped=true;spawnGlitter();}
  drawRoom(beat,theta,time,kick,K,dt);
  drawBall(theta,beat,kick,K);
  drawEq();
  hang.style.transform='rotate('+(0.9*Math.sin(time*1.05)).toFixed(3)+'deg)';
  if(!leaving&&beat>=0&&html.getAttribute('data-disco')==='intro'){html.setAttribute('data-disco','party');resyncT=now+60;}
  if(now>=resyncT){resyncT=now+2000;resync(beat);}
}
function frame(now){raf=requestAnimationFrame(frame);render(now);}
/* CSS sway follows the beat clock, also after the tab has slept */
function resync(beat){
  if(reduce||!document.getAnimations||html.getAttribute('data-disco')!=='party')return;
  var ms=mod(beat,2)*BEAT*1000;
  document.getAnimations().forEach(function(an){if(an.animationName==='discoSway'||an.animationName==='discoSwayR')an.currentTime=ms;});
}
function drawStill(){
  var K={dim:0,pin:1,full:1};
  drawRoom(0.6,0.35,1,0,K,0);drawBall(0.35,0.6,0,K);drawEq();
}

function onKey(e){
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  var tg=e.target,tn=tg&&tg.tagName;
  if(tn==='INPUT'||tn==='TEXTAREA'||tn==='SELECT'||(tg&&tg.isContentEditable))return;
  if(e.key==='Escape'){
    var pop=document.getElementById('eggPop');
    if((pop&&!pop.hidden)||document.querySelector('dialog[open]'))return;
    stop();
  }else if((e.key==='m'||e.key==='M')&&!e.repeat)toggleSound();
}
function onResize(){if(!on)return;layout();floorKey='';if(reduce)drawStill();}
function onVis(){
  if(!A)return;
  if(document.hidden){if(A.ctx.state==='running'){A.ctx.suspend();A.stale=A.live;}}
  else if(wantSound&&on&&!leaving)soundOn();
}

function start(ctx){
  if(on){if(ctx){try{ctx.close();}catch(e){}}return;}
  on=true;leaving=false;wantSound=false;dropped=false;A=null;glitter=[];floorKey='';
  reduce=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  if(!document.getElementById('discoStyle')){var st=document.createElement('style');st.id='discoStyle';st.textContent=CSS;document.head.appendChild(st);}
  if(!TEX)buildTextures();
  html.style.setProperty('--disco-beat',BEAT.toFixed(5)+'s');
  html.setAttribute('data-disco',reduce?'still':'intro');

  var w=words();
  root=document.createElement('div');root.id='discoRoom';root.setAttribute('aria-hidden','true');
  cv=document.createElement('canvas');root.appendChild(cv);g=cv.getContext('2d');
  beamCv=mkCanvas(2,2);root.appendChild(beamCv);beamG=beamCv.getContext('2d');
  vig=document.createElement('div');vig.className='disco-vig';root.appendChild(vig);
  floorCv=mkCanvas(COLS*FT,ROWS*FT);floorG=floorCv.getContext('2d');
  fsCv=mkCanvas(2,2);fsG=fsCv.getContext('2d');
  ballWrap=document.createElement('div');ballWrap.id='discoBall';ballWrap.setAttribute('aria-hidden','true');
  hang=document.createElement('div');hang.className='disco-hang';
  rod=document.createElement('div');rod.className='disco-rod';
  ballCv=document.createElement('canvas');bg=ballCv.getContext('2d');
  hang.appendChild(rod);hang.appendChild(ballCv);ballWrap.appendChild(hang);
  pill=document.createElement('div');pill.id='discoPill';pill.setAttribute('role','group');pill.setAttribute('aria-label',w.room);
  pill.innerHTML='<span class="disco-mini" aria-hidden="true"></span><span class="disco-title">Disco Valiant</span>';
  eqCv=document.createElement('canvas');eqCv.className='disco-eq';eqCv.setAttribute('aria-hidden','true');
  eqCv.width=Math.round(28*BDPRnow());eqCv.height=Math.round(16*BDPRnow());eqG=eqCv.getContext('2d');
  sndBtn=document.createElement('button');sndBtn.type='button';
  sndBtn.addEventListener('click',function(ev){ev.stopPropagation();toggleSound();});
  var cls=document.createElement('button');cls.type='button';cls.innerHTML=ICON.close;cls.setAttribute('aria-label',w.close);cls.title=w.close;
  cls.addEventListener('click',function(ev){ev.stopPropagation();stop();});
  pill.appendChild(eqCv);pill.appendChild(sndBtn);pill.appendChild(cls);
  document.body.appendChild(root);document.body.appendChild(ballWrap);document.body.appendChild(pill);
  layout();updatePill();

  document.addEventListener('keydown',onKey);
  window.addEventListener('resize',onResize);
  document.addEventListener('visibilitychange',onVis);

  t0=performance.now();tSpin=t0;lastT=t0;b0=reduce?0:-PRE;resyncT=t0+1e9;
  if(reduce){
    drawStill();pill.style.opacity='1';vig.style.opacity='1';
  }else{
    ballWrap.style.transition='none';ballWrap.style.transform='translateY('+(-(BY+BSZ/2+20))+'px)';
    void ballWrap.offsetWidth;ballWrap.style.transition='';
    requestAnimationFrame(function(){if(!ballWrap)return;ballWrap.style.transform='translateY(0)';pill.style.opacity='1';vig.style.opacity='1';});
    raf=requestAnimationFrame(frame);
  }
  /* Sound only with a context made inside the key press (see visDisco in index.html):
     a page opened at #disco gets the button instead, and reduced motion starts silent. */
  if(ctx){audioBuild(ctx);if(!reduce)soundOn();}
}
function BDPRnow(){return Math.min(window.devicePixelRatio||1,2);}

function stop(){
  if(!on||leaving)return;
  leaving=true;outT=performance.now();
  html.setAttribute('data-disco','out');
  if(ballWrap){ballWrap.style.transition='transform .9s cubic-bezier(.5,0,.75,0)';ballWrap.style.transform='translateY('+(-(BY+BSZ/2+20))+'px)';}
  if(pill)pill.style.opacity='0';
  if(vig)vig.style.opacity='0';
  if(reduce&&root)root.style.opacity='0';
  if(A){
    try{
      var c=A.ctx,n=c.currentTime,f=A.eng.lp.frequency,m=A.master.gain;
      f.cancelScheduledValues(n);f.setValueAtTime(f.value,n);f.exponentialRampToValueAtTime(300,n+0.8);
      m.cancelScheduledValues(n);m.setValueAtTime(m.value,n);m.linearRampToValueAtTime(0,n+0.9);
    }catch(e){}
  }
  teardownT=setTimeout(teardown,1000);
}
function teardown(){
  cancelAnimationFrame(raf);raf=0;clearTimeout(teardownT);
  if(A){clearInterval(A.timer);A.live=false;try{A.ctx.close();}catch(e){}A=null;}
  [root,ballWrap,pill].forEach(function(el){if(el&&el.parentNode)el.parentNode.removeChild(el);});
  root=cv=g=vig=ballWrap=hang=rod=ballCv=bg=pill=sndBtn=eqCv=eqG=null;
  beamCv=beamG=hazePat=floorCv=floorG=fsCv=fsG=null;glitter=[];
  document.removeEventListener('keydown',onKey);
  window.removeEventListener('resize',onResize);
  document.removeEventListener('visibilitychange',onVis);
  html.removeAttribute('data-disco');html.style.removeProperty('--disco-floor');
  if(location.hash==='#disco'){try{history.replaceState(null,'',location.pathname+location.search);}catch(e){}}
  on=false;leaving=false;wantSound=false;
}

window.discoEgg={
  toggle:function(ctx){if(on){if(ctx){try{ctx.close();}catch(e){}}stop();}else start(ctx);},
  on:function(){return on;},
  stop:stop,
  /* test hook: the loop rendered offline, for level checks; sweep adds the opening riser */
  _render:function(seconds,sweep){
    var sr=44100,len=Math.ceil(sr*seconds),C=window.OfflineAudioContext||window.webkitOfflineAudioContext;
    var oc=new C(2,len,sr),mg=oc.createGain();mg.gain.value=VOL;mg.connect(oc.destination);
    var e=Engine(oc,mg),s=0,t1=sweep?PRE*BEAT:0.05;
    if(sweep){e.riser(0.02,t1);e.crash(t1);}
    for(var t=t1;t<seconds;t+=STEP)e.step(s++,t);
    return oc.startRendering();
  }
};
})();
