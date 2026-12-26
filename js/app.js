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
 $("#mClose").onclick=closeCard;$("#mNext").onclick=closeCard;wireWave();
 document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;if(S.open)closeCard();else $("#final").hidden=true});
 $("#fClose").onclick=()=>{$("#final").hidden=true;$("#btnRead").focus({preventScroll:true})};$("#again").onclick=()=>{$("#final").hidden=true;reset()};$("#share").onclick=share;
 new ResizeObserver(place).observe($("#stage"));window.onhashchange=route;route();
}
function route(){const h=location.hash||"#/read",[path,q]=h.split("?");const arc=path==="#/arcana";
 $("#viewRead").hidden=arc;$("#viewArcana").hidden=!arc;$("#side").style.display=arc?"none":"";
 document.querySelectorAll("nav a").forEach(a=>a.classList.toggle("on",a.dataset.route===(arc?"arcana":"read")));
 if(arc)renderGrid();else{const p=new URLSearchParams(q||"");if(p.get("cards")&&p.get("spread"))restore(p);else if(!S.spread)pick("mmc")}}
function pick(id){S.spread=S.spreads.find(s=>s.id===id);document.querySelectorAll("#spreadList button").forEach((b,i)=>b.classList.toggle("sel",S.spreads[i].id===id));
 $("#spreadInfo").innerHTML=`<strong>${S.spread.name}</strong><br>${S.spread.blurb}<ol>${S.spread.positions.map(p=>`<li>${p.name}</li>`).join("")}</ol>`;reset()}
function reset(){S.phase="idle";S.picks=[];S.seed=newSeed();S.deck=shuffled(S.seed);const st=$("#stage");st.innerHTML="";st.style.height="";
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
function place(){const st=$("#stage"),cs=[...st.querySelectorAll(".c")],W=st.clientWidth;if(!W||!cs.length)return;
 if(S.phase==="fan"){const per=Math.ceil(S.deck.length/3);cs.forEach((b,i)=>b.style.left=(65+(i%per)*((W-130)/per))+"px")}
 else if(S.phase==="laid"&&cs[0].querySelector(".lab")){const N=cs.length,small=W<700,per=small?Math.min(N,3):Math.min(N,5),rows=Math.ceil(N/per),rowH=small?186:200;
  st.style.height=small?(rows===1?"240px":(rows*rowH+20)+"px"):N>5?"470px":"";
  cs.forEach((b,k)=>{const row=Math.floor(k/per),col=k%per,cnt=Math.min(per,N-row*per),gap=small?W/per:Math.min(150,W/(cnt+.5)),lab=b.querySelector(".lab");
   b.style.left=(W/2+(col-(cnt-1)/2)*gap)+"px";b.style.top=(small?(rows===1?110:90+row*rowH):N>5?130+row*200:220)+"px";
   lab.style.width=small?(gap-8)+"px":"";lab.style.left=small?"50%":"";lab.style.marginLeft=small?-(gap-8)/2+"px":""})}}
function fan(){const st=$("#stage");st.innerHTML="";st.style.height="";S.phase="fan";S.picks=[];const n=S.deck.length,W=st.clientWidth-130,rows=3,per=Math.ceil(n/rows);
 S.deck.forEach((card,i)=>{const b=cardEl(card,rev(S.seed,card.id)),row=Math.floor(i/per),k=i%per;b.dataset.i=i;
  b.style.left=(65+k*(W/per))+"px";b.style.top=(90+row*122)+"px";b.style.transform="scale(.8)";const u=per>1?k/(per-1)*2-1:0;b.style.rotate=(u*14)+"deg";b.style.translate="0 "+(u*u*26)+"px";b.setAttribute("aria-label",`Face-down card ${i+1} of ${n}`);b.onclick=()=>choose(b,i);st.append(b)});
 setBtns(0,0,0,0);say(`Choose ${S.spread.count} card${S.spread.count>1?"s":""} by instinct. 0 of ${S.spread.count} chosen.`)}
function choose(b,i){if(S.phase!=="fan"||b.classList.contains("picked"))return;const card=S.deck[i];S.picks.push({card,r:rev(S.seed,card.id)});b.classList.add("picked");
 b.style.transform="scale(.8) translateY(-24px)";say(`${S.picks.length} of ${S.spread.count} chosen.`);if(S.picks.length===S.spread.count)layout()}
function layout(){S.phase="laid";setBtns(0,0,0,0);const st=$("#stage"),N=S.picks.length;
 setTimeout(()=>{st.innerHTML="";S.picks.forEach((p,k)=>{const b=cardEl(p.card,p.r);b.setAttribute("aria-label",`Card ${k+1}: ${S.spread.positions[k].name}, face down`);
  b.append(el("span","lab",S.spread.positions[k].name));b.onclick=()=>{S.idx=k;openCard()};st.append(b);setTimeout(()=>{b.classList.add("flip");b.setAttribute("aria-label",`${S.spread.positions[k].name}: ${p.card.name}${p.r?", reversed":""}. Open reading.`)},500+k*350)});place();
  setTimeout(()=>{setBtns(1,0,0,1);say("Your cards are revealed. Begin the reading to hear each one in order.")},700+N*350)},600)}
const file=k=>"audio/"+k.replace(/\//g,"-")+".mp3";
function keys(p,pos){const id=p.card.id;return pos?[`card/${id}`,`pos/${S.spread.id}/${S.idx+1}`,`${p.r?"rev":"up"}/${id}`]:[`card/${id}`,`about/${id}`]}
function openCard(p,pos,mode){mode=mode||"read";S.mode=mode;let item;
 if(mode==="read"){item=S.picks[S.idx];pos=S.spread.positions[S.idx]}else item=p;
 const c=item.card;S.open=true;S.lastFocus=document.activeElement;speechSynthesis.cancel();
 $("#mPos").textContent=pos?`${S.idx+1} of ${S.picks.length} · ${pos.name}`:(c.suit||"Major Arcana");
 $("#mTitle").textContent=c.name+(item.r?" (Reversed)":"");$("#mMeta").textContent=`${c.arcana} Arcana${c.suit?" · "+c.suit+" · "+c.element:""} · Role: ${c.role}`;
 $("#mAlt").textContent=c.alt;S.keys=keys(item,pos);const tr=S.keys.map(k=>N[k]).join(" ");$("#mTranscript").textContent=tr;S.script=tr;
 const a=$("#aud");a.pause();a.removeAttribute("src");loadWave(S.keys);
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
const W={d:[],pk:[],i:0,id:0,tts:false};
const total=()=>W.d.reduce((a,b)=>a+b,0)||1;
const pos=()=>W.d.slice(0,W.i).reduce((a,b)=>a+b,0)+($("#aud").currentTime||0);
async function loadWave(keys){const id=++W.id;W.d=[];W.pk=[];W.i=0;W.tts=false;draw();
 try{const ac=new OfflineAudioContext(1,1,44100);const bufs=await Promise.all(keys.map(k=>fetch(file(k)).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>ac.decodeAudioData(b))));
  if(id!==W.id)return;W.d=bufs.map(b=>b.duration);const sum=total();
  W.pk=bufs.flatMap(b=>{const x=b.getChannelData(0),n=Math.max(1,Math.round(72*b.duration/sum)),step=Math.floor(x.length/n);return Array.from({length:n},(_,k)=>{let q=0;for(let m=k*step;m<(k+1)*step;m+=32)q+=x[m]*x[m];return Math.sqrt(q/(step/32))})});
  const max=Math.max(...W.pk)||1;W.pk=W.pk.map(v=>v/max);draw()}catch(e){}}
function draw(){const c=$("#wave"),r=devicePixelRatio||1,w=c.clientWidth,h=c.clientHeight;if(!w)return;c.width=w*r;c.height=h*r;const g=c.getContext("2d");g.scale(r,r);
 const done=Math.min(1,pos()/total()),pk=W.pk.length?W.pk:Array(72).fill(.06),step=w/pk.length;
 const lit=g.createLinearGradient(0,0,0,h);lit.addColorStop(0,"#fff1c4");lit.addColorStop(.5,"#d9ae52");lit.addColorStop(1,"#8a6424");
 pk.forEach((v,k)=>{const bh=Math.max(3,v*h*.94),x=k*step;g.fillStyle=(W.pk.length&&(k+.5)/pk.length<=done)?lit:"rgba(201,162,74,.32)";g.beginPath();g.roundRect?g.roundRect(x+step*.2,(h-bh)/2,step*.6,bh,step*.3):g.rect(x+step*.2,(h-bh)/2,step*.6,bh);g.fill()});
 const s=Math.floor(W.pk.length?(done>0?pos():total()):0);$("#time").textContent=Math.floor(s/60)+":"+String(s%60).padStart(2,"0");c.setAttribute("aria-valuenow",Math.round(done*100))}
const playing=on=>{const b=$("#ttsPlay");b.classList.toggle("on",on);b.setAttribute("aria-label",on?"Pause narration":"Play narration")};
function frame(){const a=$("#aud");if(a.paused)return;draw();requestAnimationFrame(frame)}
function fallback(){const a=$("#aud");a.removeAttribute("src");W.tts=true;const u=new SpeechSynthesisUtterance(S.script);u.rate=.95;u.onend=()=>playing(false);playing(true);speechSynthesis.speak(u)}
function playFrom(i,t){speechSynthesis.cancel();if(!S.keys)return;const a=$("#aud"),keys=S.keys,tok=S.tok=(S.tok||0)+1;a.pause();W.tts=false;
 const play=(n,at)=>{if(tok!==S.tok)return;if(n>=keys.length){playing(false);draw();return}W.i=n;a.src=file(keys[n]);if(at)a.addEventListener("loadedmetadata",()=>{a.currentTime=at},{once:true});a.play().catch(()=>playing(false))};
 a.onended=()=>play(W.i+1);a.onerror=()=>{if(tok===S.tok)fallback()};play(i,t)}
function speak(){playFrom(0,0)}
function seek(f){if(!W.d.length)return;let t=Math.max(0,Math.min(.999,f))*total(),i=0;while(i<W.d.length-1&&t>=W.d[i]){t-=W.d[i];i++}playFrom(i,t)}
function wireWave(){const a=$("#aud"),c=$("#wave");
 a.onplay=()=>{playing(true);frame()};a.onpause=()=>{playing(false);draw()};
 $("#ttsPlay").onclick=()=>{if(W.tts){if(speechSynthesis.speaking){speechSynthesis.cancel();playing(false)}else fallback();return}
  if(!a.paused)a.pause();else if(a.src&&!a.ended)a.play();else speak()};
 c.onclick=e=>{const r=c.getBoundingClientRect();seek((e.clientX-r.left)/r.width)};
 c.onkeydown=e=>{const d={ArrowRight:5,ArrowLeft:-5}[e.key];if(d){e.preventDefault();seek((pos()+d)/total())}};
 new ResizeObserver(draw).observe(c)}
function closeCard(){if(!S.open)return;S.tok++;speechSynthesis.cancel();$("#aud").pause();$("#mVid").pause();S.open=false;$("#modal").hidden=true;
 if(S.mode==="read"){if(S.idx<S.picks.length-1){S.idx++;setTimeout(openCard,600)}else{makeShot();setTimeout(()=>{$("#shareMsg").textContent="";$("#final").hidden=false;$("#again").focus()},400)}}
 else if(S.lastFocus)S.lastFocus.focus()}
function renderGrid(){const g=$("#grid");g.innerHTML="";document.querySelectorAll(".filters button").forEach(b=>b.classList.toggle("sel",b.textContent===S.filter));
 S.cards.filter(c=>S.filter==="All"||(S.filter==="Major"?c.arcana==="Major":c.suit===S.filter)).forEach(c=>{
  const b=el("button","gc");b.innerHTML=`<div class="im"></div><div class="t"><h3>${c.name}</h3><p>${c.arcana==="Major"?"Major Arcana":c.suit} · ${c.role}</p><p>${c.alt.slice(0,110)}…</p>${c.illustrated?"":'<span class="tag">placeholder</span>'}</div>`;
  b.querySelector(".im").append(img(c));b.onclick=()=>openCard({card:c,r:false},null,"browse");g.append(b)})}
let shot=null;
const link=()=>`${location.origin}${location.pathname}#/read?spread=${S.spread.id}&cards=${S.picks.map(p=>p.card.id+(p.r?":r":":u")).join(",")}`;
const cap=t=>t[0].toUpperCase()+t.slice(1);
const shareText=()=>`My ${S.spread.name} reading\n\n`+S.picks.map((p,k)=>`${S.spread.positions[k].name}: ${p.card.name}${p.r?" (Reversed)":""}\n${cap(p.r?p.card.keywords_reversed:p.card.keywords_upright)}`).join("\n\n")+`\n\n${link()}`;
const load=src=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src});
function wrap(g,t,x,y,w,lh){let l="";for(const word of t.split(" ")){if(l&&g.measureText(l+" "+word).width>w){g.fillText(l,x,y);y+=lh;l=word}else l=l?l+" "+word:word}g.fillText(l,x,y);return y+lh}
async function makeShot(){shot=null;const picks=[...S.picks],sp=S.spread,n=picks.length,W=1080,per=n<=3?n:n<=4?2:n<=6?3:4,gap=28;
 const cw=Math.min(440,(W-gap*(per+1))/per),ch=cw*1.5,cell=ch+170,rows=Math.ceil(n/per);
 const [title,...imgs]=await Promise.all(["images/title.webp",...picks.map(p=>p.card.image)].map(load));
 const th=title?640*title.height/title.width:0,top=th+130,c=document.createElement("canvas");c.width=W;c.height=Math.round(top+rows*cell+60);const g=c.getContext("2d");
 const bg=g.createLinearGradient(0,0,0,c.height);bg.addColorStop(0,"#232a6b");bg.addColorStop(.5,"#0d1030");g.fillStyle=bg;g.fillRect(0,0,W,c.height);g.textAlign="center";
 if(title)g.drawImage(title,(W-640)/2,30,640,th);g.fillStyle="#f4ead2";g.font="34px Georgia,serif";g.fillText(sp.name,W/2,th+85);
 picks.forEach((p,k)=>{const row=Math.floor(k/per),cnt=Math.min(per,n-row*per),x=(W-cnt*cw-(cnt-1)*gap)/2+(k%per)*(cw+gap),y=top+row*cell,im=imgs[k];
  g.save();g.translate(x+cw/2,y+ch/2);if(p.r)g.rotate(Math.PI);if(im){g.fillStyle="#080a22";g.fillRect(-cw/2,-ch/2,cw,ch);const s=Math.min(cw/im.width,ch/im.height);g.drawImage(im,-im.width*s/2,-im.height*s/2,im.width*s,im.height*s)}g.restore();
  g.strokeStyle="#c9a24a";g.lineWidth=3;g.strokeRect(x,y,cw,ch);const m=x+cw/2;
  g.fillStyle="#76d9de";g.font="24px Georgia,serif";g.fillText(sp.positions[k].name,m,y+ch+36);
  g.fillStyle="#e8c26a";g.font="bold 27px Georgia,serif";let yy=wrap(g,p.card.name+(p.r?" (Reversed)":""),m,y+ch+72,cw,32);
  g.fillStyle="#f4ead2";g.font="22px Georgia,serif";wrap(g,cap(p.r?p.card.keywords_reversed:p.card.keywords_upright),m,yy,cw,27)});
 const blob=await new Promise(ok=>c.toBlob(ok,"image/jpeg",.9));shot=new File([blob],"my-reading.jpg",{type:"image/jpeg"})}
async function share(){const text=shareText(),msg=$("#shareMsg");
 if(!shot)await makeShot();
 try{if(navigator.canShare&&navigator.canShare({files:[shot]})){await navigator.share({title:"My tarot reading",text,files:[shot]});return}}catch(e){if(e.name==="AbortError")return}
 const a=el("a");a.href=URL.createObjectURL(shot);a.download=shot.name;document.body.append(a);a.click();a.remove();
 try{await navigator.clipboard.writeText(text);msg.textContent="Image saved. Description and link copied."}catch(e){msg.textContent=text}}
function restore(p){S.spread=S.spreads.find(s=>s.id===p.get("spread"));if(!S.spread)return;pick(S.spread.id);
 S.picks=p.get("cards").split(",").map(x=>{const[id,f]=x.split(":");return{card:S.cards.find(c=>c.id===id),r:f==="r"}}).filter(x=>x.card);if(S.picks.length===S.spread.count)layout()}
init();})();