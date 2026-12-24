/* Шапалақты тану: әр 10 мс бөліктің «шырт» күшін (көрші үлгілер айырмасы) өлшейді.
   Дауыс пен музыкада бұл көрсеткіш төмен, шапалақта күрт секіреді. */
function ClapDetector(onClap){
  let env=0,t=0,last=-1;let avg=0;const o={thr:.09,level:0};
  // баптау: алдымен тек қатты (жақын) шапалақты қабылдайды, естілмесе сезімталдықты біртіндеп көтереді
  o.startCal=()=>{avg=0;o.thr=.22;clearInterval(o.k);o.k=setInterval(()=>{o.thr=Math.max(.05,o.thr*.6)},5000)};
  o.endCal=ps=>{clearInterval(o.k);const m=[...ps].sort((a,b)=>a-b)[1];avg=m;o.thr=Math.max(.04,Math.min(.45,m*.4))};
  o.feed=(x,rate)=>{let d=0;for(let i=1;i<x.length;i++){const v=Math.abs(x[i]-x[i-1]);if(v>d)d=v}
    t+=x.length/rate;o.level=d;
    if(d>o.thr&&d>env*1.7&&t-last>.11){last=t;env=d;avg=avg?avg*.8+d*.2:d;o.thr=Math.max(o.thr,Math.min(.45,avg*.35));onClap(d)}
    else env=Math.max(d*.6,env*Math.pow(.5,x.length/rate/.035))};
  return o}
async function openMic(det){
  const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
  const A=new (window.AudioContext||window.webkitAudioContext)();await A.resume();
  const src=A.createMediaStreamSource(s),p=A.createScriptProcessor(512,1,1);
  p.onaudioprocess=e=>det.feed(e.inputBuffer.getChannelData(0),A.sampleRate);
  src.connect(p);p.connect(A.destination);window._mic=[A,src,p];
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)A.resume()});
}
