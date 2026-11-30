export type Subj='P'|'C'|'M'|'B'
export const OFFICIAL=365,ALLOCATED=296,UNASSIGNED=69
export const SN:Record<Subj,string>={P:'Physics',C:'Chemistry',M:'Mathematics',B:'Biology'}
export const STATUSES=['Not Started','Backlog','Learning','Concepts Completed','Practising','Revision','Test Ready'] as const
export type Status=typeof STATUSES[number]
export const CHK=['Notes','DPP','Module','NCERT','IAT PYQs','Active recall','Revision','Chapter test']
export interface Chapter{id:string;s:Subj;n:string;total:number;done:number;status:Status;nv?:boolean;conf:number;chk:Record<string,boolean>;ov?:boolean;reported?:number}
export interface Task{id:string;date:string;kind:'lecture'|'practice'|'live';ch?:string;lec:number;min:number;state:'todo'|'done';pinned?:boolean;actual?:number}
export type Cat='study'|'sleep'|'meal'|'body'|'family'|'coach'|'travel'|'distraction'|'creative'|'other'|'unconfirmed'
export interface Act{id:string;name:string;cat:Cat;start:number;end:number;plannedEnd:number;state:'running'|'paused'|'done';pausedAt?:number;paused:number;ch?:string;taskId?:string}
export interface Settings{hours:number;lecMin:number;live:boolean;liveMin:number;bed:string;interval:number;qFrom:string;qTo:string;level:'min'|'target'|'stretch';low:boolean;exam:string;deadline:string}
export interface AppState{v:1;settings:Settings;chapters:Chapter[];unassigned:number;tasks:Task[];acts:Act[];nextCheckIn:number|null;notifiedFor:number|null;plannedOn:string;log:{t:number;msg:string}[];tests:unknown[];screen:Record<string,unknown>;legacy?:unknown}
/* [subject,id,name,officialBacklogLectures,legacyName] — total 0 = Needs Verification / not in official backlog */
export const SEED:[Subj,string,string,number,string?][]=[
['P','mt','Mathematical Tools',9],['P','k1','Kinematics 1D',7],['P','k2','Kinematics 2D',6],['P','nlm','Newton\'s Laws of Motion (NLM)',11,'Newton\'s Laws of Motion'],['P','wpe','Work, Power & Energy',9],['P','col','Collision',3,'Collision & System of Particles'],['P','rot','Rotational Motion',15],['P','gra','Gravitation',8],['P','ela','Elasticity',3,'Elasticity of Solids'],
['C','sbc','Stoichiometry / SBC',15,'Basic Concepts & Stoichiometry'],['C','red','Redox',14,'Redox Reactions'],['C','pcl','Periodic Classification',29],['C','cb','Chemical Bonding',22],['C','as','Atomic Structure',11],
['M','bm','Basic Mathematics',10],['M','rf','Relations & Functions',7],['M','tr','Trigonometry',13],['M','qe','Quadratic Equations',7],['M','bi','Binomial Theorem',6,'Binomial Theorem'],['M','pc','P&C',10,'Permutation & Combination'],['M','ss','Sequences & Series',10,'Sequence & Series'],['M','sl','Straight Lines',10],['M','ci','Circle',7],
['B','br','Breathing & Exchange of Gases',5],['B','bf','Body Fluids & Circulation',5],['B','ex','Excretory Products',5,'Excretion'],['B','lo','Locomotion & Movement',5],['B','nc','Neural Control & Coordination',5],['B','cc','Chemical Coordination',6],['B','cd','Cell Cycle & Cell Division',5,'Cell Cycle & Division'],['B','bm2','Biomolecules',6],['B','mo','Morphology',6,'Morphology of Flowering Plants'],['B','fr','Frog',1],['B','an','Anatomy',3,'Anatomy of Flowering Plants'],['B','ph','Photosynthesis',2],
['B','cell','Cell',0],
['P','ud','Units and Dimensions',0],['P','rm','Relative Motion',0],['P','pm','Projectile Motion',0],['C','pp','Periodic Properties',0],['M','se','Sets',0],['M','lr','Location of Roots',0],
['B','rhp','Remaining Human Physiology',0],['B','pl','Plant Physiology',0],['B','ge','Genetics',0],['B','eco','Ecology',0],['B','evo','Evolution',0]]
export const uid=()=>Math.random().toString(36).slice(2,10)
export const dk=(d:Date)=>new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)
export const addD=(k:string,n:number)=>{const d=new Date(k+'T12:00:00');d.setDate(d.getDate()+n);return dk(d)}
export const hm=(s:string)=>{const[a,b]=s.split(':').map(Number);return a*60+b}
const mod=(d:Date)=>d.getHours()*60+d.getMinutes()
export const dayStart=(k:string)=>new Date(k+'T00:00:00').getTime()
export function freshState():AppState{return{v:1,settings:{hours:9,lecMin:90,live:true,liveMin:120,bed:'23:00',interval:60,qFrom:'23:00',qTo:'06:00',level:'target',low:false,exam:'',deadline:''},
 chapters:SEED.map(([s,id,n,total])=>({id,s,n,total,done:0,status:(total>0?'Backlog':'Not Started') as Status,nv:total===0,conf:0,chk:{}})),unassigned:UNASSIGNED,tasks:[],acts:[],nextCheckIn:null,notifiedFor:null,plannedOn:'',log:[],tests:[],screen:{}}}
export const allocatedTotal=(st:AppState)=>st.chapters.reduce((a,c)=>a+c.total,0)
export const checkTotals=(st:AppState)=>allocatedTotal(st)+st.unassigned===OFFICIAL
export function allocate(st:AppState,chId:string,n:number,confirmed:boolean,now=new Date()):AppState{
 if(!confirmed)throw new Error('Allocation needs your explicit confirmation')
 if(!Number.isInteger(n)||n<1||n>st.unassigned)throw new Error(`Choose 1–${st.unassigned} lectures`)
 const c=st.chapters.find(x=>x.id===chId);if(!c)throw new Error('Unknown chapter')
 return{...st,unassigned:st.unassigned-n,chapters:st.chapters.map(x=>x.id===chId?{...x,total:x.total+n,nv:false,status:x.status==='Not Started'?'Backlog':x.status}:x),log:[...st.log,{t:now.getTime(),msg:`You allocated ${n} unassigned lectures to ${c.n}. Official total still ${OFFICIAL}.`}]}}
export function backlogStats(st:AppState,now:Date){
 const done=st.chapters.reduce((a,c)=>a+Math.min(c.done,c.total),0),allocated=allocatedTotal(st),today=dk(now)
 const past=[...Array(14)].map((_,i)=>addD(today,-i-1)),days=past.filter(d=>st.tasks.some(t=>t.state==='done'&&t.date===d)).length
 const lec=past.reduce((a,d)=>a+st.tasks.filter(t=>t.state==='done'&&t.date===d).reduce((x,t)=>x+t.lec,0),0),pace=days>=3?lec/14:null
 const remaining=allocated-done
 return{official:OFFICIAL,allocated,unassigned:st.unassigned,done,remaining,pace,etaDate:pace&&pace>0?addD(today,Math.ceil(remaining/pace)):null}}
/* ---------- rolling 8-day planner (pure) ---------- */
export function plan8(st:AppState,now:Date,o:{reason?:string;recovery?:boolean;freeze?:boolean}={}):AppState{
 const S=st.settings,today=dk(now),days=[...Array(8)].map((_,i)=>addD(today,i))
 const frozen=(t:Task)=>!!t.pinned||(!!o.freeze&&t.date===today)
 const keep:Task[]=[],over:Task[]=[]
 for(const t of st.tasks){if(t.state==='done')keep.push(t);else if(frozen(t))keep.push(t.date<today?{...t,date:today}:t);else if(t.date<today&&t.kind!=='live')over.push(t)}
 const rem=new Map<string,number>(),sim=new Map<string,number>()
 for(const c of st.chapters){const r=keep.filter(t=>t.state==='todo'&&t.ch===c.id).reduce((a,t)=>a+t.lec,0);rem.set(c.id,Math.max(0,c.total-c.done-r));sim.set(c.id,c.done+r)}
 const R0=[...rem.values()].reduce((a,b)=>a+b,0)
 const sm=Math.min(Math.max(S.hours,1),10)*60;let bed=hm(S.bed);if(bed<720)bed+=1440
 const f=S.low?.5:{min:.5,target:1,stretch:1.3}[S.level]
 const past=[...Array(7)].map((_,i)=>addD(today,-i-1)),act=past.filter(d=>st.tasks.some(t=>t.state==='done'&&t.date===d)).length
 const pace=act>=3?past.reduce((a,d)=>a+st.tasks.filter(t=>t.state==='done'&&t.date===d).reduce((x,t)=>x+t.lec,0),0)/7:null
 const dLeft=S.deadline?Math.max(1,Math.round((new Date(S.deadline+'T12:00').getTime()-new Date(today+'T12:00').getTime())/864e5)):0
 const subs:Subj[]=['P','M','C','B'],out:Task[]=[]
 const blocked=(c:Chapter)=>{if(c.ov||c.id==='ela')return false;const L=st.chapters.filter(x=>x.s===c.s&&x.total>0),p=L[L.indexOf(c)-1];return !!p&&sim.get(p.id)!<p.total*.7}
 let planned=0
 days.forEach((d,i)=>{
  const hasLive=keep.some(t=>t.date===d&&t.kind==='live')
  if(S.live&&!hasLive)out.push({id:uid(),date:d,kind:'live',lec:0,min:S.liveMin,state:'todo'})
  const used=keep.filter(t=>t.date===d).reduce((a,t)=>a+(t.actual??t.min),0)+(S.live&&!hasLive?S.liveMin:0)
  let avail=sm-used-45;if(i===0)avail=Math.min(avail,bed-mod(now)-90-used)
  let slots=Math.floor(Math.max(0,avail)/(S.lecMin+20));slots=Math.floor(slots*(o.recovery&&i===0?.6*f:f))
  if(pace!==null&&pace<slots*.6)slots=Math.min(slots,Math.max(2,Math.round((slots+pace)/2)))
  if(dLeft)slots=Math.min(slots,Math.max(2,Math.ceil(R0/dLeft)))
  let left=slots,r=i,miss=0,first:string|undefined,n=0
  while(left>0&&miss<4){const s=subs[r++%4],L=st.chapters.filter(c=>c.s===s&&(rem.get(c.id)||0)>0),c=L.find(x=>!blocked(x))||L[0]
   if(!c){miss++;continue}miss=0;const m=Math.min(rem.get(c.id)!,s==='B'?1:2,left)
   out.push({id:uid(),date:d,kind:'lecture',ch:c.id,lec:m,min:m*S.lecMin,state:'todo'});rem.set(c.id,rem.get(c.id)!-m);sim.set(c.id,sim.get(c.id)!+m);left-=m;n+=m;planned+=m;first=first||c.id}
  if(first&&n>0)out.push({id:uid(),date:d,kind:'practice',ch:first,lec:0,min:45,state:'todo'})})
 const log=[...st.log],L=(msg:string)=>log.push({t:now.getTime(),msg})
 if(o.reason)L(`${o.reason}: planned ${planned} lectures over the next 8 days; ${[...rem.values()].reduce((a,b)=>a+b,0)} allocated lectures remain beyond the horizon.`)
 if(over.length)L(`${over.length} unfinished task(s) from ${[...new Set(over.map(t=>t.date))].sort().join(', ')} (${over.reduce((a,t)=>a+t.lec,0)} lectures) went back to the pool and were rescheduled. Nothing was dropped.`)
 return{...st,tasks:[...keep,...out],plannedOn:today,log:log.slice(-300)}}
export const resetDay=(st:AppState,now:Date)=>plan8(st,now,{reason:'Reset My Day (recovery plan, sleep protected)',recovery:true})
export function completeTask(st:AppState,id:string,now:Date,actual?:number):AppState{
 const t=st.tasks.find(x=>x.id===id);if(!t||t.state==='done')return st
 const chapters=st.chapters.map(c=>{if(c.id!==t.ch||t.kind!=='lecture')return c;const d=Math.min(c.total,c.done+t.lec);return{...c,done:d,status:((c.status==='Backlog'||c.status==='Not Started')?'Learning':(d>=c.total&&c.status==='Learning'?'Concepts Completed':c.status)) as Status}})
 return{...st,chapters,tasks:st.tasks.map(x=>x.id===id?{...x,state:'done' as const,date:dk(now),actual:actual??x.min}:x)}}
export function moveTask(st:AppState,id:string,date:string,now=new Date()):AppState{
 const t=st.tasks.find(x=>x.id===id);if(!t||t.state==='done')throw new Error('Only pending tasks can be moved')
 if(!/^\d{4}-\d\d-\d\d$/.test(date))throw new Error('Invalid date')
 return{...st,tasks:st.tasks.map(x=>x.id===id?{...x,date,pinned:true}:x),log:[...st.log,{t:now.getTime(),msg:`You moved a task to ${date} (kept as manual).`}]}}
/* ---------- hourly check-ins ---------- */
export const inQuiet=(ts:number,S:Settings)=>{const m=mod(new Date(ts)),a=hm(S.qFrom),b=hm(S.qTo);return a<=b?m>=a&&m<b:m>=a||m<b}
const afterQuiet=(ts:number,S:Settings)=>{let x=ts;while(inQuiet(x,S)&&x<ts+864e5)x+=3e5;return x}
export const activeAct=(st:AppState)=>st.acts.find(a=>a.state!=='done')
export function startActivity(st:AppState,name:string,cat:Cat,min:number,now:Date,x:{ch?:string;taskId?:string}={}):AppState{
 if(!name.trim())throw new Error('Activity name required')
 if(!(min>=1&&min<=1440))throw new Error('Duration must be 1–1440 minutes')
 const t=now.getTime(),acts=st.acts.map(a=>({...a})),cur=acts.find(a=>a.state!=='done')
 if(cur){cur.end=cur.state==='paused'?cur.pausedAt!:Math.min(t,cur.plannedEnd);cur.state='done'}
 const lastEnd=Math.max(0,...acts.map(a=>a.end))
 if(lastEnd&&t-lastEnd>=6e4)acts.push({id:uid(),name:'Unconfirmed',cat:'unconfirmed',start:lastEnd,end:t,plannedEnd:t,state:'done',paused:0})
 const plannedEnd=t+min*6e4
 acts.push({id:uid(),name:name.trim(),cat,start:t,end:0,plannedEnd,state:'running',paused:0,...x})
 return{...st,acts,nextCheckIn:cat==='sleep'?plannedEnd:afterQuiet(plannedEnd,st.settings),notifiedFor:null}}
export function pauseAct(st:AppState,now:Date):AppState{const a=activeAct(st);if(!a||a.state!=='running')return st
 return{...st,acts:st.acts.map(x=>x===a?{...x,state:'paused' as const,pausedAt:now.getTime()}:x),nextCheckIn:null}}
export function resumeAct(st:AppState,now:Date):AppState{const a=activeAct(st);if(!a||a.state!=='paused')return st
 const gap=now.getTime()-a.pausedAt!,pe=a.plannedEnd+gap
 return{...st,acts:st.acts.map(x=>x===a?{...x,state:'running' as const,pausedAt:undefined,paused:x.paused+gap,plannedEnd:pe}:x),nextCheckIn:a.cat==='sleep'?pe:afterQuiet(pe,st.settings),notifiedFor:null}}
/* Finish early: the user confirms the end, so end = now (never later than the planned end). Next check-in is immediate. */
export function finishEarly(st:AppState,now:Date):AppState{const a=activeAct(st);if(!a)return st
 return{...st,acts:st.acts.map(x=>x===a?{...x,end:a.state==='paused'?a.pausedAt!:Math.min(now.getTime(),a.plannedEnd),state:'done' as const}:x),nextCheckIn:now.getTime(),notifiedFor:null}}
export function tick(st:AppState,now:Date):{state:AppState;due:boolean;notify:boolean}{
 const t=now.getTime(),n=st.nextCheckIn;if(n===null||t<n)return{state:st,due:false,notify:false}
 const notify=st.notifiedFor!==n&&!inQuiet(t,st.settings)
 return{state:notify?{...st,notifiedFor:n}:st,due:true,notify}}
export const effEnd=(a:Act,now:number)=>a.state==='done'?a.end:a.state==='paused'?a.pausedAt!:Math.min(now,a.plannedEnd)
export function editAct(st:AppState,id:string,p:{start?:number;end?:number;name?:string;cat?:Cat}):AppState{
 const a=st.acts.find(x=>x.id===id);if(!a||a.state!=='done')throw new Error('Only finished entries can be edited')
 const s=p.start??a.start,e=p.end??a.end;if(!(e>s))throw new Error('End must be after start')
 if(st.acts.some(x=>x.id!==id&&s<(x.state==='done'?x.end:x.plannedEnd)&&e>x.start))throw new Error('That overlaps another entry')
 return{...st,acts:st.acts.map(x=>x.id===id?{...x,start:s,end:e,name:p.name??x.name,cat:p.cat??x.cat}:x)}}
export function minutesIn(st:AppState,from:number,to:number,cat:Cat,now:number){
 return Math.round(st.acts.filter(a=>a.cat===cat).reduce((m,a)=>{const s=Math.max(a.start,from),e=Math.min(effEnd(a,now),to);return m+Math.max(0,e-s-(a.start>=from&&effEnd(a,now)<=to?a.paused:0))},0)/6e4)}
export const studyMin=(st:AppState,day:string,now:number)=>minutesIn(st,dayStart(day),dayStart(addD(day,1)),'study',now)
export const sleepMin=(st:AppState,day:string,now:number)=>minutesIn(st,dayStart(addD(day,-1))+18*36e5,dayStart(day)+18*36e5,'sleep',now)
export function nextBest(st:AppState,now:Date){
 const today=dk(now),t=st.tasks.filter(x=>x.state==='todo'&&x.date<=today).sort((a,b)=>(a.kind==='live'?-1:0)-(b.kind==='live'?-1:0)||a.date.localeCompare(b.date))[0]
 if(!t)return null;const c=st.chapters.find(x=>x.id===t.ch),why:string[]=[]
 if(t.date<today)why.push('Carried over from an earlier day.');if(t.kind==='live')why.push('Fixed live lecture.')
 if(c){const sub=st.chapters.filter(x=>x.s===c.s&&x.total>0),i=sub.indexOf(c);if(sub[i+1])why.push(`Prerequisite for ${sub[i+1].n}.`)}
 why.push(`About ${t.min} minutes.`);return{t,c,why}}
export function lowStarter(st:AppState,now:Date){const today=dk(now),t=st.tasks.filter(x=>x.state==='todo'&&x.date>=today&&x.kind!=='live').sort((a,b)=>a.min-b.min||a.date.localeCompare(b.date))[0]
 const c=st.chapters.find(x=>x.id===t?.ch);return{ch:c,text:c?`Just open ${c.n} and watch or read for 10 minutes. Stopping after 10 is a win.`:'Open your notes for 10 minutes. That is enough to start.'}}
/* ---------- backups & migration ---------- */
export function validateState(x:any):AppState{
 if(!x||x.v!==1||!Array.isArray(x.chapters)||!Array.isArray(x.tasks)||!Array.isArray(x.acts)||typeof x.settings!=='object'||!Number.isFinite(x.unassigned))throw new Error('Invalid AIR 1 data')
 for(const c of x.chapters)if(typeof c?.id!=='string'||!Number.isFinite(c.total)||!Number.isFinite(c.done)||c.total<0||c.done<0)throw new Error('Invalid chapter data')
 const f=freshState(),s:AppState={...f,...x,settings:{...f.settings,...x.settings}}
 if(!checkTotals(s))throw new Error(`Backlog totals must satisfy ${OFFICIAL} = allocated + unassigned`)
 return s}
export function fromLegacy(o:any):AppState{
 if(!o||!Array.isArray(o.chs))throw new Error('Not a Rank 1 Mission backup')
 const st=freshState(),by=new Map<string,Chapter>(),idOf=new Map<string,string>()
 SEED.forEach(([,id,n,,lg])=>{const c=st.chapters.find(x=>x.id===id)!;by.set(n,c);if(lg)by.set(lg,c)})
 for(const l of o.chs){if(l?.s==='U')continue;const c=by.get(String(l?.n));if(!c)continue;const n=Math.max(0,Math.floor(+l.c||0));idOf.set(String(l.n),c.id)
  if(c.total>0){c.done=Math.min(n,c.total);if(c.done>0)c.status='Learning'}else if(n>0)c.reported=n}
 if(o.tasks&&typeof o.tasks==='object')for(const[date,L]of Object.entries<any>(o.tasks))if(Array.isArray(L))for(const t of L)if(t?.st==='done')
  st.tasks.push({id:uid(),date,kind:t.type==='Lecture'?'lecture':t.type==='Live lecture'?'live':'practice',ch:idOf.get(String(t.ch)),lec:Math.max(0,+t.lec||0),min:+t.min||0,actual:+t.actual||0,state:'done'})
 const n=(v:any,d:number)=>Number.isFinite(+v)&&+v>0?+v:d
 st.settings={...st.settings,hours:Math.min(10,n(o.hours,9)),lecMin:n(o.lecMin,90),live:!!o.live,exam:typeof o.exam==='string'?o.exam:'',deadline:typeof o.deadline==='string'?o.deadline:''}
 st.tests=Array.isArray(o.tests)?o.tests:[];st.screen=o.screen&&typeof o.screen==='object'?o.screen:{};st.legacy={sess:o.sess,log:o.log}
 st.log.push({t:Date.now(),msg:'Imported progress from Rank 1 Mission data. Official backlog totals kept at 365 / 296 / 69; legacy chapter totals ignored.'});return st}
export const exportState=(st:AppState)=>JSON.stringify({app:'air1',exportedAt:Date.now(),state:st},null,1)
export function parseBackup(text:string):AppState{let o:any;try{o=JSON.parse(text)}catch{throw new Error('Not valid JSON')}
 if(o?.app==='air1'&&o.state)return validateState(o.state);if(Array.isArray(o?.chs))return fromLegacy(o);if(o?.v===1)return validateState(o);throw new Error('Unrecognised backup file')}
