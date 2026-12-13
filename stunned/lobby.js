/* STUNNED lobby: state, sound, sparks, tabs and matchmaking */
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt=n=>n.toLocaleString('en-GB');

/* ---------------- data ---------------- */
const TABS=['loadout','drip','operator','pass','store'];
const STATS=[['Speed',88],['Agility',94],['Stun power',81],['Armour',46]];
const ICON={
  smg:'<rect x="28" y="12" width="52" height="11" rx="1"/><rect x="80" y="15" width="26" height="5"/><rect x="104" y="13" width="9" height="9" rx="1"/><rect x="40" y="8" width="28" height="4"/><polygon points="50,23 60,23 57,38 47,38"/><polygon points="32,23 41,23 37,34 29,34"/><polygon points="28,13 9,11 4,12 4,24 9,24 12,20 28,20"/>',
  pistol:'<rect x="34" y="10" width="56" height="10" rx="1.5"/><rect x="40" y="20" width="44" height="4"/><polygon points="40,24 54,24 50,38 36,38"/><path d="M56 24h10v5c0 3-3 4-6 4h-4" fill="none" stroke="currentColor" stroke-width="2.5"/><rect x="85" y="7" width="3" height="3"/>',
  rifle:'<rect x="30" y="16" width="60" height="9"/><rect x="90" y="18" width="28" height="4"/><rect x="44" y="6" width="34" height="6" rx="3"/><rect x="52" y="12" width="4" height="4"/><rect x="68" y="12" width="4" height="4"/><polygon points="56,25 64,25 62,36 54,36"/><polygon points="36,25 44,25 40,36 32,36"/><polygon points="30,16 4,14 2,26 10,28 14,25 30,25"/>',
  shotgun:'<rect x="30" y="13" width="44" height="10"/><rect x="74" y="13" width="44" height="5"/><rect x="78" y="19" width="26" height="6" rx="2"/><polygon points="36,23 45,23 41,35 33,35"/><polygon points="30,14 6,13 3,25 10,26 14,22 30,22"/>',
  knife:'<polygon points="40,16 102,14 116,19 102,24 40,22"/><rect x="34" y="11" width="6" height="16" rx="1"/><rect x="8" y="15" width="26" height="8" rx="3"/>',
  mine:'<rect x="34" y="18" width="52" height="8"/><ellipse cx="60" cy="26" rx="26" ry="8"/><ellipse cx="60" cy="18" rx="26" ry="8" opacity=".6"/><rect x="56" y="8" width="8" height="8" rx="1"/><circle cx="60" cy="17" r="2.5" fill="#ff4785"/>',
  frag:'<circle cx="60" cy="25" r="12"/><rect x="55" y="8" width="10" height="7" rx="1"/><path d="M65 11h9v6" fill="none" stroke="currentColor" stroke-width="2.5"/>',
  stun:'<rect x="48" y="9" width="24" height="29" rx="4"/><rect x="52" y="4" width="16" height="6" rx="1"/><path d="M62 13 54 25h6l-3 10 9-13h-6z" fill="#ff4785"/>',
  smoke:'<rect x="50" y="11" width="20" height="27" rx="3"/><rect x="54" y="6" width="12" height="6" rx="1"/><circle cx="80" cy="13" r="6" opacity=".5"/><circle cx="91" cy="8" r="4" opacity=".35"/><circle cx="76" cy="4" r="3" opacity=".3"/>'
};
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
    {k:'Primary',n:'VX-9 Eel',t:'Submachine gun',i:'smg',att:5,st:[['Damage',62],['Range',44],['Handling',91]]},
    {k:'Secondary',n:'Arc-12',t:'Pistol · 3 attachments',i:'pistol'},
    {k:'Lethal',n:'Tide mine',t:'Proximity charge',i:'mine',q:1},
    {k:'Tactical',n:'Stun charge',t:'Concussive · 1.5 s stun',i:'stun',q:2}],
   perks:['Slipstream','Insulated','Dead calm']},
  {n:'Long current',slots:[
    {k:'Primary',n:'Harpoon LR',t:'Marksman rifle',i:'rifle',att:4,st:[['Damage',84],['Range',90],['Handling',38]]},
    {k:'Secondary',n:'Barb',t:'Combat knife',i:'knife'},
    {k:'Lethal',n:'Riptide frag',t:'Grenade',i:'frag',q:1},
    {k:'Tactical',n:'Ink cloud',t:'Smoke',i:'smoke',q:2}],
   perks:['Low profile','Spotter','Cold blooded']},
  {n:'Close quarters',slots:[
    {k:'Primary',n:'Breaker-12',t:'Shotgun',i:'shotgun',att:3,st:[['Damage',92],['Range',22],['Handling',70]]},
    {k:'Secondary',n:'Arc-12',t:'Pistol · 3 attachments',i:'pistol'},
    {k:'Lethal',n:'Tide mine',t:'Proximity charge',i:'mine',q:2},
    {k:'Tactical',n:'Stun charge',t:'Concussive · 1.5 s stun',i:'stun',q:3}],
   perks:['Fast hands','Insulated','Overcharge']}
];
const DRIP=[
  {k:'eyewear',l:'Eyewear',img:'img/drip-stinger.webp',items:[
    {id:'cobalt',n:'Stinger · Cobalt',r:'leg'},
    {id:'ember',n:'Stinger · Ember',r:'epi',f:'hue-rotate(165deg) saturate(1.3)',lock:'Battle pass tier 23'},
    {id:'venom',n:'Stinger · Venom',r:'epi',f:'hue-rotate(255deg) saturate(1.5)',lock:'Battle pass tier 30'}]},
  {k:'suit',l:'Suit',img:'img/drip-suit.webp',items:[
    {id:'abyss',n:'Neoprene Mk II · Abyss',r:'epi'},
    {id:'reef',n:'Neoprene Mk II · Reef',r:'epi',f:'sepia(.6) hue-rotate(140deg) saturate(2.6) brightness(1.1)',lock:'Store'}]},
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
const PASS=[[21,'Spray','Zap'],[22,'Shards','300 Stun shards',null,300],[23,'Eyewear','Stinger · Ember','ember'],[24,'Banner','Riptide','riptide'],[25,'Shards','300 Stun shards',null,300],[26,'Kicks','Riptide Runner · Volt','volt'],[27,'Loading screen','Low tide'],[28,'Emote','Static Shuffle remix'],[29,'Shards','500 Stun shards',null,500],[30,'Eyewear','Stinger · Venom','venom'],[40,'Operator','Manta']];
const STORE=[{id:'ice',p:800},{id:'gilded',p:600},{id:'coldopen',p:500},{id:'reef',p:1200}];
const OPS=[
  {id:'torpedo',n:'Torpedo',img:'img/op-torpedo.webp'},
  {id:'manta',n:'Manta',lock:'Manta unlocks at battle pass tier 40'},
  {id:'static',n:'Static',lock:'Static unlocks at battle pass tier 65'},
  {id:'undertow',n:'Undertow',lock:'Undertow arrives in Season 02'},
  {id:'x',n:'Classified',lock:'Classified. Keep watching the water.'}
];
const MODES=[
  {n:'Battle royale',s:'Squads',m:'Saltwater Flats',size:4,cap:100},
  {n:'Zero build',s:'Duos',m:'Saltwater Flats',size:2,cap:100},
  {n:'Stun guns only',s:'Solos',m:'The Reef',size:1,cap:60},
  {n:'Ranked',s:'Trios',m:'Saltwater Flats',size:3,cap:99}
];
const FRIENDS=['Volt_Kid','Reef_Shark','NoSignal'];
const TIPS=['Tip: a stunned enemy can’t aim, reload or use abilities for the length of the stun.','Tip: Static kick leaves a charged wake. Slide through doorways to cover your retreat.','Tip: stuns stack duration, not strength. Spread your charges out.','Tip: the Stinger frame cuts glare off open water. You’ll spot swimmers first.'];

/* ---------------- state ---------------- */
let S={tab:'loadout',lo:0,mode:0,slot:'eyewear',eq:{eyewear:'cobalt',suit:'abyss',kicks:'magenta',emote:'shuffle',wrap:'deep',banner:'s01'},own:[],claimed:[21,22],tier:23,xp:640,shards:2450,sound:true,started:false,party:[]};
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

/* ---------------- sparks: drifting motes and electric arcs ---------------- */
const world=$('#world'),stage=$('#stage'),cv=$('#fx'),cx=cv.getContext('2d');
let W=0,H=0,DPR=1;const motes=[],arcs=[];
function size(){DPR=Math.min(devicePixelRatio||1,2);W=world.clientWidth;H=world.clientHeight;cv.width=W*DPR;cv.height=H*DPR;cx.setTransform(DPR,0,0,DPR,0,0)}
const sizer=new ResizeObserver(size);sizer.observe(world);size();
for(let i=0;i<(reduce?0:70);i++)motes.push({x:Math.random(),y:Math.random(),v:.00025+Math.random()*.0007,r:.6+Math.random()*1.8,a:.15+Math.random()*.5,h:Math.random()<.3?'255,71,133':Math.random()<.5?'190,150,255':'140,165,255',p:Math.random()*6});
function P(fx,fy){const s=stage.getBoundingClientRect(),w=world.getBoundingClientRect();return[s.left-w.left+fx*s.width,s.top-w.top+fy*s.height]}
function jag(x1,y1,x2,y2){let pts=[[x1,y1],[x2,y2]],off=Math.hypot(x2-x1,y2-y1)*.28;
  for(let k=0;k<5;k++){const n=[];for(let j=0;j<pts.length-1;j++){const[a,b]=pts[j],[c,d]=pts[j+1],nx=b-d,ny=c-a,l=Math.hypot(nx,ny)||1,r=(Math.random()-.5)*off;n.push(pts[j],[(a+c)/2+nx/l*r,(b+d)/2+ny/l*r])}n.push(pts[pts.length-1]);pts=n;off/=2}return pts}
function arc(x1,y1,x2,y2,life=260,delay=0){const t=performance.now()+delay;arcs.push({x1,y1,x2,y2,t,life,pts:jag(x1,y1,x2,y2),nx:t+50})}
const RING={x:.503,y:.902,rx:.147,ry:.048};
function ringPt(a){return P(RING.x+Math.cos(a)*RING.rx,RING.y+Math.sin(a)*RING.ry)}
function ringArc(delay=0){const a=Math.random()*Math.PI*2,b=a+.35+Math.random()*.5,[x1,y1]=ringPt(a),[x2,y2]=ringPt(b);arc(x1,y1,x2,y2,200+Math.random()*150,delay)}
function burst(n=6){
  if(reduce)return;
  for(let i=0;i<n;i++){const[x,y]=P(.44+Math.random()*.13,.14+Math.random()*.7),ang=Math.random()*Math.PI*2,len=40+Math.random()*90;arc(x,y,x+Math.cos(ang)*len,y+Math.sin(ang)*len,240+Math.random()*200,i*45)}
  for(let i=0;i<4;i++)ringArc(i*60);
}
function storm(){if(reduce)return;for(let i=0;i<16;i++){const x=Math.random()*W,y=Math.random()*H*.8;arc(x,y,x+(Math.random()-.5)*300,y+Math.random()*260,300+Math.random()*300,i*40)}burst(10)}
let nextAmb=performance.now()+1500;
function frame(now){
  cx.clearRect(0,0,W,H);
  if(!reduce&&now>nextAmb){Math.random()<.65?ringArc():(()=>{const[a,b]=P(.488,.235),[c,d]=P(.53,.26);arc(a,b,c,d,160)})();nextAmb=now+1800+Math.random()*3200}
  cx.globalCompositeOperation='lighter';
  for(const m of motes){m.y-=m.v;m.p+=.01;if(m.y<-.02){m.y=1.02;m.x=Math.random()}const x=(m.x+Math.sin(m.p)*.006)*W,y=m.y*H;cx.fillStyle=`rgba(${m.h},${m.a*(.6+.4*Math.sin(m.p*3))})`;cx.beginPath();cx.arc(x,y,m.r,0,6.283);cx.fill()}
  for(let i=arcs.length-1;i>=0;i--){const a=arcs[i];if(now<a.t)continue;const k=(now-a.t)/a.life;if(k>1){arcs.splice(i,1);continue}
    if(now>a.nx){a.pts=jag(a.x1,a.y1,a.x2,a.y2);a.nx=now+40+Math.random()*40}
    const al=(1-k)*(Math.random()<.25?.35:1);cx.lineJoin='round';cx.lineCap='round';
    for(const[w,c]of[[8,`rgba(255,61,140,${.2*al})`],[3.2,`rgba(255,160,205,${.55*al})`],[1.3,`rgba(255,255,255,${.95*al})`]]){cx.lineWidth=w;cx.strokeStyle=c;cx.beginPath();a.pts.forEach(([x,y],j)=>j?cx.lineTo(x,y):cx.moveTo(x,y));cx.stroke()}}
  cx.globalCompositeOperation='source-over';
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* ---------------- rendering ---------------- */
const panel=$('#panel');
const svgI=k=>`<svg viewBox="0 0 120 40" fill="currentColor" aria-hidden="true">${ICON[k]}</svg>`;
const shard='<svg><use href="#shard"/></svg>';
function thumb(it){const s=it.slot;return `<div class="thumb">${s.img?`<img src="${s.img}" alt="" style="${it.f?`filter:${it.f}`:''}">`:`<div class="sw" style="background:${it.sw}"></div>`}</div>`}
const R={
  loadout(){const L=LO[S.lo];return `
    <div class="ph"><div><span class="lbl">Loadout ${S.lo+1}</span><h2>${L.n}</h2></div>
      <div class="cyc"><button data-lo="-1" aria-label="Previous loadout"><svg><use href="#lt"/></svg></button><span>${S.lo+1} / ${LO.length}</span><button data-lo="1" aria-label="Next loadout"><svg><use href="#rt"/></svg></button></div></div>
    <div class="pb">${L.slots.map(s=>`
      <button class="slot" data-slot>
        <div><span class="lbl">${s.k}</span><b>${s.n}</b><small>${s.t}</small>${s.att?`<div class="att" title="${s.att} of 5 attachments">${[0,1,2,3,4].map(j=>`<i class="${j<s.att?'on':''}"></i>`).join('')}</div>`:''}</div>
        <div style="display:grid;justify-items:end;gap:4px">${svgI(s.i)}${s.q?`<span class="x">×${s.q}</span>`:''}</div>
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
  operator(){return `
    <div class="ph"><div><span class="lbl">Operator file</span><h2>Torpedo</h2></div><span class="chip gold"><span>Legendary</span></span></div>
    <div class="pb">
      <div class="ab"><span class="k">Q</span><div><span class="lbl">Tactical</span><b>Static kick</b><p>Slide in a burst of current. Anyone who crosses the wake is stunned for 1.2 s.</p></div></div>
      <div class="ab"><span class="k">Z</span><div><span class="lbl">Ultimate</span><b>Discharge</b><p>Release everything stored in the suit: an 8 m ring that stuns every enemy inside it for 2 s.</p></div></div>
      <div class="ab"><span class="k">—</span><div><span class="lbl">Passive</span><b>Cold blooded</b><p>Immune to your own stuns. Swims 20% faster than other operators.</p></div></div>
      <p class="lore">A former open-water champion who traded medals for contracts. Torpedo moves like the electric ray they are named for: low, fast, and already gone by the time the shock lands.</p>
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
  $('#party').innerHTML=`<div class="mate in" title="You"><img src="img/op-torpedo.webp" alt="You"></div>`+Array.from({length:M.size-1},(_,i)=>S.party[i]?`<button class="mate in" data-kick="${i}" title="${S.party[i]} · click to remove">${S.party[i].slice(0,2)}</button>`:`<button class="mate" data-inv aria-label="Invite a friend"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 5v14M5 12h14"/></svg></button>`).join('');
  if(!Q.on)$('#s-l').textContent=`Party ${S.party.length+1} / ${M.size}`;
  save();
}
$('#stats').innerHTML=STATS.map(([n,v])=>`<div class="stat">${n}<div class="bar"><i data-w="${v}" style="width:0"></i></div><b>${v}</b></div>`).join('');
$('#roster').innerHTML=OPS.map(o=>`<button class="op-card" data-op="${o.id}" aria-pressed="${o.id==='torpedo'}"><div class="face">${o.img?`<img src="${o.img}" alt="">`:`<svg viewBox="0 0 66 72"><use href="#bust"/></svg><svg class="lk"><use href="#lock"/></svg>`}</div><span>${o.n}</span></button>`).join('');

let tt;function toast(msg){const t=$('#toast');t.firstChild.textContent=msg;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2200)}
function go(tab){S.tab=tab;render();sfx.sel()}
function step(d){go(TABS[(TABS.indexOf(S.tab)+d+TABS.length)%TABS.length])}

/* ---------------- matchmaking ---------------- */
const Q={on:false,t0:0,n:1,iv:0};
function ready(){
  if(Q.on)return cancel();
  const M=MODES[S.mode];Q.on=true;Q.t0=Date.now();Q.n=S.party.length+1;sfx.ready();burst(8);
  $('#ready').classList.add('on');$('#r-txt').textContent='Cancel';$('#status').classList.add('searching');
  Q.iv=setInterval(()=>{const s=Math.floor((Date.now()-Q.t0)/1000);Q.n=Math.min(M.cap,Q.n+Math.ceil(Math.random()*6));
    $('#s-l').textContent=`Searching 00:${String(s).padStart(2,'0')}`;$('#s-r').innerHTML=`<b>${Q.n}</b> / ${M.cap} players`;
    if(Q.n>=M.cap){clearInterval(Q.iv);found()}},180);
}
function cancel(){clearInterval(Q.iv);Q.on=false;$('#ready').classList.remove('on');$('#r-txt').textContent='Ready up';$('#status').classList.remove('searching');$('#s-r').textContent='EU West · 24 ms';render();sfx.no()}
const show=(id,on)=>{const e=$('#'+id);e.classList.toggle('on',on);e.setAttribute('aria-hidden',!on)};
function found(){
  const M=MODES[S.mode];$('#f-sub').textContent=`${M.n} · ${M.s}`;show('found',true);sfx.found();storm();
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
  else if(d.lo){S.lo=(S.lo+(+d.lo)+LO.length)%LO.length;render();sfx.sel();burst(4)}
  else if(d.slot!==undefined){sfx.sel();burst(3)}
  else if(d.pick){S.slot=d.pick;render();sfx.sel()}
  else if(d.eq){const it=ITEM[d.eq];if(!owned(it.id)){sfx.no();toast(it.lock==='Store'?'Available in the store':`Unlocks at ${it.lock.toLowerCase()}`);return}
    S.eq[it.slot.k]=it.id;render();sfx.sel();zap();burst(7);toast(`${it.n} equipped`)}
  else if(d.claim){const p=PASS.find(x=>x[0]==d.claim);S.claimed.push(p[0]);if(p[3])S.own.push(p[3]);if(p[4])S.shards+=p[4];render();sfx.coin();burst(5);toast(`Claimed: ${p[2]}`)}
  else if(d.buy){const s=STORE.find(x=>x.id===d.buy);if(S.shards<s.p){sfx.no();toast('Not enough Stun shards');return}S.shards-=s.p;S.own.push(s.id);render();sfx.coin();burst(5);toast(`${ITEM[s.id].n} is yours. Equip it in Drip.`)}
  else if(d.op){const o=OPS.find(x=>x.id===d.op);if(o.lock){sfx.no();b.classList.remove('nope');void b.offsetWidth;b.classList.add('nope');toast(o.lock)}else{sfx.sel();burst(8);zap()}}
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
  else if((k==='arrowleft'||k==='arrowright')&&!inBtn){const d=k==='arrowleft'?-1:1;if(S.tab==='loadout'){S.lo=(S.lo+d+LO.length)%LO.length;render();sfx.sel();burst(3)}else{const i=DRIP.findIndex(s=>s.k===S.slot);if(S.tab==='drip'){S.slot=DRIP[(i+d+DRIP.length)%DRIP.length].k;render();sfx.sel()}}}
});

/* ---------------- boot: splash, title, lobby ---------------- */
const splash=$('#splash'),title=$('#title');
let phase='splash',st;
function toTitle(){if(phase!=='splash')return;phase='title';clearTimeout(st);splash.classList.add('off');title.focus({preventScroll:true})}
function start(){
  if(phase==='lobby')return;phase='lobby';au();S.started=true;
  splash.classList.add('off');title.classList.add('off');document.body.classList.remove('intro');
  $$('#stats i').forEach((i,n)=>setTimeout(()=>i.style.width=i.dataset.w+'%',300+n*90));
  setTimeout(()=>{zap(.1,.4);burst(10)},350);
}
function boot(data){
  if(data&&typeof data==='object')S={...S,...saved,...data};else S={...S,...saved};
  S.eq={...DEF.eq,...(S.eq&&typeof S.eq==='object'?S.eq:{})};for(const k in DEF.eq)if(!ITEM[S.eq[k]]||ITEM[S.eq[k]].slot.k!==k)S.eq[k]=DEF.eq[k];
  ['own','claimed','party'].forEach(k=>{if(!Array.isArray(S[k]))S[k]=[...DEF[k]]});
  if(!TABS.includes(S.tab))S.tab='loadout';if(!DRIP.some(s=>s.k===S.slot))S.slot='eyewear';
  S.lo=Math.abs(S.lo|0)%LO.length;S.mode=Math.abs(S.mode|0)%MODES.length;
  ['tier','xp','shards'].forEach(k=>{if(!Number.isFinite(S[k]))S[k]=DEF[k]});S.sound=S.sound!==false;
  S.started=S.started&&!!(data&&data.started);
  $('#snd').setAttribute('aria-pressed',S.sound);
  render();
  if(S.started){phase='title';start();return}
  if(reduce){st=setTimeout(toTitle,1200)}else st=setTimeout(toTitle,2600);
}
window.addEventListener('keydown',e=>{if(phase==='lobby'||e.metaKey||e.ctrlKey||e.altKey)return;e.preventDefault();e.stopPropagation();phase==='splash'?toTitle():start()},true);
window.addEventListener('pointerdown',e=>{if(phase==='splash')toTitle();else if(phase==='title')start()},true);

const vid=$('#vid');vid.play&&vid.play().catch(()=>{});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)vid.play().catch(()=>{})});

window.claude?.hot?.snapshot?.(()=>S);
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data??null);
}
