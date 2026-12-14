const EGG_KEY="fortress-secrets";
const EGG_SCALE_SVG='<svg viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="egS" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c9f1ff"/><stop offset=".5" stop-color="#5fb8e6"/><stop offset="1" stop-color="#2a5d9c"/></linearGradient></defs><path d="M16 2C9 8 5 13 5 19a11 11 0 0 0 22 0c0-6-4-11-11-17z" fill="url(#egS)" stroke="#e8fbff" stroke-width="1.2"/><path d="M11 18c2 3 8 3 10 0" fill="none" stroke="#e8fbff" stroke-width="1.2" opacity=".7"/></svg>';
const eggOn=x=>!!x&&(x.enabled===true||x.enabled==="true");
const eggLines=t=>String(t||"").split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
const eggPick=a=>a[Math.floor(Math.random()*a.length)];
function eggState(){let s={};try{s=JSON.parse(localStorage.getItem(EGG_KEY)||"{}")||{};}catch(e){}s.found=s.found||{};s.scales=s.scales||{};return s;}
function eggSave(s){try{localStorage.setItem(EGG_KEY,JSON.stringify(s));}catch(e){}}
function eggTaipei(){const d=new Date(new Date().toLocaleString("en-US",{timeZone:"Asia/Taipei"}));return {h:d.getHours(),m:d.getMonth()+1,d:d.getDate()};}
const eggHash=p=>{p=String(p||"").trim();const i=p.indexOf("#");p=i>=0?p.slice(i+1):p;try{p=decodeURIComponent(p);}catch(e){}return p||"home";};
let eggKeySrc=null,eggKeyMap=new Map();
const eggBaseKey=it=>"s:"+eggHash(it.page)+"|"+(it.spot||"頁面最下方");
const eggScaleKey=it=>{
const items=(EGGS&&EGGS.scales&&EGGS.scales.items)||[];
if(eggKeySrc!==items){eggKeySrc=items;eggKeyMap=new Map();const n={};items.forEach(x=>{const k=eggBaseKey(x);n[k]=(n[k]||0)+1;eggKeyMap.set(x,n[k]>1?k+"#"+n[k]:k);});}
return eggKeyMap.get(it)||eggBaseKey(it);
};
function eggEntries(){
if(!eggOn(EGGS))return [];
const E=[],sc=EGGS.scales;
if(eggOn(sc)&&(sc.items||[]).length)E.push({key:"scales",icon:"🐉",title:sc.title||`散落的${sc.name||"龍鱗"}`,hint:sc.hint||`堡壘各處藏著閃閃發亮的${sc.name||"龍鱗"}`,text:sc.completeText||"全部找齊了！",total:sc.items.length});
if(eggOn(EGGS.logo))E.push({key:"logo",icon:"🔥",title:EGGS.logo.title||"打噴嚏的龍",hint:EGGS.logo.hint||"左上角的龍，好像不太喜歡被戳",text:EGGS.logo.foundText||"龍打了一個大噴嚏。"});
if(eggOn(EGGS.idle))E.push({key:"idle",icon:"👀",title:EGGS.idle.title||"偷看的人",hint:EGGS.idle.hint||"靜靜待在同一頁，好像會有人來看你",text:EGGS.idle.foundText||"被偷看了。"});
if(eggOn(EGGS.night))E.push({key:"night",icon:"🕯️",title:EGGS.night.title||"深夜的堡壘",hint:EGGS.night.hint||"夜深的時候，堡壘的燈火會改變",text:EGGS.night.foundText||"深夜的堡壘點起了燭光。"});
const bd=EGGS.birthday;if(eggOn(bd)&&(bd.list||[]).some(x=>+x.month&&+x.day))E.push({key:"birthday",icon:"🎂",title:bd.title||"特別的日子",hint:bd.hint||"在某個人特別的日子來訪",text:bd.foundText||"一起慶祝了生日。"});
return E;
}
function eggFound(key,quiet){
const s=eggState();if(s.found[key])return false;
s.found[key]=Date.now();eggSave(s);
const E=eggEntries(),n=E.filter(e=>s.found[e.key]).length,tot=E.length;
if(!quiet)eggToast(String(EGGS.toast||"🔮 發現了堡壘的秘密（{n} / {total}）").replace(/\{n\}/g,n).replace(/\{total\}/g,tot));
if(n===tot&&tot)eggToast(EGGS.allToast||"✨ 你找齊了堡壘的所有秘密！到收藏冊看看吧");
if(location.hash==="#secrets")renderSecrets();
return true;
}
let eggQ=[],eggBusy=false;
function eggToast(t){eggQ.push(t);if(!eggBusy)eggNext();}
function eggNext(){
const t=eggQ.shift();if(t===undefined){eggBusy=false;return;}eggBusy=true;
let el=$("#eggToast");if(!el){el=document.createElement("div");el.id="eggToast";el.className="egg-toast";el.setAttribute("role","status");document.body.append(el);}
el.textContent=t;requestAnimationFrame(()=>el.classList.add("on"));
setTimeout(()=>{el.classList.remove("on");setTimeout(eggNext,500);},2600);
}
let eggSayQ=[],eggSayTyping=0;
let eggSayCur=null;
function eggSay(speaker,text,peek,cb){
if(!text)return;
eggSayQ.push({speaker,text:String(text),peek:!!peek,cb:typeof cb==="function"?cb:null});
const el=document.getElementById("eggSay");
if(!el||!el.classList.contains("on"))eggSayNext();else eggSayCount();
}
function eggSayCount(){const el=document.getElementById("eggSay");if(!el)return;const b=el.querySelector(".es-ok"),m=el.querySelector(".es-more");if(b)b.innerHTML=eggSayQ.length?`繼續 <i aria-hidden="true">▾</i>`:`知道了 <i aria-hidden="true">✦</i>`;if(m)m.textContent=eggSayQ.length?`還有 ${eggSayQ.length} 句`:"";}
function eggSayNext(){
const m=eggSayQ.shift();eggSayCur=m||null;let el=document.getElementById("eggSay");
if(!m){if(el){el.classList.remove("on");el.setAttribute("aria-hidden","true");}eggSayBg(false);return;}
if(!el){
el=document.createElement("div");el.id="eggSay";el.setAttribute("role","dialog");el.setAttribute("aria-live","polite");document.body.append(el);
el.addEventListener("click",e=>{if(e.target.closest("a"))return;eggSayTap();});
}
const who=String(m.speaker||"").trim(),h=who&&charOf(who),av=h&&imgOf(h,"avatar");
el.className="egg-say"+(m.peek?" peek":"")+(who?"":" noname");el.removeAttribute("aria-hidden");
el.setAttribute("aria-label",who?who+"說":"訊息");
el.innerHTML=`<span class="es-cn c0" aria-hidden="true"></span><span class="es-cn c1" aria-hidden="true"></span><span class="es-cn c2" aria-hidden="true"></span><span class="es-cn c3" aria-hidden="true"></span>
${who?`<span class="es-av"><span class="es-ring" aria-hidden="true"></span>${av?`<img src="${esc(av)}" alt="">`:`<span class="es-ini">${esc(who.slice(0,1))}</span>`}</span><b class="es-name">${esc(who)}</b>`:""}
<div class="es-body"><p class="es-text"></p>
<div class="es-foot"><span class="es-more" aria-hidden="true"></span><button type="button" class="es-ok"></button></div></div>`;
eggSayBg(true);
const p=el.querySelector(".es-text"),full=inline(m.text);p.dataset.full=full;eggSayCount();
clearInterval(eggSayTyping);eggSayTyping=0;
const plain=(()=>{const d=document.createElement("div");d.innerHTML=full;return d.textContent;})();
if(eggCalm()||plain.length<2){p.innerHTML=full;}
else{let i=0;p.classList.add("typing");p.textContent="";
eggSayTyping=setInterval(()=>{i+=1;p.textContent=plain.slice(0,i);if(i>=plain.length){clearInterval(eggSayTyping);eggSayTyping=0;p.innerHTML=full;p.classList.remove("typing");}},38);}
el.classList.remove("on");void el.offsetWidth;
requestAnimationFrame(()=>requestAnimationFrame(()=>{el.classList.add("on");}));
}
function eggSayDone(){
const el=document.getElementById("eggSay");if(!el)return;
clearInterval(eggSayTyping);eggSayTyping=0;
const cur=eggSayCur;eggSayCur=null;if(cur&&cur.cb)setTimeout(()=>{try{cur.cb();}catch(e){}},0);
if(eggSayQ.length){el.classList.add("swap");setTimeout(()=>{el.classList.remove("swap");eggSayNext();},180);}
else{el.classList.remove("on");el.setAttribute("aria-hidden","true");eggSayBg(false);}
}
function eggSayTap(){const el=document.getElementById("eggSay");if(!el)return;const p=el.querySelector(".es-text");
if(eggSayTyping&&p){clearInterval(eggSayTyping);eggSayTyping=0;p.innerHTML=p.dataset.full;p.classList.remove("typing");return;}eggSayDone();}
function eggSayBg(on){let b=document.getElementById("eggSayBg");
if(!b){if(!on)return;b=document.createElement("div");b.id="eggSayBg";b.className="egg-say-bg";b.setAttribute("aria-hidden","true");b.addEventListener("click",eggSayTap);document.body.append(b);}
b.classList.toggle("on",!!on);}
document.addEventListener("keydown",e=>{
const el=document.getElementById("eggSay");if(!el||!el.classList.contains("on"))return;
if(e.key==="Escape"&&!document.querySelector(".egg-book-modal.on,#eggItem.on")&&!document.querySelector("#lb.on")&&!document.querySelector("#gate.on")){eggSayDone();}
});
const eggCalm=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;
const EGG_SPOTS=["頁面最下方","頁面最上方","標題旁邊","內文中間","內文隨機一段","隨機一張卡片裡","頁尾那一行","畫面角落（捲到最底才出現）"];
let eggTimers=[],eggCornerOff=null;
function eggClearScales(){
eggTimers.forEach(clearTimeout);eggTimers=[];if(eggCornerOff){eggCornerOff();eggCornerOff=null;}
document.querySelectorAll(".egg-scale-wrap,.egg-scale").forEach(x=>x.remove());
}
function eggParas(view){return [...view.querySelectorAll(".prose p, .notebody p, .bio p, .rich p")].filter(p=>!p.closest(".gate-panel")&&p.offsetParent!==null);}
function eggPlace(view,b,it,spot){
const wrap=cls=>{const w=document.createElement("div");w.className="egg-scale-wrap"+(cls?" "+cls:"");w.append(b);return w;};
const ps=eggParas(view);
if(spot==="完全隨機")spot=EGG_SPOTS[Math.floor(Math.random()*EGG_SPOTS.length)];
if(spot==="指定文字後面"&&it.after){
const want=String(it.after).trim(),tw=document.createTreeWalker(view,NodeFilter.SHOW_TEXT);let n;
while((n=tw.nextNode())){const i=n.data.indexOf(want);if(i<0||n.parentElement.closest(".gate-panel,script,style,button"))continue;
const rest=n.splitText(i+want.length);rest.before(b);return;}
}
if(spot==="內文第幾段後面"&&ps.length){const k=Math.max(1,Math.min(ps.length,Math.round(+it.para||1)));ps[k-1].append(b);return;}
if(spot==="內文中間"&&ps.length){ps[Math.floor(ps.length/2)].append(b);return;}
if(spot==="內文隨機一段"&&ps.length){ps[Math.floor(Math.random()*ps.length)].append(b);return;}
if(spot==="標題旁邊"){const h1=view.querySelector("h1");if(h1){b.classList.add("in-h1");h1.append(b);return;}}
if(spot==="隨機一張卡片裡"){const cs=[...view.querySelectorAll(".scard,.ncard,.gcard,.tcard,.vcard,.series,.piece,.chlist li")].filter(c=>c.offsetParent!==null);
if(cs.length){const c=cs[Math.floor(Math.random()*cs.length)];b.classList.add("in-card");c.append(b);return;}}
if(spot==="頁尾那一行"){$("#footer").append(b);return;}
if(spot==="畫面角落（捲到最底才出現）"){
const w=wrap("corner "+(Math.random()<.5?"left":"right"));document.body.append(w);
const chk=()=>{const atEnd=innerHeight+scrollY>=document.documentElement.scrollHeight-60;w.classList.toggle("on",atEnd);};
addEventListener("scroll",chk,{passive:true});addEventListener("resize",chk);chk();
eggCornerOff=()=>{removeEventListener("scroll",chk);removeEventListener("resize",chk);};return;
}
if(spot==="頁面最上方"){const w=wrap("top"),h1=view.querySelector("h1");if(h1)h1.after(w);else view.prepend(w);return;}
view.append(wrap(""));
}
function eggScales(){
eggClearScales();
const sc=EGGS&&EGGS.scales;if(!eggOn(EGGS)||!eggOn(sc))return;
const here=eggHash(location.hash),s=eggState(),view=document.querySelector(".view.on");if(!view)return;
if(view.querySelector(".gate-panel"))return;
if(!eggScalesAwake(sc,s))return;
(sc.items||[]).forEach(it=>{
const k=eggScaleKey(it);if(eggHash(it.page)!==here||s.scales[k])return;
const b=document.createElement("button");b.type="button";b.className="egg-scale";b.setAttribute("aria-label","閃閃發亮的東西");
const img=imgOf(sc,"icon");b.innerHTML=img?`<img src="${esc(img)}" alt="">`:EGG_SCALE_SVG;if(img)b.classList.add("has-img");
const size=Math.round(+it.size||+sc.size||0);if(size)b.style.setProperty("--egg-size",Math.max(10,Math.min(120,size))+"px");
const look=it.look||sc.look||"正常（會發光）";
if(look.startsWith("低調"))b.classList.add("lo");else if(look.startsWith("幾乎隱形"))b.classList.add("ghost");
let fled=false;
b.onclick=e=>{e.preventDefault();e.stopPropagation();
if(it.flee&&!fled){fled=true;const w=b.closest(".egg-scale-wrap");b.remove();if(w)w.remove();
b.classList.remove("in-card","in-h1");b.classList.add("fled");const spots=EGG_SPOTS.filter(x=>x!==(it.spot||"頁面最下方")&&!x.startsWith("畫面角落"));
eggPlace(view,b,it,spots[Math.floor(Math.random()*spots.length)]);eggToast(it.fleeText||"咦？它溜走了……");return;}
eggGetScale(it,b);};
const put=()=>{if(!view.classList.contains("on"))return;eggPlace(view,b,it,it.spot||"頁面最下方");};
const wait=Math.max(0,Math.min(300,+it.delay||0));
if(wait)eggTimers.push(setTimeout(put,wait*1000));else put();
});
}
function eggGetScale(it,btn){
const sc=EGGS.scales,s=eggState(),k=eggScaleKey(it);if(s.scales[k])return;
s.scales[k]=Date.now();
const h1=document.querySelector(".view.on h1");if(h1){const c=h1.cloneNode(true);c.querySelectorAll("span,small,button,.egg-scale").forEach(x=>x.remove());const t=c.textContent.trim().slice(0,40);if(t){s.where=s.where||{};s.where[k]=t;}}
eggSave(s);btn.classList.add("got");setTimeout(()=>{const w=btn.closest(".egg-scale-wrap");(w||btn).remove();},650);
const items=sc.items||[],keys=items.map(eggScaleKey),got=keys.filter(x=>s.scales[x]).length,tot=keys.length,name=sc.name||"龍鱗",i=items.indexOf(it),all=got>=tot;
eggItem({
kicker:all?`${name}全部找齊了！`:"獲得道具",icon:eggIconHtml(),name:eggItemTitle(it,i),rarity:it.rarity,type:sc.itemType||"珍貴素材",
no:`No.${i+1} / ${tot}`,where:(s.where||{})[k]||eggPlaceName(it.page),note:it.note,story:it.story,img:safeImg(it.imageUrl),clue:it.clue,
got,tot,label:name,
onClose:()=>{
if(all){eggFound("scales");setTimeout(()=>{eggDragon();eggSay(sc.speaker,sc.completeText||"全部找齊了！");},500);}
const P=EGGS.pet||{};if(P.enabled!==false&&got===eggPetNeed(sc)&&got>0)setTimeout(()=>eggSay(P.speaker||sc.speaker,String(P.wakeText||"").trim()||"收藏冊裡的那顆蛋……好像動了一下？"),all?2600:400);
}
});
}
let eggItemQ=[],eggItemEl=null,eggItemFrom=null;
function eggItem(o){eggItemQ.push(o);if(!eggItemEl||!eggItemEl.classList.contains("on"))eggItemNext();}
function eggItemNext(){const o=eggItemQ.shift();if(o)eggItemShow(o);}
function eggItemShow(o){
if(!eggItemEl){
eggItemEl=document.createElement("div");eggItemEl.id="eggItem";eggItemEl.className="egg-item";eggItemEl.setAttribute("role","dialog");eggItemEl.setAttribute("aria-modal","true");document.body.append(eggItemEl);
eggItemEl.addEventListener("click",e=>{
if(e.target.closest(".ei-ok")){eggItemClose();return;}
if(e.target.closest(".ei-book")){eggItemClose(true);return;}
if(e.target.closest(".ei-icon")){eggItemEl.querySelector(".ei-stage").classList.toggle("zoom");return;}
const g=e.target.closest("[data-go]");if(g){eggBookOpen(+g.dataset.go);return;}
if(e.target.closest(".ei-scroll a[href^='#']"))eggItemClose();
});
}
const wasOn=eggItemEl.classList.contains("on");if(!wasOn)eggItemFrom=document.activeElement;
const stars=n=>{n=Math.max(0,Math.min(5,String(n||"").replace(/[^★]/g,"").length));return n?`<span class="ei-stars" aria-label="稀有度 ${n} 星">${"★".repeat(n)}<s>${"★".repeat(5-n)}</s></span>`:"";};
const story=String(o.story||"").trim(),clue=String(o.clue||"").trim(),pct=o.tot?Math.round(o.got/o.tot*100):0;
eggItemEl.setAttribute("aria-label",(o.kicker||"獲得道具")+"："+o.name);
eggItemEl.innerHTML=`<div class="ei-card">
<i class="ei-corner tl"></i><i class="ei-corner tr"></i><i class="ei-corner bl"></i><i class="ei-corner br"></i>
<div class="ei-kicker"><span>✦</span>${esc(o.kicker||"獲得道具")}<span>✦</span></div>
<div class="ei-stage"><div class="ei-rays" aria-hidden="true"></div><div class="ei-sparks" aria-hidden="true">${"<i></i>".repeat(8)}</div>
<button type="button" class="ei-icon" aria-label="放大或縮小圖示"><span class="ei-icon-in">${o.icon||""}</span></button></div>
<div class="ei-hint">點圖示放大・${matchMedia("(pointer:coarse)").matches?"用手指拖曳":"移動滑鼠"}可以轉動觀察</div>
<h2 class="ei-name">${esc(o.name||"")}</h2>
<div class="ei-meta">${stars(o.rarity)}<span class="ei-tag">${esc(o.type||"道具")}</span>${o.no?`<span class="ei-no">${esc(o.no)}</span>`:""}</div>
<div class="ei-scroll">
${o.date?`<div class="ei-row"><span class="ei-lab">發現日期</span><span>${esc(o.date)}</span></div>`:""}
${o.where?`<div class="ei-row"><span class="ei-lab">發現地點</span><span>${o.whereHref?`<a href="${esc(o.whereHref)}">${esc(o.where)}</a>`:esc(o.where)}</span></div>`:""}
${o.note?`<div class="ei-row ei-say"><span class="ei-lab">說明</span><span>「${inline(o.note)}」</span></div>`:""}
${o.img?`<div class="ei-pic art full" data-zoom="${esc(o.img)}" style="cursor:zoom-in">${pic(o.img,"item",o.name||"")}</div>`:""}
${story?`<div class="ei-story notebody rich">${blocks(story).join("")}</div>`:""}
${clue?`<div class="ei-clue"><b>📜 ${o.nav?"線索":"獲得線索"}</b>${inline(clue)}</div>`:""}
</div>
${o.tot?`<div class="ei-prog"><div class="ei-bar"><i style="width:${pct}%"></i></div><span>${esc(o.label||"收集")}　${o.got} / ${o.tot}</span></div>`:""}
${o.nav?`<div class="ei-btns ei-nav">${o.nav.total>1?`<button type="button" class="ei-pv" data-go="${o.nav.prev}">‹ 上一片</button>`:""}<button type="button" class="ei-ok">關閉</button>${o.nav.total>1?`<button type="button" class="ei-nx" data-go="${o.nav.next}">下一片 ›</button>`:""}</div>
${o.nav.total>1?`<div class="ei-page">${o.nav.pos} / ${o.nav.total}</div>`:""}`
:`<div class="ei-btns"><button type="button" class="ei-book">打開圖鑑</button><button type="button" class="ei-ok">收進背包 ▸</button></div>`}
</div>`;
eggItemEl._close=o.onClose||null;
const st=eggItemEl.querySelector(".ei-stage"),ic=eggItemEl.querySelector(".ei-icon-in");let drag=null,ry=0,rx=0;
const set=()=>{ic.style.transform=`rotateX(${rx}deg) rotateY(${ry}deg)`;};
st.addEventListener("pointermove",e=>{
if(drag){ry=drag.ry+(e.clientX-drag.x)*.9;rx=Math.max(-35,Math.min(35,drag.rx-(e.clientY-drag.y)*.5));set();return;}
if(e.pointerType!=="mouse")return;const r=st.getBoundingClientRect();ry=((e.clientX-r.left)/r.width-.5)*40;rx=-((e.clientY-r.top)/r.height-.5)*30;set();});
st.addEventListener("pointerdown",e=>{if(e.pointerType!=="mouse"){drag={x:e.clientX,y:e.clientY,ry,rx,t:Date.now()};}});
const end=e=>{if(!drag)return;const moved=Math.abs(e.clientX-drag.x)+Math.abs(e.clientY-drag.y);drag=null;if(moved>8){e.preventDefault();ic.classList.add("spin-back");rx=0;ry=0;set();setTimeout(()=>ic.classList.remove("spin-back"),500);st.dataset.dragged=Date.now();}};
st.addEventListener("pointerup",end);st.addEventListener("pointercancel",end);
st.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse"){rx=0;ry=0;set();}});
st.addEventListener("click",e=>{if(Date.now()-(+st.dataset.dragged||0)<300){e.stopPropagation();e.preventDefault();}},true);
eggItemEl.classList.toggle("book",!!o.nav);
if(wasOn&&o.nav){const c=eggItemEl.querySelector(".ei-card");c.classList.add("flip");}
else{eggItemEl.classList.remove("on");void eggItemEl.offsetWidth;eggItemEl.classList.add("on");}
document.documentElement.classList.add("modal-lock");
setTimeout(()=>{const b=eggItemEl.querySelector(o.focus||".ei-ok");if(b)b.focus({preventScroll:true});},wasOn?0:350);
}
function eggItemClose(toBook){
if(!eggItemEl||!eggItemEl.classList.contains("on"))return;
const cb=eggItemEl._close;eggItemEl._close=null;
eggItemEl.classList.remove("on");
if(!document.querySelector(".egg-book-modal.on"))document.documentElement.classList.remove("modal-lock");
if(eggItemFrom&&eggItemFrom.isConnected&&eggItemFrom.focus)try{eggItemFrom.focus({preventScroll:true});}catch(e){}
if(cb)cb();
if(toBook){eggItemQ=[];location.hash="#secrets";return;}
if(eggItemQ.length)setTimeout(eggItemNext,250);
}
document.addEventListener("keydown",e=>{
if(!eggItemEl||!eggItemEl.classList.contains("on"))return;
if(document.querySelector("#lb.on"))return;
if(e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();eggItemClose();}
else if(e.key==="Tab"){const f=[...eggItemEl.querySelectorAll("button,[data-zoom]")].filter(x=>x.offsetParent);if(!f.length)return;const a=f[0],z=f[f.length-1];
if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus();}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus();}}
else if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();e.stopImmediatePropagation();
const b=eggItemEl.querySelector(e.key==="ArrowLeft"?".ei-pv":".ei-nx");if(b)b.click();}
},true);
let eggTaps=[];
function eggLogo(){
const L=EGGS&&EGGS.logo;if(!eggOn(EGGS)||!eggOn(L))return;
const need=Math.max(3,Math.min(20,+L.clicks||7)),now=Date.now();
eggTaps=eggTaps.filter(t=>now-t<1500*need/7+1500);eggTaps.push(now);
if(eggTaps.length<need)return;eggTaps=[];
if((L.effect||"噴火")==="小龍飛過")eggDragon();else eggFire();
eggSay(L.speaker,eggPick(eggLines(L.lines).length?eggLines(L.lines):["哈啾！"]));
eggFound("logo");
}
function eggFire(){
if(eggCalm())return;const r=document.querySelector("header .logo img").getBoundingClientRect();
for(let i=0;i<10;i++){const f=document.createElement("span");f.className="egg-fire";f.textContent="🔥";f.style.left=(r.right-6)+"px";f.style.top=(r.top+r.height/2-12)+"px";
f.style.setProperty("--dx",(60+Math.random()*120)+"px");f.style.setProperty("--dy",(Math.random()*80-40)+"px");f.style.animationDelay=(i*40)+"ms";document.body.append(f);setTimeout(()=>f.remove(),1600);}
}
function eggDragon(){
if(eggCalm())return;const f=document.createElement("div");f.className="egg-fly";
const img=EGGS.logo&&imgOf(EGGS.logo,"dragon");f.innerHTML=img?`<img src="${esc(img)}" alt="">`:"🐉";document.body.append(f);setTimeout(()=>f.remove(),3600);
}
let eggIdleT=0,eggIdleDone=false;
function eggIdleReset(){
clearTimeout(eggIdleT);const I=EGGS&&EGGS.idle;if(!eggOn(EGGS)||!eggOn(I)||eggIdleDone)return;
eggIdleT=setTimeout(()=>{
if(document.hidden||document.documentElement.classList.contains("modal-lock")||cardsFsEl){eggIdleReset();return;}
eggIdleDone=true;eggSay(I.speaker,eggPick(eggLines(I.lines).length?eggLines(I.lines):["……還在看嗎？"]),true);eggFound("idle");
},Math.max(15,+I.seconds||60)*1000);
}
["scroll","pointerdown","keydown","touchstart"].forEach(ev=>addEventListener(ev,()=>{if(!eggIdleDone)eggIdleReset();},{passive:true}));
function eggTime(){
if(!eggOn(EGGS))return;const t=eggTaipei();
const N=EGGS.night;
if(eggOn(N)){const a=Math.max(0,Math.min(23,N.start===undefined||N.start===""?0:+N.start)),b=Math.max(0,Math.min(24,N.end===undefined||N.end===""?4:+N.end));
eggNightCfg={a,b,N};eggNight(true);}
const bd=EGGS.birthday;
EGG_BDAY=eggOn(bd)?(bd.list||[]).filter(x=>+x.month===t.m&&+x.day===t.d&&x.character):[];
if(EGG_BDAY.length&&!sessionStorage.getItem("egg-bday")){try{sessionStorage.setItem("egg-bday","1");}catch(e){}setTimeout(()=>eggBalloons(EGG_BDAY.map(x=>eggBdTheme(x))),900);}
}
let EGG_BDAY=[];
/* 深夜的堡壘：關燈 → 角色出來說話 → 說完開燈 5 分鐘 → 再關燈、角色再出現 */
let eggNightCfg=null,eggNightT=0,eggNightBusy=false,eggNightLast="";
const EGG_NIGHT_LIT="egg-night-lit",EGG_NIGHT_GAP=5*60*1000;
function eggIsNight(){if(!eggNightCfg)return false;const {a,b}=eggNightCfg,h=eggTaipei().h;return a<=b?(h>=a&&h<b):(h>=a||h<b);}
function eggNight(first){
clearTimeout(eggNightT);if(!eggNightCfg)return;
const root=document.documentElement,night=eggIsNight();
let lit=0;try{lit=+localStorage.getItem(EGG_NIGHT_LIT)||0;}catch(e){}
const now=Date.now();
if(!night){root.classList.remove("egg-night");eggNightT=setTimeout(eggNight,60000);return;}
if(lit>now){root.classList.remove("egg-night");eggNightT=setTimeout(eggNight,Math.min(lit-now+50,60000));return;}
root.classList.add("egg-night");
if(eggNightBusy)return;
eggNightBusy=true;
eggNightT=setTimeout(()=>{
const N=eggNightCfg.N,all=eggLines(N.lines).length?eggLines(N.lines):["這麼晚了，還不睡嗎？"];
let pool=all.filter(x=>x!==eggNightLast);if(!pool.length)pool=all;const line=eggPick(pool);eggNightLast=line;
eggSay(N.speaker,line,false,()=>{
eggNightBusy=false;try{localStorage.setItem(EGG_NIGHT_LIT,String(Date.now()+EGG_NIGHT_GAP));}catch(e){}
eggNight();});
eggFound("night");},first?1800:1200);
}
const EGG_BD_THEMES={"金色":["#f6c453","#ff9a5a"],"櫻花粉":["#ff8fbf","#ffc2dc"],"星空藍":["#5b9dff","#9b8cff"],"薰衣草紫":["#b08cff","#f0a6ff"],"火焰紅":["#ff5e3a","#ffb347"],"森林綠":["#43c98a","#bfe86a"],"冰與火":["#4fc3ff","#ff8a3d"]};
const eggBdTheme=x=>{const k=Object.keys(EGG_BD_THEMES).find(k=>String(x.theme||"").startsWith(k))||"金色";return EGG_BD_THEMES[k];};
function eggTaipeiDate(){const d=new Date(new Date().toLocaleString("en-US",{timeZone:"Asia/Taipei"}));return new Date(d.getFullYear(),d.getMonth(),d.getDate());}
const eggBlownKey=x=>x.character+"|"+eggTaipeiDate().getFullYear();
function eggBlown(x,set){let m={};try{m=JSON.parse(localStorage.getItem("egg-bday-blown")||"{}")||{};}catch(e){}
if(set){m[eggBlownKey(x)]=Date.now();try{localStorage.setItem("egg-bday-blown",JSON.stringify(m));}catch(e){}}return !!m[eggBlownKey(x)];}
function eggMix(a,b,t){const p=h=>{h=h.replace("#","");if(h.length===3)h=[...h].map(c=>c+c).join("");return [0,2,4].map(i=>parseInt(h.substr(i,2),16));},x=p(a),y=p(b);return "#"+x.map((v,i)=>Math.round(v*t+y[i]*(1-t)).toString(16).padStart(2,"0")).join("");}
function eggCakeSvg(n,c1,c2){
n=Math.max(1,Math.min(9,Math.round(+n||3)));const uid="ebg"+Math.random().toString(36).slice(2,7),W=240,H=168,gap=Math.min(26,170/n),x0=W/2-gap*(n-1)/2;let cand="",flames="";
for(let i=0;i<n;i++){const x=x0+gap*i,mid=(n-1)/2,h=Math.round(74-Math.abs(i-mid)*(n>1?28/Math.max(1,mid):0)),top=138-h,cw=7.5;
const drip=i%3===0?`<path d="M${x-cw/2} ${top+3} q1.4 9 2.6 1 q.8 6 2 0" fill="url(#${uid}w)"/>`:i%3===1?`<path d="M${x+cw/2} ${top+3} q-1.2 12 -2.4 2" fill="url(#${uid}w)"/>`:"";
flames+=`<span class="eb-flm" data-i="${i}" style="left:${(x/W*100).toFixed(2)}%;top:${((top-36)/H*100).toFixed(2)}%"><span class="eb-glow"></span><svg viewBox="0 0 32 48"><path d="M16 9 C21.5 18 21 27 16 31 C11 27 10.5 18 16 9Z" fill="url(#${uid}f)"/><path d="M16 19 C18.2 24 18 28 16 29.5 C14 28 13.8 24 16 19Z" fill="#fffbe9"/><ellipse cx="16" cy="29" rx="1.6" ry="2.2" fill="#7fb4ff" opacity=".85"/></svg></span>`;
cand+=`<g class="eb-cd" data-i="${i}">
<rect x="${x-cw/2}" y="${top}" width="${cw}" height="${h}" rx="1.6" fill="url(#${uid}w)"/>
<rect x="${x-cw/2}" y="${top}" width="${cw}" height="${h}" rx="1.6" fill="url(#${uid}s)"/>
<ellipse cx="${x}" cy="${top+.6}" rx="${cw/2}" ry="1.5" fill="#fffaf2"/>${drip}
<path d="M${x} ${top} q-.6 -3 .4 -6" stroke="#2b2226" stroke-width="1.1" fill="none" stroke-linecap="round"/>
<path class="eb-smoke" d="M${x} ${top-6} c-5 -8 5 -12 0 -20 c-4 -7 4 -10 1 -18" stroke="#d9d2e6" stroke-width="1.6" fill="none" stroke-linecap="round" pathLength="100"/></g>`;}
return `<div class="eb-cw"><svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs>
<linearGradient id="${uid}w" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fffaf3"/><stop offset="1" stop-color="${eggMix(c1,"#f4ebe2",.3)}"/></linearGradient>
<linearGradient id="${uid}s" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset=".35" stop-color="#fff" stop-opacity=".25"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient>
<linearGradient id="${uid}f" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ff7a2e" stop-opacity=".2"/><stop offset=".35" stop-color="#ff9a2e"/><stop offset=".75" stop-color="#ffd166"/><stop offset="1" stop-color="#fff2b3"/></linearGradient>
<radialGradient id="${uid}g"><stop offset="0" stop-color="#ffcf70" stop-opacity=".55"/><stop offset=".45" stop-color="#ffb347" stop-opacity=".18"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
<linearGradient id="${uid}p" x1="0" x2="1"><stop offset="0" stop-color="${c1}" stop-opacity=".15"/><stop offset=".5" stop-color="${c2}" stop-opacity=".95"/><stop offset="1" stop-color="${c1}" stop-opacity=".15"/></linearGradient>
<radialGradient id="${uid}r" cy="0"><stop offset="0" stop-color="#ffc870" stop-opacity=".22"/><stop offset="1" stop-color="#ffc870" stop-opacity="0"/></radialGradient>
</defs>
<ellipse class="eb-pool" cx="${W/2}" cy="140" rx="104" ry="22" fill="url(#${uid}r)"/>
${cand}
<path d="M${W/2-100} 140 Q${W/2} 152 ${W/2+100} 140" stroke="url(#${uid}p)" stroke-width="1.4" fill="none"/>
<ellipse cx="${W/2}" cy="141" rx="92" ry="3.2" fill="url(#${uid}p)" opacity=".55"/>
<circle cx="${W/2}" cy="147" r="1.8" fill="${c2}"/></svg>${flames}</div>`;
}
function eggBdCorner(){return `<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M2 40 V8 Q2 2 8 2 H40" fill="none" stroke="currentColor" stroke-width="1"/><path d="M8 30 V12 Q8 8 12 8 H30" fill="none" stroke="currentColor" stroke-width=".7" opacity=".6"/><path d="M14 14 q8 2 10 10 q-8 -2 -10 -10Z" fill="currentColor" opacity=".7"/><circle cx="40" cy="2" r="1.6" fill="currentColor"/><circle cx="2" cy="40" r="1.6" fill="currentColor"/></svg>`;}
function eggBdSeal(c1,c2){const id="ebs"+Math.random().toString(36).slice(2,7);let p="";for(let i=0;i<24;i++){const a=i/24*Math.PI*2,r=i%2?27:29.5;p+=(i?"L":"M")+(32+Math.cos(a)*r).toFixed(1)+" "+(32+Math.sin(a)*r).toFixed(1);}
let pet="";for(let i=0;i<8;i++)pet+=`<ellipse cx="32" cy="21.5" rx="2.6" ry="6.5" transform="rotate(${i*45} 32 32)" fill="none" stroke="rgba(255,255,255,.55)" stroke-width=".9"/>`;
return `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="${id}" cx=".38" cy=".32"><stop offset="0" stop-color="${eggMix(c2,"#ffffff",.7)}"/><stop offset=".55" stop-color="${c1}"/><stop offset="1" stop-color="${eggMix(c1,"#1a0f22",.55)}"/></radialGradient></defs>
<path d="${p}Z" fill="url(#${id})"/><circle cx="32" cy="32" r="19" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="1.4"/><circle cx="32" cy="32" r="17.5" fill="none" stroke="rgba(255,255,255,.35)" stroke-width=".7"/>${pet}<circle cx="32" cy="32" r="3" fill="rgba(255,255,255,.65)"/></svg>`;}
function eggBirthdayBanner(){
document.querySelectorAll(".egg-bday,.egg-bday-soon").forEach(x=>x.remove());
const here=eggHash(location.hash),view=document.querySelector(".view.on");if(!view)return;
eggBirthdaySoon(here,view);
if(!EGG_BDAY.length)return;
EGG_BDAY.forEach(x=>{if(here!=="home"&&here!=="char-"+x.character)return;
const [c1,c2]=eggBdTheme(x),h=charOf(x.character),av=h&&imgOf(h,"avatar"),t=eggTaipeiDate(),done=eggBlown(x);
const n=Math.max(1,Math.min(9,Math.round(+x.candles||3))),gImg=safeImg(x.giftImage),gLink=safeImg(x.giftLink),hasGift=String(x.gift||"").trim()||gImg||gLink;
const MON=["January","February","March","April","May","June","July","August","September","October","November","December"];
const d=document.createElement("section");d.className="egg-bday"+(done?" blown":"");d.style.setProperty("--bd1",c1);d.style.setProperty("--bd2",c2);
d.setAttribute("aria-label",x.character+"的生日");
d.innerHTML=`<div class="eb-dust" aria-hidden="true">${Array.from({length:16},(_,i)=>`<i style="left:${(i*41+9)%100}%;animation-delay:${-(i*1.7)%12}s;animation-duration:${9+(i*7)%6}s;--s:${.6+(i%4)*.35}"></i>`).join("")}</div>
<div class="eb-frame" aria-hidden="true">${[0,1,2,3].map(k=>`<span class="eb-cn c${k}">${eggBdCorner()}</span>`).join("")}</div>
<div class="eb-body">
<div class="eb-main">
<div class="eb-orn" aria-hidden="true"><i></i><b>✦</b><i></i></div>
<div class="eb-kicker">Happy Birthday</div>
<div class="eb-date">${MON[t.getMonth()]} <em>${t.getDate()}</em></div>
<a class="eb-av" href="#char-${enc(x.character)}" aria-label="${esc(x.character)}"><span class="eb-ring" aria-hidden="true"></span>${av?`<img src="${esc(av)}" alt="">`:`<span class="eb-ph">🎂</span>`}</a>
<div class="eb-text"><h2>今天是 <a href="#char-${enc(x.character)}">${esc(x.character)}</a> 的生日</h2>
${String(x.message||"").trim()?`<div class="eb-msg">${String(x.message).trim().split(/\n/).map(l=>inline(l)).join("<br>")}</div>`:""}</div>
</div>
<div class="eb-cake-box">
<button type="button" class="eb-cake" aria-label="吹熄蠟燭">${eggCakeSvg(n,c1,c2)}</button>
<div class="eb-tip" role="status">${done?"願望已經許好了":"輕觸燭火，替他吹熄蠟燭"}</div>
</div>
</div>
${hasGift?`<div class="eb-gift"${done?"":" hidden"}><div class="eb-seal">${eggBdSeal(c1,c2)}</div><div class="eb-paper">
<div class="eb-gift-h">${esc(x.giftTitle||"來自"+x.character+"的回禮")}</div>
${gImg?`<div class="art full" data-zoom="${esc(gImg)}" style="cursor:zoom-in">${pic(gImg,"bday",x.character)}</div>`:""}
${String(x.gift||"").trim()?`<div class="notebody rich">${blocks(x.gift).join("")}</div>`:""}
${gLink?`<a class="eb-go" href="${esc(gLink)}"${/^https?:/i.test(gLink)&&!gLink.startsWith(location.origin)?' target="_blank" rel="noopener"':""}><span class="eb-go-t">${esc(String(x.giftLinkText||"").trim()||"打開禮物")}</span><span class="eb-go-a" aria-hidden="true">→</span></a>`:""}</div></div>`:""}`;
if(done)d.querySelectorAll(".eb-cd,.eb-flm").forEach(c=>c.classList.add("out"));
const cake=d.querySelector(".eb-cake"),tip=d.querySelector(".eb-tip");
cake.onclick=()=>{
const lit=[...d.querySelectorAll(".eb-cd:not(.out)")];if(!lit.length){cake.classList.remove("wiggle");void cake.offsetWidth;cake.classList.add("wiggle");return;}
lit[0].classList.add("out");const fl=d.querySelector(`.eb-flm[data-i="${lit[0].dataset.i}"]`);if(fl)fl.classList.add("out");const left=lit.length-1;
if(left){tip.textContent=["再吹一口","還差一點點","再一下就好"][left%3]+`　·　還有 ${left} 根`;return;}
eggBlown(x,true);d.classList.add("blown");tip.textContent="願望已經許好了";
const r=cake.getBoundingClientRect();setTimeout(()=>{eggBurst(r.left+r.width/2,r.top+r.height*.25,[c1,c2,"#fff","#ffe6a8"]);
const g=d.querySelector(".eb-gift");if(g){g.hidden=false;g.classList.add("open");}
eggSay(x.character,String(x.wishLine||"").trim()||"謝謝你陪我過生日。");eggFound("birthday");},450);
};
if(here==="home")view.prepend(d);else (view.querySelector("h1")||view.firstElementChild).after(d);
});
}
function eggBirthdaySoon(here,view){
const bd=EGGS.birthday,days=Math.round(+((bd||{}).countdownDays)||0);if(!eggOn(bd)||days<1||!here.startsWith("char-"))return;
const name=here.slice(5),x=(bd.list||[]).find(y=>y.character===name&&+y.month&&+y.day);if(!x||EGG_BDAY.includes(x))return;
const t=eggTaipeiDate();let b=new Date(t.getFullYear(),+x.month-1,+x.day);if(b<t)b=new Date(t.getFullYear()+1,+x.month-1,+x.day);
const left=Math.round((b-t)/864e5);if(left<1||left>days)return;
const [c1]=eggBdTheme(x),el=document.createElement("div");el.className="egg-bday-soon";el.style.setProperty("--bd1",c1);
el.innerHTML=`<span class="eb-soon-d" aria-hidden="true">✦</span>再過 <b>${left}</b> 天，就是${esc(name)}的生日`;(view.querySelector("h1")||view.firstElementChild).after(el);
}
function eggBalloons(themes){
if(eggCalm())return;const cols=[...new Set(themes.flat().concat(["#ff6b9d","#ffd23f","#7c5cff"]))];
const box=document.createElement("div");box.className="egg-balloons";box.setAttribute("aria-hidden","true");document.body.append(box);
for(let i=0;i<9;i++){const b=document.createElement("i");const c=cols[i%cols.length];b.style.setProperty("--c",c);b.style.left=(6+i*10.5+Math.random()*4)+"%";
b.style.animationDuration=(6+Math.random()*3)+"s";b.style.animationDelay=(Math.random()*1.6)+"s";b.style.setProperty("--sway",(Math.random()*40-20)+"px");
b.onpointerdown=()=>{if(b.classList.contains("pop"))return;b.classList.add("pop");const r=b.getBoundingClientRect();eggBurst(r.left+r.width/2,r.top+r.height/2,[c,"#fff"],14);};
box.append(b);}
setTimeout(()=>box.remove(),11000);
}
function eggBurst(x,y,cols,count){
if(eggCalm())return;count=count||64;
for(let i=0;i<count;i++){const c=document.createElement("i");c.className="egg-burst"+(i%3===0?" round":i%3===1?" long":"");
const a=Math.random()*Math.PI*2,v=80+Math.random()*200;
c.style.left=x+"px";c.style.top=y+"px";c.style.background=cols[i%cols.length];
c.style.setProperty("--dx",Math.cos(a)*v+"px");c.style.setProperty("--dy",Math.sin(a)*v-120+"px");c.style.setProperty("--r",(Math.random()*720-360)+"deg");
c.style.animationDuration=(1.3+Math.random()*.9)+"s";document.body.append(c);setTimeout(()=>c.remove(),2400);}
}
function eggConfetti(){
if(eggCalm())return;const cols=["#ffd23f","#ff6b9d","#7c5cff","#4fd1c5","#ff8a3d"];
for(let i=0;i<46;i++){const c=document.createElement("i");c.className="egg-confetti";c.style.left=Math.random()*100+"vw";c.style.background=cols[i%cols.length];
c.style.animationDuration=(2.2+Math.random()*1.8)+"s";c.style.animationDelay=(Math.random()*.6)+"s";document.body.append(c);setTimeout(()=>c.remove(),4800);}
}
let eggEntryTaps=[];
function eggFooter(){
if(!eggOn(EGGS)||!eggEntries().length)return;
const b=document.createElement("button");b.type="button";b.className="egg-entry";b.textContent=EGGS.entrySymbol||"✦";b.setAttribute("aria-label","？");
b.onclick=()=>{const need=EGGS.entry==="連點三下"?3:1,now=Date.now();eggEntryTaps=eggEntryTaps.filter(t=>now-t<1200);eggEntryTaps.push(now);if(eggEntryTaps.length>=need){eggEntryTaps=[];location.hash="secrets";}};
$("#footer").append(b);
}
function renderSecrets(){
const box=$("#secretsPage");if(!box)return;
if(!eggOn(EGGS)){box.innerHTML=`<h1>這裡什麼都沒有</h1>`;return;}
const E=eggEntries(),s=eggState(),n=E.filter(e=>s.found[e.key]).length,tot=E.length,done=tot&&n===tot;
const sc=EGGS.scales,scKeys=eggOn(sc)?(sc.items||[]).map(eggScaleKey):[],scGot=scKeys.filter(k=>s.scales[k]).length;
const R=EGGS.reward||{},rImg=imgOf(R,"image");
box.innerHTML=`<div class="eyebrow">收藏冊</div><h1>${esc(EGGS.title||"堡壘的秘密")}</h1>
${EGGS.intro?`<p style="color:var(--muted)">${inline(EGGS.intro)}</p>`:""}
<p style="margin:14px 0 0;font-size:14px;color:var(--muted)">已找到 ${n} / ${tot}</p><div class="secrets-bar"><i style="width:${tot?Math.round(n/tot*100):0}%"></i></div>
<div class="secrets-list">${E.map(e=>{const f=!!s.found[e.key];
return `<div class="secret${f?"":" no"}"><span class="sc-ic" aria-hidden="true">${f?e.icon:"❔"}</span><h3>${f?esc(e.title):"？？？"}</h3><p>${f?inline(e.text):"提示："+inline(e.hint)}</p>${e.key==="scales"&&!f?`<small>已找到 ${scGot} / ${scKeys.length}</small>`:""}</div>`;}).join("")}</div>
${eggPetHtml(sc,s)}
${eggBookHtml(sc,s)}
${eggCluesHtml(sc,s)}
${!done?`<div class="secret-reward lock">🔒 ${inline(R.lockedText||"找齊所有秘密後，這裡會出現一份獎勵。")}</div>`
:R.sealed?`<div class="secret-reward seal" id="eggSeal"><div class="egg-seal-ic" aria-hidden="true">🔮</div><h2 style="margin:0 0 6px">${esc(R.sealTitle||"最後的封印")}</h2><p>${inline(R.askText||"把收集到的線索拼成一句密語，就能打開最後的獎勵。")}</p>
<form class="egg-seal-f"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="密語" placeholder="輸入密語"><button class="btn" type="submit">解開封印</button></form><p class="egg-seal-msg" role="status"></p></div>`
:eggRewardHtml(R.title,rImg,R.text)}
<div class="egg-reset"><button type="button">↺ 清除我的彩蛋紀錄</button><p>清除後，這台裝置會回到第一次來的狀態，可以重新探索一次。</p></div>`;
box.querySelectorAll(".egg-slot[data-i]").forEach(b=>b.onclick=()=>eggBookOpen(+b.dataset.i,b));
const rb=box.querySelector(".egg-reset button");let armed=0;
rb.onclick=()=>{
if(Date.now()-armed>4000){armed=Date.now();rb.classList.add("armed");rb.textContent="確定要清除嗎？再按一次";setTimeout(()=>{if(rb.isConnected&&Date.now()-armed>=4000){rb.classList.remove("armed");rb.textContent="↺ 清除我的彩蛋紀錄";}},4100);return;}
try{localStorage.removeItem(EGG_KEY);localStorage.removeItem(EGG_PASS);sessionStorage.removeItem("egg-night");localStorage.removeItem("egg-night-lit");sessionStorage.removeItem("egg-bday");localStorage.removeItem("egg-bday-blown");localStorage.removeItem(EGG_BUDDY);}catch(e){}
eggClearScales();eggBuddySync();renderSecrets();scrollTo(0,0);eggToast("已清除，這台裝置回到第一次來的狀態");
};
if(done&&R.sealed)eggSealInit(R);
}
const eggItemTitle=(it,i)=>String(it.title||"").trim()||`第 ${i+1} 片${(EGGS.scales&&EGGS.scales.name)||"龍鱗"}`;
const eggIconHtml=()=>{const u=imgOf(EGGS.scales||{},"icon");return u?`<img src="${esc(u)}" alt="">`:EGG_SCALE_SVG;};
const eggDate=t=>{const d=new Date(t);return d.getFullYear()+"/"+String(d.getMonth()+1).padStart(2,"0")+"/"+String(d.getDate()).padStart(2,"0");};
function eggPlaceName(page){
const h=eggHash(page),pre=["read-","side-","char-","note-","tool-","term-"].find(x=>h.startsWith(x)),arg=pre?h.slice(pre.length):"";
try{
if(pre==="read-"||pre==="side-"){const c=(pre==="read-"?CHAPTERS:SIDE).find(x=>chId(x)===arg);if(c)return c.title;}
if(pre==="note-"){const n=NOTES.find(x=>chId(x)===arg);if(n)return n.title;}
if(pre==="tool-"){const t=TOOLS.find(x=>chId(x)===arg||x.id===arg);if(t)return t.title;}
if(pre==="char-")return arg;
}catch(e){}
return ({home:"首頁",stories:"故事",side:"角色故事",characters:"角色",commissions:"委託圖",tools:"小工具",notes:"文章",about:"關於",glossary:"名詞百科",secrets:"收藏冊"})[h]||(pre==="term-"?"名詞百科":"堡壘的某處");
}
function eggPetNeed(sc){const P=EGGS.pet||{},tot=((sc&&sc.items)||[]).length,n=Math.round(+P.need||0);return n>0?Math.min(n,tot):tot;}
function eggPetUrl(){const u=String((EGGS.pet||{}).url||"/noa/").trim();return /^(\/|https:\/\/)/.test(u)?u:"";}
function eggPetHatched(){const P=EGGS.pet||{};if(!eggOn(EGGS)||P.enabled===false||!eggPetUrl())return false;
const sc=EGGS.scales||{},s=eggState(),items=(eggOn(sc)&&sc.items)||[],got=items.filter(it=>s.scales[eggScaleKey(it)]).length;return got>=(eggOn(sc)?eggPetNeed(sc):0);}
function eggPetMode(){const m=String((EGGS.pet||{}).openIn||"").trim();return m==="整頁開啟"?"page":m==="網站內視窗"?"win":"follow";}
function eggPetHtml(sc,s){
const P=EGGS.pet||{};if(P.enabled===false)return "";
const url=eggPetUrl();if(!url)return "";
const items=(eggOn(sc)&&sc.items)||[],got=items.filter(it=>s.scales[eggScaleKey(it)]).length,need=eggOn(sc)?eggPetNeed(sc):0,open=got>=need;
const follow=eggPetMode()==="follow"&&/^\/(?!\/)/.test(url),with_=follow&&eggBuddyGet().on;
const name=esc(P.title||"諾雅的蛋");
return `<div class="egg-pet${open?" open":""}"><div class="ep-egg" aria-hidden="true"><i></i><b></b></div><div class="ep-body">
<h2>${name}</h2>
${open?(follow?`<p>${with_?inline(P.followingText||"諾雅正跟著你逛堡壘，就在畫面的角落。"):inline(P.openText||"蛋殼裂開了，諾雅在裡面等你。")}</p>
<div class="ep-acts"><button type="button" class="btn ep-follow">${with_?esc(P.homeText||"讓諾雅回蛋裡休息"):esc(P.buttonText||"帶諾雅一起逛")+" ›"}</button><a class="ep-big" href="${esc(url)}" data-pet="${esc(url)}">打開大畫面</a></div>`
:`<p>${inline(P.openText||"蛋殼裂開了，諾雅在裡面等你。")}</p><a class="btn ep-go" href="${esc(url)}" data-pet="${esc(url)}">${esc(P.buttonText||"去看諾雅")} ›</a>`)
:`<p>${inline(P.lockedText||"一顆有藍色和橘色花紋的蛋，摸起來暖暖的。好像在等著什麼……")}</p>
<div class="ep-prog"><div class="ep-bar"><i style="width:${need?Math.round(got/need*100):0}%"></i></div><span>${esc(sc.name||"龍鱗")} ${got} / ${need}</span></div>`}
</div></div>`;
}
function eggBookHtml(sc,s){
if(!eggOn(sc))return "";const items=sc.items||[];if(!items.length)return "";
const got=items.filter(it=>s.scales[eggScaleKey(it)]).length;
return `<div class="egg-book"><h2>${esc(sc.bookTitle||((sc.name||"龍鱗")+"圖鑑"))}<small>${got} / ${items.length}</small></h2>
${got?`<p class="egg-book-tip">點一下撿到的${esc(sc.name||"龍鱗")}，看看它留下了什麼。</p>`:""}
<div class="egg-book-grid">${items.map((it,i)=>s.scales[eggScaleKey(it)]
?`<button type="button" class="egg-slot" data-i="${i}"><span class="egg-slot-ic">${eggIconHtml()}</span><span class="egg-slot-no">No.${i+1}</span><span class="egg-slot-t">${esc(eggItemTitle(it,i))}</span></button>`
:`<div class="egg-slot no"><span class="egg-slot-ic" aria-hidden="true">？</span><span class="egg-slot-no">No.${i+1}</span><span class="egg-slot-t">${String(it.hint||"").trim()?inline(it.hint):"還沒找到"}</span></div>`).join("")}</div></div>`;
}
function eggBookOpen(i,from){
const sc=EGGS.scales||{},items=sc.items||[],s=eggState(),it=items[i];if(!it)return;
const k=eggScaleKey(it);if(!s.scales[k])return;
const got=items.map((x,j)=>j).filter(j=>s.scales[eggScaleKey(items[j])]),pos=got.indexOf(i);
if(from&&!(eggItemEl&&eggItemEl.classList.contains("on")))eggItemFrom=from;
const at=s.scales[k],btn=document.activeElement&&document.activeElement.matches&&document.activeElement.matches(".ei-pv,.ei-nx")?"."+document.activeElement.className.split(" ")[0]:".ei-ok";
eggItemShow({kicker:sc.bookTitle||((sc.name||"龍鱗")+"圖鑑"),icon:eggIconHtml(),name:eggItemTitle(it,i),rarity:it.rarity,type:sc.itemType||"珍貴素材",
no:`No.${i+1} / ${items.length}`,date:typeof at==="number"&&at>1e12?eggDate(at):"",where:(s.where||{})[k]||eggPlaceName(it.page),whereHref:"#"+eggHash(it.page),
note:it.note,story:it.story,img:safeImg(it.imageUrl),clue:it.clue,
nav:{prev:got[(pos-1+got.length)%got.length],next:got[(pos+1)%got.length],pos:pos+1,total:got.length},focus:btn});
}
function eggBookClose(){eggItemClose();}
addEventListener("hashchange",()=>{if(eggItemEl&&eggItemEl.classList.contains("on")&&eggItemEl.classList.contains("book"))eggItemClose();});
function eggRewardHtml(title,img,text){
return `<div class="secret-reward"><h2 style="margin:0 0 6px">${esc(title||"給找齊秘密的你")}</h2>${img?`<div class="art full" data-zoom="${esc(img)}" style="cursor:zoom-in">${pic(img,"reward",title||"")}</div>`:""}<div class="notebody rich">${blocks(text||"謝謝你花時間探索這座堡壘。").join("")}</div></div>`;
}
function eggCluesHtml(sc,s){
if(!eggOn(sc))return "";
const all=(sc.items||[]).filter(it=>String(it.clue||"").trim());if(!all.length)return "";
const got=all.filter(it=>s.scales[eggScaleKey(it)]);
return `<div class="egg-clues"><h2>${esc(sc.clueTitle||"收集到的線索")}<small>${got.length} / ${all.length}</small></h2>${got.length?`<ol>${got.map(it=>`<li>${inline(it.clue)}</li>`).join("")}</ol>`:`<p>撿到${esc(sc.name||"龍鱗")}時會得到線索。</p>`}</div>`;
}
const EGG_PASS="fortress-secret-pass";
const eggNorm=t=>String(t||"").normalize("NFKC").replace(/[\s\p{P}\p{S}]+/gu,"").toLowerCase();
async function eggOpen(sealed,pass){
const m=/^egg1:([\w+/=]+)\.([\w+/=]+)\.([\w+/=]+)$/.exec(String(sealed||"").replace(/\s+/g,""));if(!m)throw new Error("format");
const b=x=>Uint8Array.from(atob(x),c=>c.charCodeAt(0));
const base=await crypto.subtle.importKey("raw",new TextEncoder().encode(eggNorm(pass)),"PBKDF2",false,["deriveKey"]);
const key=await crypto.subtle.deriveKey({name:"PBKDF2",salt:b(m[1]),iterations:250000,hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["decrypt"]);
return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:b(m[2])},key,b(m[3]))));
}
function eggSealInit(R){
const box=$("#eggSeal");if(!box)return;
const show=r=>{if(box.isConnected)box.outerHTML=eggRewardHtml(r.t,safeImg(r.i),r.x);};
let saved="";try{saved=localStorage.getItem(EGG_PASS)||"";}catch(e){}
if(saved)eggOpen(R.sealed,saved).then(show,()=>{try{if(localStorage.getItem(EGG_PASS)===saved)localStorage.removeItem(EGG_PASS);}catch(e){}});
const f=box.querySelector("form"),inp=f.querySelector("input"),btn=f.querySelector("button"),msg=box.querySelector(".egg-seal-msg");
f.onsubmit=async e=>{e.preventDefault();const v=inp.value;if(!eggNorm(v)){inp.focus();return;}
btn.disabled=true;msg.textContent="封印正在回應……";
try{const r=await eggOpen(R.sealed,v);try{localStorage.setItem(EGG_PASS,v);}catch(e){}
box.classList.add("open");msg.textContent="";setTimeout(()=>{if(!box.isConnected)return;show(r);eggConfetti();},eggCalm()?0:700);}
catch(err){btn.disabled=false;msg.textContent=err.message==="format"?"獎勵的密文好像壞掉了，請通知站主":(R.wrongText||"封印沒有反應……再想想看");
box.classList.remove("shake");void box.offsetWidth;box.classList.add("shake");inp.select();}
};
}
const eggScalesAwake=(sc,s)=>(sc.appear||"").startsWith("一開始")||!!s.opened||Object.keys(s.scales).length>0;
function eggOpenBook(){
const s=eggState();if(s.opened)return;
const sc=EGGS.scales,wasAwake=eggOn(sc)&&eggScalesAwake(sc,s);
s.opened=Date.now();eggSave(s);
if(!eggOn(sc)||wasAwake||!(sc.items||[]).length)return;
const t=String(sc.awakenText||"").trim()||`堡壘的各個角落，好像有什麼東西開始閃閃發光了……`;
setTimeout(()=>{if(sc.speaker)eggSay(sc.speaker,t);else eggToast("✨ "+t);},900);
}
function eggRoute(){if(!eggOn(EGGS))return;if(location.hash==="#secrets")eggOpenBook();eggScales();eggBirthdayBanner();eggIdleDone=false;eggIdleReset();if(location.hash==="#secrets")renderSecrets();eggBuddySync();}
let eggPetEl=null,eggPetBack=null;
function eggPetInline(){return eggPetMode()!=="page";}
function eggPetOpen(url){
if(!/^\/(?!\/)/.test(url)){location.href=url;return;}
if(!eggPetEl){
eggPetEl=document.createElement("div");eggPetEl.id="eggPet";eggPetEl.className="egg-petwin";
eggPetEl.setAttribute("role","dialog");eggPetEl.setAttribute("aria-modal","true");eggPetEl.setAttribute("aria-label","諾雅的寵物機");
eggPetEl.innerHTML='<div class="pw-card"><button type="button" class="pw-x" aria-label="關閉">✕</button><iframe title="諾雅的寵物機" loading="eager"></iframe></div>';
document.body.appendChild(eggPetEl);
eggPetEl.addEventListener("click",e=>{if(e.target===eggPetEl||e.target.closest(".pw-x"))eggPetClose();});
const fr=eggPetEl.querySelector("iframe");
fr.addEventListener("load",()=>{try{const d=fr.contentDocument;if(!d)return;
const st=d.createElement("style");st.textContent=".home{display:none!important}main{padding-top:clamp(14px,3vw,28px)}";d.head.appendChild(st);
const t=document.documentElement.dataset.theme;if(t)d.documentElement.dataset.theme=t;
d.addEventListener("keydown",e=>{if(e.key==="Escape")eggPetClose();});
d.querySelectorAll("a[href]").forEach(a=>{if(!a.target)a.target="_top";});
}catch(e){}});
}
const fr=eggPetEl.querySelector("iframe");
eggBuddyPause(true);
if(fr.dataset.src!==url){fr.dataset.src=url;fr.src=url;}
eggPetBack=document.activeElement;
eggPetEl.classList.add("on");
setTimeout(()=>eggPetEl.querySelector(".pw-x").focus(),30);
}
function eggPetClose(){if(!eggPetEl||!eggPetEl.classList.contains("on"))return;eggPetEl.classList.remove("on");
const fr=eggPetEl.querySelector("iframe");fr.dataset.src="";fr.src="about:blank";setTimeout(()=>eggBuddyPause(false),120);if(eggPetBack&&eggPetBack.focus)eggPetBack.focus();}
document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("a.ep-go[data-pet],a.ep-big[data-pet]");if(!a||!eggPetInline())return;
if(e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;e.preventDefault();eggPetOpen(a.dataset.pet);});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&eggPetEl&&eggPetEl.classList.contains("on")){e.preventDefault();e.stopImmediatePropagation();eggPetClose();}},true);
const EGG_BUDDY="egg-buddy";
let eggBuddyEl=null,eggBuddyPaused=false;
function eggBuddyGet(){try{return JSON.parse(localStorage.getItem(EGG_BUDDY))||{};}catch(e){return {};}}
function eggBuddySet(o){try{localStorage.setItem(EGG_BUDDY,JSON.stringify(Object.assign(eggBuddyGet(),o)));}catch(e){}}
function eggBuddyMax(){return Math.max(90,Math.min(300,Math.floor((innerHeight-110)*0.6),innerWidth-70));}
function eggBuddyW(){const w=+eggBuddyGet().w,d=innerWidth<600?120:168;return Math.round(Math.min(Math.max(w||d,90),eggBuddyMax()));}
function eggBuddySync(){
const want=eggPetHatched()&&eggPetMode()==="follow"&&/^\/(?!\/)/.test(eggPetUrl())&&eggBuddyGet().on;
if(!want){if(eggBuddyEl){eggBuddyEl.remove();eggBuddyEl=null;}return;}
if(!eggBuddyEl)eggBuddyMake();
eggBuddyEl.classList.toggle("min",!!eggBuddyGet().min);eggBuddyFit();eggBuddyPlace();
}
function eggBuddyMake(){
const el=document.createElement("div");el.id="eggBuddy";el.className="egg-buddy";
el.innerHTML=`<div class="eb2-bar"><span class="eb2-grip" title="拖曳移動">⠿ ${esc((EGGS.pet||{}).buddyName||"Noa")}</span><button type="button" class="eb2-big" aria-label="打開大畫面" title="打開大畫面">⤢</button><button type="button" class="eb2-min" aria-label="縮小" title="縮小">–</button><button type="button" class="eb2-x" aria-label="讓諾雅回蛋裡" title="讓諾雅回蛋裡">✕</button></div>
<div class="eb2-view"><iframe title="諾雅的寵物機（小）" tabindex="0"></iframe><button type="button" class="eb2-size" aria-label="調整大小（可用方向鍵）" title="拖曳調整大小"></button></div><button type="button" class="eb2-bubble" aria-label="展開諾雅的寵物機"></button>`;
document.body.appendChild(el);eggBuddyEl=el;
const fr=el.querySelector("iframe");
fr.addEventListener("load",()=>{try{const d=fr.contentDocument;if(!d||!d.querySelector(".dev"))return;
const st=d.createElement("style");st.id="ebMini";d.head.appendChild(st);eggBuddyCss(d);
const t=document.documentElement.dataset.theme;if(t)d.documentElement.dataset.theme=t;
d.querySelectorAll("a[href]").forEach(a=>{if(!a.target)a.target="_top";});
setTimeout(eggBuddyFit,60);
}catch(e){}});
if(!eggBuddyPaused)fr.src=eggPetUrl();
el.querySelector(".eb2-big").onclick=()=>eggPetOpen(eggPetUrl());
el.querySelector(".eb2-min").onclick=()=>{eggBuddySet({min:1});eggBuddySync();};
el.querySelector(".eb2-x").onclick=()=>{eggBuddySet({on:0});eggBuddySync();if(location.hash==="#secrets")renderSecrets();eggToast("諾雅回到收藏冊的蛋裡休息了");};
let drag=null;
const down=e=>{if(e.button)return;if(e.target.closest(".eb2-bar button"))return;const r=el.getBoundingClientRect();drag={x:e.clientX,y:e.clientY,r:innerWidth-r.right,b:innerHeight-r.bottom,moved:false,t:e.currentTarget};e.currentTarget.setPointerCapture(e.pointerId);};
const move=e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.hypot(dx,dy)<6)return;drag.moved=true;el.classList.add("drag");eggBuddyPlace(drag.r-dx,drag.b-dy);};
const up=e=>{if(!drag)return;const d=drag;drag=null;el.classList.remove("drag");
if(d.moved){const r=el.getBoundingClientRect();eggBuddySet({r:Math.round(innerWidth-r.right),b:Math.round(innerHeight-r.bottom)});}
else if(d.t.classList.contains("eb2-bubble")){eggBuddySet({min:0});eggBuddySync();}};
[el.querySelector(".eb2-grip"),el.querySelector(".eb2-bubble")].forEach(h=>{h.addEventListener("pointerdown",down);h.addEventListener("pointermove",move);h.addEventListener("pointerup",up);h.addEventListener("pointercancel",up);});
const sz=el.querySelector(".eb2-size");let rs=null,raf=0;
sz.addEventListener("pointerdown",e=>{if(e.button)return;e.preventDefault();rs={x:e.clientX,y:e.clientY,w:eggBuddyW()};sz.setPointerCapture(e.pointerId);el.classList.add("sizing");});
sz.addEventListener("pointermove",e=>{if(!rs)return;const dx=rs.x-e.clientX,dy=(rs.y-e.clientY)*0.75,d=Math.abs(dx)>=Math.abs(dy)?dx:dy;
const w=Math.round(Math.min(Math.max(rs.w+d,90),eggBuddyMax()));if(w===eggBuddyW())return;eggBuddySet({w});cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{eggBuddyFit();eggBuddyPlace();});});
const rsEnd=()=>{if(!rs)return;rs=null;el.classList.remove("sizing");eggBuddyFit();eggBuddyPlace();};
sz.addEventListener("pointerup",rsEnd);sz.addEventListener("pointercancel",rsEnd);
sz.addEventListener("keydown",e=>{const k={ArrowLeft:12,ArrowUp:12,ArrowRight:-12,ArrowDown:-12}[e.key];if(!k)return;e.preventDefault();
eggBuddySet({w:Math.min(Math.max(eggBuddyW()+k,90),eggBuddyMax())});eggBuddyFit();eggBuddyPlace();});
el.querySelector(".eb2-bubble").addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();eggBuddySet({min:0});eggBuddySync();}});
el.querySelector(".eb2-bubble").addEventListener("click",e=>{if(e.detail===0){eggBuddySet({min:0});eggBuddySync();}});
}
function eggBuddyDark(){const t=document.documentElement.dataset.theme;return t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches;}
function eggBuddyCss(d){const st=d.getElementById("ebMini");if(!st)return;const W=eggBuddyW(),bw=Math.round(Math.min(44,Math.max(26,W*.2))),fs=Math.round(Math.min(14,Math.max(10,W/12))),cs=eggBuddyDark()?"dark":"light";
if(eggBuddyEl)eggBuddyEl.querySelector("iframe").style.colorScheme=cs;
st.textContent=`:root{color-scheme:${cs}!important}html,body{background:transparent!important;overflow:hidden!important}
main{display:block!important;padding:0!important;margin:0!important;max-width:none!important}.side{display:none!important}
.dev{display:inline-block;vertical-align:top;margin-right:${bw}px;padding:7px!important;border-radius:14px!important;box-shadow:none!important}
.dev::before{inset:4px!important;border-radius:10px!important}
.scr{width:${W}px!important;box-shadow:0 0 0 2px #0b080e!important}
.btns{right:-${bw}px!important;top:10px!important;gap:5px!important}
.btns button{width:${bw}px!important;height:${Math.round(W/3.4)}px!important;font-size:${fs}px!important;padding:0!important;border-radius:0 8px 8px 0!important}`;}
function eggBuddyFit(){if(!eggBuddyEl)return;const fr=eggBuddyEl.querySelector("iframe");
try{const d=fr.contentDocument;eggBuddyCss(d);const dev=d&&d.querySelector(".dev");if(dev){const r=dev.getBoundingClientRect(),b=d.querySelector(".btns").getBoundingClientRect();
fr.style.width=Math.ceil(Math.max(r.right,b.right)+2)+"px";fr.style.height=Math.ceil(Math.max(r.bottom,b.bottom)+2)+"px";
const sc=d.querySelector(".scr").getBoundingClientRect(),k=Math.min(1.2,96/sc.width);
eggBuddyEl.style.setProperty("--bx",(30-(sc.left+sc.width/2)*k)+"px");eggBuddyEl.style.setProperty("--by",(30-(sc.top+sc.height*.7)*k)+"px");eggBuddyEl.style.setProperty("--bk",k);}}catch(e){}}
function eggBuddyPlace(r,b){if(!eggBuddyEl)return;const o=eggBuddyGet();
r=r==null?(o.r==null?14:o.r):r;b=b==null?(o.b==null?72:o.b):b;
const R=eggBuddyEl.getBoundingClientRect(),mw=Math.max(0,innerWidth-R.width-4),mh=Math.max(0,innerHeight-R.height-4);
eggBuddyEl.style.right=Math.min(Math.max(4,r),mw)+"px";eggBuddyEl.style.bottom=Math.min(Math.max(4,b),mh)+"px";}
function eggBuddyPause(p){eggBuddyPaused=p;if(!eggBuddyEl)return;const fr=eggBuddyEl.querySelector("iframe");eggBuddyEl.classList.toggle("paused",p);
if(p){fr.src="about:blank";}else{fr.src=eggPetUrl();}}
let eggBuddyRz=0;addEventListener("resize",()=>{clearTimeout(eggBuddyRz);eggBuddyRz=setTimeout(()=>{eggBuddyFit();eggBuddyPlace();},150);});
new MutationObserver(()=>{if(!eggBuddyEl)return;try{const d=eggBuddyEl.querySelector("iframe").contentDocument,t=document.documentElement.dataset.theme;if(d){if(t)d.documentElement.dataset.theme=t;else delete d.documentElement.dataset.theme;eggBuddyCss(d);}}catch(e){}})
.observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest(".ep-follow");if(!b)return;
const on=!eggBuddyGet().on;eggBuddySet({on:on?1:0,min:0});eggBuddySync();renderSecrets();
if(on)eggToast("諾雅跟上來了！換頁的時候它也會一直在角落陪你");else eggToast("諾雅回到收藏冊的蛋裡休息了");});