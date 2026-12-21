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
  {k:'eyewear',l:'Eyewear',items:[
    {id:'shades',n:'STUN Shades · Cobalt',r:'epi',m:'glasses',img:'img/item-shades.webp',d:'Wraparound sport shades. Cobalt frame, smoked lenses.'},
    {id:'ember',n:'STUN Shades · Ember',r:'epi',m:'glasses',mat:{Glasses_Frame:'#d4521c'},img:'img/item-shades-ember.webp',lock:'Battle pass tier 23',d:'The Cobalt shades with a burnt-orange frame.'}]},
  {k:'suit',l:'Outfit',img:'img/drip-suit.webp',items:[
    {id:'abyss',n:'Stinger Fit · Abyss',r:'epi'},
    {id:'reef',n:'Stinger Fit · Reef',r:'epi',f:'sepia(.6) hue-rotate(140deg) saturate(2.6) brightness(1.1)',lock:'Store'}]},
  {k:'kicks',l:'Kicks',items:[
    {id:'white',n:'STUN Runner · White',r:'epi',m:'sneakers',img:'img/item-runner-white.webp',d:'Chunky trail runners on a lugged sole. All white, with tonal flames.'},
    {id:'flame',n:'STUN Runner · Blue Flame',r:'leg',m:'sneakers',tex:{Sneaker_L:'models/sneaker-l-flame.jpg',Sneaker_R:'models/sneaker-r-flame.jpg'},img:'img/item-runner-flame.webp',d:'A navy upper with blue flames climbing out of the sole.'},
    {id:'ice',n:'STUN Runner · Ice',r:'rar',m:'sneakers',mat:{Sneaker_L:'#a8d6ff',Sneaker_R:'#a8d6ff'},img:'img/item-runner-ice.webp',lock:'Store',d:'The White runners dipped in pale ice blue.'},
    {id:'slide',n:'STUN Slide · Onyx',s:'Onyx slide',r:'leg',m:'slides',img:'img/item-slide.webp',d:'A one-piece foam slide on a rocker sole, in onyx black.'}]},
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
const PASS=[[21,'Spray','Zap'],[22,'Shards','300 Stun shards',null,300],[23,'Eyewear','STUN Shades · Ember','ember'],[24,'Banner','Riptide','riptide'],[25,'Shards','300 Stun shards',null,300],[26,'Spray','Cold snap'],[27,'Loading screen','Low tide'],[28,'Emote','Static Shuffle remix'],[29,'Shards','500 Stun shards',null,500],[30,'Emote','Deep freeze'],[40,'Operator','Static']];
const STORE=[{id:'ice',p:800},{id:'gilded',p:600},{id:'coldopen',p:500},{id:'reef',p:1200}];
/* the lobby's accent colour for each operator: text and lines, the darker end of gradients, buttons, button hover */
const TINT={
  magenta:{volt:'#ff4785',volt2:'#c4145a',fill:'#e3266b',hot:'#ff5c95'},
  indigo:{volt:'#8593ff',volt2:'#3343c9',fill:'#4757f0',hot:'#6b7aff'},
  ice:{volt:'#4db2ff',volt2:'#0f5cb5',fill:'#1a7fe0',hot:'#47a2ff'}};
const OPS=[
  {id:'inferno',n:'Inferno',img:'img/op-inferno.webp',vid:'media/stun-idle',tint:'magenta',r:'Legendary',rc:'gold',role:'Disruptor · Close quarters',
   bio:'Named for what the shock leaves behind: scorch marks and silence.',stats:[88,94,81,46],
   sig:'Slide in a burst of current. Anyone crossing the wake is stunned.',
   ab:[['Q','Tactical','Static kick','Slide in a burst of current. Anyone who crosses the wake is stunned for 1.2 s.'],
       ['Z','Ultimate','Discharge','Release everything stored in the suit: an 8 m ring that stuns every enemy inside it for 2 s.'],
       ['—','Passive','Cold blooded','Immune to your own stuns. Swims 20% faster than other operators.']],
   lore:'A former open-water champion who traded medals for contracts. They took the name Inferno after the first job, and nobody has asked why. Low, fast, and already gone by the time the shock lands.'},
  {id:'manta',n:'Manta',img:'img/op-manta.webp',vid:'media/manta-idle',tint:'magenta',r:'Epic',rc:'epic',role:'Recon · Long range',
   bio:'Named for the ray that glides in silence and strikes from below.',stats:[79,85,72,63],
   sig:'Skim low and leave a charged trail. Anyone crossing it is slowed and revealed.',
   drip:{suit:'img/manta-suit.webp',emote:'img/manta-face.webp'},
   cw:[{id:'magenta',label:'Magenta',c:'#ff4785',orbit:{src:'media/manta-orbit',n:80,per:8}},   // the base set, with a 360° turntable
       {id:'blue',label:'Blue',c:'#4d63ff',tint:'indigo',img:'img/op-manta-blue.webp',vid:'media/manta-blue-idle',
        drip:{suit:'img/manta-blue-suit.webp',emote:'img/manta-blue-face.webp'}}],
   ab:[['Q','Tactical','Glide wake','Skim low across any surface and leave a charged trail for 4 s. Enemies who cross it are slowed and revealed.'],
       ['Z','Ultimate','Wingspan','Unfold a 14 m sonar sweep that marks every enemy in front of you and stuns the closest one for 1.5 s.'],
       ['—','Passive','Deep breath','Holds breath for 30 s and makes no sound underwater.']],
   lore:'Grew up diving the reef walls off Saltwater Flats for salvage. Manta never chases. They wait under the surface until you are right above them.'},
  {id:'frost',n:'Frost',img:'img/op-frost.webp',vid:'media/frost-idle',tint:'ice',r:'Rare',rc:'rare',role:'Controller · Mid range',
   bio:'Named for the cold that follows the shock: everything slows, then stops.',stats:[72,76,90,68],
   sig:'Throw a charge that frosts the ground. Anyone who steps on it is stunned.',
   drip:{suit:'img/frost-suit.webp',emote:'img/frost-face.webp'},
   names:{abyss:'Stun Racing Jersey'},
   ab:[['Q','Tactical','Flash freeze','Throw a charge that frosts a 5 m patch of ground for 4 s. Enemies who step on it are stunned for 1 s.'],
       ['Z','Ultimate','Whiteout','Drop the temperature around you: a 10 m storm that slows every enemy inside it by 40% for 6 s.'],
       ['—','Passive','Thick skin','Shakes off stuns 30% faster than other operators.']],
   lore:'Played ice hockey until the league folded, and still dresses for game night. Frost keeps the goggles on so nobody can see where they are looking.'},
  {id:'static',n:'Static',lock:'Static unlocks at battle pass tier 40'},
  {id:'x',n:'Classified',lock:'Classified. Keep watching the water.'}
];
const OP=()=>OPS.find(o=>o.id===S.op&&!o.lock)||OPS[0];
/* an operator as they look in the colourway picked for them: portrait, video and drip thumbnails */
const look=o=>{const c=(o.cw||[]).find(x=>x.id===(S.cw||{})[o.id])||(o.cw||[])[0];
  return {img:(c&&c.img)||o.img,vid:(c&&c.vid)||o.vid,drip:(c&&c.drip)||o.drip||{},names:(c&&c.names)||o.names||{},tint:TINT[(c&&c.tint)||o.tint]||TINT.magenta,key:o.id+(c?':'+c.id:''),cw:c&&c.id,orbit:(c?c.orbit:o.orbit)||null}};
const nm=it=>look(OP()).names[it.id]||it.n;   // a drip item's name, as the colourway shows it
const MODES=[
  {n:'Battle royale',s:'Squads',m:'Saltwater Flats',size:4,cap:100},
  {n:'Zero build',s:'Duos',m:'Saltwater Flats',size:2,cap:100},
  {n:'Stun guns only',s:'Solos',m:'The Reef',size:1,cap:60},
  {n:'Ranked',s:'Trios',m:'Saltwater Flats',size:3,cap:99}
];
const FRIENDS=['Volt_Kid','Reef_Shark','NoSignal'];
const TIPS=['Tip: a stunned enemy can’t aim, reload or use abilities for the length of the stun.','Tip: Static kick leaves a charged wake. Slide through doorways to cover your retreat.','Tip: stuns stack duration, not strength. Spread your charges out.','Tip: STUN Shades cut the glare off open water. You’ll spot swimmers first.'];

/* ---------------- state ---------------- */
let S={tab:'loadout',op:'inferno',cw:{},lo:0,mode:0,slot:'eyewear',eq:{eyewear:'shades',suit:'abyss',kicks:'white',emote:'shuffle',wrap:'deep',banner:'s01'},own:[],claimed:[21,22],tier:23,xp:640,shards:2450,sound:true,started:false,party:[]};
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
  coin:()=>{tone(1320,.08,'square',.03);tone(1760,.18,'square',.03,null,.07)}
};

const world=$('#world');

/* ---------------- rendering ---------------- */
const panel=$('#panel');
const shard='<svg><use href="#shard"/></svg>';
const v3d=(it,cls='')=>it.m?`<button class="v3d${cls}" data-view="${it.id}" aria-label="View ${nm(it)} in 3D"><svg><use href="#cube"/></svg><span>3D</span></button>`:'';
function thumb(it){const s=it.slot,src=it.img||look(OP()).drip[s.k]||s.img;return `<div class="thumb">${it.img?`<img class="r3d" src="${src}" alt="">`:src?`<img src="${src}" alt="" style="${it.f?`filter:${it.f}`:''}">`:`<div class="sw" style="background:${it.sw}"></div>`}</div>`}
const R={
  loadout(){const L=LO[S.lo];return `
    <div class="ph"><div><span class="lbl">Stack ${S.lo+1}</span><h2>${L.n}</h2></div>
      <div class="cyc"><button data-lo="-1" aria-label="Previous stack"><svg><use href="#lt"/></svg></button><span>${S.lo+1} / ${LO.length}</span><button data-lo="1" aria-label="Next stack"><svg><use href="#rt"/></svg></button></div></div>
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
    <div class="ph"><div><span class="lbl">Locker</span><h2>Assets</h2></div><span class="lbl">${Object.keys(S.eq).length} slots</span></div>
    <div class="pb"><div class="grid3">${DRIP.map(s=>{const it=ITEM[S.eq[s.k]];return `
      <button class="card r-${it.r}" data-pick="${s.k}" aria-pressed="${s.k===S.slot}">${thumb(it)}<div class="meta"><span class="lbl">${s.l}</span><b>${nm(it)}</b></div></button>`}).join('')}</div>
      <div class="pick"><span class="lbl">${cur.l} · choose a style</span><div class="row3${cur.items.length===4?' n4':''}">${cur.items.map(it0=>{const it=ITEM[it0.id],own=owned(it.id),on=S.eq[cur.k]===it.id;return `
        <div class="itw"><button class="card r-${it.r}" data-eq="${it.id}" aria-pressed="${on}">${thumb(it)}${on?'<span class="tag">Equipped</span>':own?'':'<span class="tag lock">Locked</span>'}<div class="meta"><b>${it.s||nm(it).split(' · ').pop()}</b></div></button>${v3d(it)}</div>`}).join('')}</div></div>
    </div>`},
  operator(){const o=OP();return `
    <div class="ph"><div><span class="lbl">Operator file</span><h2>${o.n}</h2></div><span class="chip ${o.rc}"><span>${o.r}</span></span></div>
    <div class="pb">${o.ab.map(([k,l,n,t])=>`
      <div class="ab"><span class="k">${k}</span><div><span class="lbl">${l}</span><b>${n}</b><p>${t}</p></div></div>`).join('')}
      <p class="lore">${o.lore}</p>
      ${(()=>{const ey=ITEM[S.eq.eyewear];return `<div class="gear r-${ey.r}"><img src="${ey.img}" alt="">${v3d(ey)}<div><span class="lbl">Equipped eyewear</span><b>${ey.n}</b><span>${ey.d}</span></div></div>`})()}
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
      <div class="card r-${it.r}">${thumb(it)}${v3d(it)}<div class="meta"><span class="lbl">${it.slot.l}</span><b>${it.n}</b>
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
  $('#party').innerHTML=`<div class="mate in" title="You"><img src="${look(OP()).img}" alt="You"></div>`+Array.from({length:M.size-1},(_,i)=>S.party[i]?`<button class="mate in" data-kick="${i}" title="${S.party[i]} · click to remove">${S.party[i].slice(0,2)}</button>`:`<button class="mate" data-inv aria-label="Invite a friend"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 5v14M5 12h14"/></svg></button>`).join('');
  if(!Q.on)$('#s-l').textContent=`Party ${S.party.length+1} / ${M.size}`;
  save();
}
$('#stats').innerHTML=STATS.map(n=>`<div class="stat">${n}<div class="bar"><i data-w="0" style="width:0"></i></div><b></b></div>`).join('');
$('#roster').innerHTML=OPS.map(o=>`<button class="op-card" data-op="${o.id}" aria-pressed="false"><div class="face">${o.img?`<img src="${o.img}" alt="">`:`<svg viewBox="0 0 66 72"><use href="#bust"/></svg><svg class="lk"><use href="#lock"/></svg>`}</div><span>${o.n}</span></button>`).join('');
$('#op-count').textContent=`${OPS.filter(o=>!o.lock).length} / ${OPS.length} unlocked`;

/* ---------------- the stage: one operator at a time ---------------- */
const stage=$('#stage'),V='19';
stage.classList.add('still');
stage.insertAdjacentHTML('afterbegin',OPS.filter(o=>o.vid).flatMap(o=>(o.cw||[{}]).map(c=>({key:o.id+(c.id?':'+c.id:''),vid:c.vid||o.vid}))).map(o=>`<div class="actor" data-act="${o.key}"><video muted loop playsinline preload="auto" poster="${o.vid}-poster.jpg?v=${V}" aria-hidden="true"><source src="${o.vid}.mp4?v=${V}" type="video/mp4"><source src="${o.vid}.webm?v=${V}" type="video/webm"></video></div>`).join(''));
const actor=id=>$(`.actor[data-act="${id}"]`),vidOf=id=>{const a=actor(id);return a&&a.querySelector('video')};
const play=v=>{if(!v||!v.play)return;v.muted=true;const p=v.play();if(p&&p.catch)p.catch(()=>{})};
const cur=()=>look(OP()).key;
const playMain=()=>{if(!orb.on&&!orb.home)play(vidOf(cur()))};
const place=()=>$$('.actor').forEach(a=>a.classList.toggle('main',a.dataset.act===cur()));

function showOp(anim){
  const o=OP();
  $$('#roster .op-card').forEach(c=>c.setAttribute('aria-pressed',c.dataset.op===o.id));
  $('#op-name').textContent=o.n;$('#op-role').textContent=o.role;$('#op-bio').textContent=o.bio;
  const c=$('#op-r');c.className='chip '+o.rc;c.firstChild.textContent=o.r;
  $('#op-sig-n').textContent=o.ab[0][2];$('#op-sig-t').textContent=o.sig;$('#me-img').src=look(o).img;
  OPS.forEach(x=>{const im=x.cw&&$(`#roster .op-card[data-op="${x.id}"] img`);if(im)im.src=look(x).img});
  const cw=$('#op-cw'),on=look(o).cw;cw.hidden=!o.cw;
  cw.innerHTML=o.cw?`<span class="lbl">Colourway</span><div class="cws">${o.cw.map(c=>`<button class="cwb" data-cw="${c.id}" aria-pressed="${c.id===on}" style="--c:${c.c}"><i></i><span>${c.label}</span></button>`).join('')}</div>`:'';
  $$('#stats .stat').forEach((s,i)=>{const v=o.stats[i],bar=s.querySelector('i');s.querySelector('b').textContent=v;bar.dataset.w=v;if(anim)bar.style.width=v+'%'});
  if(anim){const p=$('.op');p.classList.remove('swap');void p.offsetWidth;p.classList.add('swap')}
  const t=look(o).tint,rs=document.documentElement.style;for(const k in t)rs.setProperty('--'+k,t[k]);
  orbBtn();
}

function swapTo(change){   // the new look fades in over the old one, then the old video stops
  const old=vidOf(cur());change();const now=vidOf(cur());play(now);place();
  setTimeout(()=>{if(old&&old!==vidOf(cur()))old.pause()},400);
}
function pickOp(id){
  if(id===S.op){sfx.sel();return}
  orbClose(true);swapTo(()=>{S.op=id});showOp(true);render();sfx.sel();zap(.06,.3);
}
function pickCw(id){   // colourway of the operator on stage
  const o=OP();if(!o.cw||!o.cw.some(c=>c.id===id))return;
  if(look(o).cw===id){sfx.sel();return}
  orbClose(true);swapTo(()=>{S.cw={...S.cw,[o.id]:id}});showOp(false);render();sfx.sel();zap(.05,.25);
  toast(`${o.n} · ${o.cw.find(c=>c.id===id).label}`);
}

/* ---------------- 360° view: drag a look that has a turntable (Manta's magenta base set) to turn it ---------------- */
// 80 angles, 4.5° apart, in strips of 8 (strip s holds angles s, s+10, s+20 …, so the first strip to arrive already covers
// the whole turn). Each frame is cut from the 4K turntable with the idle loops' framing, at 1440p, so the canvas sits exactly
// where the character stands in the video and the feet stay on the ring. Angle 0 faces the way the idle loop does.
const ocv=$('#orbit'),octx=ocv.getContext('2d'),OW=ocv.width,OH=ocv.height;
const orb={on:false,p:0,v:0,tgt:null,auto:false,home:null,drag:null,raf:0,last:0,src:'',sheets:[],drawn:-1,told:false};
const orbOf=()=>look(OP()).orbit;
const orbN=()=>(orbOf()||{n:80}).n;
const pxPerFrame=()=>Math.max(4,Math.min(10,stage.clientWidth*.45/orbN()));   // a full turn is a drag across ~45% of the stage
function orbLoad(ob){
  if(orb.src===ob.src)return;orb.src=ob.src;orb.drawn=-1;
  orb.sheets=Array.from({length:ob.n/ob.per},(_,s)=>{const im=new Image();im.decoding='async';
    im.onload=()=>{im.ok=true;orb.drawn=-1;if(orb.on||orb.home)orbDraw()};im.src=`${ob.src}-${s}.webp?v=${V}`;return im});
}
function orbDraw(){
  const ob=orbOf();if(!ob||orb.src!==ob.src)return;
  const n=ob.n,k=n/ob.per,f0=((Math.round(orb.p)%n)+n)%n;
  let f=-1;for(let d=0;d<=n/2&&f<0;d++)for(const g of [f0+d,f0-d]){const i=((g%n)+n)%n;if(orb.sheets[i%k].ok){f=i;break}}   // nearest angle that has arrived
  if(f<0||f===orb.drawn)return;orb.drawn=f;ocv.dataset.f=f;
  octx.drawImage(orb.sheets[f%k],Math.floor(f/k)*OW,0,OW,OH,0,0,OW,OH);
  if(orb.on&&!stage.classList.contains('orbiting')){   // the idle loop stays up until there is a frame to show
    stage.classList.add('orbiting');setTimeout(()=>{if(orb.on){const v=vidOf(cur());if(v)v.pause()}},400)}
}
function orbTick(t){
  orb.raf=0;if(!orb.on&&!orb.home)return;
  const dt=Math.min(50,orb.last?t-orb.last:16.7);orb.last=t;
  if(orb.home){   // easing back to face front, then the idle loop takes over
    const h=orb.home,q=Math.min(1,(t-h.t0)/h.dur);orb.p=h.from+(h.to-h.from)*(1-Math.pow(1-q,3));
    if(q>=1){orb.home=null;orbDraw();orbDone();return}
  }else if(!orb.drag){
    if(orb.tgt!==null){orb.p+=(orb.tgt-orb.p)*Math.min(1,dt/90);if(Math.abs(orb.tgt-orb.p)<.02){orb.p=orb.tgt;orb.tgt=null}}
    else if(Math.abs(orb.v)>.0004){orb.p+=orb.v*dt;orb.v*=Math.pow(.94,dt/16.7)}   // momentum after a flick
    else if(orb.auto)orb.p+=dt*orbN()/12000;                                       // a slow turn until someone drags: 12 s a turn
  }
  orbDraw();
  if(orb.home||orb.drag||orb.auto||orb.tgt!==null||Math.abs(orb.v)>.0004)orb.raf=requestAnimationFrame(orbTick);   // rests when nothing moves
}
const orbRun=()=>{if(!orb.raf){orb.last=0;orb.raf=requestAnimationFrame(orbTick)}};
function orbBtn(){
  const b=$('#o360'),ob=orbOf();b.hidden=!ob;b.setAttribute('aria-pressed',orb.on);b.querySelector('b').textContent=orb.on?'Exit 360°':'360° view';
  world.classList.toggle('can360',!!ob);
}
function orbOpen(auto){
  const ob=orbOf();if(!ob||orb.on)return;
  orbLoad(ob);if(!orb.home)orb.p=0;orb.home=null;orb.on=true;orb.v=0;orb.tgt=null;orb.auto=auto&&!reduce;orb.drawn=-1;
  orbDraw();orbRun();orbBtn();
  if(!orb.told){orb.told=true;toast(matchMedia('(pointer:coarse)').matches?'Drag to turn':'Drag or ← → to turn · Esc to go back')}
}
function orbClose(now){
  if(!orb.on){if(now&&orb.home){orb.home=null;orbDone()}return}
  orb.on=false;orb.drag=null;orb.v=0;orb.tgt=null;orb.auto=false;world.classList.remove('grabbing');orbBtn();
  const n=orbN(),p=((orb.p%n)+n)%n,to=p>n/2?n:0;
  if(now||reduce||Math.abs(to-p)<.5||!stage.classList.contains('orbiting')){orb.p=0;orbDraw();orbDone();return}
  orb.p=p;orb.home={from:p,to,t0:performance.now(),dur:Math.min(700,200+Math.abs(to-p)*14)};orbRun();
}
function orbDone(){stage.classList.remove('orbiting');playMain()}
function orbNudge(d){orb.auto=false;orb.v=0;orb.tgt=Math.round(orb.tgt!==null?orb.tgt:orb.p)+d*Math.round(orbN()/20);orbRun()}   // 18° a key press
world.addEventListener('pointerdown',e=>{
  const ob=orbOf();if(!ob||e.button>0||inspOn())return;orbLoad(ob);
  orb.drag={id:e.pointerId,x:e.clientX,p0:orb.p,moved:false,hist:[[e.timeStamp,e.clientX]]};
});
addEventListener('pointermove',e=>{
  const d=orb.drag;if(!d||e.pointerId!==d.id)return;
  if(!d.moved){if(Math.abs(e.clientX-d.x)<6)return;   // a click on the stage is not a drag
    d.moved=true;d.x=e.clientX;if(!orb.on)orbOpen(false);orb.auto=false;orb.v=0;orb.tgt=null;d.p0=orb.p;world.classList.add('grabbing')}
  orb.p=d.p0+(e.clientX-d.x)/pxPerFrame();   // drag right and the front turns to the right, the way the turntable runs
  d.hist.push([e.timeStamp,e.clientX]);if(d.hist.length>6)d.hist.shift();orbRun();
});
function orbUp(e){
  const d=orb.drag;if(!d||e.pointerId!==d.id)return;orb.drag=null;world.classList.remove('grabbing');
  if(!d.moved||reduce)return;
  const a=d.hist[0],z=d.hist[d.hist.length-1],dt=z[0]-a[0];
  orb.v=dt>0&&e.timeStamp-z[0]<80?Math.max(-.08,Math.min(.08,(z[1]-a[1])/dt/pxPerFrame())):0;orbRun();
}
addEventListener('pointerup',orbUp);addEventListener('pointercancel',orbUp);
['pointerenter','focus'].forEach(t=>$('#o360').addEventListener(t,()=>{const ob=orbOf();if(ob)orbLoad(ob)}));   // start loading before the click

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
/* ---------------- 3D inspect: turn an eyewear or kicks item around ---------------- */
const insp=$('#insp');let viewer=null,viewerP=null,inspId=null,inspFrom=null;
const getViewer=()=>viewerP||(viewerP=import('./viewer.js?v='+V).then(m=>viewer=m.createViewer($('#i-cv'),{spin:!reduce})));
const inspOn=()=>insp.classList.contains('on');
function inspInfo(){
  const it=ITEM[inspId],own=owned(it.id),on=S.eq[it.slot.k]===it.id,b=$('#i-eq');
  $('#i-slot').textContent=`${it.slot.l} · Inspect`;$('#i-name').textContent=nm(it);$('#i-d').textContent=it.d||'';
  const r=$('#i-r');r.className='chip it r-'+it.r;r.firstChild.textContent={leg:'Legendary',epi:'Epic',rar:'Rare',unc:'Uncommon'}[it.r];
  $('#i-vars').innerHTML=it.slot.items.map(x=>`<button class="iv r-${x.r}" data-view="${x.id}" aria-pressed="${x.id===it.id}" aria-label="${ITEM[x.id].n}${owned(x.id)?'':' (locked)'}"><img src="${x.img}" alt="">${owned(x.id)?'':'<svg class="lk"><use href="#lock"/></svg>'}</button>`).join('');
  b.disabled=on||(!own&&it.lock!=='Store');b.dataset.go=!own&&it.lock==='Store'?'store':'';
  b.firstChild.textContent=on?'Equipped':own?'Equip':it.lock==='Store'?'Get it in the store':`Unlocks at ${it.lock.toLowerCase()}`;
}
function inspect(id){
  const it=ITEM[id];if(!it||!it.m)return;
  const hadVar=document.activeElement&&document.activeElement.closest('.i-vars');
  inspId=id;inspInfo();
  if(!inspOn()){orbClose(true);inspFrom=document.activeElement;show('insp',true);const v=vidOf(cur());if(v)v.pause();void insp.offsetWidth;$('#i-x').focus()}
  if(hadVar){const f=$(`#i-vars [data-view="${id}"]`);if(f)f.focus()}
  const ld=$('#i-load'),fb=$('#i-img');ld.hidden=false;ld.textContent='Loading 3D model…';fb.hidden=true;
  getViewer().then(v=>{v.accent(getComputedStyle(document.documentElement).getPropertyValue('--volt').trim()||'#ff4785');v.start();return v.show(it)})
    .then(ok=>{if(ok!==false&&inspId===id)ld.hidden=true})
    .catch(()=>{if(inspId!==id)return;ld.textContent='3D view isn’t available here';fb.src=it.img;fb.hidden=false;$('#i-cv').hidden=true});
}
function closeInsp(){   // back to the lobby, focus where it was (or on the same item if the panel was redrawn)
  if(!inspOn())return;const id=inspId;show('insp',false);if(viewer)viewer.stop();inspId=null;playMain();
  const f=inspFrom&&inspFrom.isConnected?inspFrom:$(`#panel [data-eq="${id}"]`)||$(`#panel [data-view="${id}"]`);if(f&&f.focus)f.focus()}
function inspStep(d){const its=ITEM[inspId].slot.items,i=its.findIndex(x=>x.id===inspId);inspect(its[(i+d+its.length)%its.length].id);sfx.sel()}

$('#u-go').addEventListener('click',()=>{
  show('sum',false);clearInterval(Q.iv);Q.on=false;$('#ready').classList.remove('on');$('#r-txt').textContent='Ready up';$('#status').classList.remove('searching');$('#s-r').textContent='EU West · 24 ms';
  S.xp+=420;let up=false;while(S.xp>=1000){S.xp-=1000;S.tier++;up=true}
  render();sfx.coin();toast(up?`Tier ${S.tier} reached · a reward is waiting`:'+420 XP');
});

/* ---------------- input ---------------- */
document.addEventListener('click',e=>{
  const b=e.target.closest('button,[data-key]');if(!b)return;const d=b.dataset;
  if(d.view){inspect(d.view);sfx.sel()}
  else if(b.id==='i-x'){closeInsp();sfx.no()}
  else if(b.id==='o360'){if(orb.on){orbClose();sfx.no()}else{orbOpen(true);sfx.sel()}}
  else if(b.id==='i-eq'){if(d.go){closeInsp();go('store')}else{const it=ITEM[inspId];if(owned(it.id)){S.eq[it.slot.k]=it.id;render();inspInfo();sfx.sel();zap();$('#i-x').focus()}}}
  else if(d.tab)go(d.tab);
  else if(d.key)step(d.key==='q'?-1:1);
  else if(d.lo){S.lo=(S.lo+(+d.lo)+LO.length)%LO.length;render();sfx.sel();}
  else if(d.slot!==undefined){sfx.sel();}
  else if(d.pick){S.slot=d.pick;render();sfx.sel()}
  else if(d.eq){const it=ITEM[d.eq];if(!owned(it.id)){if(it.m){inspect(it.id);sfx.sel();return}sfx.no();toast(it.lock==='Store'?'Available in the store':`Unlocks at ${it.lock.toLowerCase()}`);return}
    S.eq[it.slot.k]=it.id;render();sfx.sel();zap();toast(`${nm(it)} equipped`)}
  else if(d.claim){const p=PASS.find(x=>x[0]==d.claim);S.claimed.push(p[0]);if(p[3])S.own.push(p[3]);if(p[4])S.shards+=p[4];render();sfx.coin();toast(`Claimed: ${p[2]}`)}
  else if(d.buy){const s=STORE.find(x=>x.id===d.buy);if(S.shards<s.p){sfx.no();toast('Not enough Stun shards');return}S.shards-=s.p;S.own.push(s.id);render();sfx.coin();toast(`${ITEM[s.id].n} is yours. Equip it in Assets.`)}
  else if(d.cw)pickCw(d.cw);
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
  if(inspOn()){const k=e.key;
    if(k==='Escape'){e.preventDefault();closeInsp();sfx.no()}
    else if((k==='ArrowLeft'||k==='ArrowRight')&&!(document.activeElement&&document.activeElement.closest('.i-vars'))){e.preventDefault();inspStep(k==='ArrowLeft'?-1:1)}
    else if(k==='Tab'){const f=$$('#insp button:not([disabled])'),i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}
    return}
  if($('#sum').classList.contains('on')||$('#load').classList.contains('on')||$('#found').classList.contains('on'))return;
  const k=e.key.toLowerCase(),inBtn=document.activeElement&&document.activeElement.tagName==='BUTTON';
  if(orb.on&&(k==='escape'||k==='arrowleft'||k==='arrowright')){e.preventDefault();if(k==='escape'){orbClose();sfx.no()}else orbNudge(k==='arrowleft'?-1:1);return}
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
  ['own','claimed','party'].forEach(k=>{if(!Array.isArray(S[k]))S[k]=[...DEF[k]]});S.own=S.own.filter(id=>ITEM[id]);
  if(!OPS.some(o=>o.id===S.op&&!o.lock))S.op=DEF.op;
  if(!S.cw||typeof S.cw!=='object'||Array.isArray(S.cw))S.cw={};
  for(const k of Object.keys(S.cw)){const o=OPS.find(x=>x.id===k);if(!o||!o.cw||!o.cw.some(c=>c.id===S.cw[k]))delete S.cw[k]}
  if(!TABS.includes(S.tab))S.tab='loadout';if(!DRIP.some(s=>s.k===S.slot))S.slot='eyewear';
  S.lo=Math.abs(S.lo|0)%LO.length;S.mode=Math.abs(S.mode|0)%MODES.length;
  ['tier','xp','shards'].forEach(k=>{if(!Number.isFinite(S[k]))S[k]=DEF[k]});S.sound=S.sound!==false;S.started=true;
  $('#snd').setAttribute('aria-pressed',S.sound);
  showOp(false);place();render();
  requestAnimationFrame(()=>requestAnimationFrame(()=>{document.body.classList.remove('intro');stage.classList.remove('still');document.documentElement.classList.add('tint')}));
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
