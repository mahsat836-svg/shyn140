/* Шың 140 — «Тақта жарысы»: дойбы (орысша, 8×8) және тоғызқұмалақ ережесі, шахматқа ортақ интерфейс және турнир жұптауы.
 * Жүріс жазуы: шахмат — "e2e4", "e7e8q"; дойбы — "c3-d4", алу тізбегі "c3-e5-g7". */
(function(root){
"use strict";
var F="abcdefgh";
function nm(r,c){return F[c]+(r+1);}
function rc(s){return[+s[1]-1,F.indexOf(s[0])];}
/* ---------- ДОЙБЫ ---------- */
function Doiby(){var b=[],r,c;for(r=0;r<8;r++){b.push([]);for(c=0;c<8;c++)b[r].push((r+c)%2===0&&r<3?"w":(r+c)%2===0&&r>4?"b":"");}
  this.b=b;this.t="w";this.quiet=0;this.seen={};this.rep=false;this.note();}
var DD=[[1,1],[1,-1],[-1,1],[-1,-1]];
Doiby.prototype={
  key:function(){return this.t+this.b.map(function(r){return r.map(function(x){return x||".";}).join("");}).join("");},
  note:function(){var k=this.key();this.seen[k]=(this.seen[k]||0)+1;if(this.seen[k]>=3)this.rep=true;},
  at:function(r,c){return r<0||c<0||r>7||c>7?null:this.b[r][c];},
  /* Бір тастың барлық алу тізбегі. Алынған тас тізбек біткенше тақтада тұрады, екі рет аттауға болмайды. */
  caps:function(r0,c0){var S=this,me=S.t,out=[],p0=S.b[r0][c0];S.b[r0][c0]="";
    function hops(r,c,king,got){var h=[];DD.forEach(function(d){var y=r+d[0],x=c+d[1];
        if(king)while(S.at(y,x)==="") {y+=d[0];x+=d[1];}
        var v=S.at(y,x);if(!v||v.toLowerCase()===me||got.indexOf(y*8+x)>=0)return;
        var hit=y*8+x,L=[];y+=d[0];x+=d[1];while(S.at(y,x)===""){L.push([y,x]);if(!king)break;y+=d[0];x+=d[1];}
        if(L.length)h.push({hit:hit,L:L});});return h;}
    (function go(r,c,king,path,got){var h=hops(r,c,king,got);
      if(!h.length){if(got.length)out.push({p:path,x:got});return;}
      h.forEach(function(e){var g2=got.concat(e.hit),land=e.L.map(function(q){var k=king||q[0]===(me==="w"?7:0);return{q:q,k:k,more:hops(q[0],q[1],k,g2).length>0};});
        var any=land.some(function(l){return l.more;});
        land.forEach(function(l){if(any&&!l.more)return;go(l.q[0],l.q[1],l.k,path.concat(nm(l.q[0],l.q[1])),g2);});});
    })(r0,c0,p0!==me,[nm(r0,c0)],[]);
    S.b[r0][c0]=p0;return out;},
  gen:function(){var S=this,C=[],M=[],r,c;for(r=0;r<8;r++)for(c=0;c<8;c++){var v=S.b[r][c];if(!v||v.toLowerCase()!==S.t)continue;C=C.concat(S.caps(r,c));
      if(!C.length){var king=v!==S.t;DD.forEach(function(d){if(!king&&d[0]!==(S.t==="w"?1:-1))return;var y=r+d[0],x=c+d[1];while(S.at(y,x)===""){M.push({p:[nm(r,c),nm(y,x)],x:[]});if(!king)break;y+=d[0];x+=d[1];}});}}
    return C.length?C:M;},
  moves:function(){return this.over()?[]:this.gen().map(function(m){return m.p.join("-");}).filter(function(m,i,a){return a.indexOf(m)===i;});},
  play:function(s){if(this.over())return false;var m=this.gen().filter(function(q){return q.p.join("-")===s;})[0];if(!m)return false;
    var a=rc(m.p[0]),z=rc(m.p[m.p.length-1]),v=this.b[a[0]][a[1]],me=this.t,man=v===me;this.b[a[0]][a[1]]="";
    m.x.forEach(function(i){this.b[i>>3][i&7]="";},this);
    if(man&&m.p.slice(1).some(function(q){return rc(q)[0]===(me==="w"?7:0);}))v=me.toUpperCase();
    this.b[z[0]][z[1]]=v;this.quiet=man||m.x.length?0:this.quiet+1;if(!this.quiet)this.seen={};
    this.t=me==="w"?"b":"w";this.note();return true;},
  /* null — ойын жүріп жатыр; {r:"1"|"0"|"=", w:себебі} */
  over:function(){if(!this.gen().length)return{r:this.t==="w"?"0":"1",w:"Қарсыласта жүріс қалмады"};
    if(this.rep)return{r:"=",w:"Орналасу 3 рет қайталанды"};if(this.quiet>=30)return{r:"=",w:"15 жүріс бойы тек дамка жүрді"};return null;},
  piece:function(s){var q=rc(s),v=this.b[q[0]][q[1]];return v?{c:v.toLowerCase(),k:v===v.toLowerCase()?"m":"d"}:null;},
  turn:function(){return this.t;},check:function(){return null;}
};
/* ---------- ШАХМАТ (chess.js үстінен) ---------- */
function Shah(){this.g=new root.Chess();}
Shah.prototype={
  moves:function(){return this.g.isGameOver()?[]:this.g.moves({verbose:true}).map(function(m){return m.from+m.to+(m.promotion||"");});},
  play:function(s){if(typeof s!=="string"||!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(s)||this.g.isGameOver())return false;try{return!!this.g.move({from:s.slice(0,2),to:s.slice(2,4),promotion:s[4]});}catch(e){return false;}},
  over:function(){var g=this.g;if(g.isCheckmate())return{r:g.turn()==="w"?"0":"1",w:"Мат"};if(g.isStalemate())return{r:"=",w:"Пат"};
    if(g.isInsufficientMaterial())return{r:"=",w:"Мат қоюға фигура жетпейді"};if(g.isThreefoldRepetition())return{r:"=",w:"Орналасу 3 рет қайталанды"};if(g.isDraw())return{r:"=",w:"50 жүріс ережесі"};return null;},
  piece:function(s){var p=this.g.get(s);return p?{c:p.color,k:p.type}:null;},
  turn:function(){return this.g.turn();},
  check:function(){if(!this.g.isCheck())return null;var t=this.g.turn(),r=null;this.g.board().forEach(function(l){l.forEach(function(p){if(p&&p.type==="k"&&p.color===t)r=p.square;});});return r;}
};
/* ---------- ТОҒЫЗҚҰМАЛАҚ ----------
 * p[0..8] — бастаушының 1–9-отауы, p[9..17] — қостаушынікі; k — қазандар; tz[i] — i ойыншысы алған тұздық (отау индексі) не -1.
 * Жүріс жазуы серверлердің ескі сүзгісінен өтуі керек ([a-h1-8qrbn-]): 1–8-отау — "q-q1"…"q-q8", 9-отау — "q-qb".
 * "n-nn" — қарсыластың өз жүрісінен кейін жеңген ойыншының партияны жабуы (ойынды өзгертпейді). */
function Togyz(){this.p=[];for(var i=0;i<18;i++)this.p.push(9);this.k=[0,0];this.tz=[-1,-1];this.s=0;this.n=0;this.res=null;this.fr=null;this.lm=null;}
Togyz.prototype={
  togyz:true,
  code:function(i){return"q-q"+(i%9===8?"b":i%9+1);},
  moves:function(){if(this.res)return[];var o=[];for(var i=this.s*9;i<this.s*9+9;i++)if(this.p[i])o.push(this.code(i));return o;},
  play:function(c){var s=this.s,z=1-s,p=this.p,k=this.k,i,j,h;
    if(this.res){if(c!=="n-nn"||this.cl||this.res.r!==(s?"0":"1"))return false;this.cl=true;this.fr=null;this.n++;return true;}
    if(this.moves().indexOf(c)<0)return false;
    i=s*9+(c[3]==="b"?8:+c[3]-1);var fr={p:p.slice(),k:k.slice(),from:i,path:[]},k0=k[s];h=p[i];p[i]=0;j=h===1?i+1:i;
    for(;h;h--,j++){var q=j%18;fr.path.push(q);if(this.tz[0]===q)k[0]++;else if(this.tz[1]===q)k[1]++;else p[q]++;}
    var e=(j-1)%18,tz=false;fr.to=e;
    if((e<9?0:1)===z&&this.tz[s]!==e){                       /* соңғы құмалақ қарсылас жағына түсті */
      if(p[e]===3&&this.tz[s]<0&&e%9!==8&&(this.tz[z]<0||this.tz[z]%9!==e%9)){this.tz[s]=e;tz=true;k[s]+=3;p[e]=0;}
      else if(p[e]&&p[e]%2===0){k[s]+=p[e];p[e]=0;}}
    this.fr=fr;this.lm={s:s,a:i%9+1,b:e%9+1,got:k[s]-k0,tz:tz};this.s=z;this.n++;
    if(k[s]>81||k[z]>81)this.res={r:k[0]>81?"1":"0",w:"Есеп "+k[0]+":"+k[1]};
    else{var L=0,R=0;for(i=0;i<9;i++){L+=p[z*9+i];R+=p[s*9+i];}
      if(!L){k[s]+=R;for(i=0;i<9;i++)p[s*9+i]=0;this.res={r:k[0]===k[1]?"=":k[0]>k[1]?"1":"0",w:(R?"Атсырау, есеп ":"Есеп ")+k[0]+":"+k[1]};}}
    return true;},
  over:function(){return this.res;},turn:function(){return this.s?"b":"w";},check:function(){return null;},piece:function(){return null;}
};
/* Серверлер тек "s" мен "d" түрін біледі. Тоғызқұмалақ "s" болып кетеді де, атына көрінбейтін белгі қосылады. */
var MK="\u2063";
function enc(o){o=Object.assign({},o);if(o.k==="t"){o.k="s";if(o.a==="tnew")o.nm=String(o.nm||"Турнир").trim().slice(0,39)+MK;else if(o.n)o.n=String(o.n).trim().slice(0,17)+MK;}return o;}
function dec(r){if(!r||JSON.stringify(r).indexOf(MK)<0)return r;r=JSON.parse(JSON.stringify(r).split(MK).join(""));if(r.k)r.k="t";if(r.T&&r.T.k)r.T.k="t";return r;}
function kindOf(o){return o.k==="s"&&(o.n||[]).join("").indexOf(MK)>=0?"t":o.k;}
/* ---------- ТУРНИР ----------
 * P: ойыншылар саны; out: шыққандар; R: турлар, әр тур — [[ақ, қара, нәтиже], …], демалыс — [i, -1, "1"] */
function table(n,R){var T=[];for(var i=0;i<n;i++)T.push({i:i,pt:0,win:0,n:0,w:0,b:0,bye:0,op:[],bh:0});
  R.forEach(function(r){r.forEach(function(g){var a=T[g[0]],z=T[g[1]],s=g[2];if(g[1]<0){a.bye++;a.pt+=1;return;}a.op.push(g[1]);z.op.push(g[0]);a.w++;z.b++;if(!s)return;a.n++;z.n++;
    if(s==="="){a.pt+=.5;z.pt+=.5;}else if(s==="1"){a.pt++;a.win++;}else if(s==="0"){z.pt++;z.win++;}});});
  T.forEach(function(p){p.bh=p.op.reduce(function(s,o){return s+T[o].pt;},0);});return T;}
function rank(T){return T.slice().sort(function(a,b){return b.pt-a.pt||b.bh-a.bh||b.win-a.win||a.i-b.i;});}
function col(a,b){var x=(a.w-a.b)-(b.w-b.b);return x<0||x===0&&Math.random()<.5?[a.i,b.i]:[b.i,a.i];}
function swiss(n,out,R){var L=rank(table(n,R)).filter(function(p){return out.indexOf(p.i)<0;}),bye=null,res=[];
  if(!R.length)for(var k=L.length-1;k>0;k--){var j=Math.floor(Math.random()*(k+1)),t=L[k];L[k]=L[j];L[j]=t;}
  if(L.length%2){var q=L.slice().reverse(),m=Math.min.apply(null,q.map(function(p){return p.bye;}));bye=q.filter(function(p){return p.bye===m;})[0];L=L.filter(function(p){return p!==bye;});}
  var lim=20000;function go(l){if(!l.length)return[];if(--lim<0)return null;var a=l[0];for(var i=1;i<l.length;i++){if(a.op.indexOf(l[i].i)>=0)continue;var r=go(l.filter(function(_,x){return x&&x!==i;}));if(r)return[[a,l[i]]].concat(r);}return null;}
  var pr=go(L);if(!pr){pr=[];for(var i=0;i<L.length;i+=2)pr.push([L[i],L[i+1]]);}
  res=pr.map(function(p){return col(p[0],p[1]).concat("");});if(bye)res.push([bye.i,-1,"1"]);return res;}
/* Айналма: әркім әркіммен бір рет. r — 0-ден басталатын тур нөмірі. Шыққан ойыншының қарсыласы демалады. */
function robin(n,out,r){var m=n+n%2,a=[],i;for(i=0;i<m;i++)a.push(i<n?i:-1);var fix=a.pop(),k=m-1,L=[];
  function put(x,y){if(x<0||out.indexOf(x)>=0){x=y;y=-1;}if(y>=0&&out.indexOf(y)>=0)y=-1;if(x<0||out.indexOf(x)>=0)return;L.push(y<0?[x,-1,"1"]:[x,y,""]);}
  var o=a.map(function(_,i){return a[(i+r)%k];});r%2?put(fix,o[0]):put(o[0],fix);for(i=1;i<m/2;i++)i%2?put(o[i],o[k-i]):put(o[k-i],o[i]);return L;}
/* Шығып қалу жүйесі: ұтылған ойыншы турнирден шығады, тең ойын болса сол екеуі қайта ойнайды.
 * Серверде бөлек жүйе жоқ: sys "w" және tot 39 болса, осы жүйе (isKo). */
function isKo(T){return T.sys==="w"&&T.tot===39;}
function koState(n,out,R){var lost=[],st=[],stage=0,nm=[],i;for(i=0;i<n;i++)lost.push(0);
  R.forEach(function(r,k){var pv=k?R[k-1]:[],re=k&&r.every(function(g){return pv.some(function(q){return q[2]==="="&&(q[0]===g[0]&&q[1]===g[1]||q[0]===g[1]&&q[1]===g[0]);});});
    if(!re)stage++;st.push(stage);var e=r.reduce(function(s,g){return s+(g[1]<0?1:2);},0);nm.push(re?"Қайта ойын":e===2?"Финал":e<5?"Жартылай финал":stage+"-тур");
    r.forEach(function(g){if(g[1]<0)return;if(g[2]==="1")lost[g[1]]=stage;if(g[2]==="0")lost[g[0]]=stage;});});
  var alive=[];for(i=0;i<n;i++)if(!lost[i]&&out.indexOf(i)<0)alive.push(i);
  var last=R[R.length-1]||[],re=last.filter(function(g){return g[2]==="="&&alive.indexOf(g[0])>=0&&alive.indexOf(g[1])>=0;});
  var L=[];for(i=0;i<n;i++)L.push({i:i,lost:lost[i],lv:lost[i]||(out.indexOf(i)>=0?0:1e6)});
  L.sort(function(a,b){return b.lv-a.lv||a.i-b.i;});L.forEach(function(p,k){p.pl=k&&L[k-1].lv===p.lv?L[k-1].pl:k+1;});
  return{alive:alive,lost:lost,re:re,nm:nm,rank:L,done:alive.length<2};}
function ko(n,out,R){var S=koState(n,out,R);if(S.re.length)return S.re.map(function(g){return[g[1],g[0],""];});
  var T=table(n,R),L=S.alive.map(function(i){return T[i];}),k,j,t;for(k=L.length-1;k>0;k--){j=Math.floor(Math.random()*(k+1));t=L[k];L[k]=L[j];L[j]=t;}
  L.sort(function(a,b){return a.bye-b.bye;});var p=1;while(p<L.length)p*=2;var by=L.splice(0,p-L.length),res=[];
  for(k=L.length-1;k>0;k--){j=Math.floor(Math.random()*(k+1));t=L[k];L[k]=L[j];L[j]=t;}
  for(k=0;k<L.length;k+=2)res.push(col(L[k],L[k+1]).concat(""));by.forEach(function(b){res.push([b.i,-1,"1"]);});return res;}
root.TAQTA={isKo:isKo,koState:koState,ko:ko,enc:enc,dec:dec,kindOf:kindOf,make:function(k){return k==="t"?new Togyz():k==="d"?new Doiby():new Shah();},replay:function(k,ms){var g=this.make(k);for(var i=0;i<ms.length;i++)if(!g.play(ms[i]))return null;return g;},
  table:table,rank:rank,swiss:swiss,robin:robin};
})(typeof window!=="undefined"?window:globalThis);
