(() => {
const $=s=>document.querySelector(s), el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const N={};const S={cards:[],spreads:[],spread:null,deck:[],picks:[],phase:"idle",seed:0,idx:0,open:false,mode:"read",filter:"All",lastFocus:null};
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const newSeed=()=>crypto.getRandomValues(new Uint32Array(1))[0];
function shuffled(seed){const r=rng(seed),d=[...S.cards].sort((a,b)=>S.cards.indexOf(a)-S.cards.indexOf(b));for(let i=d.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[d[i],d[j]]=[d[j],d[i]]}return d}
const rev=(seed,id)=>{if(!$("#rev").checked)return false;let h=seed;for(const ch of id)h=Math.imul(h^ch.charCodeAt(0),16777619);return rng(h)()<.3};
const say=m=>$("#status").textContent=m;
async function init(){
 [S.cards,S.spreads]=await Promise.all([fetch("data/cards.json",{cache:"no-cache"}).then(r=>r.json()),fetch("data/spreads.json",{cache:"no-cache"}).then(r=>r.json()),fetch("data/narration.json",{cache:"no-cache"}).then(r=>r.json()).then(n=>Object.assign(N,n))]);
 const ul=$("#spreadList");S.spreads.forEach(sp=>{const li=el("li"),b=el("button",null,`${sp.name} <small>(${sp.count})</small>`);b.onclick=()=>pick(sp.id);li.append(b);ul.append(li)});
 const f=$(".filters");["All","Major","Wands","Cups","Swords","Pentacles"].forEach(n=>{const b=el("button",null,n);b.onclick=()=>{S.filter=n;renderGrid()};f.append(b)});
 $("#revHelp").onclick=e=>{const t=$("#revText");t.hidden=!t.hidden;e.target.setAttribute("aria-expanded",!t.hidden)};
 $("#rev").onchange=()=>{if(S.phase!=="idle"){say("Reversal setting changed. Reshuffle to apply it.")}};
 $("#btnShuffle").onclick=shuffle;$("#btnCut").onclick=cut;$("#btnSpread").onclick=fan;$("#btnRead").onclick=()=>{S.idx=0;openCard()};
 $("#mClose").onclick=closeCard;$("#mNext").onclick=closeCard;$("#ttsPlay").onclick=speak;$("#ttsStop").onclick=()=>{S.tok++;speechSynthesis.cancel();$("#aud").pause()};
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&S.open)closeCard()});
 $("#again").onclick=()=>{$("#final").hidden=true;reset()};$("#share").onclick=share;
 window.onhashchange=route;route();
}
function route(){const h=location.hash||"#/read",[path,q]=h.split("?");const arc=path==="#/arcana";
 $("#viewRead").hidden=arc;$("#viewArcana").hidden=!arc;$("#side").style.display=arc?"none":"";
 document.querySelectorAll("nav a").forEach(a=>a.classList.toggle("on",a.dataset.route===(arc?"arcana":"read")));
 if(arc)renderGrid();else{const p=new URLSearchParams(q||"");if(p.get("cards")&&p.get("spread"))restore(p);else if(!S.spread)pick("mmc")}}
function pick(id){S.spread=S.spreads.find(s=>s.id===id);document.querySelectorAll("#spreadList button").forEach((b,i)=>b.classList.toggle("sel",S.spreads[i].id===id));
 $("#spreadInfo").innerHTML=`<strong>${S.spread.name}</strong><br>${S.spread.blurb}<ol>${S.spread.positions.map(p=>`<li>${p.name}</li>`).join("")}</ol>`;reset()}
function reset(){S.phase="idle";S.picks=[];S.seed=newSeed();S.deck=shuffled(S.seed);const st=$("#stage");st.innerHTML="";
 for(let i=0;i<14;i++){const c=cardEl(null);c.style.transform=`translate(${i*.6}px,${-i*.6}px)`;c.tabIndex=-1;st.append(c)}
 setBtns(1,0,0,0);say(`Ready. Focus on your question, then shuffle. You will choose ${S.spread.count} card${S.spread.count>1?"s":""}.`)}
function setBtns(a,b,c,d){["#btnShuffle","#btnCut","#btnSpread","#btnRead"].forEach((s,i)=>$(s).disabled=![a,b,c,d][i])}
function cardEl(card,r){const b=el("button","c");b.setAttribute("aria-label",card?card.name:"Face-down card");
 b.innerHTML=`<div class="in"><div class="b"></div><div class="f"></div></div>`;if(card)fillFace(b,card,r);return b}
function fillFace(b,card,r){const f=b.querySelector(".f");f.innerHTML="";f.append(img(card));b.classList.toggle("rv",!!r)}
function img(card){const w=el("div");w.style.cssText="position:absolute;inset:0";const i=new Image();i.alt="";i.src=card.image;i.onerror=()=>i.remove();const p=el("div","ph",card.name);w.append(p,i);return w}
function shuffle(){S.seed=newSeed();S.deck=shuffled(S.seed);S.phase="shuffled";const st=$("#stage");
 st.querySelectorAll(".c").forEach((c,i)=>{c.style.setProperty("--dx",(i%2?-1:1)*(50+i*3)+"px");c.style.setProperty("--r",(i%2?-1:1)*(6+i%5)+"deg");c.classList.remove("shuf");void c.offsetWidth;c.classList.add("shuf")});
 setBtns(0,0,0,0);say("Shuffling…");setTimeout(()=>{setBtns(1,1,0,0);say("Shuffled. Cut the deck when you feel ready.")},1700)}
function cut(){const r=rng(S.seed+7),n=Math.floor(20+r()*(S.deck.length-40));S.deck=[...S.deck.slice(n),...S.deck.slice(0,n)];S.phase="cut";
 const cs=[...$("#stage").querySelectorAll(".c")];cs.forEach((c,i)=>{c.style.transform=`translate(${i<7?-90:90}px,${(i%7)*-.6}px)`});
 setTimeout(()=>cs.forEach((c,i)=>c.style.transform=`translate(${i*.6}px,${-i*.6}px)`),900);
 setBtns(0,0,1,0);say("Deck cut.")}
function fan(){const st=$("#stage");st.innerHTML="";S.phase="fan";S.picks=[];const n=S.deck.length,W=st.clientWidth-130,rows=3,per=Math.ceil(n/rows);
 S.deck.forEach((card,i)=>{const b=cardEl(card,rev(S.seed,card.id)),row=Math.floor(i/per),k=i%per;b.dataset.i=i;
  b.style.left=(65+k*(W/per))+"px";b.style.top=(90+row*122)+"px";b.style.transform="scale(.8)";const u=per>1?k/(per-1)*2-1:0;b.style.rotate=(u*14)+"deg";b.style.translate="0 "+(u*u*26)+"px";b.setAttribute("aria-label",`Face-down card ${i+1} of ${n}`);b.onclick=()=>choose(b,i);st.append(b)});
 setBtns(0,0,0,0);say(`Choose ${S.spread.count} card${S.spread.count>1?"s":""} by instinct. 0 of ${S.spread.count} chosen.`)}
function choose(b,i){if(S.phase!=="fan"||b.classList.contains("picked"))return;const card=S.deck[i];S.picks.push({card,r:rev(S.seed,card.id)});b.classList.add("picked");
 b.style.transform="scale(.8) translateY(-24px)";say(`${S.picks.length} of ${S.spread.count} chosen.`);if(S.picks.length===S.spread.count)layout()}
function layout(){S.phase="laid";setBtns(0,0,0,0);const st=$("#stage"),N=S.picks.length;
 setTimeout(()=>{st.innerHTML="";const per=N>5?5:N,W=st.clientWidth;S.picks.forEach((p,k)=>{const b=cardEl(p.card,p.r),row=Math.floor(k/per),col=k%per,cnt=Math.min(per,N-row*per);
  b.style.left=(W/2+(col-(cnt-1)/2)*Math.min(150,W/(cnt+.5)))+"px";b.style.top=(N>5?130+row*200:220)+"px";b.setAttribute("aria-label",`Card ${k+1}: ${S.spread.positions[k].name}, face down`);
  b.append(el("span","lab",S.spread.positions[k].name));b.onclick=()=>{S.idx=k;openCard()};st.append(b);setTimeout(()=>{b.classList.add("flip");b.setAttribute("aria-label",`${S.spread.positions[k].name}: ${p.card.name}${p.r?", reversed":""}. Open reading.`)},500+k*350)});
  setTimeout(()=>{setBtns(1,0,0,1);say("Your cards are revealed. Begin the reading to hear each one in order.")},700+N*350)},600)}
const file=k=>"audio/"+k.replace(/\//g,"-")+".mp3";
function keys(p,pos){const id=p.card.id;return pos?[`card/${id}`,`pos/${S.spread.id}/${S.idx+1}`,`${p.r?"rev":"up"}/${id}`]:[`card/${id}`,`about/${id}`]}
function openCard(p,pos,mode){mode=mode||"read";S.mode=mode;let item;
 if(mode==="read"){item=S.picks[S.idx];pos=S.spread.positions[S.idx]}else item=p;
 const c=item.card;S.open=true;S.lastFocus=document.activeElement;speechSynthesis.cancel();
 $("#mPos").textContent=pos?`${S.idx+1} of ${S.picks.length} · ${pos.name}`:(c.suit||"Major Arcana");
 $("#mTitle").textContent=c.name+(item.r?" (Reversed)":"");$("#mMeta").textContent=`${c.arcana} Arcana${c.suit?" · "+c.suit+" · "+c.element:""} · Role: ${c.role}`;
 $("#mAlt").textContent=c.alt;S.keys=keys(item,pos);const tr=S.keys.map(k=>N[k]).join(" ");$("#mTranscript").textContent=tr;S.script=tr;
 const a=$("#aud");a.pause();a.removeAttribute("src");a.hidden=true
 const mc=$("#mCard");mc.classList.toggle("rv",!!item.r);const i=$("#mImg");i.src=c.image;i.hidden=false;i.onerror=()=>i.hidden=true;$("#mPh").textContent=c.name;
 $("#mNext").textContent=mode==="read"?(S.idx<S.picks.length-1?"Next card →":"Finish reading"):"Close";
 motion(c);
 mc.classList.remove("anim");void mc.offsetWidth;mc.classList.add("anim");
 $("#modal").hidden=false;$("#mClose").focus();
 const go=()=>{if(mode==="read")speak()};mc.querySelector(".face").addEventListener("animationend",go,{once:true});
 if(matchMedia("(prefers-reduced-motion:reduce)").matches)go()}
function motion(c){const v=$("#mVid"),btn=$("#mReplay");v.pause();v.hidden=true;btn.hidden=true;if(!c.video){v.removeAttribute("src");return}
 v.poster=c.image;v.src=c.video;btn.textContent="\u25B6 Play animation";btn.hidden=false;
 const start=()=>{v.hidden=false;v.currentTime=0;v.play().then(()=>{btn.hidden=true}).catch(()=>{v.hidden=true;btn.hidden=false})};
 btn.onclick=start;v.onended=()=>{btn.textContent="\u21BB Watch again";btn.hidden=false};v.onerror=()=>{v.hidden=true;btn.hidden=true};
 if(!matchMedia("(prefers-reduced-motion:reduce)").matches)start()}
function fallback(){const a=$("#aud");a.hidden=true;a.removeAttribute("src");const u=new SpeechSynthesisUtterance(S.script);u.rate=.95;speechSynthesis.speak(u)}
function speak(){speechSynthesis.cancel();if(!S.keys)return;const a=$("#aud");a.pause();let i=0;const keys=S.keys,tok=S.tok=(S.tok||0)+1;
 const play=()=>{if(tok!==S.tok||i>=keys.length)return;a.src=file(keys[i]);a.play().catch(()=>{})};
 a.hidden=false;a.onended=()=>{i++;play()};a.onerror=()=>{if(tok===S.tok)fallback()};play()}
function closeCard(){if(!S.open)return;S.tok++;speechSynthesis.cancel();$("#aud").pause();$("#mVid").pause();S.open=false;$("#modal").hidden=true;
 if(S.mode==="read"){if(S.idx<S.picks.length-1){S.idx++;setTimeout(openCard,600)}else{setTimeout(()=>{$("#final").hidden=false;$("#again").focus()},400)}}
 else if(S.lastFocus)S.lastFocus.focus()}
function renderGrid(){const g=$("#grid");g.innerHTML="";document.querySelectorAll(".filters button").forEach(b=>b.classList.toggle("sel",b.textContent===S.filter));
 S.cards.filter(c=>S.filter==="All"||(S.filter==="Major"?c.arcana==="Major":c.suit===S.filter)).forEach(c=>{
  const b=el("button","gc");b.innerHTML=`<div class="im"></div><div class="t"><h3>${c.name}</h3><p>${c.arcana==="Major"?"Major Arcana":c.suit} · ${c.role}</p><p>${c.alt.slice(0,110)}…</p>${c.illustrated?"":'<span class="tag">placeholder</span>'}</div>`;
  b.querySelector(".im").append(img(c));b.onclick=()=>openCard({card:c,r:false},null,"browse");g.append(b)})}
function share(){const u=`${location.origin}${location.pathname}#/read?spread=${S.spread.id}&cards=${S.picks.map(p=>p.card.id+(p.r?":r":":u")).join(",")}`;
 (navigator.share?navigator.share({title:"My Lineage Tarot reading",url:u}):navigator.clipboard.writeText(u).then(()=>$("#shareMsg").textContent="Link copied.")).catch(()=>{$("#shareMsg").textContent=u})}
function restore(p){S.spread=S.spreads.find(s=>s.id===p.get("spread"));if(!S.spread)return;pick(S.spread.id);
 S.picks=p.get("cards").split(",").map(x=>{const[id,f]=x.split(":");return{card:S.cards.find(c=>c.id===id),r:f==="r"}}).filter(x=>x.card);if(S.picks.length===S.spread.count)layout()}
init();})();