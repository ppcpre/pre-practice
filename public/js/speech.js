// Tense time — speaking drills: data, text matching and checking. No DOM access.
/* ---------- speaking: data ---------- */
const PPV="(?:\\w+ed|been|done|gone|sent|made|built|written|begun|run|found|given|taken|seen|met|got|gotten|had|paid|put|set|told|held|spent|won|chosen|known|shown|spoken|understood|brought|bought|caught|taught|thought|left|lost|read|said|sold|kept)";
const RE_DONE=new RegExp("\\b(?:have|has|'ve|haven't|hasn't|have not|has not)\\s+(?:(?:\\w+ly|already|just|not|also|finally|now)\\s+)*"+PPV+"\\b");
const RE_DOING=/\b(?:am|is|are|'m|'re|'s)\s+(?:(?:\w+ly|still|now|also)\s+)?(?!going\s+to\b)\w{2,}ing\b/;
const RE_NEXT=/\b(?:will|'ll|going to|gonna)\s+\w+/;
const RE_WILL=/\b(?:will|'ll)\s+\w+/;
const RE_GT=/\b(?:going to|gonna)\s+\w+/;
const RE_PAST=/\b(?:\w{2,}ed|went|did|met|wrote|made|had|sent|built|spent|took|said|told|began|gave|got|saw|came|left|found|ran|was|were|bought|thought|held|paid|kept|chose|spoke)\b/;
const NO_PERF=/\b(?:have|has|'ve)\s+\w+/;
const ANSWERS=[
{q:'Have you sent the weekly report yet?',re:[RE_DONE],m:'Yes, I have already sent it.',t:'pp'},
{q:'What did you do yesterday?',re:[RE_PAST],not:NO_PERF,m:'Yesterday I fixed two bugs and met the client.',t:'pa'},
{q:'What are you working on right now?',re:[RE_DOING],m:"I'm working on the payment page right now.",t:'pc'},
{q:'What will you do after this meeting?',re:[RE_WILL],m:"I'll send the meeting notes to the team.",t:'wi'},
{q:'What are your plans for next week?',re:[RE_GT],m:"I'm going to start the testing phase.",t:'gt'},
{q:'How often do you deploy to production?',re:[/\b(?:we|i|they|you)\s+(?:(?:usually|always|often|normally|generally)\s+)?(?:deploy|release|push|ship)\b/],m:'We usually deploy twice a week.',t:'ps'},
{q:'How long have you worked here?',re:[/\b(?:have|'ve)\s+(?:been\s+)?(?:worked|working|been)\b/,/\b(?:for|since)\b/],m:'I have worked here for three years.',t:'pp'},
{q:'When did the project start?',re:[/\b(?:started|began|kicked off)\b/],not:NO_PERF,m:'It started in March.',t:'pa'},
{q:'Has the client approved the design?',re:[RE_DONE],m:'Yes, they have already approved it.',t:'pp'},
{q:'What is the team doing at the moment?',re:[RE_DOING],m:'The team is testing the new release.',t:'pc'},
{q:'Can someone check the server logs?',re:[RE_WILL],m:"Sure, I'll check them now.",t:'wi'},
{q:'How long have you been waiting for the vendor?',re:[/\b(?:have|'ve|has)\s+been\s+waiting\b/],m:'We have been waiting for two weeks.',t:'ppc'},
{q:'What did the client say in the last meeting?',re:[RE_PAST],not:NO_PERF,m:'They said the timeline was fine.',t:'pa'},
{q:'Is the build going to pass?',re:[RE_GT],m:"No, it's going to fail. There are too many errors.",t:'gt'},
{q:'Have you ever presented to the board?',re:[/\b(?:have|'ve|haven't)\b/,/\b(?:presented|been|done|given|met)\b/],m:'Yes, I have presented to the board twice.',t:'pp'},
{q:'Who usually leads the stand-up?',re:[/\b(?:leads|runs|hosts|chairs)\b/],m:'Our scrum master usually leads it.',t:'ps'}
];
const STATUS=[
{c:'Weekly meeting · client website',d:'homepage design',g:'contact form',n:'launch on Friday',m:'We have finished the homepage design. We are building the contact form, and we will launch on Friday.'},
{c:'Daily stand-up · payment API',d:'the login bug',g:'the refund feature',n:'deploy to staging tomorrow',m:"I have fixed the login bug. I'm working on the refund feature, and I'll deploy to staging tomorrow."},
{c:'Steering committee · ERP rollout',d:'user training for finance',g:'data migration',n:'go live in January',m:'We have completed user training for finance. We are migrating the data now, and we are going to go live in January.'},
{c:'Client call · mobile app',d:'first UAT round',g:'five minor bugs',n:'submit to the App Store next week',m:"We have finished the first UAT round. We're fixing five minor bugs, and we'll submit the app next week."},
{c:'Ops review · cloud migration',d:'database move to Cloud SQL',g:'backup tests',n:'switch traffic on Monday',m:'We have moved the database to Cloud SQL. We are testing the backups, and we will switch traffic on Monday.'},
{c:'Vendor meeting · new servers',d:'server delivery',g:'rack installation',n:'start testing next Tuesday',m:'The vendor has delivered the servers. They are installing the racks, and they will start testing next Tuesday.'}
];
const SPKT=new Set(['say','fillsay','shadow','answer','status']);
const SPK_MODES=[
{id:'speak',t:'Say it',s:'Read a sentence aloud',th:'อ่านประโยคออกเสียง',n:8},
{id:'fillsay',t:'Fill and say',s:'Say the whole sentence with the right verb',th:'พูดทั้งประโยค พร้อมเติมคำกริยาที่ถูกเอง',n:8},
{id:'shadow',t:'Shadowing',s:'Listen, then repeat without reading',th:'ฟังแล้วพูดตาม โดยไม่เห็นตัวหนังสือ',n:8},
{id:'answer',t:'Answer the question',s:'Reply to a colleague in the right tense',th:'ตอบคำถามเพื่อนร่วมงานให้ถูก tense',n:8},
{id:'status',t:'Status update',s:'Report done, doing and next in one go',th:'รายงานสถานะ: เสร็จแล้ว กำลังทำ จะทำ',n:4}
];
SPK_MODES.forEach(m=>MNAME[m.id]=m.t);MNAME.speaking='Speaking';
const normA=t=>' '+t.toLowerCase().replace(/[’]/g,"'").replace(/[^a-z0-9' ]+/g,' ').replace(/\s+/g,' ').trim()+' ';
const hasSeq=(hay,nee)=>{for(let i=0;i+nee.length<=hay.length;i++)if(nee.every((w,k)=>hay[i+k]===w))return true;return false};

/* ---------- speaking: matching ---------- */
const N1=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'],N10=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
function numWord(n){n=+n;if(n<20)return N1[n];if(n<100)return N10[Math.floor(n/10)]+(n%10?' '+N1[n%10]:'');if(n<1000)return N1[Math.floor(n/100)]+' hundred'+(n%100?' '+numWord(n%100):'');if(n<1e6)return numWord(Math.floor(n/1000))+' thousand'+(n%1000?' '+numWord(n%1000):'');return String(n)}
const CONTR=[[/\bcan't\b/g,'can not'],[/\bwon't\b/g,'will not'],[/n't\b/g,' not'],[/'re\b/g,' are'],[/'ve\b/g,' have'],[/'ll\b/g,' will'],[/\bi'm\b/g,'i am'],[/\b(it|that|there|he|she|what|who|here)'s\b/g,'$1 is'],[/\blet's\b/g,'let us']];
const VAR={ok:'okay',alright:'all right'};
function canon(t){t=' '+t.toLowerCase().replace(/[’‘]/g,"'").replace(/(\d),(\d{3})/g,'$1$2').replace(/%/g,' percent').replace(/-/g,' ')+' ';for(const [r,x] of CONTR)t=t.replace(r,x);t=t.replace(/\d+/g,m=>' '+numWord(m)+' ').replace(/\be mail\b/g,'email');return t.replace(/[^a-z' ]+/g,' ').split(/\s+/).filter(Boolean).map(w=>VAR[w]||w)}
const DM=w=>{try{return window.doubleMetaphone?window.doubleMetaphone(w):null}catch(e){return null}};
function lev(a,b){const m=a.length,n=b.length;let p=Array.from({length:n+1},(_,j)=>j);for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
function near(a,b){if(a===b)return true;if(a.length<3||b.length<3||Math.abs(a.length-b.length)>2)return false;const x=DM(a),y=DM(b);if(x&&y&&x[0]&&(x[0]===y[0]||x[0]===y[1]||x[1]===y[0]))return true;return Math.min(a.length,b.length)>=6&&lev(a,b)<=1}
// LCS alignment: key words must match exactly, others may be phonetically close. Returns 0 miss, 1 exact, 2 close.
function align2(a,b,key){const n=a.length,m=b.length,eq=(i,j)=>a[i]===b[j]?1:(!key.has(i)&&near(a[i],b[j]))?2:0;
const d=Array.from({length:n+1},()=>new Array(m+1).fill(0));for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)d[i][j]=eq(i,j)?d[i+1][j+1]+1:Math.max(d[i+1][j],d[i][j+1]);
const hit=new Array(n).fill(0);let i=0,j=0;while(i<n&&j<m){const e=eq(i,j);if(e&&d[i][j]===d[i+1][j+1]+1){hit[i]=e;i++;j++}else if(d[i+1][j]>=d[i][j+1])i++;else j++}return hit}
// Which target words carry the tense (the answer in its slot)
function keyIdx(q){if(!q.src)return new Set();const pre=canon(q.src[0].split('___')[0].replace(/^[AB]: /,'')).length,len=canon(q.src[1]).length;return new Set(Array.from({length:len},(_,k)=>pre+k))}
// Map display words to canonical tokens so contractions and numbers highlight correctly
function wordHits(text,hit){let k=0;return text.split(' ').map(w=>{const n=canon(w).length;const hs=hit.slice(k,k+n);k+=n;return !n?1:hs.every(h=>h===1)?1:hs.every(h=>h)?2:0})}
let NOBIAS=false;
function bias(rec,q){try{if(NOBIAS||!('phrases' in rec)||typeof SpeechRecognitionPhrase!=='function')return false;const P=[];const add=(p,b)=>{if(p&&P.length<30)P.push(new SpeechRecognitionPhrase(p,b))};
if(q.type==='fillsay')for(const o of [q.src[1],...q.src[2]])add(q.src[0].replace('___',o).replace(/^[AB]: /,''),2);
else if(q.text)q.text.split(' ').forEach((w,i)=>{const c=w.replace(/[^A-Za-z]/g,'');if(i>0&&/[A-Z]/.test(c))add(c,3)});
if(!P.length)return false;rec.phrases=P;return true}catch(e){return false}}

// Helper verbs that change the tense if slipped in before the answer (e.g. 'have deployed')
const AUX=new Set(['have','has','had','will','would','am','is','are','was','were','do','does','did','be','been','being','not']);
/* ---------- speaking: checking ---------- */
function evalSpeech(q,alts,conf){const heard=alts[0]||'';const unsure=c=>c>0&&c<.55;
if(q.type==='answer'){if(canon(heard).length<3)return{pass:false,heard,short:true};for(const a of alts){const h=normA(a);if(q.re.every(r=>r.test(h))&&!(q.not&&q.not.test(h)))return{pass:true,heard:a}}return{pass:false,heard,unsure:unsure(conf)}}
if(q.type==='status'){const h=normA(alts.join(' '));const PPC=/\b(?:have|has|'ve|'s)\s+been\s+\w+ing\b/g;const ck={d:RE_DONE.test(h.replace(PPC,' ')),g:RE_DOING.test(h)||PPC.test(h),n:RE_NEXT.test(h)};return{pass:ck.d&&ck.g&&ck.n,ck,heard:alts.join(' ')}}
const target=canon(q.text),key=keyIdx(q);let best=null;
for(const a of alts){const w=canon(a);const hit=align2(target,w,key);const pct=Math.round(hit.filter(Boolean).length/target.length*100);
let verb=true;if(q.src){const ans=canon(q.src[1]),pre=canon(q.src[0].split('___')[0].replace(/^[AB]: /,'')).slice(-1)[0];verb=false;
for(let i=0;i+ans.length<=w.length&&!verb;i++)if(ans.every((x,k)=>w[i+k]===x)){const b=w[i-1];verb=!(b&&AUX.has(b)&&b!==pre)}}
const pass=q.type==='fillsay'?verb&&pct>=70:verb&&pct>=80;const r={pct,hit,heard:a,verb,pass,near:hit.some(h=>h===2)};
if(!best||(r.pass&&!best.pass)||(r.pass===best.pass&&pct>best.pct))best=r}
if(best&&!best.pass)best.unsure=unsure(conf);return best}
