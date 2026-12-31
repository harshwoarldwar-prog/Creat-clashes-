// Draws the island in 3D, plus the minimap and ambient sound
function buildIsland(sc){const T=THREE,M=ISLAND,H=M.height,G=new T.Group(),roofs=[];sc.add(G);
const mats={},mat=c=>mats[c]||(mats[c]=new T.MeshLambertMaterial({color:c})),glow=c=>new T.MeshBasicMaterial({color:c}),cube=new T.BoxGeometry(1,1,1);
const box=(x,y,z,w,h,d,m)=>{const o=new T.Mesh(cube,m);o.position.set(x,y,z);o.scale.set(w,h,d);G.add(o);return o};
const land=new T.PlaneGeometry(320,320,96,96);land.rotateX(-Math.PI/2);const p=land.attributes.position,col=[],C=new T.Color();
for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z),h=H(x,z);p.setY(i,r>152?-3:h);
C.set(r>135||z>105?'#e8d59a':h>7?'#8d8a80':Math.hypot(x-90,z+50)<32?'#b9b04f':Math.hypot(x+35,z+45)<28||Math.hypot(x-100,z-65)<34?'#8b948c':Math.hypot(x+95,z+40)<35?'#3f8f45':'#63b84e');col.push(C.r,C.g,C.b)}
land.setAttribute('color',new T.Float32BufferAttribute(col,3));land.computeVertexNormals();G.add(new T.Mesh(land,new T.MeshLambertMaterial({vertexColors:true})));
const water=new T.MeshPhongMaterial({color:'#2a9fd6',shininess:90,transparent:true,opacity:.85});const sea=new T.Mesh(new T.PlaneGeometry(900,900),water);sea.rotation.x=-Math.PI/2;sea.position.y=-.7;G.add(sea);
const flat=(x,z,w,d,m,y)=>box(x,H(x,z)+y,z,w,.08,d,m);
for(let z=-20;z<150;z+=3)if(Math.hypot(M.river(z),z)<150)flat(M.river(z),z,7,3.4,water,.05);
const lake=new T.Mesh(new T.CircleGeometry(13,32),water);lake.rotation.x=-Math.PI/2;lake.position.set(48,H(48,-32)+.1,-32);G.add(lake);
for(const[a,b,c,d]of M.roads){const n=Math.hypot(c-a,d-b)/3|0;for(let i=0;i<=n;i++){const x=a+(c-a)*i/n,z=b+(d-b)*i/n,bridge=Math.abs(x-M.river(z))<4&&z>-22;flat(x,z,4,3.6,mat(bridge?'#8d6e4a':'#6b6b70'),bridge?.14:.09).rotation.y=Math.atan2(c-a,d-b)}}
for(const[x,z,w,d,h,c]of M.boxes)box(x,H(x,z)+h/2,z,w,h,d,mat(c));
for(const[x,z,w,d,h]of M.houses){const y=H(x,z);roofs.push([box(x,y+h+.25,z,w+1,.5,d+1,mat('#a8452f')),x,z,w,d]);
for(let f=2;f<h;f+=2.6)for(const k of[-1,1]){box(x+k*w*.32,y+f,z+d/2+.32,1,1,.05,mat('#26465f'));box(x+w/2*k+k*.32,y+f,z,.05,1,1.2,mat('#26465f'))}
if(h>7){box(x,y+3.4,z+d/2+.8,w*.7,.2,1.2,mat('#ddd'));box(x,y+4,z+d/2+1.4,w*.7,.9,.08,mat('#555'))}}
for(const[x,z,w,d,h,c]of M.signs)box(x,H(x,z)+h,z+(Math.hypot(x-5,z-20)<34?0:0),w,.9,d,glow(c));
for(const[,x,z]of M.places)for(const k of[-6,6]){box(x+k,H(x+k,z)+2,z,.15,4,.15,mat('#333'));box(x+k,H(x+k,z)+4,z,.5,.3,.5,glow('#ffe9a8'))}
const o=new T.Object3D(),many=(list,geo,c,y,sy=1)=>{const m=new T.InstancedMesh(geo,mat(c),list.length);list.forEach(([x,z],i)=>{o.position.set(x,H(x,z)+y,z);o.scale.set(1,sy,1);o.rotation.set(0,i,0);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.frustumCulled=false;G.add(m)};
many(M.trees,new T.CylinderGeometry(.2,.3,1.6,5),'#7a5230',.8);many(M.trees,new T.ConeGeometry(1.4,3.4,7),'#2f7d3c',3);
many(M.palms,new T.CylinderGeometry(.15,.25,4,5),'#9a7748',2);many(M.palms,new T.ConeGeometry(2,.9,7),'#3fae55',4.3);many(M.rocks,new T.DodecahedronGeometry(1.3),'#8a8a86',.6,.7);
const tufts=[];for(let i=0;i<900;i++){const x=Math.sin(i*91.7)*135,z=Math.cos(i*47.3)*135;if(M.roadDist(x,z)>3&&!M.wet(x,z))tufts.push([x,z])}many(tufts,new T.ConeGeometry(.18,.5,4),'#7ccf55',.2);
for(let i=0;i<16;i++){const c=new T.Mesh(new T.SphereGeometry(8,8,6),new T.MeshBasicMaterial({color:'#fff',fog:false,transparent:true,opacity:.75}));c.position.set(Math.sin(i*2.4)*180,55+i%3*6,Math.cos(i*1.7)*180);c.scale.set(2,.45,1);G.add(c)}
return{group:G,hideRoofs:(x,z)=>roofs.forEach(([m,a,b,w,d])=>m.visible=Math.abs(x-a)>w/2||Math.abs(z-b)>d/2)}}
let mapBase,marker=null;
function drawMap(cv,pos,yaw,zone,big){const M=ISLAND,S=600,q=v=>(v+160)*S/320;
if(!mapBase){mapBase=document.createElement('canvas');mapBase.width=mapBase.height=S;const g=mapBase.getContext('2d'),dot=(x,z,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(q(x),q(z),r*S/320,0,7);g.fill()},line=(pts,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();pts.forEach(([x,z],i)=>i?g.lineTo(q(x),q(z)):g.moveTo(q(x),q(z)));g.stroke()};
g.fillStyle='#2a8fc6';g.fillRect(0,0,S,S);dot(0,0,152,'#e8d59a');dot(0,0,135,'#63b84e');for(const[x,z]of M.trees)dot(x,z,1.5,'#2f7d3c');dot(0,-108,26,'#8d8a80');dot(48,-32,13,'#2a9fd6');
const rv=[];for(let z=-22;z<142;z+=4)rv.push([M.river(z),z]);line(rv,13,'#2a9fd6');for(const[a,b,c,d]of M.roads)line([[a,b],[c,d]],6,'#666');g.fillStyle='#3a2f28';for(const[x,z,w,d]of M.boxes)g.fillRect(q(x-w/2),q(z-d/2),w*S/320+1,d*S/320+1);
g.font='bold 17px sans-serif';g.textAlign='center';g.lineWidth=4;for(const[n,x,z]of M.places){g.strokeStyle='#000';g.strokeText(n,q(x),q(z));g.fillStyle='#fff';g.fillText(n,q(x),q(z))}}
const g=cv.getContext('2d'),W=cv.width;g.save();g.scale(W/S,W/S);if(!big)g.setTransform(W/150,0,0,W/150,W/2-q(pos.x)*W/150,W/2-q(pos.z)*W/150);g.drawImage(mapBase,0,0);
if(zone){g.strokeStyle='#d05bff';g.lineWidth=4;g.beginPath();g.arc(q(0),q(0),zone*S/320,0,7);g.stroke()}
if(marker){g.fillStyle='#ff3355';g.fillRect(q(marker.x)-6,q(marker.z)-6,12,12)}
g.translate(q(pos.x),q(pos.z));g.rotate(-yaw);g.fillStyle='#ffd23a';g.strokeStyle='#000';g.lineWidth=2;g.beginPath();g.moveTo(0,11);g.lineTo(7,-8);g.lineTo(-7,-8);g.closePath();g.fill();g.stroke();g.restore()}
function ambience(ac){const b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
const n=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain();n.buffer=b;n.loop=true;f.type='lowpass';f.frequency.value=500;v.gain.value=0;n.connect(f);f.connect(v);v.connect(ac.destination);n.start();
return(x,z)=>{const sea=Math.max(0,(Math.hypot(x,z)-100)/50);v.gain.value=.015+sea*.05*(1+Math.sin(ac.currentTime));if(Math.random()<.004&&!sea){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.frequency.setValueAtTime(2200,t);o.frequency.exponentialRampToValueAtTime(3400,t+.12);g.gain.setValueAtTime(.02,t);g.gain.exponentialRampToValueAtTime(.001,t+.15);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.16)}}}
