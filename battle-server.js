// Battle Royale rooms. The server owns health, ammo, hits, loot and the safe zone.
const {WebSocketServer}=require('ws');
const G=[{n:'Pistol',d:14,r:30,cd:350,mag:12,rl:1200,c:.06},{n:'Rifle',d:17,r:50,cd:130,mag:30,rl:2000,c:.05},{n:'Shotgun',d:55,r:12,cd:900,mag:6,rl:2500,c:.18},{n:'SMG',d:11,r:25,cd:90,mag:25,rl:1600,c:.07},{n:'Sniper',d:80,r:70,cd:1400,mag:5,rl:2800,c:.015}];
let s=7;const rnd=()=>(s=s*16807%2147483647)/2147483647,at=()=>rnd()*104-52;
const houses=[],trees=[];
for(const[x,z]of[[-30,-28],[28,-30],[-32,26],[30,30],[0,0],[2,-38],[-4,36],[40,0],[-42,-2]])houses.push([x,z,6+rnd()*4|0,6+rnd()*4|0]);
const blocked=(x,z,pad=.5)=>Math.abs(x)>58||Math.abs(z)>58||houses.some(([a,b,w,d])=>Math.abs(x-a)<w/2+pad&&Math.abs(z-b)<d/2+pad);
while(trees.length<90){const x=at(),z=at();if(!blocked(x,z,2))trees.push([x,z])}
const rooms=new Map(),send=(p,o)=>p.ws&&p.ws.readyState===1&&p.ws.send(JSON.stringify(o));
const all=(R,o)=>R.list.forEach(p=>send(p,o));
const lobby=R=>all(R,{t:'lobby',code:R.code,n:R.list.filter(p=>!p.bot).length,host:R.list[0].id});
const free=()=>{let x,z;do{x=at();z=at()}while(blocked(x,z,1));return[x,z]};
function move(p,x,z){if(!blocked(x,p.z))p.x=x;if(!blocked(p.x,z))p.z=z}
function sight(a,b){const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z));for(let i=1;i<n;i++){const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n;if(blocked(x,z,0))return false}return true}
function fire(R,p,now,aim){const g=G[p.w];if(p.h<=0||now<p.next||now<p.reload)return;if(!p.ammo[p.w])return reload(p,now);p.ammo[p.w]--;p.next=now+g.cd-30;
let best=null,bd=g.r;const shotA=p.a+(Math.random()-.5)*g.c*(aim?.4:1)*(p.moving&&now-p.moved<200?2.5:1);for(const o of R.list){if(o===p||o.h<=0)continue;const d=Math.hypot(o.x-p.x,o.z-p.z);let a=Math.atan2(o.x-p.x,o.z-p.z)-shotA;a=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));
if(d<bd&&a<g.c+(o.crouch?.3:.5)/d&&sight(p,o)){best=o;bd=d}}
all(R,{t:'shot',id:p.id,w:p.w,hit:best&&best.id});if(best)hurt(R,best,g.d,p)}
function reload(p,now){const g=G[p.w];if(now<p.reload||p.ammo[p.w]===g.mag)return;p.reload=now+g.rl;p.rw=p.w}
function hurt(R,o,dmg,by){const soak=Math.min(o.armor,dmg*.5);o.armor-=soak;o.h=Math.max(0,o.h-(dmg-soak));
if(o.h===0){if(by)by.kills++;all(R,{t:'kill',who:o.name,by:by?by.name:'the zone'})}}
function start(R,bots){clearTimeout(R.auto);R.list=R.list.filter(p=>!p.bot);for(let i=1;i<=bots;i++)R.list.push({id:-i,name:'BOT '+i,bot:true,ws:null});
for(const p of R.list){const[x,z]=free();Object.assign(p,{x,z,a:0,h:100,armor:0,w:0,own:[0],ammo:G.map(g=>g.mag),moving:false,next:0,reload:0,rw:-1,kills:0,crouch:false,moved:Date.now()})}
R.loot=[];for(let i=0;i<60;i++){const[x,z]=free();R.loot.push({i,x,z,k:['rifle','shotgun','smg','sniper','med','armor'][i%6]})}
R.on=true;R.t0=Date.now();R.zone=80;all(R,{t:'start',houses,trees,guns:G.map(g=>g.n),loot:R.loot})}
function tick(R){const now=Date.now(),sec=(now-R.t0)/1000;R.zone=Math.max(6,80-Math.max(0,sec-20)*.4);
for(const p of R.list){if(p.h<=0)continue;
if(p.reload&&now>=p.reload){p.ammo[p.rw]=G[p.rw].mag;p.reload=0}
if(p.bot){const foes=R.list.filter(o=>o!==p&&o.h>0);if(!foes.length)continue;const o=foes.reduce((m,v)=>Math.hypot(v.x-p.x,v.z-p.z)<Math.hypot(m.x-p.x,m.z-p.z)?v:m),d=Math.hypot(o.x-p.x,o.z-p.z),see=d<22&&sight(p,o);
const out=Math.hypot(p.x,p.z)>R.zone-3;const tx=out?0:o.x,tz=out?0:o.z,a=Math.atan2(tx-p.x,tz-p.z)+(see?0:Math.sin(sec+p.id)*.9);
if(!see||d>10||out)move(p,p.x+Math.sin(a)*.3,p.z+Math.cos(a)*.3);p.a=see?Math.atan2(o.x-p.x,o.z-p.z)+(Math.random()-.5)*.2:a;
if(see&&now>p.next+700)fire(R,p,now)}
else{const i=R.loot.findIndex(l=>Math.hypot(l.x-p.x,l.z-p.z)<1.2);if(i>=0){const l=R.loot[i],w={rifle:1,shotgun:2,smg:3,sniper:4}[l.k]||0;
if(w){if(!p.own.includes(w))p.own.push(w);p.ammo[w]=G[w].mag}else if(l.k==='med'){if(p.h>=100)continue;p.h=Math.min(100,p.h+40)}else p.armor=60;
R.loot.splice(i,1);all(R,{t:'taken',i:l.i})}}
if(Math.hypot(p.x,p.z)>R.zone)hurt(R,p,.3+sec/600,null)}
const humans=R.list.filter(p=>!p.bot&&p.h>0),alive=R.list.filter(p=>p.h>0);
all(R,{t:'state',zone:R.zone,time:sec|0,alive:alive.length,p:R.list.map(p=>({id:p.id,name:p.name,x:p.x,z:p.z,a:p.a,h:Math.ceil(p.h),armor:Math.round(p.armor),w:p.w,own:p.own,s:p.skin|0,ammo:p.ammo[p.w],rl:now<p.reload,k:p.kills,c:p.crouch}))});
if(alive.length<=1||!humans.length){R.on=false;all(R,{t:'over',winner:alive[0]?alive[0].id:null});lobby(R)}}
let next=1;
const wss=new WebSocketServer({noServer:true,maxPayload:512});
wss.on('connection',ws=>{let R,me;ws.on('error',()=>{});
ws.on('message',raw=>{let m;try{m=JSON.parse(raw)}catch(e){return}if(!m)return;const now=Date.now();
if(!R){let room;
if(m.t==='back'){for(const r of rooms.values()){const p=r.list.find(p=>p.token&&p.token===m.token&&!p.ws);if(p){R=r;me=p;p.ws=ws;clearTimeout(p.drop);send(p,{t:'you',id:p.id,token:p.token});if(r.on)send(p,{t:'start',houses,trees,guns:G.map(g=>g.n),loot:r.loot});else lobby(r)}}return}
if(m.t==='create'){let code;do code=String(1000+Math.random()*9000|0);while(rooms.has(code));room={code,list:[],on:false};rooms.set(code,room)}
else if(m.t==='join'){room=rooms.get(String(m.code));if(!room||room.on||room.list.filter(p=>!p.bot).length>=10)return send({ws},{t:'error',msg:!room?'Room not found':room.on?'Match already started':'Room is full'})}
else return;
R=room;R.list=R.list.filter(p=>!p.bot);me={id:next++,ws,token:Math.random().toString(36).slice(2)+next};me.name='Player '+me.id;me.skin=Number.isInteger(m.skin)&&m.skin>=0&&m.skin<=8?m.skin:0;R.list.push(me);send(me,{t:'you',id:me.id,token:me.token});lobby(R);
clearTimeout(R.auto);if(R.list.length===1)R.auto=setTimeout(()=>{if(!room.on&&room.list.length===1&&room.list[0].ws)start(room,7)},30000);return}
if(m.t==='start'&&!R.on&&me===R.list[0]){const humans=R.list.filter(p=>!p.bot).length,bots=Math.max(0,Math.min(9,m.bots|0));if(humans+bots>1)start(R,bots);return}
if(!R.on||me.h<=0)return;
if(m.t==='move'&&[m.x,m.z,m.a].every(Number.isFinite)){const dt=Math.min(.3,(now-me.moved)/1000);me.moved=now;const d=Math.hypot(m.x-me.x,m.z-me.z),k=d?Math.min(1,(9*dt+.3)/d):0;me.moving=d>.15;move(me,me.x+(m.x-me.x)*k,me.z+(m.z-me.z)*k);me.a=m.a;me.crouch=!!m.c}
else if(m.t==='fire')fire(R,me,now,m.aim===true);else if(m.t==='reload')reload(me,now);
else if(m.t==='weapon'&&me.own.includes(m.w)){me.w=m.w;me.reload=0}});
ws.on('close',()=>{if(!R||me.ws!==ws)return;me.ws=null;me.drop=setTimeout(()=>{R.list=R.list.filter(p=>p!==me);if(!R.list.some(p=>!p.bot))rooms.delete(R.code);else if(!R.on)lobby(R)},20000)})});
setInterval(()=>rooms.forEach(R=>R.on&&tick(R)),66);
module.exports=wss;
