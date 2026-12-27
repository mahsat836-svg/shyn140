/* Шың 140 — «Тақта жарысы»: тақтаны салу және тасты басып жүру. */
(function(){
"use strict";
var B='<path d="M9 40h27v-4c0-2-2-4-4-4H13c-2 0-4 2-4 4z"/>',S={
p:'<circle cx="22.5" cy="13" r="6"/><path d="M17 19h11c0 5 2 9 5 13H12c3-4 5-8 5-13z"/>',
r:'<path d="M11 7h6v4h3V7h5v4h3V7h6v9l-4 4v8l2 4H13l2-4v-8l-4-4z"/>',
b:'<circle cx="22.5" cy="6.5" r="2.7"/><path d="M22.5 9c6 4 9 9 9 13 0 3-2 5-4 6l2 4h-14l2-4c-2-1-4-3-4-6 0-4 3-9 9-13z"/><path d="M25 14l-5 8" fill="none"/>',
n:'<path d="M13 32c0-7 9-9 9-14-3 1-5 5-9 5-3 0-4-3-3-5l7-9 1-5 5 4c9 1 12 9 12 24z"/><circle class="e" cx="19" cy="13" r="1.2"/>',
q:'<path d="M8 13l6 9 1-13 5.5 11 2-13 2 13L30 9l1 13 6-9-4 19H12z"/>',
k:'<path d="M22.5 3v9M18.5 7h8" fill="none"/><path d="M22.5 14c2-4 11-4 12 1s-2 11-4 17h-16c-2-6-5-12-4-17s10-5 12-1z"/>'};
var N={p:"пешка",r:"ладья",b:"піл",n:"ат",q:"уәзір",k:"патша",m:"дойбы",d:"дамка"};
var css=document.createElement("style");css.textContent=".tb{display:grid;grid-template-columns:repeat(8,1fr);width:100%;aspect-ratio:1;border-radius:8px;overflow:hidden;touch-action:manipulation;user-select:none;-webkit-user-select:none}.tb button,.tb div{position:relative;border:0;padding:0;margin:0;min-width:0;min-height:0;display:block;background:#f0dfbd;border-radius:0}.tb .d{background:#9a6a45}.tb button:not(:disabled){cursor:pointer}.tb svg{position:absolute;inset:3%;width:94%;height:94%;pointer-events:none}.tb .W{fill:#fffdf6;stroke:#2a1c12;stroke-width:1.7}.tb .K{fill:#2b2320;stroke:#f6e9d2;stroke-width:1.3}.tb .W .e{fill:#2a1c12}.tb .K .e{fill:#f6e9d2}.tb .l{box-shadow:inset 0 0 0 99px rgba(245,184,65,.45)}.tb .s{box-shadow:inset 0 0 0 99px rgba(70,160,90,.65)}.tb .c{box-shadow:inset 0 0 0 99px rgba(214,48,49,.6)}.tb .t::after{content:'';position:absolute;inset:34%;border-radius:50%;background:rgba(20,90,45,.75)}.tb .t.h::after{inset:4%;background:none;border:4px solid rgba(20,90,45,.85)}.tb .can{box-shadow:inset 0 0 0 3px rgba(70,160,90,.9)}.tb small{position:absolute;font:700 10px/1 system-ui,sans-serif;color:#5d3d23;left:3px;top:3px;pointer-events:none}.tb .d small{color:#f3e2c2}.tb small.f{left:auto;top:auto;right:3px;bottom:3px}.tb button:focus-visible{outline:3px solid #2457b8;outline-offset:-3px;z-index:2}";document.head.appendChild(css);
function svg(p){var c=p.c==="w"?"W":"K";if(p.k==="m"||p.k==="d")return '<svg viewBox="0 0 45 45" class="'+c+'" aria-hidden="true"><circle cx="22.5" cy="22.5" r="17"/><circle cx="22.5" cy="22.5" r="11.5" fill="none"/>'+(p.k==="d"?'<path d="M14 28l-1.5-11 5.5 4.5 4.5-7 4.5 7 5.5-4.5-1.5 11z" fill="#f5b841" stroke="#2a1c12"/>':"")+"</svg>";
  return '<svg viewBox="0 0 45 45" class="'+c+'" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+S[p.k]+B+"</svg>";}
/* o: {g: ойын, flip, me: "w"|"b"|"both"|"", last: соңғы жүріс, move(s), mini} */
window.TaqtaBoard=function(el,o){var g=o.g,pre="",box=document.createElement("div");box.className="tb";el.textContent="";el.appendChild(box);
  var sq=[],can=o.me==="both"||o.me===g.turn(),mv=can&&o.move?g.moves():[];
  for(var y=0;y<8;y++)for(var x=0;x<8;x++){var r=o.flip?y:7-y,c=o.flip?7-x:x,n="abcdefgh"[c]+(r+1),b=document.createElement(o.mini?"div":"button");b.dataset.s=n;b.dataset.k=(r+c)%2?"":"d";if(!o.mini){b.type="button";(function(n){b.onclick=function(){tap(n);};})(n);
      if(x===0)b.innerHTML="<small>"+(r+1)+"</small>";if(y===7)b.innerHTML+='<small class="f">'+"abcdefgh"[c]+"</small>";}box.appendChild(b);sq.push(b);}
  var chess=!mv[0]||mv[0].indexOf("-")<0,last=o.last?(o.last.indexOf("-")>0?o.last.split("-"):[o.last.slice(0,2),o.last.slice(2,4)]):[],chk=g.check();
  var must=!chess&&mv.some(function(m){var p=m.split("-");return p.length>2||between(p[0],p[1]);});
  function between(a,z){var x0="abcdefgh".indexOf(a[0]),y0=+a[1],x1="abcdefgh".indexOf(z[0]),y1=+z[1],dx=Math.sign(x1-x0),dy=Math.sign(y1-y0);while((x0+=dx,y0+=dy,x0!==x1)){if(g.piece("abcdefgh"[x0]+y0))return true;}return false;}
  function next(){if(!pre)return[];return mv.filter(function(m){return m.indexOf(pre)===0&&m.length>pre.length;}).map(function(m){return chess?m.slice(2,4):m.slice(pre.length+1,pre.length+3);});}
  function draw(){var nx=next(),pp=pre.split("-");sq.forEach(function(b){var n=b.dataset.s,p=g.piece(n);
      if(pre&&!chess&&pp.length>1){if(n===pp[0])p=null;if(n===pp[pp.length-1])p=g.piece(pp[0]);}
      b.className=b.dataset.k+(last.indexOf(n)>=0?" l":"")+(chk===n?" c":"")+(pre&&pp[pp.length-1]===n?" s":"")+(nx.indexOf(n)>=0?" t"+(p?" h":""):"")+(must&&!pre&&mv.some(function(m){return m.indexOf(n)===0;})?" can":"");
      var old=b.querySelector("svg");if(old)old.remove();if(p)b.insertAdjacentHTML("beforeend",svg(p));
      if(!o.mini)b.setAttribute("aria-label",n+(p?", "+(p.c==="w"?"ақ ":"қара ")+N[p.k]:""));});}
  function tap(n){if(!mv.length)return;if(pre&&next().indexOf(n)>=0){
      if(chess){var c=mv.filter(function(m){return m.indexOf(pre+n)===0;});if(c.length>1)return promo(pre+n);return o.move(c[0]);}
      pre+="-"+n;if(mv.indexOf(pre)>=0)return o.move(pre);return draw();}
    var own=mv.some(function(m){return m.indexOf(n)===0;});if(!own&&g.piece(n)&&g.piece(n).c===g.turn()&&o.say)o.say(must?"Алу міндетті: жасыл жиектегі таспен ал":chk?"Патшаға шах! Алдымен патшаны қорға":"Бұл таста қазір жүріс жоқ");
    pre=own&&pre!==n?n:"";draw();}
  function promo(m){var d=document.createElement("div");d.className="pr";d.setAttribute("role","dialog");d.innerHTML="<b>Пешка неге айналсын?</b>";["q","r","b","n"].forEach(function(k){var b=document.createElement("button");b.type="button";b.innerHTML='<span class="pi">'+svg({c:g.turn(),k:k})+"</span>"+N[k];b.onclick=function(){d.remove();o.move(m+k);};d.appendChild(b);});el.appendChild(d);d.querySelector("button").focus();}
  draw();};
})();
