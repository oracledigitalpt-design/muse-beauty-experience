// Feather Sound: soft filtered air, no percussive transients.
let ctx,noise,last=-1;
export function unlockSound(){try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ctx??=new C();if(ctx.state!=='running')ctx.resume().catch(()=>{});}catch{}}
function play(kind){try{unlockSound();if(!ctx||ctx.state!=='running')return;const t=ctx.currentTime;if(t-last<.07)return;last=t;const d=kind==='add'?.72:.34;if(!noise){noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);const a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;}const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise;f.type='bandpass';f.Q.value=.55;f.frequency.setValueAtTime(1900,t);f.frequency.exponentialRampToValueAtTime(1050,t+d);g.gain.setValueAtTime(.00001,t);g.gain.linearRampToValueAtTime(kind==='add'?.026:.014,t+.13);g.gain.exponentialRampToValueAtTime(.00001,t+d);s.connect(f);f.connect(g);g.connect(ctx.destination);s.start(t);s.stop(t+d);s.onended=()=>{s.disconnect();f.disconnect();g.disconnect();};}catch{}}
export function transitionSound(){play('air')}
export function sound(kind){play(kind)}
