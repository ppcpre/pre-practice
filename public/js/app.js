// Tense time — screens, games, storage and sync.
(()=>{
/* ---------- storage ---------- */
const KEY='tensetime.v1';
let ST={best:{},plays:{},answered:0,correct:0,daily:{},bestStreak:0,tense:{},history:[]};
try{const r=localStorage.getItem(KEY);if(r)ST=Object.assign(ST,JSON.parse(r))}catch(e){}
const saveLocal=()=>{try{localStorage.setItem(KEY,JSON.stringify(ST))}catch(e){}};
const save=()=>{saveLocal();if(typeof pushSoon==='function')pushSoon()};

/* ---------- utils ---------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const dkey=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hash(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
let R=Math.random;
const shuf=(a,r)=>{r=r||R;a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=(a,n,r)=>shuf(a,r).slice(0,n);
function streak(){let d=new Date(),n=0;if(!ST.daily[dkey(d)])d.setDate(d.getDate()-1);while(ST.daily[dkey(d)]){n++;d.setDate(d.getDate()-1)}return n}

/* ---------- mascots ---------- */
const K='#1C2541',FUR='#A07C5B',PT='#C9A684',MASK='#F1E3CF',PK='#F2A0A8',TIE='#2F5BEA';
const SK=w=>'stroke="'+K+'" stroke-width="'+(w||3)+'" stroke-linecap="round" stroke-linejoin="round"';
const arm=(d,w)=>'<path d="'+d+'" fill="none" stroke="'+K+'" stroke-width="'+(w+5)+'" stroke-linecap="round"/><path d="'+d+'" fill="none" stroke="'+FUR+'" stroke-width="'+w+'" stroke-linecap="round"/>';
function eye(x,y,m){if(m===1)return '<path d="M'+(x-5)+' '+(y+1.5)+' Q'+x+' '+(y-5)+' '+(x+5)+' '+(y+1.5)+'" fill="none" '+SK(3)+'/>';const dx=m===3?1.5:0,dy=m===3?-1.5:0;return '<circle cx="'+(x+dx)+'" cy="'+(y+dy)+'" r="5.2" fill="'+K+'"/><circle cx="'+(x+dx+1.8)+'" cy="'+(y+dy-2)+'" r="1.9" fill="#fff"/><circle cx="'+(x+dx-1.7)+'" cy="'+(y+dy+2)+'" r="0.9" fill="#fff"/>'}
function face(cx,cy,ex,er,m,gl){
const mo=m===1?'<path d="M'+(cx-6)+' '+(cy+16)+' Q'+cx+' '+(cy+26)+' '+(cx+6)+' '+(cy+16)+' Z" fill="'+K+'"/>':m===2?'<path d="M'+(cx-5)+' '+(cy+21)+' Q'+cx+' '+(cy+16)+' '+(cx+5)+' '+(cy+21)+'" fill="none" stroke="'+K+'" stroke-width="2.5" stroke-linecap="round"/>':m===3?'<path d="M'+(cx-3)+' '+(cy+19)+' L'+(cx+6)+' '+(cy+18)+'" fill="none" stroke="'+K+'" stroke-width="2.5" stroke-linecap="round"/>':'<path d="M'+(cx-5)+' '+(cy+16)+' Q'+cx+' '+(cy+21)+' '+(cx+5)+' '+(cy+16)+'" fill="none" stroke="'+K+'" stroke-width="2.5" stroke-linecap="round"/>';
const fx=m===1?'<path d="M104 30 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5 Z" fill="#FFC94D"/>':m===2?'<path d="M'+(cx+ex+er+4)+' '+(cy-16)+' q5 9 0 13 q-5 -4 0 -13 Z" fill="#8EC5FF"/>':m===3?'<circle cx="101" cy="'+(cy-22)+'" r="3" fill="'+K+'"/><circle cx="109" cy="'+(cy-33)+'" r="4.5" fill="'+K+'"/>':'';
const brow=m===2?'<path d="M'+(cx-ex-6)+' '+(cy-er-4)+' L'+(cx-ex+4)+' '+(cy-er-1)+' M'+(cx+ex+6)+' '+(cy-er-4)+' L'+(cx+ex-4)+' '+(cy-er-1)+'" '+SK(2.4)+'/>':'';
const g=gl?'<circle cx="'+(cx-ex)+'" cy="'+cy+'" r="'+er+'" fill="none" '+SK(2.5)+'/><circle cx="'+(cx+ex)+'" cy="'+cy+'" r="'+er+'" fill="none" '+SK(2.5)+'/><path d="M'+(cx-ex+er)+' '+cy+' L'+(cx+ex-er)+' '+cy+'" '+SK(2.5)+'/>':'';
return '<ellipse cx="'+(cx-ex)+'" cy="'+cy+'" rx="'+(er-1.5)+'" ry="'+(er-4)+'" fill="'+PT+'" transform="rotate(-15 '+(cx-ex)+' '+cy+')"/><ellipse cx="'+(cx+ex)+'" cy="'+cy+'" rx="'+(er-1.5)+'" ry="'+(er-4)+'" fill="'+PT+'" transform="rotate(15 '+(cx+ex)+' '+cy+')"/>'+eye(cx-ex,cy,m)+eye(cx+ex,cy,m)+g+brow+'<ellipse cx="'+cx+'" cy="'+(cy+11)+'" rx="4.2" ry="2.9" fill="'+K+'"/>'+mo+'<ellipse cx="'+(cx-ex-9)+'" cy="'+(cy+15)+'" rx="3.8" ry="2.6" fill="'+PK+'"/><ellipse cx="'+(cx+ex+9)+'" cy="'+(cy+15)+'" rx="3.8" ry="2.6" fill="'+PK+'"/>'+fx}
function hugoSVG(m){return '<path d="M6 16 Q60 8 114 18" fill="none" stroke="#5C7A3A" stroke-width="6" stroke-linecap="round"/><ellipse cx="18" cy="10" rx="8" ry="4" fill="#7FA35A" transform="rotate(-20 18 10)"/><ellipse cx="100" cy="10" rx="8" ry="4" fill="#7FA35A" transform="rotate(20 100 10)"/>'+
(m===1?arm('M40 66 L40 18',6)+arm('M80 66 Q100 54 96 36',6)+'<path d="M92 32 L93 26 M96 31 L98 25 M100 33 L103 28" '+SK(2.5)+'/>':arm('M42 66 L40 18',6)+arm('M78 66 L80 18',6)+'<path d="M75 16 Q80 8 85 16" fill="none" '+SK(2.5)+'/>')+'<path d="M35 16 Q40 8 45 16" fill="none" '+SK(2.5)+'/>'+
'<ellipse cx="60" cy="97" rx="24" ry="21" fill="'+FUR+'" '+SK()+'/><path d="M50 77 L60 86 L70 77 Z" fill="#fff" '+SK(2.2)+'/><path d="M56 84 L64 84 L62 89 L66 102 L60 108 L54 102 L58 89 Z" fill="'+TIE+'" '+SK(2.2)+'/>'+
'<ellipse cx="60" cy="58" rx="28" ry="23" fill="'+FUR+'" '+SK()+'/><path d="M53 36 Q56 30 59 36 Q62 30 65 36" fill="none" '+SK(2.4)+'/><ellipse cx="60" cy="61" rx="22" ry="17" fill="'+MASK+'"/>'+face(60,57,11,9,m,false)}
function dexSVG(m){return '<path d="M30 114 C26 90 40 78 60 78 C80 78 94 90 90 114 Z" fill="'+FUR+'" '+SK()+'/><path d="M48 79 L60 91 L72 79 Z" fill="#fff" '+SK(2.5)+'/><path d="M56 88 L64 88 L62 93 L65 102 L60 106 L55 102 L58 93 Z" fill="'+TIE+'" '+SK(2.2)+'/>'+
'<rect x="36" y="98" width="48" height="22" rx="3" fill="#C9D4E5" '+SK(2.5)+'/><circle cx="60" cy="109" r="3" fill="'+K+'"/>'+arm('M36 104 Q28 102 32 94',5)+arm('M84 104 Q92 102 88 94',5)+
'<ellipse cx="60" cy="50" rx="36" ry="31" fill="'+FUR+'" '+SK()+'/><path d="M50 20 Q54 12 58 20 Q62 12 66 20 Q70 14 72 22" fill="none" '+SK(2.5)+'/><ellipse cx="60" cy="54" rx="28" ry="22" fill="'+MASK+'"/>'+face(60,51,14,11,m,true)}
const hugo=(m,s,c)=>'<svg class="'+(c||'')+'" width="'+s+'" height="'+s+'" viewBox="0 0 120 124" role="img" aria-label="Hugo the sloth">'+hugoSVG(m)+'</svg>';
const dex=(m,s,c)=>'<svg class="'+(c||'')+'" width="'+s+'" height="'+s+'" viewBox="0 0 120 124" role="img" aria-label="Dex the sloth">'+dexSVG(m)+'</svg>';

/* ---------- mode illustrations (folder art) ---------- */
const SY='#FFE45C',SO='#FF8A3D',SR='#D7263D',SP='#FBFAF5';
function seye(x,y,m){if(m===1)return '<path d="M'+(x-5)+' '+(y+1.5)+' Q'+x+' '+(y-5)+' '+(x+5)+' '+(y+1.5)+'" fill="none" '+SK(3)+'/>';const dx=m===3?1.5:0,dy=m===3?-1.5:0;return '<circle cx="'+(x+dx)+'" cy="'+(y+dy)+'" r="5.2" fill="'+K+'"/><circle cx="'+(x+dx+1.8)+'" cy="'+(y+dy-2)+'" r="1.9" fill="#fff"/>'}
function sface(cx,cy,ex,er,m,gl){const mo=m===1?'<path d="M'+(cx-6)+' '+(cy+16)+' Q'+cx+' '+(cy+26)+' '+(cx+6)+' '+(cy+16)+' Z" fill="'+K+'"/>':m===3?'<path d="M'+(cx-3)+' '+(cy+19)+' L'+(cx+6)+' '+(cy+18)+'" fill="none" stroke="'+K+'" stroke-width="2.5" stroke-linecap="round"/>':'<path d="M'+(cx-5)+' '+(cy+16)+' Q'+cx+' '+(cy+21)+' '+(cx+5)+' '+(cy+16)+'" fill="none" stroke="'+K+'" stroke-width="2.5" stroke-linecap="round"/>';
const g=gl?'<circle cx="'+(cx-ex)+'" cy="'+cy+'" r="'+er+'" fill="none" '+SK(2.5)+'/><circle cx="'+(cx+ex)+'" cy="'+cy+'" r="'+er+'" fill="none" '+SK(2.5)+'/><path d="M'+(cx-ex+er)+' '+cy+' L'+(cx+ex-er)+' '+cy+'" '+SK(2.5)+'/>':'';
return '<ellipse cx="'+(cx-ex)+'" cy="'+cy+'" rx="'+(er-1.5)+'" ry="'+(er-4)+'" fill="'+PT+'" transform="rotate(-15 '+(cx-ex)+' '+cy+')"/><ellipse cx="'+(cx+ex)+'" cy="'+cy+'" rx="'+(er-1.5)+'" ry="'+(er-4)+'" fill="'+PT+'" transform="rotate(15 '+(cx+ex)+' '+cy+')"/>'+seye(cx-ex,cy,m)+seye(cx+ex,cy,m)+g+'<ellipse cx="'+cx+'" cy="'+(cy+11)+'" rx="4.2" ry="2.9" fill="'+K+'"/>'+mo+'<ellipse cx="'+(cx-ex-9)+'" cy="'+(cy+15)+'" rx="3.8" ry="2.6" fill="'+PK+'"/><ellipse cx="'+(cx+ex+9)+'" cy="'+(cy+15)+'" rx="3.8" ry="2.6" fill="'+PK+'"/>'}
function sbody(x){return '<path d="M'+(x-30)+' 120 C'+(x-34)+' 96 '+(x-20)+' 84 '+x+' 84 C'+(x+20)+' 84 '+(x+34)+' 96 '+(x+30)+' 120 Z" fill="'+FUR+'" '+SK()+'/><path d="M'+(x-12)+' 85 L'+x+' 96 L'+(x+12)+' 85 Z" fill="#fff" '+SK(2.3)+'/><path d="M'+(x-4)+' 93 L'+(x+4)+' 93 L'+(x+2)+' 98 L'+(x+5)+' 110 L'+x+' 115 L'+(x-5)+' 110 L'+(x-2)+' 98 Z" fill="'+TIE+'" '+SK(2)+'/>'}
const sdex=m=>sbody(58)+'<ellipse cx="58" cy="54" rx="34" ry="30" fill="'+FUR+'" '+SK()+'/><path d="M48 25 Q52 17 56 25 Q60 17 64 25 Q68 19 70 27" fill="none" '+SK(2.5)+'/><ellipse cx="58" cy="58" rx="27" ry="21" fill="'+MASK+'"/>'+sface(58,55,13,10.5,m,true);
const shugo=m=>sbody(58)+'<ellipse cx="58" cy="56" rx="32" ry="27" fill="'+FUR+'" '+SK()+'/><path d="M51 31 Q54 24 57 31 Q60 24 63 31" fill="none" '+SK(2.4)+'/><ellipse cx="58" cy="60" rx="25" ry="19" fill="'+MASK+'"/>'+sface(58,56,12,9.5,m,false);
const sstar='<path d="M150 14 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5 Z" fill="#FFC94D"/>';
const sthink='<circle cx="98" cy="22" r="3" fill="'+K+'"/><circle cx="106" cy="12" r="4.5" fill="'+K+'"/>';
const SCENE={
review:()=>sdex(0)+arm('M84 102 Q98 96 104 90',6)+'<path d="M100 66 L118 66 L122 72 L152 72 L152 112 L100 112 Z" fill="#EECF78" '+SK(2.5)+'/><rect x="132" y="84" width="16" height="11" rx="2" fill="none" stroke="'+SR+'" stroke-width="2.5"/>',
quick:()=>sdex(3)+sthink+arm('M84 102 Q98 96 108 84',6)+'<rect x="106" y="52" width="44" height="58" rx="4" fill="'+SP+'" '+SK(2.5)+'/><rect x="118" y="46" width="20" height="10" rx="3" fill="#C9D4E5" '+SK(2.5)+'/><path d="M114 70 l4 4 8 -8" fill="none" stroke="#1E8E4F" stroke-width="3" stroke-linecap="round"/><path d="M130 72 L144 72 M114 88 L126 88 M130 90 L144 90 M114 100 L144 100" '+SK(2.2)+'/>',
smart:()=>shugo(1)+arm('M84 100 Q96 84 100 70',6)+'<circle cx="132" cy="82" r="24" fill="'+SP+'" '+SK(2.5)+'/><circle cx="132" cy="82" r="15" fill="'+SO+'" '+SK(2.5)+'/><circle cx="132" cy="82" r="6" fill="'+SP+'" '+SK(2.5)+'/><path d="M104 64 L130 80" '+SK(3)+'/><path d="M104 64 l-6 -2 m6 2 l-2 -6" '+SK(2.5)+'/>'+sstar,
detective:()=>sdex(3)+sthink+arm('M84 102 Q96 96 104 86',6)+'<circle cx="124" cy="70" r="18" fill="rgba(200,225,255,.6)" '+SK(3)+'/><path d="M111 83 L98 98" stroke="#7A5A3A" stroke-width="7" stroke-linecap="round"/><path d="M111 83 L98 98" fill="none" '+SK(2)+'/><path d="M116 66 Q122 62 128 66" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>',
listen:()=>sdex(0)+'<path d="M24 54 Q24 14 58 14 Q92 14 92 54" fill="none" '+SK(4)+'/><rect x="16" y="46" width="14" height="22" rx="6" fill="'+SO+'" '+SK(2.5)+'/><rect x="86" y="46" width="14" height="22" rx="6" fill="'+SO+'" '+SK(2.5)+'/><path d="M112 60 Q120 70 112 80 M122 52 Q136 70 122 88 M132 44 Q152 70 132 96" fill="none" stroke="'+TIE+'" stroke-width="3" stroke-linecap="round"/>',
match:()=>sdex(1)+arm('M84 102 Q96 94 102 84',6)+'<rect x="100" y="56" width="28" height="38" rx="5" fill="'+K+'" '+SK(2.5)+' transform="rotate(-10 114 75)"/><rect x="122" y="54" width="28" height="38" rx="5" fill="'+SY+'" '+SK(2.5)+' transform="rotate(8 136 73)"/><path d="M130 72 l4 4 8 -8" fill="none" '+SK(3)+' transform="rotate(8 136 73)"/>'+sstar,
speak:()=>shugo(0)+arm('M84 100 Q92 88 88 78',6)+'<rect x="80" y="62" width="14" height="22" rx="7" fill="#4A5675" '+SK(2.5)+'/><path d="M87 84 L87 96" '+SK(3)+'/><path d="M100 60 Q108 70 100 80 M110 52 Q124 70 110 88" fill="none" stroke="'+SO+'" stroke-width="3" stroke-linecap="round"/><rect x="118" y="40" width="38" height="24" rx="10" fill="'+SP+'" '+SK(2.5)+'/><path d="M126 52 L148 52" '+SK(2.2)+'/>',
fix:()=>sdex(0)+arm('M84 102 Q100 96 112 88',6)+'<rect x="108" y="48" width="44" height="56" rx="3" fill="'+SP+'" '+SK(2.5)+'/><path d="M114 60 L146 60 M114 70 L146 70 M114 80 L134 80" stroke="#C9D4E5" stroke-width="3" stroke-linecap="round"/><path d="M114 70 L132 70" stroke="'+SR+'" stroke-width="3" stroke-linecap="round"/><path d="M108 96 L130 74" stroke="'+SR+'" stroke-width="6" stroke-linecap="round"/><path d="M108 96 L130 74" fill="none" '+SK(1.8)+'/>',
builder:()=>shugo(3)+sthink+arm('M84 100 Q98 96 108 98',6)+'<rect x="106" y="94" width="22" height="18" rx="3" fill="'+SO+'" '+SK(2.5)+'/><rect x="128" y="94" width="24" height="18" rx="3" fill="'+SY+'" '+SK(2.5)+'/><rect x="116" y="74" width="26" height="18" rx="3" fill="#BFD7FF" '+SK(2.5)+'/><rect x="124" y="52" width="22" height="18" rx="3" fill="'+SP+'" '+SK(2.5)+' transform="rotate(12 135 61)"/>',
attack:()=>shugo(1)+arm('M84 100 Q98 90 104 80',6)+'<circle cx="126" cy="76" r="22" fill="'+SP+'" '+SK(3)+'/><rect x="121" y="48" width="10" height="7" rx="2" fill="'+K+'"/><path d="M126 76 L126 62 M126 76 L136 82" '+SK(3)+'/><path d="M100 56 L92 50 M98 66 L90 64" stroke="'+SO+'" stroke-width="3" stroke-linecap="round"/>'+sstar
};
SCENE.speaking=SCENE.speak;
SCENE.fillsay=()=>shugo(3)+sthink+arm('M84 100 Q92 88 88 78',6)+'<rect x="80" y="62" width="14" height="22" rx="7" fill="#4A5675" '+SK(2.5)+'/><path d="M87 84 L87 96" '+SK(3)+'/><rect x="104" y="58" width="52" height="40" rx="4" fill="'+SP+'" '+SK(2.5)+'/><path d="M112 72 L126 72" '+SK(2.2)+'/><path d="M130 72 L148 72" stroke="'+SO+'" stroke-width="3" stroke-linecap="round" stroke-dasharray="4 3"/><path d="M112 86 L148 86" '+SK(2.2)+'/>';
SCENE.shadow=()=>sdex(0)+'<path d="M24 54 Q24 14 58 14 Q92 14 92 54" fill="none" '+SK(4)+'/><rect x="16" y="46" width="14" height="22" rx="6" fill="'+SO+'" '+SK(2.5)+'/><rect x="86" y="46" width="14" height="22" rx="6" fill="'+SO+'" '+SK(2.5)+'/><rect x="112" y="44" width="40" height="24" rx="10" fill="'+SP+'" '+SK(2.5)+'/><path d="M120 56 l4 -4 4 4 4 -4 4 4 4 -4" fill="none" stroke="'+TIE+'" stroke-width="2.5" stroke-linecap="round"/><path d="M112 84 Q120 92 112 100 M122 78 Q134 92 122 106" fill="none" stroke="'+SO+'" stroke-width="3" stroke-linecap="round"/>';
SCENE.answer=()=>shugo(0)+arm('M84 100 Q92 88 88 78',6)+'<rect x="80" y="62" width="14" height="22" rx="7" fill="#4A5675" '+SK(2.5)+'/><path d="M87 84 L87 96" '+SK(3)+'/><rect x="108" y="30" width="44" height="34" rx="12" fill="'+SY+'" '+SK(2.5)+'/><path d="M124 40 Q124 34 130 34 Q136 34 136 40 Q136 44 130 46 L130 50" fill="none" '+SK(2.6)+'/><circle cx="130" cy="56" r="1.8" fill="'+K+'"/><path d="M116 64 L112 72 L124 64" fill="'+SY+'" '+SK(2.2)+'/>';
SCENE.status=()=>sdex(1)+arm('M84 102 Q98 96 106 90',6)+'<rect x="104" y="42" width="50" height="58" rx="4" fill="'+SP+'" '+SK(2.5)+'/><path d="M112 56 l3 3 6 -6" fill="none" stroke="#1E8E4F" stroke-width="3" stroke-linecap="round"/><path d="M126 56 L146 56" '+SK(2.2)+'/><circle cx="116" cy="72" r="4" fill="none" stroke="'+SO+'" stroke-width="2.5"/><path d="M126 72 L146 72" '+SK(2.2)+'/><path d="M111 88 L121 88 M118 84 l4 4 -4 4" fill="none" stroke="'+TIE+'" stroke-width="2.5" stroke-linecap="round"/><path d="M126 88 L146 88" '+SK(2.2)+'/>'+sstar;
const art=id=>SCENE[id]?'<svg class="fart" width="76" height="58" viewBox="0 0 164 124" aria-hidden="true" focusable="false">'+SCENE[id]()+'</svg>':'';

/* ---------- how to play (first time per mode) ---------- */
SCENE.daily=()=>shugo(1)+arm('M84 100 Q100 92 104 78',6)+'<rect x="96" y="54" width="22" height="16" rx="3" fill="'+SR+'" '+SK(2.5)+'/><rect x="103" y="40" width="8" height="15" rx="3" fill="#7A5A3A" '+SK(2.5)+'/><rect x="112" y="78" width="40" height="34" rx="3" fill="'+SP+'" '+SK(2.5)+'/><rect x="118" y="88" width="28" height="12" rx="2" fill="none" stroke="'+SR+'" stroke-width="2.5" transform="rotate(-6 132 94)"/>'+sstar;
const HOWTO={
daily:{s:['Answer 5 mixed questions, once a day.','Finish to get today\'s stamp on your time card.','Miss a day and your streak starts again.'],ex:['We ___ the fix <span class="hl">yesterday</span>.','deployed']},
review:{s:['Every answer you miss in any game is saved here.','Get it right twice in a row to clear it.','Cleared answers come back after 3 days and 7 days, so they stick.'],ex:null},
quick:{s:['Read the sentence and pick the verb that fits the gap.','The highlighted words are your clue.'],ex:['We ___ the fix <span class="hl">yesterday</span>.','deployed']},
smart:{s:['Questions focus on the tenses you miss most.','The more you play, the better it targets.'],ex:null},
detective:{s:['The verb is underlined. Choose which tense it is.','Find the signal word first.'],ex:['We <u>have been fixing</u> this bug for two days.','Present perfect continuous']},
listen:{s:['Tap Play and listen. The sentence stays hidden.','Pick the verb you heard. Tap Slower if you need it.'],ex:null},
match:{s:['Flip two cards at a time.','Match each signal word with its tense in as few moves as you can.'],ex:['already','Present perfect']},
fillsay:{s:['The sentence has a gap. Don\'t write anything.','Say the whole sentence out loud with the right verb.','The verb must be right, and 70% of the words clear.'],ex:['We ___ the fix <span class="hl">yesterday</span>.','"We deployed the fix yesterday."']},
shadow:{s:['Tap Play and listen. The sentence stays hidden.','Say exactly what you heard, at the same speed.','80% of the words matched passes.'],ex:null},
answer:{s:['Your colleague asks a question. You\'ll hear it too.','Answer out loud in a full sentence, in the tense the question needs.','You\'ll see an example answer after each try.'],ex:['Have you sent the report yet?','"Yes, I have already sent it."']},
status:{s:['You get a work situation with three notes: done, doing, next.','Give your update in 2 or 3 sentences. Tap the mic again when you finish.','Pass by using all three: have + V3, am/is/are + V-ing, and will or going to.'],ex:['Done: homepage · Doing: contact form · Next: launch Friday','"We have finished the homepage. We are building the contact form, and we will launch on Friday."']},
speak:{s:['Tap the mic and read the sentence aloud.','Red words weren\'t clear. 80% or more passes.','Your browser will ask to use the microphone.'],ex:null},
fix:{s:['The red words are wrong.','Choose the correct form to replace them.'],ex:['We <span class="flag">have deployed</span> it yesterday.','deployed']},
builder:{s:['Tap words to build the sentence in order.','One extra word doesn\'t belong. Leave it out.'],ex:['We · have · completed · Phase 1','We have completed Phase 1.']},
attack:{s:['Answer as many as you can in 60 seconds.','Three wrong answers and the round ends.'],ex:null}
};
function howto(mode){CUR='howto';const h=HOWTO[mode];
view('<div class="bar"><button class="x" data-act="home" aria-label="'+tx('Back to home','กลับหน้าหลัก')+'">×</button><span class="muted">'+tx('How to play','วิธีเล่น')+'</span></div><section class="howto"><svg width="100%" viewBox="0 0 164 124" style="max-width:260px;display:block;margin:0 auto" aria-hidden="true">'+SCENE[mode]()+'</svg><h2 class="h1">'+esc(MNAME[mode])+'</h2><ol class="steps">'+(ST.lang==='th'?HTH[mode]:h.s).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>'+
(h.ex?'<div class="card"><div class="typed" style="font-size:18px;line-height:30px">'+h.ex[0]+'</div><div class="exa">→ '+esc(h.ex[1])+'</div></div>':'')+'</section><button class="btn btn-ink" data-act="go" data-m="'+mode+'">'+tx('Start</button>','เริ่ม</button>')+'')}

/* ---------- question makers ---------- */
function hlSig(s,sig){if(!sig)return esc(s);const i=s.indexOf(sig);if(i<0)return esc(s);return esc(s.slice(0,i))+'<span class="hl">'+esc(sig)+'</span>'+esc(s.slice(i+sig.length))}
function withSlot(s,sig,slot,hl){const [a,b]=s.split('___');const p=hl?hlSig:(x=>esc(x));return p(a,sig)+slot+p(b,sig)}
function qQuick(b,r,hl){const [s,a,w,t,sig,why]=b;return{type:'mc',src:b,html:withSlot(s,sig,'<span class="blank" data-slot></span>',hl!==false),prompt:''+tx('Choose the verb that fits.','เลือกคำกริยาที่เหมาะกับช่องว่าง')+'',hint:hl===false?''+tx('Go fast. Trust the signal words.','เร็วเข้า เชื่อคำบอกเวลา')+'':''+tx('Look at the highlighted words.','ดูคำที่ไฮไลต์ไว้')+'',opts:shuf([a,...w],r),ans:a,tense:t,why,fillSlot:true}}
function qDetective(b,r){const [s,a,w,t,sig,why]=b;const others=pick(TK.filter(x=>x!==t),3,r);return{type:'mc',src:b,html:withSlot(s,sig,'<span class="fill">'+esc(a)+'</span>',false),prompt:''+tx('Which tense is the underlined verb?','คำกริยาที่ขีดเส้นใต้เป็น tense อะไร')+'',hint:''+tx('Find the signal word first.','หาคำบอกเวลาก่อน')+'',opts:shuf([t,...others],r).map(k=>TN[k]),ans:TN[t],tense:t,why}}
function qFix(b,r){const [s,a,w,t,sig,why]=b;const wrong=w[Math.floor(r()*w.length)];const rest=pick(w.filter(x=>x!==wrong),2,r);return{type:'mc',src:b,html:withSlot(s,sig,'<span class="flag" data-slot>'+esc(wrong)+'</span>',false),prompt:''+tx('Replace the red words with the correct form.','เปลี่ยนคำสีแดงให้เป็นรูปที่ถูกต้อง')+'',hint:tx("Something's off. Check the time words.","มีจุดผิดอยู่ ดูคำบอกเวลา"),opts:shuf([a,...rest],r),ans:a,tense:t,why,fixSlot:true}}
function qBuild(b,r){const [s,p,x,t]=b;const words=s.split(' ');return{type:'build',src:b,answer:words,punct:p,chips:shuf([...words,x],r),tense:t,prompt:tx('Build a '+TN[t].toLowerCase()+' sentence. One word doesn\'t belong.','เรียงเป็นประโยค '+TN[t]+' มีคำเกินมา 1 คำ'),hint:''+tx('Start with the subject.','เริ่มจากประธาน')+'',why:''+tx('Correct order: ','ลำดับที่ถูก: ')+''+s+p}}

/* ---------- language ---------- */
const tx=(en,th)=>ST.lang==='th'?th:en;
const TTH={all:'ทุกหัวข้อ',meet:'ประชุม',mail:'อีเมล',ops:'DevOps',pres:'นำเสนองาน'};
const topicName=k=>tx(Object.fromEntries(TOPICS)[k]||'',TTH[k]||'');
const MTH={quick:['เติมคำกริยาให้ถูกต้อง','วอร์มอัพ'],smart:['เน้นโจทย์ tense ที่คุณพลาดบ่อย','โค้ช'],detective:['บอกว่าประโยคใช้ tense อะไร','อ่าน'],listen:['ฟังประโยค แล้วเลือกคำกริยาที่ได้ยิน','ฟัง'],speaking:['อ่าน พูดตาม ตอบ และรายงานออกเสียง','พูด'],speak:['อ่านออกเสียง แล้วเช็กการพูด','พูด'],match:['จับคู่คำบอกเวลากับ tense','ความจำ'],fix:['แก้ประโยคที่ผิดของเพื่อนร่วมงาน','แก้'],builder:['เรียงคำให้เป็นประโยค','เขียน'],attack:['60 วินาที มี 3 ชีวิต','เร็ว']};
const GTH={'Now':'ปัจจุบัน','Finished past':'อดีตที่จบแล้ว','Past connected to now':'อดีตที่ยังเกี่ยวกับตอนนี้','Future':'อนาคต'};
const RTH={wi:'ตัดสินใจตอนพูด สัญญา เสนอช่วย',gt:'แผนที่ตัดสินใจแล้ว หรือมีหลักฐานชัดเจน'};
const HTH={daily:['ตอบ 5 ข้อคละกัน วันละครั้ง','ทำเสร็จจะได้ตราประทับในบัตรตอกเวลา','ถ้าขาดไปหนึ่งวัน streak จะเริ่มใหม่'],review:['ข้อที่ตอบผิดในทุกเกมจะเก็บไว้ที่นี่','ตอบถูก 2 ครั้งติดกันเพื่อเคลียร์ข้อนั้น','ข้อที่เคลียร์แล้วจะกลับมาให้ทวนอีกครั้งหลัง 3 วันและ 7 วัน จะได้จำได้นาน'],quick:['อ่านประโยคแล้วเลือกคำกริยาที่เหมาะกับช่องว่าง','คำที่ไฮไลต์คือคำใบ้'],smart:['โจทย์จะเน้น tense ที่คุณพลาดบ่อย','ยิ่งเล่นมาก ยิ่งเลือกโจทย์ได้ตรงขึ้น'],detective:['คำกริยาถูกขีดเส้นใต้ไว้ เลือกว่าเป็น tense อะไร','หาคำบอกเวลาก่อน'],listen:['กด Play แล้วฟัง ประโยคจะถูกซ่อนไว้','เลือกคำกริยาที่ได้ยิน กดช้าลงได้ถ้าต้องการ'],match:['เปิดการ์ดทีละ 2 ใบ','จับคู่คำบอกเวลากับ tense ให้ใช้จำนวนครั้งน้อยที่สุด'],fillsay:['ประโยคมีช่องว่าง ไม่ต้องพิมพ์อะไร','พูดทั้งประโยคออกเสียง พร้อมคำกริยาที่ถูก','คำกริยาต้องถูก และพูดชัด 70% ขึ้นไป'],shadow:['กด Play แล้วฟัง ประโยคจะถูกซ่อนไว้','พูดตามให้เหมือนที่ได้ยิน ด้วยความเร็วใกล้เคียงกัน','ตรงกัน 80% ขึ้นไปถือว่าผ่าน'],answer:['เพื่อนร่วมงานจะถามคำถาม มีเสียงอ่านให้ด้วย','ตอบออกเสียงเป็นประโยคเต็ม ใช้ tense ให้ตรงกับคำถาม','ทุกครั้งที่ตอบ จะมีตัวอย่างคำตอบให้ดู'],status:['จะได้สถานการณ์งานพร้อมโน้ต 3 ข้อ: เสร็จแล้ว กำลังทำ จะทำ','รายงานสั้นๆ 2–3 ประโยค พูดจบแล้วแตะไมค์อีกครั้ง','ผ่านเมื่อใช้ครบ 3 แบบ: have + V3, am/is/are + V-ing และ will หรือ going to'],speak:['แตะไมค์แล้วอ่านประโยคออกเสียง','คำสีแดงคือคำที่ยังไม่ชัด ตรง 80% ขึ้นไปถือว่าผ่าน','เบราว์เซอร์จะขออนุญาตใช้ไมค์'],fix:['คำสีแดงคือคำที่ผิด','เลือกรูปที่ถูกต้องมาแทน'],builder:['แตะคำเพื่อเรียงเป็นประโยค','มีคำเกินมา 1 คำ ไม่ต้องใช้'],attack:['ตอบให้ได้มากที่สุดใน 60 วินาที','ตอบผิด 3 ครั้ง รอบนั้นจะจบ']};
const THR={ps:'บอกกิจวัตร ความจริง หรือตารางเวลา ใช้ V1 (ประธานเอกพจน์เติม s)',pc:'บอกว่ากำลังทำอยู่ตอนนี้หรือช่วงนี้ หรือนัดที่ตกลงแล้ว ใช้ is/am/are + V-ing',pa:'เหตุการณ์จบแล้วในอดีต มีเวลาชัดเจน ใช้ V2 (ห้ามใช้ have + V3 กับเวลาที่จบแล้ว)',pp:'ทำเสร็จแล้วโดยไม่บอกเวลา หรือผลยังเกี่ยวกับตอนนี้ ใช้ have/has + V3',ppc:'ทำต่อเนื่องมาถึงตอนนี้และยังไม่จบ ใช้ have/has been + V-ing',wi:'ตัดสินใจตอนพูด สัญญา หรือเสนอช่วย ใช้ will + V1',gt:'แผนที่ตัดสินใจไว้แล้ว หรือมีหลักฐานว่าจะเกิด ใช้ be going to + V1'};
function whyText(q){if(ST.lang!=='th')return q.why;if(q.type==='build')return 'ลำดับที่ถูก: '+q.answer.join(' ')+q.punct+' · '+THR[q.tense];const sig=q.src&&q.src[4];return (sig?'"'+sig+'" เป็นคำใบ้ → ':'')+THR[q.tense]}
function setLang(l){ST.lang=l;save();document.documentElement.lang=l;if(CUR==='stats')stats(true);else if(CUR==='history')historyView(true);else if(CUR==='ref')ref();else home(true)}
const langSw=()=>'<div class="lang" role="group" aria-label="Language"><button data-act="lang" data-l="en" aria-pressed="'+(ST.lang!=='th')+'" class="'+(ST.lang!=='th'?'on':'')+'">EN</button><button data-act="lang" data-l="th" aria-pressed="'+(ST.lang==='th')+'" class="'+(ST.lang==='th'?'on':'')+'">TH</button></div>';

/* ---------- mistakes & speech ---------- */
const qkey=q=>(q.type==='build'?'u:':'b:')+q.src[0];
const DAY=864e5;
function mark(q,ok){ST.mistakes=ST.mistakes||{};ST.spaced=ST.spaced||{};const M=ST.mistakes,SP=ST.spaced,k=qkey(q),now=Date.now();
if(!ok){M[k]=0;delete SP[k]}
else if(k in M){M[k]++;if(M[k]>=2){delete M[k];SP[k]={due:now+3*DAY,step:1};G.cleared=(G.cleared||0)+1}}
else if(SP[k]&&SP[k].due<=now){if(SP[k].step>=2)delete SP[k];else SP[k]={due:now+7*DAY,step:2};G.cleared=(G.cleared||0)+1}}
const dueKeys=()=>{const SP=ST.spaced||{},now=Date.now();return Object.keys(SP).filter(k=>SP[k].due<=now&&!(ST.mistakes&&k in ST.mistakes))};
const mcount=()=>Object.keys(ST.mistakes||{}).length+dueKeys().length;
const fullText=q=>q.type==='build'?q.answer.join(' ')+q.punct:q.src[0].replace('___',q.src[1]);
const canSpeak=(()=>{try{return 'speechSynthesis' in window&&typeof SpeechSynthesisUtterance==='function'}catch(e){return false}})();
function speakSlow(t){speak(t,.7)}
function speak(t,rate){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/\b[AB]: /g,''));u.lang='en-US';u.rate=rate||.92;const v=speechSynthesis.getVoices().find(v=>/^en[-_]US/i.test(v.lang));if(v)u.voice=v;speechSynthesis.speak(u)}catch(e){}}
const SPK='<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
const listen=t=>canSpeak?'<button class="listen" data-act="say" data-t="'+esc(t)+'">'+SPK+'<span>'+tx('Listen</span>','ฟัง</span>')+'</button>':'';

/* ---------- cloud sync (Firebase) ---------- */
const FBC=window.FIREBASE_CONFIG;let FB=null,USER=null,SYNC='off',AUTHERR='',CUR='home',pt=null;
function merge(a,b){const o=JSON.parse(JSON.stringify(a||{}));b=b||{};
o.best=o.best||{};for(const [k,v] of Object.entries(b.best||{})){const c=o.best[k];o.best[k]=c==null?v:k==='match'?Math.min(c,v):Math.max(c,v)}
o.plays=o.plays||{};for(const [k,v] of Object.entries(b.plays||{}))o.plays[k]=Math.max(o.plays[k]||0,v);
for(const k of ['answered','correct','bestStreak'])o[k]=Math.max(o[k]||0,b[k]||0);
o.daily=o.daily||{};for(const [k,v] of Object.entries(b.daily||{}))o.daily[k]=o.daily[k]?Math.min(o.daily[k],v):v;
o.mistakes=o.mistakes||{};for(const [k,v] of Object.entries(b.mistakes||{}))o.mistakes[k]=k in o.mistakes?Math.min(o.mistakes[k],v):v;
o.spaced=o.spaced||{};for(const [k,v] of Object.entries(b.spaced||{})){const c=o.spaced[k];if(!c||v.step>c.step||(v.step===c.step&&v.due<c.due))o.spaced[k]=v}
o.tense=o.tense||{};for(const [k,v] of Object.entries(b.tense||{}))if(!o.tense[k]||v.n>o.tense[k].n)o.tense[k]=v;
const h=new Map();for(const e of [...(o.history||[]),...(b.history||[])])h.set(e.id,e);o.history=[...h.values()].sort((x,y)=>y.at-x.at).slice(0,200);
o.seen=Object.assign({},b.seen||{},o.seen||{});if(!o.topic&&b.topic)o.topic=b.topic;if(!o.lang&&b.lang)o.lang=b.lang;return o}
async function pushNow(){if(!FB||!USER)return;clearTimeout(pt);try{await FB.setDoc(FB.doc(FB.db,'users',USER.uid),{state:JSON.parse(JSON.stringify(ST)),updatedAt:FB.serverTimestamp()});SYNC='synced'}catch(e){SYNC='error'}refresh()}
function pushSoon(){if(!FB||!USER)return;clearTimeout(pt);pt=setTimeout(pushNow,1200)}
function refresh(){if(CUR==='home')home(true);else if(CUR==='stats')stats(true);else if(CUR==='history')historyView(true)}
let CLOUDP=null;
function initCloud(){if(!FBC||!FBC.apiKey)return Promise.resolve();return CLOUDP||(CLOUDP=initCloud0())}
async function initCloud0(){try{const F=await import('./vendor/firebase.js');const app=F.initializeApp(FBC);const auth=F.getAuth(app);const db=F.getFirestore(app);FB={...F,auth,db};SYNC='ready';
F.getRedirectResult(auth).catch(e=>{AUTHERR=authMsg(e);refresh()});
F.onAuthStateChanged(auth,async u=>{USER=u;AUTHERR='';if(!!u!==!!ST.signedIn){ST.signedIn=!!u;saveLocal()}if(u){SYNC='syncing';refresh();try{const snap=await F.getDoc(F.doc(db,'users',u.uid));if(snap.exists())ST=merge(ST,snap.data().state);saveLocal();await pushNow()}catch(e){SYNC='error'}}else SYNC='ready';refresh()});refresh()}catch(e){FB=null;SYNC='off'}}
function authMsg(e){const c=(e&&e.code)||'';if(c==='auth/unauthorized-domain')return ''+tx('Sign-in isn\'t set up for this address yet. Add it under Authorized domains in Firebase.','ยังไม่ได้ตั้งค่าการเข้าสู่ระบบสำหรับที่อยู่นี้ ให้เพิ่มโดเมนใน Authorized domains ของ Firebase')+'';if(c==='auth/network-request-failed')return ''+tx('No connection. Check your internet and try again.','ไม่มีการเชื่อมต่อ ตรวจสอบอินเทอร์เน็ตแล้วลองอีกครั้ง')+'';return ''+tx('Couldn\'t sign in. Try again.','เข้าสู่ระบบไม่สำเร็จ ลองอีกครั้ง')+''}
async function signIn(){if(!FB)await initCloud();if(!FB)return;AUTHERR='';const pr=new FB.GoogleAuthProvider();try{await FB.signInWithPopup(FB.auth,pr)}catch(e){const c=e.code||'';if(c==='auth/popup-blocked'||c==='auth/operation-not-supported-in-this-environment'){try{await FB.signInWithRedirect(FB.auth,pr)}catch(x){AUTHERR=authMsg(x)}}else if(c!=='auth/popup-closed-by-user'&&c!=='auth/cancelled-popup-request')AUTHERR=authMsg(e);refresh()}}
async function delCloud(b){if(!FB||!USER)return;if(!b.dataset.sure){b.dataset.sure='1';b.textContent=tx('Tap again to delete your synced data','แตะอีกครั้งเพื่อยืนยันการลบ');return}
try{clearTimeout(pt);await FB.deleteDoc(FB.doc(FB.db,'users',USER.uid));ST.signedIn=false;saveLocal();await FB.signOut(FB.auth);b.textContent=tx('Deleted. Progress on this device is kept.','ลบแล้ว ความคืบหน้าในเครื่องนี้ยังอยู่')}catch(e){b.textContent=tx('Couldn\'t delete. Check your connection and try again.','ลบไม่สำเร็จ ตรวจสอบการเชื่อมต่อแล้วลองใหม่');delete b.dataset.sure}}
async function signOutNow(){if(!FB)return;await pushNow();await FB.signOut(FB.auth)}
const firstName=()=>USER?((USER.displayName||USER.email||'').split(/[ @]/)[0]):'';
function acctLine(){if(!FBC||!FBC.apiKey)return '';if(!USER)return '<button class="acct" data-act="signin">'+GICON+'<span><b>'+tx('Sign in with Google','เข้าสู่ระบบด้วย Google')+'</b><br><span class="muted">'+tx('Keep your streak and history on every device','เก็บ streak และประวัติไว้ได้ทุกเครื่อง')+'</span></span></button>'+(AUTHERR?'<p class="err" role="alert">'+esc(AUTHERR)+'</p>':'');
return '<button class="acct" data-act="history"><span class="av" aria-hidden="true">'+esc((firstName()[0]||'?').toUpperCase())+'</span><span><b>'+esc(firstName())+'</b><br><span class="muted">'+(SYNC==='syncing'?''+tx('Syncing...','กำลังซิงก์...')+'':SYNC==='error'?''+tx('Saved on this device. Sync will retry.','บันทึกในเครื่องแล้ว จะซิงก์ใหม่อัตโนมัติ')+'':''+tx('Synced to your Google account','ซิงก์กับบัญชี Google แล้ว')+'')+'</span></span></button>'}
const GICON='<svg width="22" height="22" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';

/* ---------- state ---------- */
let G=null,timer=null,lastStamp=null;
const app=$('#app');
function view(h,keep){clearInterval(timer);timer=null;if(typeof REC!=='undefined'&&REC&&!(G&&G.qs&&G.qs[G.i]&&SPKT.has(G.qs[G.i].type))){try{REC.abort()}catch(e){}REC=null}app.innerHTML=h;if(!keep)window.scrollTo(0,0)}

/* ---------- home ---------- */
function greet(){const h=new Date().getHours();return h<12?tx('Morning','อรุณสวัสดิ์'):h<18?tx('Afternoon','สวัสดีตอนบ่าย'):tx('Evening','สวัสดีตอนเย็น')}
function home(keep){CUR='home';
const today=new Date(),tk=dkey(today),done=!!ST.daily[tk],sk=streak();
const mon=new Date(today);mon.setDate(today.getDate()-((today.getDay()+6)%7));
let rows='';const DN=ST.lang==='th'?['จ.','อ.','พ.','พฤ.','ศ.','ส.','อา.']:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
for(let i=0;i<7;i++){const d=new Date(mon);d.setDate(mon.getDate()+i);const k=dkey(d),ts=ST.daily[k],isT=k===tk,fut=d>today&&!isT;
let cell='';if(ts){const t=new Date(ts);const rot=[-3,2,-1,3,-2,1,-4][i];cell='<span class="stamp'+(lastStamp===k?' thump':'')+'" style="transform:rotate('+rot+'deg)">IN '+pad(t.getHours())+':'+pad(t.getMinutes())+'</span>'}
else if(isT)cell='<button class="clockin" data-act="daily">'+tx('<span>Clock in</span><span>5 questions</span>','<span>ตอกบัตร</span><span>5 ข้อ</span>')+'</button>';
else if(!fut)cell='<span class="miss">'+tx('No stamp','ไม่ได้ตอกบัตร')+'</span>';
rows+='<div class="tcr'+(isT?' today':'')+(fut?' later':'')+'"><span class="d">'+DN[i]+'</span>'+cell+'</div>'}
lastStamp=null;
const say=done?tx((sk>1?'Clocked in. That\'s '+sk+' days in a row.':'Clocked in for today. See you tomorrow.'),(sk>1?'ตอกบัตรแล้ว ติดต่อกัน '+sk+' วัน':'ตอกบัตรวันนี้แล้ว เจอกันพรุ่งนี้')):tx((sk>0?greet()+'! Keep your '+sk+'-day streak going.':greet()+'! Clock in for today?'),(sk>0?greet()+' รักษา streak '+sk+' วันไว้นะ':greet()+' ตอกบัตรวันนี้กันไหม'));
const mc=mcount();const review='<button class="fold f-rev" data-act="play" data-m="review"><span class="tab" style="left:0">'+tx('Review','ทบทวน')+'</span><div><div class="t">Mistakes</div><div class="s">'+(mc?mc+''+tx(' to clear. Get each one right twice',' ข้อรอเคลียร์ ตอบถูก 2 ครั้งติดกัน')+'':''+tx('Empty. Missed answers land here','ว่างอยู่ ข้อที่ตอบผิดจะมาอยู่ที่นี่')+'')+'</div></div><span class="fr">'+art('review')+(mc?'<span class="stamp fcount" aria-hidden="true">'+mc+'</span>':'')+'</span></button>';
const folders=review+MODES.map(m=>{const b=ST.best[m.id];const bt=b==null?'':m.id==='match'?''+tx('Best: ','สถิติ: ')+''+b+''+tx(' moves',' ครั้ง')+'':m.id==='attack'?''+tx('Best: ','สถิติ: ')+''+b+''+tx(' correct',' ข้อ')+'':''+tx('Best: ','สถิติ: ')+''+b+'/'+m.n;
return '<button class="fold '+m.f+'" data-act="play" data-m="'+m.id+'"><span class="tab" style="left:'+m.x+'%">'+tx(m.tab,MTH[m.id][1])+'</span><div><div class="t">'+m.t+'</div><div class="s">'+tx(m.s,MTH[m.id][0])+'</div>'+(bt?'<div class="best">'+bt+'</div>':'')+'</div><span class="fr">'+art(m.id)+'<span class="lvl" aria-label="Level '+m.lv+' of 3">'+[1,2,3].map(i=>'<i class="'+(i>m.lv?'o':'')+'"></i>').join('')+'</span></span></button>'}).join('');
view('<h1 class="sr">Tense time</h1>'+langSw()+'<header class="hd"><div class="logo">Tense time<small>'+tx('English for the workday','ภาษาอังกฤษสำหรับคนทำงาน')+'</small></div>'+hugo(done?1:0,120,'hugo')+'</header>'+
'<div class="bubble hugo-say" style="align-self:flex-end;border-radius:14px 3px 14px 14px">'+esc(say)+'</div>'+
'<section class="tc paper" aria-label="Daily practice time card"><div class="tch"><b>'+tx('Time card','บัตรตอกเวลา')+'</b><span class="muted" style="font-size:14px">'+tx((sk?sk+(sk>1?' days':' day')+' in a row':'Start a streak today'),(sk?'ติดต่อกัน '+sk+' วัน':'เริ่ม streak วันนี้'))+'</span></div>'+rows+'</section>'+
(done?'<button class="btn btn-line" data-act="daily">'+tx('Practice today\'s set again','ทำชุดของวันนี้อีกรอบ')+'</button>':'')+acctLine()+
'<div class="topics" role="radiogroup" aria-label="Question topic">'+TOPICS.map(([k,l0])=>{const l=topicName(k);return '<button role="radio" aria-checked="'+((ST.topic||'all')===k)+'" class="tp'+((ST.topic||'all')===k?' on':'')+'" data-act="topic" data-t="'+k+'">'+l+'</button>'}).join('')+'</div><nav class="drawer" aria-label="Game modes">'+folders+'</nav>'+
'<div class="dexnote">'+dex(0,84)+'<button class="note" data-act="ref"><b>'+tx('Forgot a rule?','ลืมสูตร?')+'</b>'+tx('Ask Dex for the cheat sheet.','ให้ Dex เปิดสรุปสูตรให้')+'</button></div>'+
'<div class="links"><button class="statlink" data-act="stats">'+tx('My stats','สถิติของฉัน')+'</button><button class="statlink" data-act="history">'+tx('History</','ประวัติ</')+'button><a class="statlink" href="privacy.html">'+tx('Privacy','ความเป็นส่วนตัว')+'</a></div>',keep)}

/* ---------- game runner ---------- */
function start(mode,skip){if(mode==='speaking')return speakHub();if(!skip&&HOWTO[mode]&&!(ST.seen&&ST.seen[mode]))return howto(mode);CUR='game';
R=Math.random;const tp=ST.topic||'all';const BK=tp==='all'?BANK:BANK.filter(b=>b[6]===tp),BD=tp==='all'?BUILD:BUILD.filter(b=>b[4]===tp);
if(mode==='match')return startMatch();
let qs=[];
if(mode==='quick')qs=pick(BK,10).map(b=>qQuick(b,R));
if(mode==='detective')qs=pick(BK,10).map(b=>qDetective(b,R));
if(mode==='fix')qs=pick(BK,10).map(b=>qFix(b,R));
if(mode==='builder')qs=pick(BD,8).map(b=>qBuild(b,R));
if(mode==='daily'){const r=rng(hash(dkey(new Date())));const b=pick(BANK,4,r);qs=[qQuick(b[0],r),qQuick(b[1],r),qDetective(b[2],r),qFix(b[3],r),qBuild(pick(BUILD,1,r)[0],r)];R=Math.random}
if(mode==='smart'){const T=ST.tense||{};const w={};let seen=0;TK.forEach(k=>{const t=T[k]||{c:0,n:0};seen+=t.n;const acc=(t.c+1)/(t.n+2);w[k]=1+(1-acc)*4});
const pool=BK.map(b=>({b,w:w[b[3]]}));const chosen=[];while(chosen.length<10&&pool.length){let tot=pool.reduce((a,x)=>a+x.w,0),r=R()*tot,i=0;for(;i<pool.length-1;i++){r-=pool[i].w;if(r<=0)break}chosen.push(pool.splice(i,1)[0].b)}
qs=chosen.map(b=>{const r=R();return r<.5?qQuick(b,R):r<.75?qDetective(b,R):qFix(b,R)});
const weak=TK.filter(k=>T[k]&&T[k].n>=3&&(T[k].c+1)/(T[k].n+2)<.8).sort((a,b)=>(T[a].c+1)/(T[a].n+2)-(T[b].c+1)/(T[b].n+2)).slice(0,2);
if(qs[0])qs[0].hint=seen<10?''+tx('I need a few more answers to spot your weak tenses. Mixing everything for now.','ขอข้อมูลอีกสักหน่อยถึงจะรู้ว่าอ่อน tense ไหน รอบนี้คละทุก tense ไปก่อน')+'':!weak.length?''+tx('No weak spots right now. Here\'s a balanced mix.','ตอนนี้ยังไม่มีจุดอ่อน รอบนี้คละให้เท่าๆ กัน')+'':tx('Focus today: '+weak.map(k=>TN[k].toLowerCase()).join(' and ')+'.','วันนี้เน้น '+weak.map(k=>TN[k]).join(' และ '))}
if(mode==='listen'){if(!canSpeak)return unsupported('listen');qs=pick(BK,10).map(b=>{const q=qQuick(b,R,false);q.audio=true;q.prompt=''+tx('Which verb did you hear?','ได้ยินคำกริยาอะไร')+'';q.hint=''+tx('Listen. Replay as often as you like.','ฟังให้ดี กดฟังซ้ำได้ไม่จำกัด')+'';return q})}
if(mode==='speak'){if(!SRC)return unsupported('speak');qs=pick(BK.filter(b=>!/[0-9]|a\.m\.|p\.m\.|B: /.test(b[0])),8).map(b=>({type:'say',src:b,tense:b[3],text:b[0].replace('___',b[1]).replace(/^[AB]: /,'')}))}
if(mode==='fillsay'||mode==='shadow'){if(!SRC)return unsupported('speak');qs=pick(BK.filter(b=>!/[0-9]|a\.m\.|p\.m\.|B: /.test(b[0])),8).map(b=>({type:mode,src:b,tense:b[3],text:b[0].replace('___',b[1]).replace(/^[AB]: /,'')}))}
if(mode==='answer'){if(!SRC)return unsupported('speak');qs=pick(ANSWERS,8).map(a=>({type:'answer',...a,tense:a.t}))}
if(mode==='status'){if(!SRC)return unsupported('speak');qs=pick(STATUS,4).map(a=>({type:'status',...a,tense:'pp'}))}
if(mode==='review'){const M=ST.mistakes||{};const out=[];for(const k of shuf([...Object.keys(M),...dueKeys()])){const id=k.slice(2);if(k[0]==='b'){const b=BANK.find(x=>x[0]===id);if(b)out.push(Math.random()<.5?qQuick(b,R):qFix(b,R));else delete M[k]}else{const b=BUILD.find(x=>x[0]===id);if(b)out.push(qBuild(b,R));else delete M[k]}if(out.length>=10)break}save();if(!out.length)return emptyReview();qs=out}
if(mode==='attack'){qs=[];G={mode,qs,pool:BK,i:0,score:0,run:0,bestRun:0,lives:3,end:Date.now()+60000,missed:[]};return nextAttack()}
G={mode,qs,i:0,score:0,run:0,bestRun:0,missed:[]};ask()}
function topbar(){const n=G.qs.length;return '<div class="bar"><button class="x" data-act="home" aria-label="Quit to home">×</button><div class="prog"><div style="width:'+Math.round(G.i/n*100)+'%"></div></div></div><div class="meta"><span>'+esc(MNAME[G.mode])+' · '+tx((G.i+1)+' of '+n,'ข้อ '+(G.i+1)+'/'+n)+(G.mode!=='daily'&&ST.topic&&ST.topic!=='all'?' · '+esc(topicName(ST.topic)):'')+'</span><span>'+(G.run>1?tx(G.run+' right in a row','ถูกติดกัน '+G.run+' ข้อ'):'')+'</span></div>'}
function ask(){const q=G.qs[G.i];G.locked=false;
if(q.type==='build'){G.placed=[];G.kept=false;return renderBuild()}
if(SPKT.has(q.type))return renderSpk();
view(topbar()+'<div class="coach">'+dex(3,72)+'<div class="bubble">'+esc(q.hint)+'</div></div><div class="card">'+(q.audio?'<div class="aud" id="sent"><button class="play" data-act="play1" aria-label="Play the sentence">'+SPK+'<span>'+tx('Play</span>','ฟัง</span>')+'</button><button class="listen" data-act="play2">'+tx('Slower</button>','ช้าลง</button>')+'</div>':'<div class="typed" id="sent">'+brk(q.html)+'</div>')+'</div><p class="prompt">'+esc(q.prompt)+'</p><div class="opts" id="opts">'+q.opts.map((o,i)=>'<button class="op" data-act="ans" data-i="'+i+'"><b>'+'ABCD'[i]+'</b><span>'+esc(o)+'</span></button>').join('')+'</div><div id="after"></div>');if(q.audio)speak(fullText(q))}
function answer(i){if(G.locked)return;G.locked=true;const q=G.qs[G.i],o=q.opts[i],ok=o===q.ans;
record(ok,q);
document.querySelectorAll('.op').forEach((b,j)=>{const v=q.opts[j];if(v===q.ans){b.classList.add('ok');b.querySelector('b').textContent='✓'}else if(j===i){b.classList.add('no');b.querySelector('b').textContent='✗'}else b.classList.add('dim');b.disabled=true});
const pr=document.querySelector('.prompt');if(pr)pr.innerHTML=ok?verdict(true,tx('Correct','ถูกต้อง')):verdict(false,tx('Not quite','ยังไม่ถูก'))+' <span class="muted">'+tx('Answer: ','คำตอบ: ')+'<b>'+esc(q.ans)+'</b></span>';
if(q.audio){const c=$('#sent');c.className='typed';c.innerHTML=brk(withSlot(q.src[0],q.src[4],'<span class="fill good">'+esc(q.ans)+'</span>',true))}
const sl=document.querySelector('[data-slot]');if(sl){sl.className='fill good';sl.textContent=q.ans}
const c=document.querySelector('.coach');c.innerHTML=dex(ok?1:2,72)+'<div class="bubble">'+(ok?pickLine([''+tx('Nice one.','เยี่ยม')+'',''+tx('Spot on.','ถูกเป๊ะ')+'',''+tx('Exactly right.','ถูกต้อง')+'',''+tx('You got it.','ใช่เลย')+'']):''+tx('Not quite. Here\'s why.','ยังไม่ใช่ ดูเหตุผลด้านล่าง')+'')+'</div>';
$('#after').innerHTML='<div class="why '+(ok?'is-ok':'is-no')+'"><b>'+esc(TN[q.tense])+'</b>'+esc(whyText(q))+listen(fullText(q))+'</div><button class="btn btn-ink" data-act="next" style="margin-top:12px;width:100%">'+(G.i===G.qs.length-1?''+tx('See results','ดูผลคะแนน')+'':''+tx('Next question','ข้อต่อไป')+'')+'</button>';
$('#after').querySelector('[data-act=next]').focus({preventScroll:true});$('#after').scrollIntoView({behavior:'smooth',block:'nearest'})}
function tstat(q,ok){ST.tense=ST.tense||{};const t=ST.tense[q.tense]||{c:0,n:0};t.n++;if(ok)t.c++;ST.tense[q.tense]=t}
function record(ok,q){mark(q,ok);tstat(q,ok);ST.answered++;if(ok){ST.correct++;G.score++;G.run++;G.bestRun=Math.max(G.bestRun,G.run)}else{G.run=0;G.missed.push(q)}save()}
const pickLine=a=>a[Math.floor(Math.random()*a.length)];
function next(){G.i++;if(G.i>=G.qs.length)return results();ask()}

/* builder */
function renderBuild(){const q=G.qs[G.i];
const slots=G.placed.length?G.placed.map((ci,pi)=>'<button class="chip on" data-act="unplace" data-p="'+pi+'">'+esc(q.chips[ci])+'</button>').join(''):'<span class="muted" style="font-family:Gabarito;font-size:15px;padding-top:10px">'+tx('Tap words below to build the sentence.','แตะคำด้านล่างเพื่อเรียงประโยค')+'</span>';
view(topbar()+'<div class="coach">'+dex(3,72)+'<div class="bubble">'+esc(q.prompt)+'</div></div><div class="card"><div class="slots" id="slots">'+slots+'</div></div><div class="chips">'+q.chips.map((w,ci)=>'<button class="chip'+(G.placed.includes(ci)?' used':'')+'" data-act="place" data-c="'+ci+'"'+(G.placed.includes(ci)?' tabindex="-1" aria-hidden="true"':'')+'>'+esc(w)+'</button>').join('')+'</div><p class="err" id="err" role="alert"></p><div class="row2"><button class="btn btn-line" data-act="clear">'+tx('Clear</button>','ล้าง</button>')+'<button class="btn btn-ink" data-act="check">'+tx('Check</button>','ตรวจ</button>')+'</div><div id="after"></div>',G.kept);G.kept=true}
function checkBuild(){const q=G.qs[G.i];if(G.locked)return;
if(G.placed.length<q.answer.length){$('#err').textContent=G.placed.length?tx('Keep going. The sentence needs '+q.answer.length+' words.','อีกนิด ประโยคนี้มี '+q.answer.length+' คำ'):''+tx('Place the words first.','วางคำก่อน')+'';return}
G.locked=true;const got=G.placed.map(ci=>q.chips[ci]);const ok=got.join(' ')===q.answer.join(' ');record(ok,q);
$('#slots').innerHTML='<div class="typed" style="font-size:18px;line-height:28px">'+(ok?'':'<span class="bad">'+esc(got.join(' '))+'</span><br>')+'<span class="fill good">'+esc(q.answer.join(' ')+q.punct)+'</span></div><div style="margin-top:10px">'+verdict(ok,ok?tx('Correct','ถูกต้อง'):tx('Not quite. Compare with the green sentence.','ยังไม่ถูก ลองเทียบกับประโยคสีเขียว'))+'</div>';
document.querySelectorAll('.chips button,.row2 button').forEach(b=>b.disabled=true);document.querySelector('.row2').style.display='none';document.querySelector('.chips').style.display='none';
document.querySelector('.coach').innerHTML=dex(ok?1:2,72)+'<div class="bubble">'+(ok?pickLine([''+tx('Perfect order.','เรียงถูกเป๊ะ')+'',''+tx('Clean sentence.','ประโยคสวย')+'',''+tx('Well built.','เรียงเก่งมาก')+'']):''+tx('Close. Compare it with mine.','เกือบแล้ว ลองเทียบกับเฉลย')+'')+'</div>';
$('#after').innerHTML='<div class="why '+(ok?'is-ok':'is-no')+'"><b>'+esc(TN[q.tense])+'</b>'+esc(whyText(q))+listen(fullText(q))+'</div><button class="btn btn-ink" data-act="next" style="margin-top:12px;width:100%">'+(G.i===G.qs.length-1?''+tx('See results','ดูผลคะแนน')+'':''+tx('Next question','ข้อต่อไป')+'')+'</button>'}

/* time attack */
function nextAttack(){const r=Math.random();const P=G.pool||BANK;const b=P[Math.floor(Math.random()*P.length)];const q=r<.6?qQuick(b,R,false):r<.8?qDetective(b,R):qFix(b,R);G.cur=q;G.locked=false;
view('<div class="bar"><button class="x" data-act="home" aria-label="Quit to home">×</button><div class="prog"><div id="tbar" style="width:100%"></div></div><span class="clockbig" id="clk">0:60</span></div><div class="meta"><span>Time attack · '+tx(G.score+' correct','ถูก '+G.score+' ข้อ')+'</span><span class="lives" aria-label="'+G.lives+' lives left">'+'♥'.repeat(G.lives)+'<span style="opacity:.25">'+'♥'.repeat(3-G.lives)+'</span></span></div><div class="card"><div class="typed">'+q.html+'</div></div><p class="prompt">'+esc(q.prompt)+'</p><div class="opts">'+q.opts.map((o,i)=>'<button class="op" data-act="tans" data-i="'+i+'"><b>'+'ABCD'[i]+'</b><span>'+esc(o)+'</span></button>').join('')+'</div>');
tick();timer=setInterval(tick,200)}
function tick(){const left=Math.max(0,G.end-Date.now());const s=Math.ceil(left/1000);const c=$('#clk');if(c)c.textContent='0:'+pad(s);const b=$('#tbar');if(b)b.style.width=(left/600)+'%';if(left<=0){clearInterval(timer);results()}}
function tanswer(i){if(G.locked)return;G.locked=true;const q=G.cur,ok=q.opts[i]===q.ans;
mark(q,ok);tstat(q,ok);ST.answered++;if(ok){ST.correct++;G.score++;G.run++;G.bestRun=Math.max(G.bestRun,G.run)}else{G.run=0;G.lives--;G.missed.push(q)}save();
document.querySelectorAll('.op').forEach((b,j)=>{if(q.opts[j]===q.ans){b.classList.add('ok');b.querySelector('b').textContent='✓'}else if(j===i){b.classList.add('no');b.querySelector('b').textContent='✗'}b.disabled=true});
setTimeout(()=>{if(!G||G.mode!=='attack')return;if(G.lives<=0||Date.now()>=G.end)return results();clearInterval(timer);nextAttack()},ok?380:900)}

/* signal match */
function startMatch(){const tenses=pick(TK,6);const cards=[];tenses.forEach((t,i)=>{cards.push({p:i,txt:SIG[t][Math.floor(Math.random()*4)],sig:true,t});cards.push({p:i,txt:TN[t],sig:false,t})});
G={mode:'match',cards:shuf(cards),open:[],done:new Set(),moves:0,t0:Date.now(),busy:false};renderMatch()}
function renderMatch(note){const left=6-G.done.size/2;
view('<div class="bar"><button class="x" data-act="home" aria-label="Quit to home">×</button><div class="prog"><div style="width:'+Math.round((6-left)/6*100)+'%"></div></div></div><div class="meta"><span>Signal match · '+G.moves+tx((G.moves===1?' move':' moves'),' ครั้ง')+'</span><span>'+tx(left+' pairs left','เหลือ '+left+' คู่')+'</span></div><div class="coach">'+dex(note==='ok'?1:note==='no'?2:3,72)+'<div class="bubble">'+(note==='ok'?''+tx('A match. Keep going.','คู่ถูก ไปต่อเลย')+'':note==='no'?''+tx('Not a pair. Remember where they are.','ไม่ใช่คู่กัน จำตำแหน่งไว้')+'':''+tx('Flip two cards. Match each signal word with its tense.','เปิดการ์ดทีละ 2 ใบ จับคู่คำบอกเวลากับ tense')+'')+'</div></div><div class="board">'+G.cards.map((c,i)=>{const up=G.open.includes(i)||G.done.has(i);return '<button class="mc '+(G.done.has(i)?'face done'+(c.sig?' sig':''):up?'face'+(c.sig?' sig':''):'back')+'" data-act="flip" data-i="'+i+'" aria-label="'+(up?esc(c.txt):'Hidden card')+'"'+(G.done.has(i)?' disabled':'')+'>'+(up?esc(c.txt):'')+'</button>'}).join('')+'</div>')}
function flip(i){if(G.busy||G.open.includes(i)||G.done.has(i))return;G.open.push(i);
if(G.open.length<2)return renderMatch();
G.moves++;const [a,b]=G.open.map(j=>G.cards[j]);
if(a.p===b.p&&a.sig!==b.sig){G.open.forEach(j=>G.done.add(j));G.open=[];if(G.done.size===12)return setTimeout(results,500);return renderMatch('ok')}
G.busy=true;renderMatch('no');setTimeout(()=>{G.open=[];G.busy=false;renderMatch()},950)}

function emptyReview(){view('<div class="bar"><button class="x" data-act="home" aria-label="'+tx('Back to home','กลับหน้าหลัก')+'">×</button><span class="h1">Mistakes</span></div><div class="coach">'+dex(1,72)+'<div class="bubble">'+tx('Nothing to review right now. When you miss an answer in any game, it lands here until you get it right twice in a row.','ตอนนี้ยังไม่มีข้อให้ทบทวน ข้อที่ตอบผิดในทุกเกมจะมาอยู่ที่นี่ จนกว่าจะตอบถูก 2 ครั้งติดกัน')+'</div></div><button class="btn btn-ink" data-act="home">'+tx('Back to home','กลับหน้าหลัก')+'</button>')}

const SRC=(()=>{try{return window.SpeechRecognition||window.webkitSpeechRecognition||null}catch(e){return null}})();
function unsupported(m){view('<div class="bar"><button class="x" data-act="home" aria-label="'+tx('Back to home','กลับหน้าหลัก')+'">×</button><span class="h1">'+esc(MNAME[m])+'</span></div><div class="coach">'+dex(2,72)+'<div class="bubble">'+(m==='speak'?''+tx('This browser can\'t listen to your voice. Try Chrome on Android or a computer, or Safari on iPhone.','เบราว์เซอร์นี้ฟังเสียงพูดไม่ได้ ลองใช้ Chrome บน Android หรือคอมพิวเตอร์ หรือ Safari บน iPhone')+'':''+tx('This browser can\'t read sentences aloud. Try Chrome or Safari.','เบราว์เซอร์นี้อ่านออกเสียงไม่ได้ ลองใช้ Chrome หรือ Safari')+'')+'</div></div><button class="btn btn-ink" data-act="home">'+tx('Back to home','กลับหน้าหลัก')+'</button>')}
const normW=t=>t.toLowerCase().replace(/[’]/g,"'").replace(/[^a-z0-9' ]+/g,' ').split(/\s+/).filter(Boolean);
function align(a,b){const n=a.length,m=b.length,d=Array.from({length:n+1},()=>new Array(m+1).fill(0));for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)d[i][j]=a[i]===b[j]?d[i+1][j+1]+1:Math.max(d[i+1][j],d[i][j+1]);const hit=new Array(n).fill(false);let i=0,j=0;while(i<n&&j<m){if(a[i]===b[j]){hit[i]=true;i++;j++}else if(d[i+1][j]>=d[i][j+1])i++;else j++}return hit}
let REC=null;
const spText=q=>q.type==='answer'?q.q:q.type==='status'?q.m:q.text||fullText(q);
/* ---------- speaking: hub ---------- */
function speakHub(){CUR='hub';
view('<div class="bar"><button class="x" data-act="home" aria-label="'+tx('Back to home','กลับหน้าหลัก')+'">×</button><span class="h1">'+tx('Speaking','ฝึกพูด')+'</span></div><div class="coach">'+dex(0,72)+'<div class="bubble">'+(SRC?tx('Pick a speaking drill. Start with Say it, then work up to Status update.','เลือกแบบฝึกพูด เริ่มจาก Say it แล้วค่อยไปถึง Status update'):tx('This browser can\'t listen to your voice. Try Chrome on Android or a computer, or Safari on iPhone.','เบราว์เซอร์นี้ฟังเสียงพูดไม่ได้ ลองใช้ Chrome บน Android หรือคอมพิวเตอร์ หรือ Safari บน iPhone'))+'</div></div><button class="btn btn-line" data-act="mictest">'+MIC.replace('width="30" height="30"','width="20" height="20"')+'<span>'+tx('Test your mic first','ทดสอบไมค์ก่อน')+'</span></button><div class="hub">'+
SPK_MODES.map((m,i)=>{const b=ST.best[m.id];return '<button class="hubc paper" data-act="play" data-m="'+m.id+'">'+art(m.id)+'<span class="hubt"><b>'+(i+1)+'. '+m.t+'</b><span class="muted">'+esc(tx(m.s,m.th))+'</span>'+(b!=null?'<span class="muted hubb">'+tx('Best: ','สถิติ: ')+b+'/'+m.n+'</span>':'')+'</span></button>'}).join('')+'</div><p class="muted" style="font-size:14px;line-height:1.5">'+tx('Your browser will ask to use the microphone. Speech is checked by your browser\'s speech service.','เบราว์เซอร์จะขออนุญาตใช้ไมค์ เสียงพูดจะถูกตรวจโดยบริการแปลงเสียงของเบราว์เซอร์')+'</p>')}

/* ---------- mic test ---------- */
let MT=null;
async function micTest(){CUR='mic';if(MT&&MT.rec){try{MT.rec.abort()}catch(e){}}MT={finals:[],interim:'',caps:null};
const caps={secure:!!window.isSecureContext,sr:SRC?(window.SpeechRecognition?'SpeechRecognition':'webkitSpeechRecognition'):'',phrases:!!(SRC&&'phrases' in SRC.prototype&&typeof SpeechRecognitionPhrase==='function'),local:'',tts:canSpeak,voices:0,mic:'',online:navigator.onLine};
try{if(SRC&&typeof SRC.available==='function')caps.local=await SRC.available({langs:['en-US'],processLocally:true})}catch(e){caps.local=''}
try{if(navigator.permissions&&navigator.permissions.query)caps.mic=(await navigator.permissions.query({name:'microphone'})).state}catch(e){caps.mic=''}
try{const cnt=()=>speechSynthesis.getVoices().filter(v=>/^en[-_]/i.test(v.lang)).length;caps.voices=cnt();if(!caps.voices)speechSynthesis.addEventListener('voiceschanged',()=>{if(MT&&MT.caps){MT.caps.voices=cnt();if(CUR==='mic'&&!MT.rec)renderMic()}},{once:true})}catch(e){}
MT.caps=caps;renderMic()}
function micReport(){const c=MT.caps;return ['Tense time mic test',new Date().toISOString(),navigator.userAgent,'secure context: '+c.secure,'speech recognition: '+(c.sr||'no'),'phrase hints: '+c.phrases,'on-device model: '+(c.local||'unknown'),'text to speech: '+c.tts+' ('+c.voices+' English voices)','microphone permission: '+(c.mic||'unknown'),'online: '+c.online,...MT.finals.map((f,i)=>'#'+(i+1)+' '+Math.round(f.conf*100)+'% "'+f.text+'"'+(f.alts.length?' | alts: '+f.alts.map(a=>'"'+a+'"').join(', '):''))].join('\n')}
function renderMic(){const c=MT.caps;const row=(ok,l,v,opt)=>'<div class="mtr"><span class="'+(ok?'okk':opt?'opt':'nok')+'">'+(ok?'✓':opt?'–':'✗')+'</span><span>'+l+'</span><span class="muted">'+esc(v)+'</span></div>';
view('<div class="bar"><button class="x" data-act="home" aria-label="'+tx('Back to home','กลับหน้าหลัก')+'">×</button><span class="h1">'+tx('Mic test','ทดสอบไมค์')+'</span></div>'+
'<div class="coach">'+dex(0,72)+'<div class="bubble">'+tx('Say any sentence. You\'ll see exactly what your browser hears.','พูดประโยคอะไรก็ได้ แล้วดูว่าเบราว์เซอร์ได้ยินว่าอะไร')+'</div></div>'+
'<div class="paper mtc">'+row(c.secure,tx('Secure page (HTTPS)','หน้าเว็บปลอดภัย (HTTPS)'),c.secure?'':tx('needed for the mic','จำเป็นสำหรับไมค์'))+row(!!c.sr,tx('Speech recognition','แปลงเสียงเป็นข้อความ'),c.sr||tx('not available','ไม่รองรับ'))+row(c.phrases,tx('Phrase hints','คำใบ้สำหรับเครื่องฟัง'),c.phrases?tx('more accurate checks','ตรวจแม่นขึ้น'):tx('not supported, still works','ไม่รองรับ ยังใช้ได้'),true)+row(c.local==='available',tx('On-device recognition','แปลงเสียงในเครื่อง'),c.local||tx('not supported, optional','ไม่รองรับ ไม่จำเป็น'),true)+row(c.tts&&c.voices>0,tx('Read aloud','อ่านออกเสียง'),c.tts?c.voices+tx(' English voices',' เสียงภาษาอังกฤษ'):tx('not available','ไม่รองรับ'))+row(c.mic!=='denied',tx('Microphone permission','สิทธิ์ใช้ไมค์'),c.mic||tx('asked when you start','จะถามตอนเริ่ม'))+row(c.online,tx('Online','ออนไลน์'),c.online?'':tx('speech checks need internet','การตรวจเสียงต้องต่อเน็ต'))+'</div>'+
(c.sr?'<button class="mic'+(MT.rec?' on':'')+'" data-act="mtgo" aria-label="'+tx('Start mic test','เริ่มทดสอบไมค์')+'">'+MIC+'<span>'+(MT.rec?tx('Listening... tap to stop','กำลังฟัง... แตะเพื่อหยุด'):tx('Start test','เริ่มทดสอบ'))+'</span></button>':'')+'<p class="err" id="err" role="alert">'+(MT.err?esc(MT.err):'')+'</p>'+
'<div class="paper mtl" aria-live="polite">'+(MT.interim?'<div class="mti">'+esc(MT.interim)+'</div>':'')+(MT.finals.length?MT.finals.map((f,i)=>'<div class="mtf"><div><b>'+esc(f.text)+'</b></div><div class="muted">'+tx('Confidence ','ความมั่นใจ ')+(f.conf?Math.round(f.conf*100)+'%':tx('not reported','เบราว์เซอร์ไม่ส่งค่า'))+(f.alts.length?' · '+tx('Other guesses: ','คำที่อาจได้ยิน: ')+f.alts.map(a=>'"'+esc(a)+'"').join(', '):'')+'</div></div>').reverse().join(''):(MT.interim?'':'<span class="muted">'+tx('What your browser hears will show here.','สิ่งที่เบราว์เซอร์ได้ยินจะแสดงที่นี่')+'</span>'))+'</div>'+
'<button class="btn btn-line" data-act="mtcopy">'+tx('Copy test report','คัดลอกรายงานผลทดสอบ')+'</button><p class="muted" id="mtcopied" style="font-size:14px;text-align:center"></p>',true)}
function micGo(){if(!SRC||!MT)return;if(MT.rec){try{MT.rec.stop()}catch(e){}return}
try{speechSynthesis.cancel()}catch(e){}
let r;try{r=new SRC();r.lang='en-US';r.interimResults=true;r.continuous=true;r.maxAlternatives=3}catch(e){MT.err=tx('Speech input isn\'t available here.','ใช้การพูดที่นี่ไม่ได้');return renderMic()}
MT.rec=r;MT.err='';
r.onresult=e=>{let it='';for(let k=e.resultIndex||0;k<e.results.length;k++){const res=e.results[k];if(res.isFinal!==false){const alts=Array.from(res).map(a=>a.transcript.trim());MT.finals.push({text:alts[0],conf:res[0].confidence||0,alts:alts.slice(1)})}else it+=res[0].transcript}MT.interim=it;if(CUR==='mic')renderMic()};
r.onerror=e=>{const c=e.error;MT.err=c==='not-allowed'||c==='service-not-allowed'?tx('Microphone access is blocked. Allow it in your browser settings, then try again.','ไมค์ถูกบล็อกอยู่ เปิดสิทธิ์ในการตั้งค่าเบราว์เซอร์แล้วลองใหม่'):c==='no-speech'?tx('I didn\'t hear anything. Try again a little louder.','ไม่ได้ยินเสียง ลองพูดดังขึ้นอีกนิด'):c==='network'?tx('Speech check needs an internet connection.','การตรวจเสียงพูดต้องต่ออินเทอร์เน็ต'):c==='aborted'?'':tx('Something went wrong. Try again.','มีบางอย่างผิดพลาด ลองอีกครั้ง')};
r.onend=()=>{if(MT){MT.rec=null;MT.interim='';if(CUR==='mic')renderMic()}};
try{r.start();renderMic()}catch(e){MT.rec=null;MT.err=tx('Couldn\'t start the microphone. Try again.','เปิดไมค์ไม่ได้ ลองอีกครั้ง');renderMic()}}
async function micCopy(){const t=micReport();const out=$('#mtcopied');try{await navigator.clipboard.writeText(t);if(out)out.textContent=tx('Copied. Paste it into the chat with Claude.','คัดลอกแล้ว วางในแชทกับ Claude ได้เลย')}catch(e){if(out){out.innerHTML='';const ta=document.createElement('textarea');ta.value=t;ta.rows=8;ta.className='mtta';ta.readOnly=true;out.appendChild(ta);ta.select();out.insertAdjacentText('beforeend',tx('Copy the text above.','คัดลอกข้อความด้านบน'))}}}

/* ---------- speaking: screen ---------- */
function renderSpk(res){const q=G.qs[G.i];const T=q.type;let card='',hint='',fb='';
const words=q.text?q.text.split(' '):[];
const marked=()=>{const wh=wordHits(q.text,res.hit);return '<div class="typed" id="sent">'+brk(words.map((w,k)=>'<span class="'+(wh[k]===1?'w-ok':wh[k]===2?'w-near':'w-miss')+'">'+esc(w)+'</span>').join(' '))+'</div>'};
if(T==='say'){card=res?marked():'<div class="typed" id="sent">'+esc(q.text)+'</div>';hint=tx('Tap the mic, then read the sentence aloud.','แตะไมค์ แล้วอ่านประโยคออกเสียง')}
if(T==='fillsay'){card=res?marked():'<div class="typed" id="sent">'+brk(withSlot(q.src[0],q.src[4],'<span class="blank"></span>',true))+'</div>';hint=tx('Say the whole sentence. Choose the verb yourself.','พูดทั้งประโยค เลือกคำกริยาเอง')}
if(T==='shadow'){card=res?marked():'<div class="aud" id="sent"><button class="play" data-act="play1" aria-label="'+tx('Play the sentence','ฟังประโยค')+'">'+SPK+'<span>'+tx('Play','ฟัง')+'</span></button><button class="listen" data-act="play2">'+tx('Slower','ช้าลง')+'</button></div>';hint=tx('Listen first, then say exactly what you heard.','ฟังก่อน แล้วพูดตามให้เหมือนที่ได้ยิน')}
if(T==='answer'){card='<div class="qlbl">'+tx('Your colleague asks','เพื่อนร่วมงานถาม')+'</div><div class="typed" id="sent">'+esc(q.q)+'</div>'+listen(q.q);hint=tx('Answer out loud in a full sentence.','ตอบออกเสียงเป็นประโยคเต็ม')}
if(T==='status'){card='<div class="qlbl">'+esc(q.c)+'</div><ul class="stl"><li><span class="stk">'+tx('Done','เสร็จแล้ว')+'</span>'+esc(q.d)+'</li><li><span class="stk">'+tx('Doing','กำลังทำ')+'</span>'+esc(q.g)+'</li><li><span class="stk">'+tx('Next','จะทำ')+'</span>'+esc(q.n)+'</li></ul>';hint=tx('Give your update in 2 or 3 sentences. Tap the mic again when you finish.','รายงานสั้นๆ 2–3 ประโยค พูดจบแล้วแตะไมค์อีกครั้ง')}
if(res){const ok=res.pass;let head='',body='';
if(T==='say'||T==='shadow'){head=ok?tx('Clear. ','ชัดเจน ')+res.pct+tx('% matched.','% ตรงกัน'):!res.verb?tx('Say the verb exactly: "','พูดคำกริยาให้ตรง: "')+(q.src?q.src[1]:'')+'"':res.pct+tx('% matched. Try the red words again.','% ตรงกัน ลองพูดคำสีแดงอีกครั้ง')}
if(T==='fillsay'){head=!res.verb?tx('Check the verb. The answer is "','ดูคำกริยาอีกที คำตอบคือ "')+q.src[1]+'"':ok?tx('Right verb, said clearly.','คำกริยาถูก พูดชัดเจน'):tx('Right verb. Some words weren\'t clear.','คำกริยาถูก แต่บางคำยังไม่ชัด');body='<div class="muted">'+esc(TN[q.tense])+'</div>'}
if(T==='answer'&&res.short){head=tx('Answer in a full sentence, not just yes or no.','ตอบเป็นประโยคเต็ม ไม่ใช่แค่ yes หรือ no');body='<div class="ex2">'+tx('Example: ','ตัวอย่าง: ')+esc(q.m)+'</div>'+listen(q.m)}
else if(T==='answer'){head=ok?tx('Good answer. It uses the ','ตอบดี ใช้ ')+TN[q.t].toLowerCase()+'.':tx('Try again with the ','ลองใหม่ด้วย ')+TN[q.t].toLowerCase()+'.';body='<div class="ex2">'+tx('Example: ','ตัวอย่าง: ')+esc(q.m)+'</div>'+listen(q.m)}
if(T==='status'){head=ok?tx('Great update. All three parts are there.','รายงานครบทั้ง 3 ส่วน'):tx('Almost. Add the missing part.','เกือบแล้ว เติมส่วนที่ขาด');
const row=(k,l,f)=>'<li class="'+(res.ck[k]?'okk':'nok')+'">'+(res.ck[k]?'✓ ':'✗ ')+l+' <span class="muted">'+f+'</span></li>';
body='<ul class="ckl">'+row('d',tx('Done','เสร็จแล้ว'),'have/has + V3')+row('g',tx('Doing','กำลังทำ'),'am/is/are + V-ing')+row('n',tx('Next','จะทำ'),'will / going to')+'</ul><div class="ex2">'+tx('Example: ','ตัวอย่าง: ')+esc(q.m)+'</div>'+listen(q.m)}
if(!ok&&res.unsure){head=tx('I\'m not sure I heard you clearly. Try again a little slower, closer to the mic.','ไม่แน่ใจว่าได้ยินชัดไหม ลองพูดช้าลงอีกนิดและใกล้ไมค์ขึ้น')}
if(res.near)body+='<div class="muted">'+tx('Yellow words were close. Say them a little more clearly.','คำสีเหลืองใกล้เคียงแล้ว ลองพูดให้ชัดขึ้นอีกนิด')+'</div>';
fb='<div class="why '+(ok?'is-ok':res.unsure?'is-unsure':'is-no')+'">'+(ok?verdict(true,esc(head)):res.unsure?'<span class="verdict is-unsure" role="status">? '+esc(head)+'</span>':verdict(false,esc(head)))+body+'<span class="muted">'+tx('I heard: "','ที่ได้ยิน: "')+esc(res.heard)+'"</span></div>'}
const mood=res?(res.pass?1:2):3;const line=res?(res.pass?pickLine([tx('Sounds good.','ฟังดีมาก'),tx('Nicely said.','พูดได้ดี'),tx('Clear and natural.','ชัดและเป็นธรรมชาติ')]):tx('Almost. Listen once, then try again.','เกือบแล้ว ฟังตัวอย่างหนึ่งรอบแล้วลองใหม่')):hint;
view(topbar()+'<div class="coach">'+dex(mood,72)+'<div class="bubble">'+line+'</div></div><div class="card">'+card+'</div>'+((T==='say'||T==='fillsay')&&!res?'':(T==='say'||T==='fillsay'||T==='shadow')&&res?'<div>'+listen(q.text)+'</div>':'')+(T==='say'&&!res?'<div>'+listen(q.text)+'</div>':'')+
'<button class="mic" data-act="mic" aria-label="'+tx('Start speaking','เริ่มพูด')+'">'+MIC+'<span id="micl">'+(res?tx('Try again','ลองอีกครั้ง'):tx('Tap to speak','แตะเพื่อพูด'))+'</span></button><p class="err" id="err" role="alert"></p>'+fb+(res?'<button class="btn btn-ink" data-act="next" style="width:100%">'+(G.i===G.qs.length-1?tx('See results','ดูผลคะแนน'):tx('Next','ต่อไป'))+'</button>':''),true);
if(!res&&!q.played&&(T==='shadow'||T==='answer')){q.played=true;speak(spText(q))}}
const renderSpeak=renderSpk;
const MIC='<svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
function mic(){if(!SRC||!G||!G.qs)return;const q=G.qs[G.i];if(!q||!SPKT.has(q.type))return;const btn=document.querySelector('.mic');const err=$('#err');
if(REC){try{REC.stop()}catch(e){}return}
try{speechSynthesis.cancel()}catch(e){}
try{REC=new SRC();REC.lang='en-US';REC.interimResults=false;REC.maxAlternatives=3;REC.continuous=q.type==='status';REC.__biased=bias(REC,q)}catch(e){err.textContent=tx('Speech input isn\'t available here.','ใช้การพูดที่นี่ไม่ได้');return}
btn.classList.add('on');$('#micl').textContent=tx('Listening... tap to stop','กำลังฟัง... แตะเพื่อหยุด');err.textContent='';let parts=[],alts=null,done=false,conf=0;
const finish=()=>{if(done)return;done=true;REC=null;const list=q.type==='status'?(parts.length?[parts.join(' ')]:[]):(alts||[]);if(!list.length){const b=document.querySelector('.mic');if(b){b.classList.remove('on');$('#micl').textContent=tx('Tap to speak','แตะเพื่อพูด')}return}
const res=evalSpeech(q,list,conf);q.tries=(q.tries||0)+1;if(res.pass&&!q.passed){q.passed=true;G.score++;G.run++;G.bestRun=Math.max(G.bestRun,G.run)}else if(!res.pass&&!res.unsure&&q.tries===1){G.run=0}
if(!q.passed&&!G.missed.includes(q))G.missed.push(q);if(q.passed)G.missed=G.missed.filter(x=>x!==q);renderSpk(res)};
REC.onresult=e=>{if(q.type==='status'){for(let k=e.resultIndex||0;k<e.results.length;k++){const r=e.results[k];if(r.isFinal!==false)parts.push(r[0].transcript)}}else{alts=Array.from(e.results[0]).map(a=>a.transcript);conf=(e.results[0][0]&&e.results[0][0].confidence)||0;finish()}};
REC.onerror=e=>{const c=e.error;if(c==='phrases-not-supported'&&REC&&REC.__biased){done=true;REC=null;NOBIAS=true;setTimeout(mic,50);return}err.textContent=c==='not-allowed'||c==='service-not-allowed'?tx('Microphone access is blocked. Allow it in your browser settings, then try again.','ไมค์ถูกบล็อกอยู่ เปิดสิทธิ์ในการตั้งค่าเบราว์เซอร์แล้วลองใหม่'):c==='no-speech'?tx('I didn\'t hear anything. Try again a little louder.','ไม่ได้ยินเสียง ลองพูดดังขึ้นอีกนิด'):c==='network'?tx('Speech check needs an internet connection.','การตรวจเสียงพูดต้องต่ออินเทอร์เน็ต'):tx('Something went wrong. Try again.','มีบางอย่างผิดพลาด ลองอีกครั้ง')};
REC.onend=finish;
try{REC.start()}catch(e){REC=null;btn.classList.remove('on');err.textContent=tx('Couldn\'t start the microphone. Try again.','เปิดไมค์ไม่ได้ ลองอีกครั้ง')}}

const SHR='<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>';
function rrect(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
async function shareCard(){if(!G||!G.card)return;const C=G.card,sk=streak(),W=1080,H=1350;const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');
try{await document.fonts.ready}catch(e){}
const F=(w,px)=>w+' '+px+"px Gabarito, Anuphan, system-ui, sans-serif";
c.fillStyle='#D9E1E8';c.fillRect(0,0,W,H);c.fillStyle='#FBFAF5';rrect(c,70,90,940,1180,28);c.fill();
c.strokeStyle='#F2A0A8';c.lineWidth=3;c.beginPath();c.moveTo(150,90);c.lineTo(150,1270);c.stroke();
c.strokeStyle='#C9D4E5';c.lineWidth=2;for(let y=430;y<1240;y+=78){c.beginPath();c.moveTo(70,y);c.lineTo(1010,y);c.stroke()}
const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 124">'+hugoSVG(C.pct>=.7?1:0)+'</svg>');
await new Promise(r=>{img.onload=r;img.onerror=r});try{c.drawImage(img,690,80,320,330)}catch(e){}
c.fillStyle='#1C2541';c.font=F(700,84);c.fillText('Tense time',190,230);
c.fillStyle='#4A5675';c.font=F(400,38);c.fillText(tx('English for the workday','ภาษาอังกฤษสำหรับคนทำงาน'),190,290);
const d=new Date();c.fillText(d.toLocaleDateString(ST.lang==='th'?'th-TH':'en-GB',{day:'numeric',month:'short',year:'numeric'}),190,345);
c.fillStyle='#1C2541';c.font=F(500,58);c.fillText(MNAME[C.m]||C.m,190,540);
c.font=F(700,220);c.fillText(C.score,180,800);
if(sk>0){c.save();c.translate(200,950);c.rotate(-0.05);c.strokeStyle='#D7263D';c.fillStyle='#D7263D';c.lineWidth=6;c.font="700 56px 'Courier Prime', monospace";const t=tx(sk+'-day streak','streak '+sk+' วัน');const w=c.measureText(t).width;rrect(c,-10,-62,w+40,86,10);c.stroke();c.fillText(t,10,0);c.restore()}
c.fillStyle='#4A5675';c.font=F(400,38);c.fillText(tx('Practice with Hugo and Dex','ฝึกกับ Hugo และ Dex'),190,1180);
const blob=await new Promise(r=>cv.toBlob(r,'image/png'));if(!blob)return;
const text=tx('I scored '+C.score+' in '+(MNAME[C.m]||C.m)+' on Tense time'+(sk?' · '+sk+'-day streak':''),'ได้ '+C.score+' ใน '+(MNAME[C.m]||C.m)+' บน Tense time'+(sk?' · streak '+sk+' วัน':''));
const file=new File([blob],'tense-time.png',{type:'image/png'});
try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:'Tense time',text});return}}catch(e){if(e&&e.name==='AbortError')return}
const url=URL.createObjectURL(blob);const out=$('#shareout');if(out)out.innerHTML='<img class="shareimg" src="'+url+'" alt="'+esc(text)+'"><p class="muted" style="font-size:14px;text-align:center">'+esc(tx('Press and hold the image to save or share it.','กดค้างที่รูปเพื่อบันทึกหรือแชร์'))+'</p>';
try{const a=document.createElement('a');a.href=url;a.download='tense-time.png';document.body.appendChild(a);a.click();a.remove()}catch(e){}}

const brk=h=>h.replace(/ B: /,'<br>B: ');
const verdict=(ok,txt)=>'<span class="verdict '+(ok?'is-ok':'is-no')+'" role="status">'+(ok?'✓ ':'✗ ')+txt+'</span>';

/* ---------- results ---------- */
function results(){CUR='results';clearInterval(timer);if(!G||G.over)return;G.over=true;const m=G.mode;ST.plays[m]=(ST.plays[m]||0)+1;let big,sub,pct,isBest=false;
if(m==='match'){const secs=Math.round((Date.now()-G.t0)/1000);big=G.moves+'<small>'+tx(' moves',' ครั้ง')+'</small>';sub=tx('6 pairs in '+secs+' seconds','ครบ 6 คู่ใน '+secs+' วินาที');pct=G.moves<=8?1:G.moves<=11?.75:.5;if(ST.best.match==null||G.moves<ST.best.match){isBest=ST.best.match!=null;ST.best.match=G.moves}}
else if(m==='attack'){big=G.score+'<small>'+tx(' correct',' ข้อ')+'</small>';sub=tx('Best run: '+G.bestRun+' in a row','ถูกติดกันสูงสุด '+G.bestRun+' ข้อ');pct=G.score>=12?1:G.score>=7?.75:.4;if(ST.best.attack==null||G.score>ST.best.attack){isBest=ST.best.attack!=null;ST.best.attack=G.score}}
else{const n=G.qs.length;big=G.score+'<small>/'+n+'</small>';pct=G.score/n;sub=m==='review'?tx((G.cleared||0)+' cleared · '+mcount()+' left to review','เคลียร์ '+(G.cleared||0)+' ข้อ · เหลือ '+mcount()+' ข้อ'):G.bestRun>1?tx('Best run: '+G.bestRun+' in a row','ถูกติดกันสูงสุด '+G.bestRun+' ข้อ'):'';if(m!=='daily'&&m!=='review'&&(ST.best[m]==null||G.score>ST.best[m])){isBest=ST.best[m]!=null;ST.best[m]=G.score}}
ST.history=ST.history||[];ST.history.unshift({id:Date.now()+'-'+m,at:Date.now(),m,tp:(m==='daily'||m==='review'||m==='match')?'all':(ST.topic||'all'),s:m==='match'?G.moves:G.score,n:m==='match'||m==='attack'?0:G.qs.length});ST.history=ST.history.slice(0,200);
let stamped=false;if(m==='daily'){const k=dkey(new Date());if(!ST.daily[k]){ST.daily[k]=Date.now();stamped=true;lastStamp=k}ST.bestStreak=Math.max(ST.bestStreak||0,streak())}
save();
G.card={m,score:m==='match'?G.moves+tx(' moves',' ครั้ง'):m==='attack'?G.score+tx(' correct',' ข้อ'):G.score+'/'+G.qs.length,pct};
const mood=pct>=.7?1:pct>=.4?0:2;
const line=m==='daily'?(stamped?tx('Stamped. '+(streak()>1?streak()+' days in a row.':'Day one of your streak.'),'ประทับตราแล้ว '+(streak()>1?'ติดต่อกัน '+streak()+' วัน':'วันแรกของ streak')):''+tx('Extra practice done. Your stamp is already in.','ฝึกเพิ่มเสร็จแล้ว วันนี้ประทับตราไปแล้ว')+''):pct>=.9?''+tx('Excellent. You\'re ready for the meeting.','ยอดเยี่ยม พร้อมเข้าประชุมแล้ว')+'':pct>=.7?''+tx('Great work. Check the ones you missed.','เก่งมาก ทบทวนข้อที่พลาดอีกนิด')+'':pct>=.4?''+tx('Good effort. One more round?','ทำได้ดี เล่นอีกรอบไหม')+'':''+tx('Every expert starts here. Try again slowly.','ทุกคนเริ่มจากตรงนี้ ค่อยๆ ลองใหม่')+'';
const missed=(G.missed||[]).slice(0,6).map(q=>(q.type==='answer'||q.type==='status')?'<div class="mi paper"><div class="muted">'+esc(q.q||q.c)+'</div><div class="typed"><span class="fill good">'+esc(q.m)+'</span></div>'+listen(q.m)+'</div>':q.type==='build'?'<div class="mi paper"><div class="typed"><span class="fill good">'+esc(q.answer.join(' ')+q.punct)+'</span></div><div class="muted">'+esc(TN[q.tense])+'</div>'+listen(fullText(q))+'</div>':'<div class="mi paper"><div class="typed">'+brk(withSlot(q.src[0],'','<span class="fill good">'+esc(q.src[1])+'</span>',false))+'</div><div class="muted">'+esc(TN[q.tense])+'</div>'+listen(fullText(q))+'</div>').join('');
view('<div class="bar"><button class="x" data-act="home" aria-label="'+tx('Back to home','กลับหน้าหลัก')+'">×</button><span class="muted">'+esc(MNAME[m])+'</span></div><section class="res">'+hugo(mood,150)+'<div class="score">'+big+'</div>'+(sub?'<div class="muted">'+esc(sub)+'</div>':'')+(isBest?'<span class="stamp" style="transform:rotate(-4deg);margin-top:6px">'+tx('NEW BEST','สถิติใหม่')+'</span>':'')+'<div class="bubble" style="margin-top:10px">'+esc(line)+'</div></section>'+

'<button class="btn btn-line" data-act="share">'+SHR+'<span>'+tx('Share result','แชร์ผล')+'</span></button><div id="shareout"></div><div class="row2"><button class="btn btn-line" data-act="home">'+tx('Home</button>','หน้าหลัก</button>')+'<button class="btn btn-ink" data-act="play" data-m="'+m+'">'+(m==='daily'?''+tx('Practice again','ฝึกอีกรอบ')+'':''+tx('Play again','เล่นอีกรอบ')+'')+'</button></div>'+(missed?'<p class="grp">'+tx('Review the ones you missed','ทบทวนข้อที่ตอบผิด')+'</p><div class="missed">'+missed+'</div>':''))}

/* ---------- reference & stats ---------- */
function ref(){CUR='ref';let g='',h='';REF.forEach(r=>{if(r.g!==g){g=r.g;h+='<p class="grp">'+esc(tx(g,GTH[g]))+'</p>'}h+='<div class="rc paper"><h3>'+esc(TN[r.k])+'</h3><div class="f">'+esc(r.f)+'</div><div class="sg">'+tx('Signal words: ','คำบอกเวลา: ')+''+esc(tx(r.s,RTH[r.k]||r.s))+'</div><div class="ex">'+esc(r.e)+'</div>'+listen(r.e)+'</div>'});
view('<div class="bar"><button class="x" data-act="home" aria-label="'+tx('Back to home','กลับหน้าหลัก')+'">×</button><span class="h1">'+tx('Cheat sheet</','สรุปสูตร</')+'span></div><div class="coach">'+dex(0,72)+'<div class="bubble">'+tx('Find the signal word, then pick the tense. That\'s the whole trick.','หาคำบอกเวลาก่อน แล้วค่อยเลือก tense แค่นี้เอง')+'</div></div><div class="ref">'+h+'</div><div class="paper rc" style="margin-top:4px"><h3>'+tx('Status update formula','สูตรรายงานสถานะ')+'</h3><div class="sg">'+tx('Done, doing, will do','เสร็จแล้ว กำลังทำ จะทำ')+'</div><div class="ex">We have finished UAT. We are fixing two minor bugs, and we will deliver the final version next Monday.</div>'+listen('We have finished UAT. We are fixing two minor bugs, and we will deliver the final version next Monday.')+'</div><button class="btn btn-ink" data-act="home">'+tx('Back to home','กลับหน้าหลัก')+'</button>')}
function stats(keep){CUR='stats';const acc=ST.answered?Math.round(ST.correct/ST.answered*100):0;const days=Object.keys(ST.daily).length;
view('<div class="bar"><button class="x" data-act="home" aria-label="'+tx('Back to home','กลับหน้าหลัก')+'">×</button><span class="h1">'+tx('My stats','สถิติของฉัน')+'</span></div>'+langSw()+'<div class="st"><div class="sbox paper"><div class="v">'+streak()+'</div><div class="k">'+tx('Day streak','Streak ตอนนี้')+'</div></div><div class="sbox paper"><div class="v">'+Math.max(ST.bestStreak||0,streak())+'</div><div class="k">'+tx('Longest streak','Streak ยาวที่สุด')+'</div></div><div class="sbox paper"><div class="v">'+days+'</div><div class="k">'+tx('Days clocked in','วันที่ตอกบัตร')+'</div></div><div class="sbox paper"><div class="v">'+acc+'%</div><div class="k">'+tx('Accuracy, '+ST.answered+' answers','ความแม่นยำ จาก '+ST.answered+' ข้อ')+'</div></div></div><p class="grp">'+tx('Best by game','สถิติแต่ละเกม')+'</p><div class="slist paper">'+
[...MODES.filter(m=>m.id!=='speaking'),...SPK_MODES].map(m=>{const b=ST.best[m.id];return '<div class="r"><span>'+m.t+'</span><span class="muted">'+(b==null?''+tx('Not played','ยังไม่ได้เล่น')+'':m.id==='match'?b+''+tx(' moves',' ครั้ง')+'':m.id==='attack'?b+''+tx(' correct',' ข้อ')+'':b+'/'+m.n)+'</span></div>'}).join('')+'</div>'+(FBC&&FBC.apiKey?(USER?'<p class="muted" style="font-size:14px;line-height:1.5">'+tx('Signed in as ','เข้าสู่ระบบเป็น ')+''+esc(USER.email||firstName())+''+tx('. Progress syncs to your Google account.',' ความคืบหน้าซิงก์กับบัญชี Google')+'</p><button class="btn btn-line" data-act="signout">'+tx('Sign out','ออกจากระบบ')+'</button><button class="btn btn-line danger" data-act="delcloud">'+tx('Delete my synced data','ลบข้อมูลที่ซิงก์ไว้')+'</button>':acctLine()):'<p class="muted" style="font-size:14px;line-height:1.5">'+tx('Your progress is saved in this browser only. Clearing site data resets it.','ความคืบหน้าเก็บไว้ในเบราว์เซอร์นี้เท่านั้น ถ้าล้างข้อมูลเว็บไซต์จะหายทั้งหมด')+'</p>')+'<button class="btn btn-line" data-act="home">'+tx('Back to home','กลับหน้าหลัก')+'</button>',keep)}
function historyView(keep){CUR='history';const H=ST.history||[];const T=ST.tense||{};
const bars=TK.map(k=>{const t=T[k];const pc=t&&t.n?Math.round(t.c/t.n*100):null;return '<div class="tb"><div class="tbh"><span>'+esc(TN[k])+'</span><span class="muted">'+(pc==null?''+tx('No answers yet','ยังไม่มีข้อมูล')+'':tx(pc+'% · '+t.n+(t.n===1?' answer':' answers'),pc+'% · '+t.n+' ข้อ'))+'</span></div><div class="tbt"><div style="width:'+(pc||0)+'%" class="'+(pc==null?'':pc<60?'lo':pc>=80?'hi':'')+'"></div></div></div>'}).join('');
const weak=TK.filter(k=>T[k]&&T[k].n>=5).sort((a,b)=>T[a].c/T[a].n-T[b].c/T[b].n)[0];
const TH_=ST.lang==='th',DN=TH_?['อา.','จ.','อ.','พ.','พฤ.','ศ.','ส.']:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],MN=TH_?['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.']:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];let last='',rows='';
for(const e of H.slice(0,40)){const d=new Date(e.at);const dl=DN[d.getDay()]+' '+d.getDate()+' '+MN[d.getMonth()];if(dl!==last){last=dl;rows+='<p class="grp">'+dl+'</p>'}const tp=e.tp&&e.tp!=='all'?esc(topicName(e.tp)||'')+' · ':'';const sc=e.m==='match'?e.s+''+tx(' moves',' ครั้ง')+'':e.m==='attack'?e.s+''+tx(' correct',' ข้อ')+'':e.s+'/'+e.n;rows+='<div class="hr paper"><span><b>'+esc(MNAME[e.m]||e.m)+'</b><span class="muted">'+tp+pad(d.getHours())+':'+pad(d.getMinutes())+'</span></span><span class="hs">'+sc+'</span></div>'}
view('<div class="bar"><button class="x" data-act="home" aria-label="'+tx('Back to home','กลับหน้าหลัก')+'">×</button><span class="h1">'+tx('History</','ประวัติ</')+'span></div>'+(FBC&&FBC.apiKey&&!USER?acctLine():'')+'<div class="coach">'+dex(weak?3:0,72)+'<div class="bubble">'+(weak?tx('Your weakest tense right now is '+esc(TN[weak].toLowerCase())+'. Check the cheat sheet, then try a few rounds.','ตอนนี้ tense ที่อ่อนที่สุดคือ '+esc(TN[weak])+' ลองดูสรุปสูตร แล้วเล่นเพิ่มอีกสักหน่อย'):''+tx('Play a few rounds and I\'ll show which tenses need work.','เล่นอีกสักหน่อย แล้วจะบอกว่า tense ไหนต้องฝึกเพิ่ม')+'')+'</div></div><p class="grp">'+tx('Accuracy by tense','ความแม่นยำแยกตาม tense')+'</p><div class="paper tbs">'+bars+'</div><p class="grp">'+tx('Recent rounds','รอบล่าสุด')+'</p>'+(rows||'<div class="paper hr"><span class="muted">'+tx('No rounds yet. Your games will appear here.','ยังไม่มีรอบที่เล่น เล่นแล้วจะแสดงที่นี่')+'</span></div>')+'<button class="btn btn-line" data-act="home">'+tx('Back to home','กลับหน้าหลัก')+'</button>',keep)}

/* ---------- events ---------- */
app.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||b.disabled)return;const a=b.dataset.act;
if(a==='home'){if(REC){try{REC.abort()}catch(e){}REC=null}if(MT&&MT.rec){try{MT.rec.abort()}catch(e){}MT.rec=null}try{speechSynthesis.cancel()}catch(e){}G=null;home()}
else if(a==='play')start(b.dataset.m);
else if(a==='daily')start('daily');
else if(a==='go'){ST.seen=ST.seen||{};ST.seen[b.dataset.m]=1;save();start(b.dataset.m,true)}
else if(a==='ans')answer(+b.dataset.i);
else if(a==='tans')tanswer(+b.dataset.i);
else if(a==='next')next();
else if(a==='place'){if(G.locked)return;G.placed.push(+b.dataset.c);renderBuild()}
else if(a==='unplace'){if(G.locked)return;G.placed.splice(+b.dataset.p,1);renderBuild()}
else if(a==='clear'){G.placed=[];renderBuild()}
else if(a==='check')checkBuild();
else if(a==='flip')flip(+b.dataset.i);
else if(a==='topic'){ST.topic=b.dataset.t;save();home();const t=document.querySelector('.topics');if(t)t.scrollIntoView({block:'center'})}
else if(a==='say')speak(b.dataset.t);
else if(a==='play1'){const q=G&&(G.qs?G.qs[G.i]:G.cur);if(q)speak(spText(q))}
else if(a==='play2'){const q=G&&(G.qs?G.qs[G.i]:G.cur);if(q)speakSlow(spText(q))}
else if(a==='mic')mic();
else if(a==='mictest')micTest();
else if(a==='mtgo')micGo();
else if(a==='mtcopy')micCopy();
else if(a==='delcloud')delCloud(b);
else if(a==='lang')setLang(b.dataset.l);
else if(a==='share')shareCard();
else if(a==='signin')signIn();
else if(a==='signout')signOutNow();
else if(a==='history')historyView();
else if(a==='ref')ref();
else if(a==='stats')stats()});
document.documentElement.lang=ST.lang==='th'?'th':'en';home();if(FBC&&FBC.apiKey){if(ST.signedIn)initCloud();else{const idle=window.requestIdleCallback||(f=>setTimeout(f,2500));idle(()=>initCloud(),{timeout:5000})}}
try{if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}
})();
