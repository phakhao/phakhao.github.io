/* Pha Khao Studio shared calendar, validation and ZIP writer (dependency-free). */
const PK = (() => {
  const clone = x => JSON.parse(JSON.stringify(x));
  const id = () => 'pk-' + (globalThis.crypto?.randomUUID?.() || Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10));
  const clamp = (x, min, max, fallback=min) => Number.isFinite(Number(x)) ? Math.min(max, Math.max(min,Number(x))) : fallback;
  const dateOK = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s+'T12:00:00Z')) && new Date(s+'T12:00:00Z').toISOString().slice(0,10)===s;
  const getDate = (now=new Date(),zone='Europe/Paris') => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).map(x=>[x.type,x.value]));
    return p.year+'-'+p.month+'-'+p.day;
  };
  const scheduleOK = t => dateOK(t.start)&&dateOK(t.end)&&(t.recurring||t.start<=t.end);
  const matches = (t,day) => {
    if(!t.enabled||!scheduleOK(t)||!dateOK(day)) return false;
    const [a,b,d] = t.recurring ? [t.start.slice(5),t.end.slice(5),day.slice(5)] : [t.start,t.end,day];
    return a<=b ? a<=d&&d<=b : d>=a||d<=b;
  };
  const active = (ts,day=getDate())=>ts.find(t=>matches(t,day))||null;
  const color = (x,fallback)=>/^#[0-9a-f]{6}$/i.test(x)?x:fallback;
  const palette = (deep,accent,gold)=>({header:deep,button:accent,greeting:gold});
  const decoration = (kind='tree',x=87,y=73,size=16,text='',asset='')=>({id:id(),kind,x,y,size,rotation:0,mx:15,my:65,msize:22,text,asset});
  const createPreset = (kind,year=Number(getDate().slice(0,4))) => {
    const t={id:id(),name:'เทศกาลใหม่',greeting:'',enabled:false,recurring:true,start:year+'-01-01',end:year+'-01-01',
      dark:palette('#172f25','#a92b37','#f6d58f'),light:palette('#1e4b39','#a82738','#9c2631'),
      effect:'none',density:26,speed:1,decorations:[],backgroundDark:'',backgroundLight:''};
    const p={
      newyeargold:["ปีใหม่ Luxury Gold", "Bonne année !", "12-26", "01-05", "#191919", "#9a701f", "#ffdc88", "#4c3920", "#91601c", "#805416", "gold", "crown"],
      spring:["ฤดูใบไม้ผลิ", "Bonjour le printemps !", "03-20", "04-12", "#305b48", "#b34c76", "#ffd7e5", "#47795f", "#a23c67", "#8d3159", "petals", "flower"],
      summer:["ฤดูร้อน", "Bel été !", "06-21", "08-31", "#12536a", "#ad641b", "#ffe9aa", "#17667d", "#99500d", "#8c4b13", "bubbles", "sun"],
      autumn:["ฤดูใบไม้ร่วง", "Bel automne !", "09-22", "11-30", "#583720", "#a45122", "#ffe1a4", "#795035", "#91441d", "#80401c", "leaves", "lotus"],
      birthday:["วันเกิด / ครบรอบ", "Joyeux anniversaire !", "01-01", "01-01", "#55316d", "#a23b72", "#ffe0f1", "#714b87", "#a23b72", "#85325f", "ribbons", "cake"],
      christmas:['คริสต์มาส','Joyeux Noël !','12-01','12-25','#0b3729','#b22e3c','#f8d48f','#174733','#a92b38','#95262f','snow','tree'],
      songkran:['สงกรานต์ / ปีใหม่ลาว','Sabaïdi Pi Maï ! · Bonne année lao !','04-13','04-16','#0a3857','#057b94','#9aeaff','#18566b','#006b84','#086180','water','water'],
      newyear:['ปีใหม่','Bonne année !','12-26','01-05','#101b35','#a87929','#ffe5a0','#25375a','#91601c','#805416','fireworks','firework'],
      valentine:['วาเลนไทน์','Bonne Saint-Valentin !','02-14','02-14','#62213a','#c43d62','#ffd5e2','#8b3450','#b52d56','#9a244d','hearts','heart'],
      lunar:['ตรุษจีน','Bonne année lunaire !','02-06','02-06','#681b1b','#b6232b','#ffe099','#8b251f','#b32424','#9c2b21','sparkles','lantern'],
      halloween:['ฮาโลวีน','Joyeux Halloween !','10-31','10-31','#332049','#b35c21','#ffbf70','#533773','#b75a1a','#a94e12','sparkles','pumpkin'],
      lao:['วันชาติลาว','Bonne fête nationale du Laos !','12-02','12-02','#102f63','#b52b3d','#e9ecff','#204783','#b82c3d','#123e7d','confetti','laoflag'],
      france:['วันชาติฝรั่งเศส','Bonne fête nationale !','07-14','07-14','#173c70','#b72a42','#ecf4ff','#28578e','#ad243c','#16467d','confetti','frflag']
    }[kind];
    if (!p) return t;
    const [name,greeting,start,end,hd,bd,gd,hl,bl,gl,effect,decor]=p;
    Object.assign(t,{name,greeting,start:year+'-'+start,end:year+'-'+end,dark:palette(hd,bd,gd),light:palette(hl,bl,gl),effect,decorations:[decoration(decor)]});
    if(kind==='newyear'){t.density=36;t.speed=1.25;t.decorations=[decoration('firework',88,24,13),decoration('sparkler',12,28,9),decoration('balloon',91,75,12),decoration('champagne',12,80,10)];t.decorations.forEach((o,i)=>{o.mx=[85,12,85,12][i];o.my=[20,25,80,80][i];o.msize=14;});}
    if(start>end&&!t.recurring)t.end=(year+1)+'-'+end;
    if(kind==='lunar'){t.recurring=false;t.start='';t.end='';}
    return t;
  };
  const esc = x => String(x??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const jsonScript = x => JSON.stringify(x).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
  const validPhone = x => /^\+[1-9]\d{6,14}$/.test(x);
  const validWeb = x => !x || /^https:\/\/[^\s/"<>]+(?:[^\s"<>]*)$/i.test(x);
  const assetPath = a => /^assets\/custom\/[a-z0-9-]+\.(png|jpg|webp|gif)$/i.test(a);
  const allowedEffect = ['none','snow','water','confetti','hearts','sparkles','fireworks','gold','bubbles','petals','leaves','stars','ribbons'];
  const kinds = ['tree','water','firework','heart','lantern','pumpkin','laoflag','frflag','gift','star','flower','text','image','balloon','champagne','party','clock','crown','moon','butterfly','ribbon','cake','lotus','sun','sparkler'];
  const validate = (p,strict=true) => {
    const errors=[];
    if (!p||p.version!==1||!Array.isArray(p.themes)||!Array.isArray(p.dishes)||!p.settings||!p.assets||typeof p.assets!=='object'||Array.isArray(p.assets)) return ['ไฟล์โปรเจกต์ไม่ถูกต้อง'];
    if(p.themes.length>100||p.dishes.length>300||Object.keys(p.assets).length>100) errors.push('มีรายการมากเกินไป');
    if(strict&&!validPhone(p.settings.phone))errors.push('เบอร์โทรต้องอยู่ในรูปแบบสากล เช่น +33750045245');
    if(strict&&!validWeb(p.settings.facebook))errors.push('ลิงก์ Facebook ต้องขึ้นต้นด้วย https://');
    if(strict&&!String(p.settings.title||'').trim())errors.push('กรุณาใส่ชื่อร้าน');
    const ids=new Set();
    for(const t of p.themes){
      if(!t||typeof t.id!=='string'||!/^[-a-z0-9]+$/i.test(t.id)||ids.has(t.id)||(strict&&!t.name?.trim())) { errors.push('ชื่อหรือรหัสธีมไม่ถูกต้อง'); continue; } ids.add(t.id);
      if(strict&&t.enabled&&!scheduleOK(t)) errors.push(t.name+' — ช่วงวันที่ไม่ถูกต้อง');
      if(!allowedEffect.includes(t.effect)||!Array.isArray(t.decorations)||t.decorations.length>50||!t.dark||!t.light)errors.push(t.name+' — เอฟเฟกต์ไม่ถูกต้อง');
      else { const seen=new Set(); for(const d of t.decorations) { if(!d||!kinds.includes(d.kind)||typeof d.id!=='string'||!/^[-a-z0-9]+$/i.test(d.id)||seen.has(d.id))errors.push(t.name+' — ของตกแต่งไม่ถูกต้อง');if(d)seen.add(d.id); } }
    }
    ids.clear();
    for(const d of p.dishes){
      if(!d||typeof d.id!=='string'||!/^[-a-z0-9]+$/i.test(d.id)||ids.has(d.id)||(strict&&!d.name?.trim())||!['entrees','plats','desserts'].includes(d.kind)) errors.push('ชื่อ ประเภท หรือรหัสเมนูไม่ถูกต้อง');
      if(d){ids.add(d.id);if(strict&&d.price!==''&&(!/^\d+(?:[.,]\d{1,2})?$/.test(d.price)||Number(d.price.replace(',','.'))>9999))errors.push(d.name+' — ราคาไม่ถูกต้อง');}
    }
    let total=0;
    for(const [path,a] of Object.entries(p.assets)){
      if(!assetPath(path)||!a||typeof a.data!=='string'||!/^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(a.data)||a.data.length>6e6)errors.push('รูปภาพที่นำเข้าไม่ถูกต้อง');
      total += a?.data?.length||0;
    }
    if(total>60e6)errors.push('รูปภาพรวมเกินขนาดที่รองรับ');
    const refs=[...['slides','gallery','storyPhotos','contactPhotos','menuPhotos'].flatMap(k=>p[k].flatMap(r=>[r.light,r.dark])),...p.themes.flatMap(t=>[t?.backgroundDark,t?.backgroundLight,...(Array.isArray(t?.decorations)?t.decorations.map(d=>d?.asset):[])]),...p.dishes.map(d=>d?.photo),...['logo','heroDark','heroLight','slide2','slide3','team','banner','poster'].map(k=>p.settings[k])];
    if(refs.some(x=>x&&(!assetPath(x)||!p.assets[x]))) errors.push('โปรเจกต์อ้างถึงรูปภาพที่ไม่มีในไฟล์สำรอง');
    return [...new Set(errors)];
  };
  const crcTable = Uint32Array.from({length:256},(_,i)=>{let c=i;for(let n=0;n<8;n++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
  const crc32 = bytes => {let c=0xffffffff;for(const b of bytes)c=crcTable[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0;};
  const bytes = x=>typeof x==='string'?new TextEncoder().encode(x):x;
  const unbase64 = s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  // ZIP store (uncompressed), UTF-8 names, CRC verification, no ZIP64 required at this project's sizes.
  function makeZip(entries,now=new Date()){
    const parts=[],central=[];let offset=0,size=0,count=0;
    const date=((now.getFullYear()-1980)<<9)|((now.getMonth()+1)<<5)|now.getDate();
    const time=(now.getHours()<<11)|(now.getMinutes()<<5)|(now.getSeconds()>>1);
    for(const [name,raw] of Object.entries(entries)){
      const n=bytes(name),d=bytes(raw),crc=crc32(d);
      const local=new Uint8Array(30+n.length),l=new DataView(local.buffer);
      const entry=new Uint8Array(46+n.length),e=new DataView(entry.buffer);
      l.setUint32(0,0x04034b50,true);l.setUint16(4,20,true);l.setUint16(6,0x800,true);l.setUint16(10,time,true);l.setUint16(12,date,true);l.setUint32(14,crc,true);l.setUint32(18,d.length,true);l.setUint32(22,d.length,true);l.setUint16(26,n.length,true);local.set(n,30);
      e.setUint32(0,0x02014b50,true);e.setUint16(4,20,true);e.setUint16(6,20,true);e.setUint16(8,0x800,true);e.setUint16(12,time,true);e.setUint16(14,date,true);e.setUint32(16,crc,true);e.setUint32(20,d.length,true);e.setUint32(24,d.length,true);e.setUint16(28,n.length,true);e.setUint32(42,offset,true);entry.set(n,46);
      parts.push(local,d);central.push(entry);offset+=local.length+d.length;size+=entry.length;count++;
    }
    const end=new Uint8Array(22),v=new DataView(end.buffer);v.setUint32(0,0x06054b50,true);v.setUint16(8,count,true);v.setUint16(10,count,true);v.setUint32(12,size,true);v.setUint32(16,offset,true);
    return new Blob([...parts,...central,end],{type:'application/zip'});
  }
  return {clone,id,clamp,getDate,dateOK,scheduleOK,matches,active,color,palette,decoration,createPreset,esc,jsonScript,validPhone,validWeb,assetPath,validate,allowedEffect,kinds,crc32,bytes,unbase64,makeZip};
})();

/* Runtime on the exported website. The same code runs in Studio's preview. */
(() => {
  'use strict';
  const root=document.documentElement, cfg=window.PK_SEASONS||[], preview=window.PK_PREVIEW||null;
  const layer=document.querySelector('.pk-overlay'), effects=layer.querySelector('.pk-effects'), decor=layer.querySelector('.pk-objects');
  const greeting=document.querySelector('.greeting'), motion=document.querySelector('.motion'), truck=document.querySelector('.truck-view');
  const resolved=p=>preview?.assets?.[p]||'./'+p;
  const glyphs={water:'💦',firework:'🎆',heart:'💝',lantern:'🏮',pumpkin:'🎃',laoflag:'🇱🇦',frflag:'🇫🇷',gift:'🎁',star:'⭐',flower:'🌺',balloon:"🎈",champagne:"🥂",party:"🎉",clock:"🕛",crown:"👑",moon:"🌙",butterfly:"🦋",ribbon:"🎀",cake:"🎂",lotus:"🪷",sun:"☀️",sparkler:"🎇"};
  const particles={snow:['',''],water:['',''],confetti:['',''],hearts:['♥','♡'],sparkles:['✦','✧'],fireworks:["✺", "✹"],gold:["✦", "·"],bubbles:["○", "◌"],petals:["❀", "❁"],leaves:["🍂", "🍁"],stars:["★", "✧"],ribbons:["", ""]};
  let previous=null, activeTheme=null, paused=false;
  function ink(hex){
    const nums=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
    return nums[0]*.2126+nums[1]*.7152+nums[2]*.0722>.179?'#101611':'#ffffff';
  }
  function applyPalette(){
    const t=activeTheme;
    if(!t){truck.style.removeProperty('--photo');for(const key of ['--pk-header','--pk-header-ink','--pk-button','--pk-button-ink','--pk-greeting'])root.style.removeProperty(key);return}
    const light=root.dataset.theme==='light',p=light?t.light:t.dark;
    const header=PK.color(p?.header,'#103d2a'),button=PK.color(p?.button,'#a92b38'),g=PK.color(p?.greeting,light?'#9c2631':'#f5d49b');
    for(const [k,v] of [['--pk-header',header],['--pk-header-ink',ink(header)],['--pk-button',button],['--pk-button-ink',ink(button)],['--pk-greeting',g]])root.style.setProperty(k,v);
    const image=light?t.backgroundLight:t.backgroundDark;
    if(image)truck.style.setProperty('--photo','url("'+resolved(image)+'")','important');else truck.style.removeProperty('--photo');
  }
  function layout(){
    if(!activeTheme)return;
    const mobile=innerWidth<=760;
    for(const el of decor.children){
      const o=activeTheme.decorations.find(d=>d.id===el.dataset.object);
      if(!o)continue;
      const x=PK.clamp(mobile?o.mx:o.x,0,100,50),y=PK.clamp(mobile?o.my:o.y,0,100,50),size=PK.clamp(mobile?o.msize:o.size,4,50,20);
      el.style.left=x+'%';el.style.top=y+'%';el.style.width=size+'%';el.style.transform='translate(-50%,-50%) rotate('+PK.clamp(o.rotation,-180,180,0)+'deg)';
      el.style.fontSize=layer.clientWidth*size/100*.85+'px';
      if(o.kind==='text')el.style.fontSize=Math.max(10,layer.clientWidth*size/100*.23)+'px';
    }
  }
  function update(){
    const day=preview?.day||PK.getDate();
    const chosen=preview?.theme==='normal'?null:preview?.theme&&preview.theme!=='auto'?cfg.find(t=>t.id===preview.theme)||null:PK.active(cfg,day);
    if((chosen?.id||'')===previous)return;
    previous=chosen?.id||'';activeTheme=chosen;
    effects.replaceChildren();decor.replaceChildren();
    if(!chosen){delete root.dataset.pkSeason;delete root.dataset.pkEffect;greeting.hidden=motion.hidden=true;applyPalette();return}
    root.dataset.pkSeason=chosen.id;
    root.dataset.pkEffect=chosen.effect;
    greeting.textContent=chosen.greeting||'';greeting.hidden=!chosen.greeting;
    motion.hidden=chosen.effect==='none';
    const count=Math.round(PK.clamp(chosen.density,0,80,26)),speed=PK.clamp(chosen.speed,.25,3,1);
    if(particles[chosen.effect])for(let n=0;n<count;n++){
      const el=document.createElement('i');const size=['hearts','sparkles','fireworks','gold','bubbles','petals','leaves','stars'].includes(chosen.effect)?12+n%20:3+n%5;
      el.style.cssText='--left:'+((n*37.19+4)%100)+'%;--size:'+size+'px;--dur:'+((8+n%8)/speed)+'s;--delay:'+(-n*2.71)+'s;--drift:'+((n%2?-1:1)*(10+n%8*8))+'px;--c:'+['#f3ca65','#ef6278','#66d8c0','#91b8ff'][n%4];
      el.textContent=particles[chosen.effect][n%2];effects.append(el);
    }
    for(const o of chosen.decorations){
      const el=document.createElement('div');el.className='pk-object pk-'+o.kind;el.dataset.object=o.id;
      if(o.kind==='tree'){
        const tree=document.createElement('div');tree.className='pk-tree';tree.innerHTML='<b>★</b><i></i><i></i><i></i><i></i><span></span>';el.append(tree);
      }else if(o.kind==='image'&&o.asset){
        const img=document.createElement('img');img.src=resolved(o.asset);img.alt='';img.draggable=false;el.append(img);
      }else if(o.kind==='text'){el.textContent=o.text||'';}
      else el.textContent=glyphs[o.kind]||'';
      if(preview){el.classList.add('pk-editable');const handle=document.createElement('button');handle.className='pk-resize';handle.type='button';handle.title='Resize';handle.setAttribute('aria-label','Resize');el.append(handle)}
      decor.append(el);
    }
    applyPalette();layout();
  }
  motion.onclick=()=>{paused=!paused;effects.classList.toggle('pk-paused',paused);motion.textContent=paused?'▶':'Ⅱ';motion.setAttribute('aria-label',paused?'Reprendre les animations':'Suspendre les animations')};
  update(); addEventListener('resize',layout,{passive:true});
  new MutationObserver(()=>applyPalette()).observe(root,{attributes:true,attributeFilter:['data-theme']});
  if(!preview){setInterval(update,60000);document.addEventListener('visibilitychange',update);addEventListener('pageshow',update);}
  // Studio uses this only to inspect the calendar and maintain drag selection.
  if(preview)window.PK_ACTIVE=()=>activeTheme;
})();
