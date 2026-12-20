/* ═══ DISCO EGG · egg no. 8 (2026-12-20) ═══
   Trigger: type «disco» on the front page (desktop), or open evers.no/#disco (phones too).
   The egg hunt counts it through the data-disco attribute on <html>.
   Everything is drawn and composed in code: no images, no audio files, no libraries and no
   licensed music. M toggles the sound, Esc or ✕ ends the party, and «disco» again ends it too.
   Photosensitivity (WCAG 2.3.1): nothing strobes. Colours cross-fade, a floor tile changes at
   most once per two beats (about 1 Hz) and no saturated red is used.
   Reduced motion: a still room, and sound only when asked for.
   Test hook: discoEgg._render(seconds) renders the beat offline and resolves an AudioBuffer. */
(function(){
'use strict';
if(window.discoEgg)return;

var BPM=122,BEAT=60/BPM,STEP=BEAT/4,TAU=Math.PI*2,VOL=0.55;
/* cyan, magenta, amber, violet, blue: no saturated red, and status is never carried by colour */
var PAL=[[64,224,255],[255,92,214],[255,184,64],[150,118,255],[80,150,255]];

function clamp(v,a,b){return v<a?a:v>b?b:v;}
function sstep(a,b,v){var k=clamp((v-a)/(b-a),0,1);return k*k*(3-2*k);}
function mix(a,b,k){return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];}
function rgba(c,a){return'rgba('+(clamp(c[0],0,255)|0)+','+(clamp(c[1],0,255)|0)+','+(clamp(c[2],0,255)|0)+','+Math.round(clamp(a,0,1)*1000)/1000+')';}
function hash(i){var x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);}
function mod(n,m){return((n%m)+m)%m;}
/* palette colour that steps every `period` beats and cross-fades over `fade` beats */
function palAt(beat,period,offset,fade){
  var n=Math.floor(beat/period),k=sstep(0,fade,beat-n*period);
  return mix(PAL[mod(n-1+offset,5)],PAL[mod(n+offset,5)],k);
}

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
  function crash(t){
    var n=noiseSrc(t,1.7),f=ctx.createBiquadFilter(),g=ctx.createGain();
    f.type='highpass';f.frequency.value=3800;
    g.gain.setValueAtTime(0.06,t);g.gain.exponentialRampToValueAtTime(0.001,t+1.6);
    n.connect(f);f.connect(g);g.connect(drums);send(g,0.6);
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
  return{step:step,lp:lp};
}

/* ───────────── live audio ───────────── */
var A=null;   /* {ctx, eng, master, timer, step, start, live, stale}; stale = clock paused while the room went on */
function audioBuild(ctx){
  var master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
  A={ctx:ctx,eng:Engine(ctx,master),master:master,timer:0,step:0,start:0,live:false,stale:false};
}
function lat(){return A.ctx.outputLatency||A.ctx.baseLatency||0;}
function seqTick(){
  if(!A||!A.live||A.stale)return;
  var now=A.ctx.currentTime,t=A.start+A.step*STEP;
  while(t<now-0.02){A.step++;t=A.start+A.step*STEP;}            /* throttled tab: skip, never pile up */
  while(t<now+0.15){A.eng.step(A.step,t);A.step++;t=A.start+A.step*STEP;}
}
/* Start on the next beat of the room's clock, so sound and light stay in step. */
function seqStart(){
  var ctx=A.ctx,vb=perfBeat(),L=lat(),b=Math.ceil(vb+0.001);
  if((b-vb)*BEAT<L+0.06)b+=1;
  A.start=ctx.currentTime-L-vb*BEAT;A.step=Math.max(0,b)*4;A.live=true;
  var t1=A.start+Math.max(0,b)*BEAT,f=A.eng.lp.frequency;      /* filter opens like a door to the dance floor */
  f.cancelScheduledValues(0);f.setValueAtTime(420,ctx.currentTime);f.setValueAtTime(420,t1);
  f.exponentialRampToValueAtTime(18000,t1+BEAT*(b<=0?8:2));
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
var on=false,leaving=false,reduce=false,wantSound=false;
var root=null,cv=null,g=null,ballWrap=null,hang=null,ballCv=null,bg=null,pill=null,sndBtn=null;
var W=0,H=0,DPR=1,BX=0,BY=0,BS=0,FH=0,dots=[],sprites=[],glitter=[];
var t0=0,b0=0,tSpin=0,lastT=0,lightsLv=0,raf=0,resyncT=0,teardownT=0;
var LX=-0.45,LY=0.62,LZ=0.64;                                    /* key light, upper left in front */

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
'html[data-disco] #heroHeadline{background:linear-gradient(100deg,#40e0ff 0%,#ff5cd6 25%,#ffb840 50%,#9676ff 75%,#40e0ff 100%);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent;animation:discoShine calc(var(--disco-beat) * 16) linear infinite}',
'html[data-disco] .portrait{animation:discoGlow calc(var(--disco-beat) * 24) linear infinite}',
'html[data-disco] .portrait img{filter:brightness(.9)}',
'@keyframes discoShine{to{background-position:200% 0}}',
'@keyframes discoGlow{0%,100%{box-shadow:0 0 70px 4px rgba(64,224,255,.32)}33%{box-shadow:0 0 70px 4px rgba(255,92,214,.32)}66%{box-shadow:0 0 70px 4px rgba(255,184,64,.28)}}',
/* the page dances: dip on the beat, sway across two beats. Rows tilt less than cards. */
'html[data-disco="party"] :is(.proj>li,.tl>li,.kt .row,.prose>article){--disco-tilt:.3deg}',
'html[data-disco="party"] :is(.pers>article,.vid,.bk-book,.portrait){--disco-tilt:1.1deg}',
'html[data-disco="party"] :is(.proj>li,.tl>li,.kt .row,.prose>article,.pers>article,.vid,.bk-book,.portrait){animation-name:discoSway;animation-duration:calc(var(--disco-beat) * 2);animation-timing-function:ease-in-out;animation-iteration-count:infinite;transform-origin:50% 100%}',
'html[data-disco="party"] :is(.proj>li,.tl>li,.kt .row,.prose>article,.pers>article,.vid,.bk-book):nth-child(even){animation-name:discoSwayR}',
'html[data-disco="party"] .portrait{animation-name:discoSway,discoGlow;animation-duration:calc(var(--disco-beat) * 2),calc(var(--disco-beat) * 24);animation-timing-function:ease-in-out,linear}',
'@keyframes discoSway{0%,100%{transform:translateY(2px) rotate(calc(var(--disco-tilt) * -1))}25%,75%{transform:translateY(-3px) rotate(0deg)}50%{transform:translateY(2px) rotate(var(--disco-tilt))}}',
'@keyframes discoSwayR{0%,100%{transform:translateY(2px) rotate(var(--disco-tilt))}25%,75%{transform:translateY(-3px) rotate(0deg)}50%{transform:translateY(2px) rotate(calc(var(--disco-tilt) * -1))}}',
'#discoRoom{position:fixed;inset:0;z-index:35;pointer-events:none;opacity:1;transition:opacity .9s ease}',
'#discoRoom canvas{position:absolute;inset:0;width:100%;height:100%;display:block}',
'#discoBall{position:fixed;top:0;z-index:36;pointer-events:none;transition:transform 1.3s cubic-bezier(.25,1.3,.45,1)}',
'#discoBall .disco-hang{position:absolute;inset:0;transform-origin:50% 0}',
'#discoBall .disco-string{position:absolute;top:0;width:2px;margin-left:-1px;background:linear-gradient(#5a5868,#9b98ab)}',
'#discoBall canvas{position:absolute;left:0}',
'#discoPill{position:fixed;left:50%;bottom:calc(var(--disco-floor,96px) + 14px);transform:translateX(-50%);z-index:46;display:flex;align-items:center;gap:2px;padding:4px 5px 4px 13px;border-radius:999px;background:rgba(14,11,26,.86);border:1px solid rgba(255,255,255,.18);color:#f1eef8;font:500 14px/1 var(--font-sans,system-ui,sans-serif);box-shadow:0 8px 28px rgba(0,0,0,.4);opacity:0;transition:opacity .5s ease;-webkit-user-select:none;user-select:none}',
'#discoPill .disco-name{display:flex;align-items:center;gap:8px;margin-right:6px;letter-spacing:.02em}',
'#discoPill .disco-mini{width:15px;height:15px;border-radius:50%;background:radial-gradient(circle at 34% 30%,#fff 0 9%,transparent 11%),repeating-linear-gradient(0deg,rgba(20,18,30,.55) 0 1px,transparent 1px 3.5px),repeating-linear-gradient(90deg,rgba(20,18,30,.55) 0 1px,transparent 1px 3.5px),radial-gradient(circle at 40% 35%,#f4f4f8,#9a98ad 65%,#4a4858)}',
'#discoPill button{width:36px;height:36px;border-radius:50%;border:0;padding:0;background:transparent;color:inherit;cursor:pointer;display:flex;align-items:center;justify-content:center}',
'#discoPill button:hover{background:rgba(255,255,255,.12)}',
'#discoPill button:focus-visible{outline:2px solid #40e0ff;outline-offset:1px}',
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

function makeSprite(c){
  var s=document.createElement('canvas');s.width=s.height=48;
  var x=s.getContext('2d'),gr=x.createRadialGradient(24,24,0,24,24,24);
  gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(0.16,rgba(mix(c,[255,255,255],0.55),0.95));
  gr.addColorStop(0.42,rgba(c,0.32));gr.addColorStop(1,rgba(c,0));
  x.fillStyle=gr;x.fillRect(0,0,48,48);return s;
}
function layout(){
  W=window.innerWidth;H=window.innerHeight;DPR=Math.min(window.devicePixelRatio||1,1.5);
  FH=Math.round(clamp(H*0.1,48,104));
  BS=Math.round(clamp(Math.min(W,H)*0.12,64,116));
  BX=Math.round(W>900?W*0.62:W*0.42);BY=Math.round(W>900?clamp(H*0.22,140,210):140);
  html.style.setProperty('--disco-floor',FH+'px');
  cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);
  var S=Math.round(BS*1.9);
  ballCv.width=Math.round(S*DPR);ballCv.height=Math.round(S*DPR);
  ballCv.style.width=S+'px';ballCv.style.height=S+'px';ballCv.style.top=(BY-S/2)+'px';
  ballWrap.style.left=(BX-S/2)+'px';ballWrap.style.width=S+'px';ballWrap.style.height=(BY+S/2)+'px';
  var str=ballWrap.querySelector('.disco-string');str.style.left=(S/2)+'px';str.style.height=(BY-BS/2+2)+'px';
  dots=[];
  var n=Math.round(clamp(W*H/5000,110,320)),D=W*0.42;
  for(var i=0;i<n;i++){
    var yv=-0.08*H+Math.random()*1.1*H;
    dots.push({a:Math.random()*TAU,p:Math.atan((yv-BY)/D),r:1.4+Math.pow(Math.random(),2)*3.6,
      c:Math.random()<0.35?5:(Math.random()*5|0),ph:Math.random()*TAU,al:0.5+Math.random()*0.45});
  }
}

/* reflections from the ball, projected onto a flat wall: they slide sideways and stretch at the edges */
function drawDots(theta,time,lights){
  var D=W*0.42,i,d,a,ca,x,y,s;
  g.globalCompositeOperation='lighter';
  for(i=0;i<dots.length;i++){
    d=dots[i];a=mod(d.a+theta,TAU)-Math.PI;
    if(Math.abs(a)>1.2)continue;
    ca=Math.cos(a);x=BX+D*Math.tan(a);y=BY+D*Math.tan(d.p)/ca;
    if(x<-30||x>W+30||y<-30||y>H+30)continue;
    s=d.r*Math.min(1.8,1/ca)*3.2;
    g.globalAlpha=clamp(d.al*(0.8+0.2*Math.sin(d.ph+time*1.3))*lights*sstep(1.2,0.95,Math.abs(a)),0,1);
    g.drawImage(sprites[d.c],x-s,y-s,s*2,s*2);
  }
  g.globalAlpha=1;
}
function drawBeams(beat,lights){
  var SRC=[[0.03,-1],[0.2,-1],[0.8,1],[0.97,1]],L=Math.hypot(W,H)*1.1,k,sx,sy,ang,hw,c,gr,ex,ey,pass;
  g.globalCompositeOperation='lighter';
  for(k=0;k<SRC.length;k++){
    sx=SRC[k][0]*W;sy=-12;
    ang=-SRC[k][1]*0.4+0.42*Math.sin(TAU*beat/16+k*1.7);
    c=palAt(beat+k*0.5,4,k*2,0.6);
    ex=sx+Math.sin(ang)*L;ey=sy+Math.cos(ang)*L;
    for(pass=0;pass<2;pass++){
      hw=pass?0.032:0.075;
      gr=g.createLinearGradient(sx,sy,ex,ey);
      gr.addColorStop(0,rgba(c,(pass?0.16:0.2)*lights));gr.addColorStop(0.55,rgba(c,(pass?0.05:0.06)*lights));gr.addColorStop(1,rgba(c,0));
      g.fillStyle=gr;g.beginPath();g.moveTo(sx,sy);
      g.lineTo(sx+Math.sin(ang-hw)*L,sy+Math.cos(ang-hw)*L);g.lineTo(sx+Math.sin(ang+hw)*L,sy+Math.cos(ang+hw)*L);
      g.closePath();g.fill();
    }
  }
}
function drawFloor(beat,kick,lights){
  var top=H-FH,vy=top-FH*2.2,vx=W/2,span=H-vy,zt=span/(H-vy-FH),COLS=14,ROWS=5,TW=W*1.7/COLS;
  var p=Math.floor(beat/2),k=sstep(0,0.35,beat-p*2),r,j;
  g.globalCompositeOperation='source-over';
  var shade=g.createLinearGradient(0,top-FH*0.3,0,H);
  shade.addColorStop(0,'rgba(8,7,15,0)');shade.addColorStop(1,rgba([8,7,15],0.25*lights));
  g.fillStyle=shade;g.fillRect(0,top-FH*0.3,W,FH*1.3);
  g.globalCompositeOperation='lighter';
  for(r=0;r<ROWS;r++){
    var z0=1+(zt-1)*r/ROWS,z1=1+(zt-1)*(r+1)/ROWS,ya=vy+span/z0,yb=vy+span/z1,fa=(ya-vy)/span,fb=(yb-vy)/span;
    for(j=0;j<COLS;j++){
      var xa=(j-COLS/2)*TW,xb=xa+TW;
      var q=[[vx+xa*fa,ya],[vx+xb*fa,ya],[vx+xb*fb,yb],[vx+xa*fb,yb]];
      var mx=(q[0][0]+q[1][0]+q[2][0]+q[3][0])/4,my=(ya+yb)/2;
      var c=mix(PAL[mod(j+r*2+(p-1)*3,5)],PAL[mod(j+r*2+p*3,5)],k);
      g.fillStyle=rgba(c,(0.27-0.03*r)*lights*((j+r)%2?0.5:1)*(0.9+0.1*kick)*(r===ROWS-1?0.55:1));
      g.beginPath();
      for(var v=0;v<4;v++){var px=mx+(q[v][0]-mx)*0.94,py=my+(q[v][1]-my)*0.9;if(v)g.lineTo(px,py);else g.moveTo(px,py);}
      g.closePath();g.fill();
    }
  }
}
/* opening glitter, drawn in the canvas (no DOM nodes left behind) */
function spawnGlitter(){
  glitter=[];
  var n=Math.round(clamp(W/9,50,160));
  for(var i=0;i<n;i++)glitter.push({x:Math.random()*W,y:-10-Math.random()*H*0.25,vy:110+Math.random()*150,vx:(Math.random()-0.5)*40,
    d:0.5+Math.random()*1.6,ph:Math.random()*TAU,w:3+Math.random()*4,h:6+Math.random()*6,rs:2+Math.random()*5,
    c:Math.random()<0.3?[255,255,255]:PAL[Math.random()*5|0]});
}
function drawGlitter(dt,age){
  if(!glitter.length)return;
  var keep=[],i,p;
  g.globalCompositeOperation='source-over';
  for(i=0;i<glitter.length;i++){
    p=glitter[i];
    if(age<p.d){keep.push(p);continue;}
    p.y+=p.vy*dt;p.x+=(p.vx+Math.sin(age*2+p.ph)*28)*dt;
    if(p.y>H+20)continue;
    keep.push(p);
    g.save();g.translate(p.x,p.y);g.rotate(p.ph+age*0.8);g.scale(Math.cos(age*p.rs+p.ph),1);
    g.fillStyle=rgba(p.c,0.9);g.fillRect(-p.w/2,-p.h/2,p.w,p.h);g.restore();
  }
  glitter=keep;
}
function drawRoom(beat,theta,time,kick,lights){
  g.setTransform(DPR,0,0,DPR,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);
  if(lights<0.004)return;
  var wash=palAt(beat,8,3,1.5),gr=g.createRadialGradient(BX,BY,0,BX,BY,Math.max(W,H)*0.8);
  gr.addColorStop(0,rgba(wash,0.07*lights));gr.addColorStop(1,rgba(wash,0));
  g.fillStyle=gr;g.fillRect(0,0,W,H);
  drawBeams(beat,lights);
  drawDots(theta,time,lights);
  drawFloor(beat,kick,lights);
  g.globalCompositeOperation='source-over';
}
function drawBall(theta,beat,kick,lights,time){
  var S=ballCv.width/DPR,cx=S/2,cy=S/2,R=BS/2,i,j,glints=[];
  bg.setTransform(DPR,0,0,DPR,0,0);bg.clearRect(0,0,S,S);
  var gc=palAt(beat,4,0,0.5),gr=bg.createRadialGradient(cx,cy,R*0.6,cx,cy,S/2);
  gr.addColorStop(0,rgba(gc,(0.2+0.22*kick)*lights));gr.addColorStop(1,rgba(gc,0));
  bg.fillStyle=gr;bg.fillRect(0,0,S,S);
  bg.lineWidth=0.7;bg.strokeStyle='rgba(16,14,24,.9)';
  var LAT=14;
  for(i=0;i<LAT;i++){
    var la0=-Math.PI/2+Math.PI*i/LAT,la1=la0+Math.PI/LAT,lm=(la0+la1)/2,n=Math.max(4,Math.round(30*Math.cos(lm)));
    for(j=0;j<n;j++){
      var lo0=TAU*j/n+theta,lo1=lo0+TAU/n,lom=(lo0+lo1)/2,cz=Math.cos(lm)*Math.cos(lom);
      if(cz<=0.03)continue;
      var nx=Math.cos(lm)*Math.sin(lom),ny=Math.sin(lm),id=i*64+j,hv=hash(id);
      var nl=nx*LX+ny*LY+cz*LZ,dif=Math.max(0,nl),spec=Math.pow(Math.max(0,2*nl*cz-LZ),24);
      var base=62+hv*70+dif*85+spec*255;
      var tint=palAt(beat+hv*8,4,id%5,0.6),tk=0.38*lights*(0.5+0.5*Math.sin(hv*40+time*0.9));
      bg.fillStyle=rgba(mix([base,base,base*1.04],tint,tk),1);
      bg.beginPath();
      bg.moveTo(cx+R*Math.cos(la0)*Math.sin(lo0),cy-R*Math.sin(la0));
      bg.lineTo(cx+R*Math.cos(la0)*Math.sin(lo1),cy-R*Math.sin(la0));
      bg.lineTo(cx+R*Math.cos(la1)*Math.sin(lo1),cy-R*Math.sin(la1));
      bg.lineTo(cx+R*Math.cos(la1)*Math.sin(lo0),cy-R*Math.sin(la1));
      bg.closePath();bg.fill();bg.stroke();
      if(spec>0.45)glints.push([cx+R*nx,cy-R*ny,spec]);
    }
  }
  bg.save();bg.beginPath();bg.arc(cx,cy,R,0,TAU);bg.clip();
  var sh=bg.createRadialGradient(cx-R*0.35,cy-R*0.4,0,cx-R*0.2,cy-R*0.2,R*1.5);
  sh.addColorStop(0,'rgba(255,255,255,.16)');sh.addColorStop(0.55,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,.5)');
  bg.fillStyle=sh;bg.fillRect(cx-R,cy-R,R*2,R*2);bg.restore();
  bg.fillStyle='#3a3848';bg.fillRect(cx-4,cy-R-5,8,7);               /* mount */
  bg.globalCompositeOperation='lighter';bg.strokeStyle='rgba(255,255,255,.85)';bg.lineCap='round';
  for(i=0;i<glints.length;i++){
    var gl=glints[i],L=R*0.42*gl[2];
    bg.lineWidth=1.1;bg.globalAlpha=clamp(gl[2]*lights,0,1);
    bg.beginPath();bg.moveTo(gl[0]-L,gl[1]);bg.lineTo(gl[0]+L,gl[1]);bg.moveTo(gl[0],gl[1]-L);bg.lineTo(gl[0],gl[1]+L);bg.stroke();
  }
  bg.globalAlpha=1;bg.globalCompositeOperation='source-over';
}

function render(now){
  var dt=Math.min(0.1,Math.max(0,(now-lastT)/1000));lastT=now;
  var beat=beatNow(),target=leaving?0:sstep(-1.4,0,beat);
  lightsLv+=(target-lightsLv)*Math.min(1,dt*(leaving?3.2:5));
  var time=(now-tSpin)/1000,theta=time*0.24,kick=beat>=0?Math.exp(-(beat-Math.floor(beat))*5):0;
  drawRoom(beat,theta,time,kick,lightsLv);
  drawGlitter(dt,time);
  drawBall(theta,beat,kick,Math.max(lightsLv,0.35),time);
  hang.style.transform='rotate('+(1.1*Math.sin(time*1.15)).toFixed(3)+'deg)';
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
  var b=0.6;lightsLv=1;
  drawRoom(b,0.35,1,0,1);drawBall(0.35,b,0,1,1);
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
function onResize(){if(!on)return;layout();if(reduce)drawStill();}
function onVis(){
  if(!A)return;
  if(document.hidden){if(A.ctx.state==='running'){A.ctx.suspend();A.stale=A.live;}}
  else if(wantSound&&on&&!leaving)soundOn();
}

function start(ctx){
  if(on){if(ctx){try{ctx.close();}catch(e){}}return;}
  on=true;leaving=false;wantSound=false;A=null;
  reduce=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  if(!document.getElementById('discoStyle')){var st=document.createElement('style');st.id='discoStyle';st.textContent=CSS;document.head.appendChild(st);}
  html.style.setProperty('--disco-beat',BEAT.toFixed(5)+'s');
  html.setAttribute('data-disco',reduce?'still':'intro');
  if(!sprites.length){PAL.forEach(function(c){sprites.push(makeSprite(c));});sprites.push(makeSprite([235,238,255]));}

  var w=words();
  root=document.createElement('div');root.id='discoRoom';root.setAttribute('aria-hidden','true');
  cv=document.createElement('canvas');root.appendChild(cv);g=cv.getContext('2d');
  ballWrap=document.createElement('div');ballWrap.id='discoBall';ballWrap.setAttribute('aria-hidden','true');
  hang=document.createElement('div');hang.className='disco-hang';
  var str=document.createElement('div');str.className='disco-string';
  ballCv=document.createElement('canvas');bg=ballCv.getContext('2d');
  hang.appendChild(str);hang.appendChild(ballCv);ballWrap.appendChild(hang);
  pill=document.createElement('div');pill.id='discoPill';pill.setAttribute('role','group');pill.setAttribute('aria-label',w.room);
  pill.innerHTML='<span class="disco-name"><span class="disco-mini" aria-hidden="true"></span>Disco</span>';
  sndBtn=document.createElement('button');sndBtn.type='button';
  sndBtn.addEventListener('click',function(ev){ev.stopPropagation();toggleSound();});
  var cls=document.createElement('button');cls.type='button';cls.innerHTML=ICON.close;cls.setAttribute('aria-label',w.close);cls.title=w.close;
  cls.addEventListener('click',function(ev){ev.stopPropagation();stop();});
  pill.appendChild(sndBtn);pill.appendChild(cls);
  document.body.appendChild(root);document.body.appendChild(ballWrap);document.body.appendChild(pill);
  layout();updatePill();

  document.addEventListener('keydown',onKey);
  window.addEventListener('resize',onResize);
  document.addEventListener('visibilitychange',onVis);

  t0=performance.now();tSpin=t0;lastT=t0;b0=reduce?0:-2.6;lightsLv=0;resyncT=t0+1e9;
  if(reduce){
    drawStill();pill.style.opacity='1';
  }else{
    ballWrap.style.transition='none';ballWrap.style.transform='translateY('+(-(BY+BS*1.2))+'px)';
    void ballWrap.offsetWidth;ballWrap.style.transition='';
    requestAnimationFrame(function(){ballWrap.style.transform='translateY(0)';pill.style.opacity='1';});
    spawnGlitter();raf=requestAnimationFrame(frame);
  }
  /* Sound only with a context made inside the key press (see visDisco in index.html):
     a page opened at #disco gets the button instead, and reduced motion starts silent. */
  if(ctx){audioBuild(ctx);if(!reduce)soundOn();}
}

function stop(){
  if(!on||leaving)return;
  leaving=true;
  html.setAttribute('data-disco','out');
  if(ballWrap){ballWrap.style.transition='transform .9s cubic-bezier(.5,0,.75,0)';ballWrap.style.transform='translateY('+(-(BY+BS*1.2))+'px)';}
  if(pill)pill.style.opacity='0';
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
  root=cv=g=ballWrap=hang=ballCv=bg=pill=sndBtn=null;glitter=[];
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
  /* test hook: the loop rendered offline, for level checks */
  _render:function(seconds,sweep){
    var sr=44100,len=Math.ceil(sr*seconds),C=window.OfflineAudioContext||window.webkitOfflineAudioContext;
    var oc=new C(2,len,sr),mg=oc.createGain();mg.gain.value=VOL;mg.connect(oc.destination);
    var e=Engine(oc,mg),s=0;
    if(sweep){e.lp.frequency.setValueAtTime(420,0.05);e.lp.frequency.exponentialRampToValueAtTime(18000,0.05+BEAT*8);}
    for(var t=0.05;t<seconds;t+=STEP)e.step(s++,t);
    return oc.startRendering();
  }
};
})();
