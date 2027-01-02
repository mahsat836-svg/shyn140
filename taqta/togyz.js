/* Шың 140 — «Тақта жарысы»: тоғызқұмалақ тақтасы. TaqtaBoard(el,o) шақыруы шахмат пен дойбыдағыдай. */
(function(){
"use strict";
var css=document.createElement("style");css.textContent=
".tg{background:#6d4128;border-radius:14px;padding:6px;user-select:none;-webkit-user-select:none;touch-action:manipulation;color:#fbeed8;font-variant-numeric:tabular-nums}"+
".tg .rw{display:grid;grid-template-columns:repeat(9,minmax(0,1fr));gap:3px}"+
".tg .ot{display:flex;flex-direction:column;align-items:stretch;gap:2px;min-width:0;border:0;padding:2px 0;margin:0;background:none;color:inherit;font:inherit;text-align:center;border-radius:10px}"+
".tg .ot b{font-size:17px;line-height:1.15;font-weight:800}.tg .ot small{font-size:12px;line-height:1.1;color:#e3c49d}"+
".tg svg{display:block;width:100%;height:auto;overflow:visible}.tg .o{fill:#3f2314}.tg .u{fill:#f3dcb0;stroke:#3f2314;stroke-width:.8}.tg .u2{fill:#fff6e2}"+
".tg button.ot:not(:disabled){cursor:pointer}.tg .can .o{stroke:#8fd6a5;stroke-width:2.4}.tg .fr .o{stroke:#f5b841;stroke-width:2.4;stroke-dasharray:4 3}.tg .to .o{stroke:#f5b841;stroke-width:3}"+
".tg .tz .o{fill:#f5b841}.tg .tz text{font:800 11px system-ui,sans-serif;fill:#3f2314;text-anchor:middle}.tg .hit .o{fill:#157f4b}"+
".tg .kz{display:flex;align-items:center;gap:10px;background:#3f2314;border-radius:12px;margin:5px 0;padding:5px 10px;min-height:44px}.tg .kz.hit{background:#157f4b}.tg .kz svg{flex:1;min-width:0}.tg .kz b{font-size:26px;line-height:1;font-weight:900;min-width:1.7em;text-align:right}"+
".tg button:focus-visible{outline:3px solid #fff;outline-offset:1px}.tgl{margin:8px 2px 0;color:#56657f;font-size:15px}"+
".tg.mini{padding:4px;border-radius:10px}.tg.mini .ot b{font-size:13px}.tg.mini .ot small{display:none}.tg.mini .kz{min-height:26px;padding:2px 7px;margin:3px 0}.tg.mini .kz b{font-size:17px}.tg.mini .rw{gap:2px}"+
"@media(min-width:700px){.tg:not(.mini) .ot b{font-size:20px}.tg:not(.mini) .ot small{font-size:14px}}";
document.head.appendChild(css);
/* Отаудағы құмалақтар: екі қатар тоғыздан, 18-ден асқаны үстінен жатады */
function pit(n,tz){var s='<svg viewBox="0 0 36 92" aria-hidden="true"><rect class="o" x="1.5" y="1.5" width="33" height="89" rx="16"/>';
  if(tz)return s+'<text x="18" y="50" transform="rotate(-90 18 46)">тұздық</text></svg>';
  for(var i=0;i<Math.min(n,36);i++){var l=i>17,j=i%18,y=82-(j>>1)*9;s+='<circle class="u'+(l?" u2":"")+'" cx="'+(n===1?18:(j%2?23.3:12.7)+(l?1.6:0))+'" cy="'+(y-(l?3:0))+'" r="4.6"/>';}
  return s+"</svg>";}
function kaz(n){var s='<svg viewBox="0 0 250 30" aria-hidden="true">';for(var i=0;i<Math.min(n,123);i++)s+='<circle class="u" cx="'+(4+Math.floor(i/3)*6)+'" cy="'+(6+i%3*9)+'" r="3.1"/>';return s+"</svg>";}
function paint(el,o,st,mk){var g=o.g,me=o.flip?1:0,box=document.createElement("div"),can=!st.an&&(o.me==="both"||o.me===g.turn())&&o.move&&!g.over();box.className="tg"+(o.mini?" mini":"");
  function row(s){var r=document.createElement("div");r.className="rw";for(var x=0;x<9;x++)(function(i){var tz=g.tz[1-s]===i&&!(st.an&&g.lm.tz&&g.fr.to===i),n=st.p[i],ok=can&&g.turn()===(s?"b":"w")&&n>0,b=document.createElement(o.mini?"div":"button"),no="<small>"+(i%9+1)+"</small>",c="<b>"+(tz?"&nbsp;":n)+"</b>";
      b.className="ot"+(tz?" tz":"")+(ok?" can":"")+(mk.from===i?" fr":"")+(mk.to===i?" to":"")+(mk.hit===i?" hit":"");b.dataset.i=i;b.innerHTML=s===me?c+pit(n,tz)+no:no+pit(n,tz)+c;
      if(!o.mini){b.type="button";b.disabled=!ok;b.setAttribute("aria-label",(s===me?"Төменгі":"Жоғарғы")+" қатар, "+(i%9+1)+"-отау: "+(tz?"тұздық":n+" құмалақ"));if(ok)b.onclick=function(){o.move(g.code(i));};}
      r.appendChild(b);})(s*9+(s===me?x:8-x));return r;}
  function kz(s){var d=document.createElement("div");d.className="kz"+(mk.kz===s?" hit":"");d.setAttribute("aria-label",(s===me?"Төменгі":"Жоғарғы")+" ойыншының қазаны: "+st.k[s]);d.innerHTML=kaz(st.k[s])+"<b>"+st.k[s]+"</b>";return d;}
  box.appendChild(row(1-me));box.appendChild(kz(1-me));box.appendChild(kz(me));box.appendChild(row(me));el.textContent="";el.appendChild(box);
  if(!o.mini){var l=document.createElement("p"),m=g.lm;l.className="tgl";l.textContent=!m||st.an?"\u00a0":"Соңғы жүріс ("+((m.s===me)?"төменгі":"жоғарғы")+" қатар): "+m.a+"-отаудан "+m.b+"-отауға"+(m.tz?", тұздық алды":"")+(m.got?", қазанға +"+m.got:"")+".";el.appendChild(l);}
  return box;}
function fin(el){var o=el._o,g=o.g,a=el._a;if(a)clearTimeout(a.t);el._a=null;paint(el,o,{p:g.p,k:g.k},g.lm?{from:g.fr&&g.fr.from,to:g.fr&&g.fr.to}:{});}
function run(el,g){var f=g.fr,L=f.path,st={p:f.p.slice(),k:f.k.slice(),an:1},i=0,d=Math.min(110,1100/L.length),a=el._a={n:g.n,t:0},old=g.lm.tz?[g.tz[g.lm.s]]:[];
  st.p[f.from]=0;
  function step(){if(el._a!==a||!el.isConnected)return;
    if(i<L.length){var q=L[i++],w=old.indexOf(q)<0?g.tz.indexOf(q):-1;if(w>=0)st.k[w]++;else st.p[q]++;paint(el,el._o,st,{from:f.from,to:q}).onpointerdown=function(){fin(el);};a.t=setTimeout(step,d);return;}
    var e=f.to,s=g.lm.s;if(st.p[e]!==g.p[e]&&Math.floor(e/9)!==s){paint(el,el._o,st,{hit:e,kz:s});a.t=setTimeout(function(){if(el._a===a)fin(el);},420);}else fin(el);}
  step();}
var base=window.TaqtaBoard,calm=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
window.TaqtaBoard=function(el,o){var g=o.g;if(!g.togyz)return base(el,o);var was=el._n;el._o=o;el._n=g.n;
  if(el._a&&el._a.n===g.n)return;                            /* осы жүріс көрсетіліп жатыр, соңында жаңа күй салынады */
  if(!o.mini&&!calm&&g.fr&&was!==undefined&&g.n===was+1){if(el._a)clearTimeout(el._a.t);run(el,g);}else fin(el);};
})();
