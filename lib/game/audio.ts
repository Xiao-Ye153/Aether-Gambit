/* ===== AUDIO ===== */
let AC:any,master:any,mute=false;
export function au(){if(!AC){AC=new((window as any).AudioContext||(window as any).webkitAudioContext)();master=AC.createGain();master.gain.value=.6;master.connect(AC.destination);amb()}if(AC.state==='suspended')AC.resume()}
function tone(f,d,ty='sine',v=.2,f2=null,dl=0){if(mute||!AC)return;const t=AC.currentTime+dl,o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.05)}
function noise(d,v=.3,f0=800,f1=800,ty='lowpass',dl=0){if(mute||!AC)return;const t=AC.currentTime+dl,n=AC.sampleRate*d|0,buf=AC.createBuffer(1,n,AC.sampleRate),a=buf.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;const s=AC.createBufferSource();s.buffer=buf;const fl2=AC.createBiquadFilter();fl2.type=ty;fl2.frequency.setValueAtTime(f0,t);fl2.frequency.exponentialRampToValueAtTime(f1,t+d);const g=AC.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(fl2);fl2.connect(g);g.connect(master);s.start(t)}
const SFXB:any={move(){tone(180,.12,'triangle',.3,90);noise(.05,.15,2000,800)},slash(){noise(.25,.35,1500,6000,'highpass');tone(900,.18,'sawtooth',.08,300)},cannon(){tone(120,.4,'sine',.5,35);noise(.35,.5,1200,80)},
beam(){tone(300,.7,'sawtooth',.15,1400);tone(305,.7,'sawtooth',.12,1410)},zap(){for(let i=0;i<7;i++)noise(.08,.35,3000,6000,'bandpass',.25+i*.05)},charge(){tone(90,.3,'square',.2,200);noise(.3,.2,400,2400)},
slam(){tone(70,.5,'sine',.6,30);noise(.5,.5,900,60)},shatter(){noise(.5,.4,6000,500,'bandpass');for(let i=0;i<4;i++)tone(1500+Math.random()*2500,.1,'triangle',.08,null,i*.04)},
check(){tone(660,.6,'sine',.25);tone(880,.6,'sine',.2,null,.12)},win(){[523,659,784,1047].forEach((f,i)=>tone(f,.7,'triangle',.25,null,i*.14))},ui(){tone(700,.08,'triangle',.15,1000)}};
function amb(){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=500;const g=AC.createGain();g.gain.value=.07;f.connect(g);g.connect(master);[55,82.4,110.3].forEach(x=>{const o=AC.createOscillator();o.type='triangle';o.frequency.value=x;o.connect(f);o.start()});const sc=[392,440,523,587,659,784];setInterval(()=>{if(!mute&&Math.random()<.6)tone(sc[Math.random()*6|0],2.2,'sine',.04)},2600)}

export function setMute(m:boolean){mute=m;if(master)master.gain.value=m?0:.6}
const SFX2:any={arrow(){noise(.2,.3,2500,8000,'highpass');tone(1200,.25,'triangle',.1,500)},rock(){tone(80,.5,'sine',.5,40);noise(.4,.4,500,80)}}
export const SFX:any={...SFXB,...SFX2}
