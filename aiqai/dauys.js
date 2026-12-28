/* Айқайдың күшін өлшеу. Дыбыс жазылмайды: әр бөліктің қаттылығы (дБ) есептеліп, бірден ұмытылады.
   Үрлеу мен желдің төмен дыбысы сүзіліп тасталады, сондықтан микрофонға үрлеп ұту қиын.
   Телефондардың микрофоны әртүрлі, сондықтан шкала сол телефонның өз сынақ айқайына сәл бейімделеді. */
function Dauys(onLevel){
  const o={level:0,db:-90,lo:-36,hi:-14};let a1=0,b1=0,a2=0,b2=0,s=0;
  o.setNoise=db=>{o.lo=Math.max(-40,Math.min(-28,db+10))};
  o.setHi=db=>{o.hi=Math.max(-20,Math.min(-4,db))};
  o.feed=(x,rate)=>{const k=1/(1+2*Math.PI*220/rate);let e=0;
    for(let i=0;i<x.length;i++){b1=k*(b1+x[i]-a1);a1=x[i];b2=k*(b2+b1-a2);a2=b1;e+=b2*b2}
    const dt=x.length/rate,p=e/x.length;s+=(p-s)*(1-Math.exp(-dt/(p>s?.03:.12)));
    o.db=10*Math.log10(s+1e-9);if(o.db>o.hi)o.setHi(o.db);
    o.level=Math.max(0,Math.min(100,(o.db-o.lo)/(o.hi-o.lo)*100));onLevel(o.level,dt,o.db)};
  return o}
