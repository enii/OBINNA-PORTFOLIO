/* STUNNED lobby: state, sound, sparks, tabs and matchmaking */
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt=n=>n.toLocaleString('en-GB');

/* ---------------- data ---------------- */
const TABS=['loadout','drip','operator','pass','store'];
const STATS=['Speed','Agility','Stun power','Armour'];
const PERK={
  Slipstream:['#4aa8ff','<path d="M8 10l9 8-9 8M18 10l9 8-9 8" fill="none" stroke="currentColor" stroke-width="3"/>'],
  Insulated:['#ffb53d','<path d="M18 4 30 9v9c0 8-6 12-12 14C12 30 6 26 6 18V9z" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M19 10 13 19h5l-2 7 7-10h-5z" fill="currentColor"/>'],
  'Dead calm':['#5fd47a','<path d="M4 14c4-4 8 4 14 0s10 4 14 0M4 22c4-4 8 4 14 0s10 4 14 0" fill="none" stroke="currentColor" stroke-width="2.6"/>'],
  'Low profile':['#4aa8ff','<path d="M4 24h28M8 18h20M12 12h12" stroke="currentColor" stroke-width="3"/>'],
  Spotter:['#ffb53d','<circle cx="18" cy="18" r="10" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="18" cy="18" r="3" fill="currentColor"/><path d="M18 3v6M18 27v6M3 18h6M27 18h6" stroke="currentColor" stroke-width="2.5"/>'],
  'Cold blooded':['#5fd47a','<path d="M18 4v28M6 11l24 14M30 11 6 25" stroke="currentColor" stroke-width="2.6"/>'],
  'Fast hands':['#4aa8ff','<path d="M6 26 18 8l12 18M12 26l6-9 6 9" fill="none" stroke="currentColor" stroke-width="2.6"/>'],
  Overcharge:['#5fd47a','<path d="M20 3 8 20h9l-3 13 14-19h-9z" fill="currentColor"/>']
};
const LO=[
  {n:'Shock and awe',slots:[
    {k:'Primary',n:'VX-9 Eel',t:'Submachine gun',att:5,st:[['Damage',62],['Range',44],['Handling',91]]},
    {k:'Secondary',n:'Arc-12',t:'Pistol · 3 attachments'},
    {k:'Lethal',n:'Tide mine',t:'Proximity charge',q:1},
    {k:'Tactical',n:'Stun charge',t:'Concussive · 1.5 s stun',q:2}],
   perks:['Slipstream','Insulated','Dead calm']},
  {n:'Long current',slots:[
    {k:'Primary',n:'Harpoon LR',t:'Marksman rifle',att:4,st:[['Damage',84],['Range',90],['Handling',38]]},
    {k:'Secondary',n:'Barb',t:'Combat knife'},
    {k:'Lethal',n:'Riptide frag',t:'Grenade',q:1},
    {k:'Tactical',n:'Ink cloud',t:'Smoke',q:2}],
   perks:['Low profile','Spotter','Cold blooded']},
  {n:'Close quarters',slots:[
    {k:'Primary',n:'Breaker-12',t:'Shotgun',att:3,st:[['Damage',92],['Range',22],['Handling',70]]},
    {k:'Secondary',n:'Arc-12',t:'Pistol · 3 attachments'},
    {k:'Lethal',n:'Tide mine',t:'Proximity charge',q:2},
    {k:'Tactical',n:'Stun charge',t:'Concussive · 1.5 s stun',q:3}],
   perks:['Fast hands','Insulated','Overcharge']}
];
const DRIP=[
  {k:'eyewear',l:'Eyewear',img:'img/drip-stinger.webp',items:[
    {id:'cobalt',n:'Stinger · Cobalt',r:'leg'},
    {id:'ember',n:'Stinger · Ember',r:'epi',f:'hue-rotate(165deg) saturate(1.3)',lock:'Battle pass tier 23'},
    {id:'venom',n:'Stinger · Venom',r:'epi',f:'hue-rotate(255deg) saturate(1.5)',lock:'Battle pass tier 30'}]},
  {k:'suit',l:'Outfit',img:'img/drip-suit.webp',items:[
    {id:'abyss',n:'Stinger Fit · Abyss',r:'epi'},
    {id:'reef',n:'Stinger Fit · Reef',r:'epi',f:'sepia(.6) hue-rotate(140deg) saturate(2.6) brightness(1.1)',lock:'Store'}]},
  {k:'kicks',l:'Kicks',img:'img/drip-kicks.webp',items:[
    {id:'magenta',n:'Riptide Runner · Magenta',r:'epi'},
    {id:'volt',n:'Riptide Runner · Volt',r:'rar',f:'hue-rotate(110deg) saturate(1.5)',lock:'Battle pass tier 26'},
    {id:'ice',n:'Riptide Runner · Ice',r:'rar',f:'hue-rotate(205deg) saturate(1.2)',lock:'Store'}]},
  {k:'emote',l:'Emote',img:'img/drip-face.webp',items:[
    {id:'shuffle',n:'Static Shuffle',r:'rar'},
    {id:'coldopen',n:'Cold Open',r:'unc',f:'grayscale(1) contrast(1.3)',lock:'Store'}]},
  {k:'wrap',l:'Weapon wrap',items:[
    {id:'deep',n:'Deep current',r:'rar',sw:'linear-gradient(135deg,#1b2a8f,#6f8bff 45%,#0b0d2a)'},
    {id:'gilded',n:'Gilded current',r:'leg',sw:'linear-gradient(135deg,#5a3a00,#ffd35a 45%,#7a4b00)',lock:'Store'}]},
  {k:'banner',l:'Banner',items:[
    {id:'s01',n:'Season 01',r:'unc',sw:'repeating-linear-gradient(120deg,#2a1450 0 10px,#3b1c6e 10px 20px)'},
    {id:'riptide',n:'Riptide',r:'rar',sw:'linear-gradient(160deg,#0f4c5c,#1fa3a3)',lock:'Battle pass tier 24'}]}
];
const ITEM={};DRIP.forEach(s=>s.items.forEach(it=>ITEM[it.id]={...it,slot:s}));
const PASS=[[21,'Spray','Zap'],[22,'Shards','300 Stun shards',null,300],[23,'Eyewear','Stinger · Ember','ember'],[24,'Banner','Riptide','riptide'],[25,'Shards','300 Stun shards',null,300],[26,'Kicks','Riptide Runner · Volt','volt'],[27,'Loading screen','Low tide'],[28,'Emote','Static Shuffle remix'],[29,'Shards','500 Stun shards',null,500],[30,'Eyewear','Stinger · Venom','venom'],[40,'Operator','Static']];
const STORE=[{id:'ice',p:800},{id:'gilded',p:600},{id:'coldopen',p:500},{id:'reef',p:1200}];
const OPS=[
  {id:'inferno',n:'Inferno',img:'img/op-inferno.webp',vid:'media/stun-idle',r:'Legendary',rc:'gold',role:'Disruptor · Close quarters',
   bio:'Named for what the shock leaves behind: scorch marks and silence.',stats:[88,94,81,46],
   sig:'Slide in a burst of current. Anyone crossing the wake is stunned.',
   ab:[['Q','Tactical','Static kick','Slide in a burst of current. Anyone who crosses the wake is stunned for 1.2 s.'],
       ['Z','Ultimate','Discharge','Release everything stored in the suit: an 8 m ring that stuns every enemy inside it for 2 s.'],
       ['—','Passive','Cold blooded','Immune to your own stuns. Swims 20% faster than other operators.']],
   lore:'A former open-water champion who traded medals for contracts. They took the name Inferno after the first job, and nobody has asked why. Low, fast, and already gone by the time the shock lands.'},
  {id:'manta',n:'Manta',img:'img/op-manta.webp',vid:'media/manta-idle',r:'Epic',rc:'epic',role:'Recon · Long range',
   bio:'Named for the ray that glides in silence and strikes from below.',stats:[79,85,72,63],
   sig:'Skim low and leave a charged trail. Anyone crossing it is slowed and revealed.',
   drip:{suit:'img/manta-suit.webp',emote:'img/manta-face.webp'},
   ab:[['Q','Tactical','Glide wake','Skim low across any surface and leave a charged trail for 4 s. Enemies who cross it are slowed and revealed.'],
       ['Z','Ultimate','Wingspan','Unfold a 14 m sonar sweep that marks every enemy in front of you and stuns the closest one for 1.5 s.'],
       ['—','Passive','Deep breath','Holds breath for 30 s and makes no sound underwater.']],
   lore:'Grew up diving the reef walls off Saltwater Flats for salvage. Manta never chases. They wait under the surface until you are right above them.'},
  {id:'static',n:'Static',lock:'Static unlocks at battle pass tier 40'},
  {id:'undertow',n:'Undertow',lock:'Undertow arrives in Season 02'},
  {id:'x',n:'Classified',lock:'Classified. Keep watching the water.'}
];
const OP=()=>OPS.find(o=>o.id===S.op&&!o.lock)||OPS[0];
const MODES=[
  {n:'Battle royale',s:'Squads',m:'Saltwater Flats',size:4,cap:100},
  {n:'Zero build',s:'Duos',m:'Saltwater Flats',size:2,cap:100},
  {n:'Stun guns only',s:'Solos',m:'The Reef',size:1,cap:60},
  {n:'Ranked',s:'Trios',m:'Saltwater Flats',size:3,cap:99}
];
const FRIENDS=['Volt_Kid','Reef_Shark','NoSignal'];
const TIPS=['Tip: a stunned enemy can’t aim, reload or use abilities for the length of the stun.','Tip: Static kick leaves a charged wake. Slide through doorways to cover your retreat.','Tip: stuns stack duration, not strength. Spread your charges out.','Tip: the Stinger frame cuts glare off open water. You’ll spot swimmers first.'];

/* ---------------- state ---------------- */
let S={tab:'loadout',op:'inferno',lo:0,mode:0,slot:'eyewear',eq:{eyewear:'cobalt',suit:'abyss',kicks:'magenta',emote:'shuffle',wrap:'deep',banner:'s01'},own:[],claimed:[21,22],tier:23,xp:640,shards:2450,sound:true,started:false,party:[]};
const DEF=JSON.parse(JSON.stringify(S));
let saved={};try{saved=JSON.parse(localStorage.getItem('stunned-lobby')||'{}')}catch(e){}
const save=()=>{try{localStorage.setItem('stunned-lobby',JSON.stringify({...S,started:false}))}catch(e){}};
const owned=id=>!ITEM[id].lock||S.own.includes(id);

/* ---------------- sound (made in the browser) ---------------- */
const A={c:null,n:null};
function au(){
  if(!A.c){try{A.c=new(window.AudioContext||window.webkitAudioContext)();const b=A.c.createBuffer(1,A.c.sampleRate*.5,A.c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;A.n=b}catch(e){}}
  if(A.c&&A.c.state==='suspended')A.c.resume().catch(()=>{});
}
const live=()=>S.sound&&A.c&&A.c.state==='running';
function tone(f,d,type='sine',g=.04,f2,at=0){
  if(!live())return;const c=A.c,o=c.createOscillator(),v=c.createGain(),t=c.currentTime+at;
  o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);
  v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(v).connect(c.destination);o.start(t);o.stop(t+d+.05);
}
function zap(g=.09,d=.28){
  if(!live())return;const c=A.c,s=c.createBufferSource(),bp=c.createBiquadFilter(),v=c.createGain(),t=c.currentTime;
  s.buffer=A.n;bp.type='bandpass';bp.Q.value=6;bp.frequency.setValueAtTime(4200,t);bp.frequency.exponentialRampToValueAtTime(700,t+d);
  v.gain.setValueAtTime(g,t);for(let i=1;i<6;i++)v.gain.setValueAtTime(g*(i%2?.25:1),t+i*d/12);v.gain.exponentialRampToValueAtTime(.0001,t+d);
  s.connect(bp).connect(v).connect(c.destination);s.start(t);s.stop(t+d+.05);tone(90,d,'sawtooth',g*.5,45);
}
const sfx={
  tick:()=>tone(2200,.03,'sine',.018),
  sel:()=>{tone(620,.06,'square',.03);tone(930,.08,'square',.03,null,.05)},
  no:()=>{tone(220,.12,'square',.035);tone(170,.16,'square',.035,null,.09)},
  ready:()=>{tone(180,.45,'sawtooth',.05,720);zap(.06,.35)},
  found:()=>{[523,659,784,1046].forEach((f,i)=>tone(f,.5,'triangle',.05,null,i*.06));zap(.12,.5)},
  coin:()=>{tone(1320,.08,'square',.03);tone(1760,.18,'square',.03,null,.07)},
  form:()=>{tone(260,.6,'triangle',.03,1300);tone(1950,.25,'sine',.015,null,.45)}
};

const world=$('#world');

/* ---------------- rendering ---------------- */
const panel=$('#panel');
const shard='<svg><use href="#shard"/></svg>';
function thumb(it){const s=it.slot,src=(OP().drip||{})[s.k]||s.img;return `<div class="thumb">${src?`<img src="${src}" alt="" style="${it.f?`filter:${it.f}`:''}">`:`<div class="sw" style="background:${it.sw}"></div>`}</div>`}
const R={
  loadout(){const L=LO[S.lo];return `
    <div class="ph"><div><span class="lbl">Loadout ${S.lo+1}</span><h2>${L.n}</h2></div>
      <div class="cyc"><button data-lo="-1" aria-label="Previous loadout"><svg><use href="#lt"/></svg></button><span>${S.lo+1} / ${LO.length}</span><button data-lo="1" aria-label="Next loadout"><svg><use href="#rt"/></svg></button></div></div>
    <div class="pb">${L.slots.map(s=>`
      <button class="slot" data-slot>
        <div><span class="lbl">${s.k}</span><b>${s.n}</b><small>${s.t}</small>${s.att?`<div class="att" title="${s.att} of 5 attachments">${[0,1,2,3,4].map(j=>`<i class="${j<s.att?'on':''}"></i>`).join('')}</div>`:''}</div>
        ${s.q?`<span class="x">×${s.q}</span>`:''}
        ${s.st?`<div class="mini">${s.st.map(([n,v])=>`<div>${n}<div class="bar"><i style="width:${v}%"></i></div></div>`).join('')}</div>`:''}
      </button>`).join('')}
      <span class="lbl" style="display:block;margin-top:6px">Perks</span>
      <div class="perks">${L.perks.map(p=>`<div class="perk"><svg viewBox="0 0 36 36" style="color:${PERK[p][0]}">${PERK[p][1]}</svg>${p}</div>`).join('')}</div>
    </div>`},
  drip(){const cur=DRIP.find(s=>s.k===S.slot);return `
    <div class="ph"><div><span class="lbl">Locker</span><h2>Drip</h2></div><span class="lbl">${Object.keys(S.eq).length} slots</span></div>
    <div class="pb"><div class="grid3">${DRIP.map(s=>{const it=ITEM[S.eq[s.k]];return `
      <button class="card r-${it.r}" data-pick="${s.k}" aria-pressed="${s.k===S.slot}">${thumb(it)}<div class="meta"><span class="lbl">${s.l}</span><b>${it.n}</b></div></button>`}).join('')}</div>
      <div class="pick"><span class="lbl">${cur.l} · choose a style</span><div class="row3">${cur.items.map(it0=>{const it=ITEM[it0.id],own=owned(it.id),on=S.eq[cur.k]===it.id;return `
        <button class="card r-${it.r}" data-eq="${it.id}" aria-pressed="${on}">${thumb(it)}${on?'<span class="tag">Equipped</span>':own?'':'<span class="tag lock">Locked</span>'}<div class="meta"><b>${it.n.split(' · ').pop()}</b></div></button>`}).join('')}</div></div>
    </div>`},
  operator(){const o=OP();return `
    <div class="ph"><div><span class="lbl">Operator file</span><h2>${o.n}</h2></div><span class="chip ${o.rc}"><span>${o.r}</span></span></div>
    <div class="pb">${o.ab.map(([k,l,n,t])=>`
      <div class="ab"><span class="k">${k}</span><div><span class="lbl">${l}</span><b>${n}</b><p>${t}</p></div></div>`).join('')}
      <p class="lore">${o.lore}</p>
      <div class="gear"><img src="img/drip-stinger.webp" alt="The Stinger frame: a cobalt blue sculpted eyewear temple with a gold hinge"><div><span class="lbl">Signature eyewear</span><b class="wm" style="font-size:20px;margin:4px 0 6px"><b>S</b>tinger</b><span>From the Sting Rays collection. Cobalt frame, gold hinge.</span></div></div>
    </div>`},
  pass(){return `
    <div class="ph"><div><span class="lbl">Season 01 · 41 days left</span><h2>Shockwave</h2></div><span class="chip"><span>Premium</span></span></div>
    <div class="pb">
      <div class="season"><span class="big">${S.tier}</span><p>Tier ${S.tier} · ${S.xp} / 1,000 XP</p><div class="bar"><i style="width:${S.xp/10}%"></i></div></div>
      ${PASS.map(([t,k,n,id,sh])=>{const got=S.claimed.includes(t),can=t<=S.tier&&!got;return `
      <div class="tier${t===S.tier?' now':''}"><span class="n">${t}</span><div><b>${n}</b><small>${k}</small></div>
        ${got?'<span class="st ok">Claimed</span>':can?`<button class="claim" data-claim="${t}"><span>Claim</span></button>`:`<span class="st">${t-S.tier} tier${t-S.tier>1?'s':''} away</span>`}</div>`}).join('')}
    </div>`},
  store(){return `
    <div class="ph"><div><span class="lbl">Featured · resets in 14 h</span><h2>Store</h2></div><div class="pill" style="height:34px">${shard}<span>${fmt(S.shards)}</span></div></div>
    <div class="pb"><div class="grid2">${STORE.map(({id,p})=>{const it=ITEM[id],own=S.own.includes(id);return `
      <div class="card r-${it.r}">${thumb(it)}<div class="meta"><span class="lbl">${it.slot.l}</span><b>${it.n}</b>
        <div class="price"><span>${shard}${fmt(p)}</span><button class="buy" data-buy="${id}" ${own?'disabled':''}><span>${own?'Owned':'Buy'}</span></button></div></div></div>`}).join('')}</div>
    </div>`}
};
function render(){
  panel.innerHTML=R[S.tab]();panel.setAttribute('aria-labelledby','t-'+S.tab);
  $$('.tab').forEach(t=>t.setAttribute('aria-selected',t.dataset.tab===S.tab));
  $('#t-pass').classList.toggle('has',PASS.some(([t])=>t<=S.tier&&!S.claimed.includes(t)));
  $('#h-shards').textContent=fmt(S.shards);$('#h-tier').textContent=S.tier;$('#h-xp').style.width=S.xp/10+'%';
  const M=MODES[S.mode];$('#m-name').textContent=M.n;$('#m-sub').textContent=`${M.s} · ${M.m}`;
  S.party=S.party.slice(0,M.size-1);
  $('#party').innerHTML=`<div class="mate in" title="You"><img src="${OP().img}" alt="You"></div>`+Array.from({length:M.size-1},(_,i)=>S.party[i]?`<button class="mate in" data-kick="${i}" title="${S.party[i]} · click to remove">${S.party[i].slice(0,2)}</button>`:`<button class="mate" data-inv aria-label="Invite a friend"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 5v14M5 12h14"/></svg></button>`).join('');
  if(!Q.on)$('#s-l').textContent=`Party ${S.party.length+1} / ${M.size}`;
  save();
}
$('#stats').innerHTML=STATS.map(n=>`<div class="stat">${n}<div class="bar"><i data-w="0" style="width:0"></i></div><b></b></div>`).join('');
$('#roster').innerHTML=OPS.map(o=>`<button class="op-card" data-op="${o.id}" aria-pressed="false"><div class="face">${o.img?`<img src="${o.img}" alt="">`:`<svg viewBox="0 0 66 72"><use href="#bust"/></svg><svg class="lk"><use href="#lock"/></svg>`}</div><span>${o.n}</span></button>`).join('');
$('#op-count').textContent=`${OPS.filter(o=>!o.lock).length} / ${OPS.length} unlocked`;

/* ---------------- the stage: one operator at a time ---------------- */
const stage=$('#stage'),V='7';
stage.classList.add('still');
stage.insertAdjacentHTML('afterbegin',OPS.filter(o=>o.vid).map(o=>`<div class="actor" data-act="${o.id}"><video muted loop playsinline preload="auto" poster="${o.vid}-poster.jpg?v=${V}" aria-hidden="true"><source src="${o.vid}.mp4?v=${V}" type="video/mp4"><source src="${o.vid}.webm?v=${V}" type="video/webm"></video></div>`).join(''));
const actor=id=>$(`.actor[data-act="${id}"]`),vidOf=id=>{const a=actor(id);return a&&a.querySelector('video')};
const play=v=>{if(!v||!v.play)return;v.muted=true;const p=v.play();if(p&&p.catch)p.catch(()=>{})};
const playMain=()=>play(vidOf(S.op));
const place=()=>$$('.actor').forEach(a=>a.classList.toggle('main',a.dataset.act===S.op));

/* ---------------- the operators deck (bottom left) ---------------- */
const DECK=[[0,1,1],[74,.86,.7],[132,.74,.55],[180,.65,.46],[220,.57,.4]];   // x, scale and brightness by depth
function layDeck(){   // the picked operator in front, then the other unlocked ones in turn, then the locked ones
  const un=OPS.filter(o=>!o.lock).map(o=>o.id),i=Math.max(0,un.indexOf(S.op));
  un.slice(i).concat(un.slice(0,i),OPS.filter(o=>o.lock).map(o=>o.id)).forEach((id,n)=>{const c=$(`#roster .op-card[data-op="${id}"]`),p=DECK[Math.min(n,DECK.length-1)];if(!c)return;
    c.style.setProperty('--x',p[0]+'px');c.style.setProperty('--s',p[1]);c.style.setProperty('--b',p[2]);c.style.zIndex=10-n;c.setAttribute('aria-pressed',n===0)});
}

function showOp(anim){
  const o=OP();layDeck();
  $('#op-name').textContent=o.n;$('#op-role').textContent=o.role;$('#op-bio').textContent=o.bio;
  const c=$('#op-r');c.className='chip '+o.rc;c.firstChild.textContent=o.r;
  $('#op-sig-n').textContent=o.ab[0][2];$('#op-sig-t').textContent=o.sig;$('#me-img').src=o.img;
  $$('#stats .stat').forEach((s,i)=>{const v=o.stats[i],bar=s.querySelector('i');s.querySelector('b').textContent=v;bar.dataset.w=v;if(anim)bar.style.width=v+'%'});
  if(anim){const p=$('.op');p.classList.remove('swap');void p.offsetWidth;p.classList.add('swap')}
}

/* ---------------- swapping: the old operator evaporates into purple pixels, the new one re-forms ---------------- */
const px=document.createElement('canvas');px.className='px';px.setAttribute('aria-hidden','true');stage.appendChild(px);
const pc=px.getContext('2d'),tmp=document.createElement('canvas'),tcx=tmp.getContext('2d',{willReadFrequently:true});
const BOX={x:.4,y:.1,w:.21,h:.86};   // where the operators stand in the 1920 x 1080 frame
const VAPOUR=[[176,92,255],[176,92,255],[205,120,255],[255,71,133]];
let busy=false;
function pixels(v,W,H){   // the operator's pixels in the frame the video is showing: [x, y, r, g, b, height 0-1]
  if(!v||v.readyState<2||!v.videoWidth)return null;
  const rows=Math.max(60,Math.min(150,Math.round(BOX.h*H/5))),cols=Math.round(rows*BOX.w*W/(BOX.h*H));
  tmp.width=cols;tmp.height=rows;
  try{
    tcx.drawImage(v,BOX.x*v.videoWidth,BOX.y*v.videoHeight,BOX.w*v.videoWidth,BOX.h*v.videoHeight,0,0,cols,rows);
    const d=tcx.getImageData(0,0,cols,rows).data,pts=[];
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const k=(j*cols+i)*4;if(d[k]+d[k+1]+d[k+2]>66)pts.push([(BOX.x+(i+.5)/cols*BOX.w)*W,(BOX.y+(j+.5)/rows*BOX.h)*H,d[k],d[k+1],d[k+2],j/rows])}
    return {pts,cell:BOX.h*H/rows*1.04};
  }catch(e){return null}   // the browser would not let the page read the video
}
function vapour(g,W,H,up){   // each pixel gets a spot in the cloud above the operator
  const bw=BOX.w*W,bh=BOX.h*H;
  return g.pts.map(([x,y,r,gr,b,f])=>({x,y,r,g:gr,b,c:VAPOUR[Math.random()*VAPOUR.length|0],
    vx:x+(Math.random()-.5)*bw*1.1,vy:y-bh*(.1+Math.random()*.42),w:(Math.random()-.5)*28,d:(up?f:1-f)*340+Math.random()*200}));
}
function morph(from,to){
  const A=actor(from),B=actor(to),va=vidOf(from),vb=vidOf(to);
  play(vb);
  const W=px.clientWidth,H=px.clientHeight,ga=reduce?null:pixels(va,W,H);
  if(!ga||!A||!B){place();setTimeout(()=>va&&va.pause(),450);return}   // plain cross-fade
  busy=true;const DPR=Math.min(devicePixelRatio||1,2);px.width=W*DPR;px.height=H*DPR;pc.setTransform(DPR,0,0,DPR,0,0);
  A.classList.add('gone');B.classList.add('gone');place();px.classList.add('on');
  const T=560,P1=vapour(ga,W,H,true),c1=ga.cell,t0=performance.now();let P2=null,c2=0,t2=0;
  const mix=(p,k)=>`rgba(${p.r+(p.c[0]-p.r)*k|0},${p.g+(p.c[1]-p.g)*k|0},${p.b+(p.c[2]-p.b)*k|0},`;
  function done(){
    B.classList.remove('gone');A.classList.remove('gone');px.classList.remove('on');
    setTimeout(()=>{pc.clearRect(0,0,W,H);if(va&&from!==S.op)va.pause();busy=false},380);
  }
  function frame(now){
    const t=now-t0;pc.clearRect(0,0,W,H);pc.globalCompositeOperation='lighter';
    for(const p of P1){   // evaporate: rise, turn purple, thin out
      const q=Math.min(1,Math.max(0,(t-p.d)/T)),e=q*q,late=Math.max(0,(t-p.d-T)/320);if(late>=1)continue;
      const s=c1*(1-.5*q),a=(1-late)*(1-.35*q);
      pc.fillStyle=mix(p,Math.min(1,q*2.4))+a.toFixed(3)+')';
      pc.fillRect(p.x+(p.vx-p.x)*e+Math.sin(q*3)*p.w*q-s/2,p.y+(p.vy-p.y)*e-late*24-s/2,s,s);
    }
    if(!P2&&t>620){const gb=pixels(vb,W,H);if(gb){P2=vapour(gb,W,H,false);c2=gb.cell;t2=now;sfx.form()}else if(t>4000){done();return}}
    if(P2){let left=false;
      for(const p of P2){   // re-form: condense out of the cloud, feet first, back to full colour
        const q=Math.min(1,Math.max(0,(now-t2-p.d)/T)),e=1-(1-q)**3;if(q<1)left=true;
        const s=c2*(.5+.5*q),a=Math.min(1,q*5);
        pc.fillStyle=mix(p,1-Math.max(0,(q-.5)/.5))+a.toFixed(3)+')';
        pc.fillRect(p.vx+(p.x-p.vx)*e+Math.sin((1-q)*3)*p.w*(1-q)-s/2,p.vy+(p.y-p.vy)*e-s/2,s,s);
      }
      if(!left){done();return}
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
function pickOp(id){
  if(id===S.op){sfx.sel();return}if(busy)return;
  const prev=S.op;S.op=id;showOp(true);render();sfx.sel();zap(.07,.45);morph(prev,id);
}

let tt;function toast(msg){const t=$('#toast');t.firstChild.textContent=msg;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2200)}
function go(tab){S.tab=tab;render();sfx.sel()}
function step(d){go(TABS[(TABS.indexOf(S.tab)+d+TABS.length)%TABS.length])}

/* ---------------- matchmaking ---------------- */
const Q={on:false,t0:0,n:1,iv:0};
function ready(){
  if(Q.on)return cancel();
  const M=MODES[S.mode];Q.on=true;Q.t0=Date.now();Q.n=S.party.length+1;sfx.ready();
  $('#ready').classList.add('on');$('#r-txt').textContent='Cancel';$('#status').classList.add('searching');
  Q.iv=setInterval(()=>{const s=Math.floor((Date.now()-Q.t0)/1000);Q.n=Math.min(M.cap,Q.n+Math.ceil(Math.random()*6));
    $('#s-l').textContent=`Searching 00:${String(s).padStart(2,'0')}`;$('#s-r').innerHTML=`<b>${Q.n}</b> / ${M.cap} players`;
    if(Q.n>=M.cap){clearInterval(Q.iv);found()}},180);
}
function cancel(){clearInterval(Q.iv);Q.on=false;$('#ready').classList.remove('on');$('#r-txt').textContent='Ready up';$('#status').classList.remove('searching');$('#s-r').textContent='EU West · 24 ms';render();sfx.no()}
const show=(id,on)=>{const e=$('#'+id);e.classList.toggle('on',on);e.setAttribute('aria-hidden',!on)};
function found(){
  const M=MODES[S.mode];$('#f-sub').textContent=`${M.n} · ${M.s}`;show('found',true);sfx.found();
  if(!reduce){world.classList.remove('shake');void world.offsetWidth;world.classList.add('shake')}
  setTimeout(()=>{show('found',false);$('#l-mode').textContent=`${M.n} · ${M.s}`;$('#l-map').textContent=M.m;$('#l-tip').textContent=TIPS[Math.floor(Math.random()*TIPS.length)];
    $('#l-bar').style.transition='none';$('#l-bar').style.width='0';show('load',true);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{$('#l-bar').style.transition='width 2.6s linear';$('#l-bar').style.width='100%'}));
    setTimeout(()=>{show('load',false);$('#u-place').textContent='Placed #'+(1+Math.floor(Math.random()*6));$('#u-stun').textContent=4+Math.floor(Math.random()*9);$('#u-elim').textContent=1+Math.floor(Math.random()*7);show('sum',true);$('#u-go').focus()},2900);
  },1500);
}
$('#u-go').addEventListener('click',()=>{
  show('sum',false);clearInterval(Q.iv);Q.on=false;$('#ready').classList.remove('on');$('#r-txt').textContent='Ready up';$('#status').classList.remove('searching');$('#s-r').textContent='EU West · 24 ms';
  S.xp+=420;let up=false;while(S.xp>=1000){S.xp-=1000;S.tier++;up=true}
  render();sfx.coin();toast(up?`Tier ${S.tier} reached · a reward is waiting`:'+420 XP');
});

/* ---------------- input ---------------- */
document.addEventListener('click',e=>{
  const b=e.target.closest('button,[data-key]');if(!b)return;const d=b.dataset;
  if(d.tab)go(d.tab);
  else if(d.key)step(d.key==='q'?-1:1);
  else if(d.lo){S.lo=(S.lo+(+d.lo)+LO.length)%LO.length;render();sfx.sel();}
  else if(d.slot!==undefined){sfx.sel();}
  else if(d.pick){S.slot=d.pick;render();sfx.sel()}
  else if(d.eq){const it=ITEM[d.eq];if(!owned(it.id)){sfx.no();toast(it.lock==='Store'?'Available in the store':`Unlocks at ${it.lock.toLowerCase()}`);return}
    S.eq[it.slot.k]=it.id;render();sfx.sel();zap();toast(`${it.n} equipped`)}
  else if(d.claim){const p=PASS.find(x=>x[0]==d.claim);S.claimed.push(p[0]);if(p[3])S.own.push(p[3]);if(p[4])S.shards+=p[4];render();sfx.coin();toast(`Claimed: ${p[2]}`)}
  else if(d.buy){const s=STORE.find(x=>x.id===d.buy);if(S.shards<s.p){sfx.no();toast('Not enough Stun shards');return}S.shards-=s.p;S.own.push(s.id);render();sfx.coin();toast(`${ITEM[s.id].n} is yours. Equip it in Drip.`)}
  else if(d.op){const o=OPS.find(x=>x.id===d.op);if(o.lock){sfx.no();b.classList.remove('nope');void b.offsetWidth;b.classList.add('nope');toast(o.lock)}else pickOp(o.id)}
  else if(d.inv!==undefined){const f=FRIENDS.find(n=>!S.party.includes(n));if(f){S.party.push(f);render();sfx.sel();toast(`${f} joined the party`)}}
  else if(d.kick){const n=S.party.splice(+d.kick,1)[0];render();sfx.no();toast(`${n} left the party`)}
  else if(b.id==='m-prev'||b.id==='m-next'){if(Q.on)cancel();S.mode=(S.mode+(b.id==='m-next'?1:-1)+MODES.length)%MODES.length;render();sfx.sel()}
  else if(b.id==='ready')ready();
  else if(b.id==='snd'){S.sound=!S.sound;b.setAttribute('aria-pressed',S.sound);au();save();if(S.sound)sfx.sel()}
});
document.addEventListener('pointerover',e=>{const b=e.target.closest('button');if(b&&!b.contains(e.relatedTarget))sfx.tick()});
document.addEventListener('keydown',e=>{
  if(!S.started||e.metaKey||e.ctrlKey||e.altKey)return;
  if($('#sum').classList.contains('on')||$('#load').classList.contains('on')||$('#found').classList.contains('on'))return;
  const k=e.key.toLowerCase(),inBtn=document.activeElement&&document.activeElement.tagName==='BUTTON';
  if(k==='q')step(-1);else if(k==='e')step(1);
  else if(k==='m')$('#snd').click();
  else if(k==='escape'&&Q.on)cancel();
  else if(k===' '&&!inBtn){e.preventDefault();ready()}
  else if((k==='arrowleft'||k==='arrowright')&&!inBtn){const d=k==='arrowleft'?-1:1;if(S.tab==='loadout'){S.lo=(S.lo+d+LO.length)%LO.length;render();sfx.sel();}else{const i=DRIP.findIndex(s=>s.k===S.slot);if(S.tab==='drip'){S.slot=DRIP[(i+d+DRIP.length)%DRIP.length].k;render();sfx.sel()}}}
});

/* ---------------- boot: straight into the lobby ---------------- */
function boot(data){
  if(data&&typeof data==='object')S={...S,...saved,...data};else S={...S,...saved};
  S.eq={...DEF.eq,...(S.eq&&typeof S.eq==='object'?S.eq:{})};for(const k in DEF.eq)if(!ITEM[S.eq[k]]||ITEM[S.eq[k]].slot.k!==k)S.eq[k]=DEF.eq[k];
  ['own','claimed','party'].forEach(k=>{if(!Array.isArray(S[k]))S[k]=[...DEF[k]]});
  if(!OPS.some(o=>o.id===S.op&&!o.lock))S.op=DEF.op;
  if(!TABS.includes(S.tab))S.tab='loadout';if(!DRIP.some(s=>s.k===S.slot))S.slot='eyewear';
  S.lo=Math.abs(S.lo|0)%LO.length;S.mode=Math.abs(S.mode|0)%MODES.length;
  ['tier','xp','shards'].forEach(k=>{if(!Number.isFinite(S[k]))S[k]=DEF[k]});S.sound=S.sound!==false;S.started=true;
  $('#snd').setAttribute('aria-pressed',S.sound);
  showOp(false);place();render();
  requestAnimationFrame(()=>requestAnimationFrame(()=>{document.body.classList.remove('intro');stage.classList.remove('still')}));
  $$('#stats i').forEach((i,n)=>setTimeout(()=>i.style.width=i.dataset.w+'%',250+n*90));
}
/* browsers only allow sound after the first click or key press */
addEventListener('pointerdown',au,{capture:true,once:true});
addEventListener('keydown',au,{capture:true,once:true});

playMain();
document.addEventListener('visibilitychange',()=>{if(!document.hidden)playMain()});

window.claude?.hot?.snapshot?.(()=>S);
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data??null);
}
