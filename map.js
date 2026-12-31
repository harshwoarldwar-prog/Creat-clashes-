// The island, shared by server and browser, so collision, 3D view and minimap always match
(()=>{let s=11;const rnd=()=>(s=s*16807%2147483647)/2147483647;
const places=[['Sunhaven City',-85,60],['Crimson Harbor',100,65],['Pinewood Village',-95,-40],['Skyfall Peak',0,-100],['Neon Market',5,20],['Greenfield Farm',90,-50],['Azure Beach',0,122],['Research Base',-35,-45]];
const boxes=[],houses=[],trees=[],palms=[],rocks=[],signs=[];
const roads=[[4,0],[4,1],[4,2],[4,7],[4,6],[7,3],[4,5],[5,1],[2,0],[0,6]].map(([a,b])=>[places[a][1],places[a][2],places[b][1],places[b][2]]);
const height=(x,z)=>[[0,-108,34,13],[60,-100,22,6],[-112,15,20,5],[45,110,16,3]].reduce((h,[a,b,r,t])=>h+t*Math.exp(-((x-a)**2+(z-b)**2)/r/r),0);
const roadDist=(x,z)=>Math.min(...roads.map(([a,b,c,d])=>{const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));return Math.hypot(x-a-u*t,z-b-v*t)}));
const river=z=>48+9*Math.sin(z/25);
const wet=(x,z)=>(z>-22&&Math.abs(x-river(z))<3.5||Math.hypot(x-48,z+32)<13)&&roadDist(x,z)>3.5;
const solid=(x,z,w,d,h,c)=>boxes.push([x,z,w,d,h,c]);
function house(x,z,w,d,h,c){if(roadDist(x,z)<Math.max(w,d)/2+2||wet(x,z))return false;houses.push([x,z,w,d,h]);const t=.6,side=(w-3)/2;
solid(x,z-d/2,w,t,h,c);solid(x-w/2,z,t,d,h,c);solid(x+w/2,z,t,d,h,c);solid(x-(w+3)/4,z+d/2,side,t,h,c);solid(x+(w+3)/4,z+d/2,side,t,h,c);return true}
function town(i,n,r,colors,w,h){const[,px,pz]=places[i];for(let k=0,made=0;k<200&&made<n;k++){const x=px+(rnd()-.5)*r*2,z=pz+(rnd()-.5)*r*2,a=w+rnd()*3,b=w+rnd()*3;
if(houses.some(([u,v,c,d])=>Math.abs(x-u)<(a+c)/2+2.5&&Math.abs(z-v)<(b+d)/2+2.5))continue;if(house(x,z,a,b,h+rnd()*h*.6,colors[made%colors.length]))made++}}
town(0,12,30,['#e9ddc0','#9fc4d8','#e2a477'],7,6);town(1,4,28,['#8b8f96'],10,5);town(2,8,26,['#c9a46b','#b5c99a'],6,3);town(3,3,20,['#b9b3a8'],6,3.5);
town(4,10,24,['#ff5d8f','#35c9c3','#ffb43a','#8f6bff'],6,4);town(5,3,24,['#b8392e'],9,4.5);town(6,5,22,['#d9b778'],5,3);town(7,5,22,['#cfd8dc','#90a4ae'],9,4);
const clear=(x,z,p)=>roadDist(x,z)>p&&!wet(x,z)&&!boxes.some(([a,b,w,d])=>Math.abs(x-a)<w/2+p&&Math.abs(z-b)<d/2+p);
const scatter=(list,n,cx,cz,r,p)=>{for(let k=0,m=0;k<n*6&&m<n;k++){const x=cx+(rnd()-.5)*r*2,z=cz+(rnd()-.5)*r*2;if(Math.hypot(x,z)<142&&clear(x,z,p)){list.push([x,z]);m++}}};
const at=(i,dx,dz)=>[places[i][1]+dx,places[i][2]+dz];
for(let k=0;k<24;k++){const[x,z]=at(1,(k%6)*7-18,(k/6|0)*9-10);if(clear(x,z,2.5))solid(x,z,5,2.4,2.6,['#c0392b','#2e86c1','#d68910','#229954'][k%4])}
for(const dx of[20,30]){const[x,z]=at(1,dx,18);solid(x,z,1.5,1.5,18,'#f1c40f');signs.push([x-5,z,13,.8,18,'#f1c40f'])}
for(let k=0;k<16;k++){const[x,z]=at(5,k*3-24,20);if(clear(x,z,1))solid(x,z,2.4,.3,1,'#8d6e4a')}
for(const i of[0,1,4,7])for(let k=0;k<8;k++){const[x,z]=at(i,rnd()*44-22,rnd()*44-22);if(clear(x,z,1.5))solid(x,z,1.2,1.2,1.2,'#a5743c')}
for(const[x,z,w,d,h,c]of[...boxes])if(Math.hypot(x-5,z-20)<34&&h>3&&w>3)signs.push([x,z+.5,w*.6,.2,h*.7,c]);
scatter(trees,260,-60,-70,70,2);scatter(trees,220,0,0,145,2);scatter(trees,70,-95,-40,35,2);scatter(palms,60,0,125,55,1.5);scatter(palms,50,0,0,145,1.5);scatter(rocks,45,0,-100,45,2);scatter(rocks,45,0,0,145,2);
const grid={},put=(o,x,z,w,d)=>{for(let i=(x-w/2-1)/10|0;i<=((x+w/2+1)/10|0);i++)for(let j=(z-d/2-1)/10|0;j<=((z+d/2+1)/10|0);j++)(grid[i+','+j]=grid[i+','+j]||[]).push(o)};
boxes.forEach(([x,z,w,d])=>put([x,z,w,d],x,z,w,d));trees.concat(palms).forEach(([x,z])=>put([x,z,.6,.6],x,z,.6,.6));rocks.forEach(([x,z])=>put([x,z,2,2],x,z,2,2));
const blocked=(x,z,pad=.4)=>Math.hypot(x,z)>148||wet(x,z)||(grid[(x/10|0)+','+(z/10|0)]||[]).some(([a,b,w,d])=>Math.abs(x-a)<w/2+pad&&Math.abs(z-b)<d/2+pad);
const M={places,boxes,houses,trees,palms,rocks,signs,roads,river,height,wet,roadDist,blocked};
if(typeof module!='undefined')module.exports=M;else window.ISLAND=M})();
