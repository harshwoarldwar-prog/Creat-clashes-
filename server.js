const http=require('http'),fs=require('fs'),{WebSocketServer}=require('ws');
const br=require('./battle-server');
const srv=http.createServer((q,r)=>{const f={'/br':'br.html','/hero':'hero.html','/hero.js':'hero.js','/map.js':'map.js','/island.js':'island.js'}[q.url.split('?')[0]]||'index.html';r.writeHead(200,{'Content-Type':(f.endsWith('.js')?'text/javascript':'text/html')+'; charset=utf-8'});fs.createReadStream(__dirname+'/'+f).pipe(r)});
const wss=new WebSocketServer({noServer:true,maxPayload:1024});
srv.on('upgrade',(q,sock,head)=>{const w=q.url==='/br'?br:wss;w.handleUpgrade(q,sock,head,c=>w.emit('connection',c,q))});
const M=['111111111111','100000000001','100200000001','100200003301','100000000001','100003300001','100003300001','100000000001','103300002001','100000002001','100000000001','111111111111'];
const rooms=new Map(),SPAWN=[[[1.5,1.5],[2.5,1.5],[1.5,2.5],[3.5,1.5]],[[10.5,10.5],[9.5,10.5],[10.5,9.5],[8.5,10.5]]];
const send=(ws,o)=>ws.readyState===1&&ws.send(JSON.stringify(o));
const all=(R,o)=>R.players.forEach(p=>send(p.ws,o));
const list=R=>R.players.map(p=>({id:p.id,team:p.team,x:p.x,y:p.y,a:p.a,j:p.j,h:p.h}));
const lobby=R=>all(R,{t:'room',code:R.code,n:R.players.length,host:R.players[0].id});
function newRound(R){R.busy=false;const n=[0,0];R.players.forEach(p=>{const[x,y]=SPAWN[p.team][n[p.team]++];Object.assign(p,{x,y,a:p.team?3.93:.78,j:0,h:100,last:0})});all(R,{t:'round',players:list(R),score:R.score})}
function check(R){if(!R.playing||R.busy)return;const up=t=>R.players.some(p=>p.team===t&&p.h>0);if(up(0)&&up(1))return;
R.score[up(0)?0:1]++;R.busy=true;
if(R.score[0]+R.score[1]>=5||!R.players.some(p=>p.team===0)||!R.players.some(p=>p.team===1)){R.playing=false;all(R,{t:'over',score:R.score});lobby(R)}
else{all(R,{t:'score',score:R.score});R.timer=setTimeout(()=>newRound(R),2000)}}
function clear(a,b){const n=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)*12);for(let i=1;i<n;i++)if(M[(a.y+(b.y-a.y)*i/n)|0][(a.x+(b.x-a.x)*i/n)|0]!=='0')return false;return true}
let nextId=1;
wss.on('connection',ws=>{let R=null,me=null;ws.alive=true;ws.on('pong',()=>ws.alive=true);
ws.on('error',()=>{});
ws.on('message',raw=>{let m;try{m=JSON.parse(raw)}catch(e){return}if(!m)return;
if((m.t==='create'||m.t==='join')&&!R){let room;
if(m.t==='create'){let code;do code=String(1000+Math.random()*9000|0);while(rooms.has(code));room={code,players:[],playing:false,score:[0,0]};rooms.set(code,room)}
else{room=rooms.get(String(m.code));if(!room||room.playing||room.players.length>=8)return send(ws,{t:'error',msg:!room?'Room not found':room.playing?'Match already running':'Room is full'})}
R=room;const t0=R.players.filter(p=>p.team===0).length;me={ws,id:nextId++,team:t0<=R.players.length-t0?0:1,x:1.5,y:1.5,a:0,j:0,h:100,last:0};R.players.push(me);send(ws,{t:'you',id:me.id});lobby(R);return}
if(!R)return;
if(m.t==='start'&&me===R.players[0]&&!R.playing&&R.players.length>1&&new Set(R.players.map(p=>p.team)).size===2){R.playing=true;R.score=[0,0];newRound(R)}
else if(m.t==='pos'&&R.playing&&!R.busy&&me.h>0){if([m.x,m.y,m.a,m.j].every(Number.isFinite)&&m.x>1&&m.x<11&&m.y>1&&m.y<11)Object.assign(me,{x:m.x,y:m.y,a:m.a,j:m.j})}
else if(m.t==='hit'&&R.playing&&!R.busy&&me.h>0){const o=R.players.find(p=>p.id===m.id),now=Date.now(),g=m.g===1?1:0;
if(!o||o.team===me.team||o.h<=0||now-me.last<(g?800:250)||!clear(me,o))return;me.last=now;
o.h-=g?55*Math.min(1,3/Math.hypot(o.x-me.x,o.y-me.y)):20;all(R,{t:'hp',id:o.id,h:Math.max(0,Math.round(o.h))});check(R)}});
ws.on('close',()=>{if(!R)return;R.players=R.players.filter(p=>p!==me);if(!R.players.length){clearTimeout(R.timer);rooms.delete(R.code);return}all(R,{t:"left",id:me.id});if(R.playing&&new Set(R.players.map(p=>p.team)).size<2){clearTimeout(R.timer);R.playing=R.busy=false;all(R,{t:"over",score:R.score});lobby(R)}else if(R.playing)check(R);else lobby(R)})});
setInterval(()=>rooms.forEach(R=>{if(R.playing&&!R.busy)all(R,{t:'state',players:list(R)})}),50);
setInterval(()=>wss.clients.forEach(ws=>{if(!ws.alive)return ws.terminate();ws.alive=false;ws.ping()}),10000);
srv.listen(process.env.PORT||3000,()=>console.log('Crate Clash server running'));
