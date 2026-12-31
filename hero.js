// Volt: an original jointed hero built in code (Three.js r128)
const Hero=(()=>{const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z),UP=V(0,1,0);
const SKINS=[['Standard',0,'#2a2d35','#2fd8ff','Common'],['Neon Dragon',300,'#0b0d14','#1e90ff','Legendary'],['Inferno Blaze',300,'#2b2420','#ff5a1f','Legendary'],['Frost Phantom',200,'#9fd4ee','#eaffff','Epic'],['Golden Emperor',500,'#c99a2e','#fff0a8','Legendary'],['Cyber Samurai',250,'#1a0f2b','#c63bff','Epic'],['Emerald Venom',200,'#0c3a27','#39ff88','Epic'],['Galaxy Rift',350,'#241a5c','#9d7bff','Legendary'],['Shadow Reaper',150,'#101012','#c1121f','Rare']];
const cache={};function paint(n){if(cache[n]!==undefined)return cache[n];if(typeof document=='undefined'||!n)return cache[n]=null;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),[,,base,acc]=SKINS[n];x.fillStyle=base;x.fillRect(0,0,128,128);x.strokeStyle=x.fillStyle=acc;x.lineWidth=3;let r=n*97;const R=()=>(r=(r*137+29)%1009)/1009;
for(let i=0;i<40;i++){const a=R()*128,b=R()*128;x.beginPath();
if(n==1){x.arc(i%8*18,(i/8|0)*16+20,10,0,3.14)}else if(n==2){x.moveTo(a,128);x.quadraticCurveTo(a+20,100-b/3,a+4,128-b)}else if(n==3){for(let k=0;k<3;k++){x.moveTo(a-6,b+k*4-4);x.lineTo(a+6,b-k*4+4)}}else if(n==4){x.arc(a,b,9,0,5)}else if(n==5){x.moveTo(a,b);x.lineTo(a+22,b);x.lineTo(a+32,b+10)}else if(n==6){x.arc(a,b,2+R()*7,0,7);x.fill()}else if(n==7){x.arc(a,b,R()*2,0,7);x.fill()}else if(i<7){x.moveTo(a,b);x.lineTo(a+30,b-22)}x.stroke()}
const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return cache[n]=t}
// length, height, barrel, magazine, front grip z
const GUNS=[[.2,.09,.08,.1,0],[.5,.11,.3,.18,.22],[.45,.13,.32,.05,.26],[.3,.13,.1,.28,.14],[.6,.09,.55,.1,.25]];
function gunModel(w,n){const g=new T.Group(),[len,h,bar,mag,fore]=GUNS[w],[,,base,acc]=SKINS[n],map=paint(n);
const body=new T.MeshStandardMaterial({color:map?'#fff':base,map,roughness:n==4?.25:.45,metalness:n==4?.8:.4}),steel=new T.MeshStandardMaterial({color:'#30343d',roughness:.35,metalness:.7}),lit=new T.MeshBasicMaterial({color:acc});
const add=(geo,m,y,z)=>{const o=new T.Mesh(geo,m);o.position.set(0,y,z);g.add(o);return o},box=(a,b,c)=>new T.BoxGeometry(a,b,c),tube=(r,l,y,z,m=steel)=>add(new T.CylinderGeometry(r,r,l,12),m,y,z).rotation.x=Math.PI/2;
add(box(.08,h,len),body,0,0);add(box(.084,.014,len*.8),lit,.01,0);add(box(.06,.13,.07),steel,-h,-.07).rotation.x=-.3;
tube(w==2?.032:.022,bar,.02,len/2+bar/2);add(box(.052,mag,.07),w==0?steel:body,-h/2-mag/2,w==0?-.07:.07).rotation.x=w==1?.3:0;
if(w==1||w==4)add(box(.07,h*.9,.2),body,-.02,-len/2-.09);
if(w==2){tube(.03,bar,-.035,len/2+bar/2);add(box(.09,.07,.14),body,-.035,len/2+.1)}
if(w==3)tube(.04,.12,.02,len/2+.06,body);
if(w==4){tube(.038,.28,h/2+.06,0);add(box(.02,.06,.03),steel,h/2+.02,0);tube(.033,.015,h/2+.06,.145,lit)}
if(n==1){const horn=add(new T.ConeGeometry(.03,.1,6),lit,h/2+.03,len/2-.04);horn.rotation.x=-.8}
const flash=add(new T.SphereGeometry(.07,8,6),new T.MeshBasicMaterial({color:'#ffd23a'}),.02,len/2+bar+.05);flash.visible=false;
return{g,flash,fore,pulse:time=>{if(n==2){lit.color.setHSL(.04+Math.sin(time*5)*.03,1,.5+Math.sin(time*9)*.12);if(map)map.offset.y=time*.15}}}}
const ITEMS={skin:SKINS.map((k,i)=>[k[0],k[1],i,k[4]]),outfit:[['Night Ops',0,'#17191f','Epic'],['Crimson',100,'#6e1622','Rare'],['Arctic',150,'#c9d3df','Epic']],
hair:[['Swept',0,0,'Common'],['Crest',80,1,'Rare'],['Buzz',0,2,'Common']],
head:[['None',0,0,'Common'],['Cap',60,1,'Common'],['Neon Visor',120,2,'Epic']],
pack:[['None',0,0,'Common'],['Core Pack',90,1,'Rare']]};
function load(){let d={};try{d=JSON.parse(localStorage.ccHero)||{}}catch(e){}return{coins:d.coins||0,own:d.own||[],look:Object.assign({outfit:0,hair:0,head:0,pack:0,skin:0},d.look)}}
const save=d=>{try{localStorage.ccHero=JSON.stringify(d)}catch(e){}};
function make(look,glowColor='#2fd8ff'){
const std=(c,r=.75,m=.1)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const cloth=std(ITEMS.outfit[look.outfit][2]),armor=std('#3a404c',.35,.6),skin=std('#c48a64',.6),dark=std('#0d0e12',.5,.3),hairM=std('#141019',.9),glow=new T.MeshBasicMaterial({color:glowColor});
const add=(par,g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);par.add(o);return o};
const box=(w,h,d)=>new T.BoxGeometry(w,h,d),cyl=(a,b,h)=>new T.CylinderGeometry(a,b,h,10),ball=r=>new T.SphereGeometry(r,14,10),grp=(par,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);par.add(g);return g};
const root=new T.Group(),hips=grp(root,0,.95,0),spine=grp(hips,0,.05,0);
add(root,new T.CircleGeometry(.45,20),new T.MeshBasicMaterial({color:'#000',transparent:true,opacity:.3}),0,.03,0).rotation.x=-Math.PI/2;
add(hips,box(.4,.16,.25),cloth);add(hips,box(.42,.06,.27),dark,0,.07,0);add(hips,box(.07,.04,.02),glow,0,.07,.14);
add(spine,cyl(.26,.19,.55),cloth,0,.35,0).scale.z=.65;
add(spine,box(.34,.26,.08),armor,0,.42,.14);add(spine,box(.03,.3,.02),glow,0,.36,.19);
for(const k of[-1,1]){add(spine,box(.1,.02,.02),glow,k*.1,.5,.19);add(spine,ball(.11),armor,k*.27,.56,0);add(spine,box(.16,.12,.05),cloth,k*.1,.65,.08).rotation.z=k*.4}
if(look.pack){add(spine,box(.34,.42,.17),armor,0,.38,-.24);add(spine,box(.06,.26,.02),glow,0,.38,-.335)}
const head=grp(spine,0,.66,0);add(head,cyl(.065,.075,.1),skin,0,.02,0);add(head,ball(.15),skin,0,.18,0).scale.set(.95,1.1,1);
for(const k of[-1,1]){add(head,ball(.018),dark,k*.05,.2,.14);add(head,box(.06,.014,.02),hairM,k*.05,.235,.14).rotation.z=k*.12}
add(head,box(.06,.012,.01),dark,0,.11,.145);
add(head,new T.SphereGeometry(.162,16,8,0,7,0,Math.PI/(look.hair==2?2.8:2.4)),hairM,0,.2,-.008);
if(look.hair<2)for(let i=0;i<5;i++){const c=add(head,new T.ConeGeometry(.05,look.hair?.17:.12,8),hairM,look.hair?0:-.09+i*.045,.35-(look.hair?Math.abs(i-2)*.015:0),look.hair?.08-i*.045:.05);c.rotation.x=look.hair?0:.7}
if(look.head==1){add(head,cyl(.16,.165,.08),armor,0,.31,0);add(head,box(.18,.02,.13),armor,0,.28,.18)}
if(look.head==2)add(head,box(.24,.05,.04),glow,0,.2,.15);
const legs=[-1,1].map(k=>{const th=grp(hips,k*.12,-.04,0);add(th,cyl(.11,.085,.44),cloth,0,-.22,0);add(th,box(.07,.14,.14),dark,k*.1,-.24,0);
const kn=grp(th,0,-.44,0);add(kn,cyl(.085,.065,.4),cloth,0,-.2,0);add(kn,box(.13,.1,.05),armor,0,-.02,.08);add(kn,box(.15,.15,.28),dark,0,-.4,.04);add(kn,box(.155,.02,.285),glow,0,-.455,.04);return{th,kn}});
const gun=grp(spine,.1,.3,.34);let flash,model,info,key='';
root.gun=(w=1,skin=look.skin|0)=>{if(key===w+':'+skin)return;key=w+':'+skin;if(model)gun.remove(model);info=gunModel(w,skin);model=info.g;flash=info.flash;gun.add(model)};root.gun(1);
const arms=[-1,1].map(k=>({k,up:add(spine,cyl(.08,.065,1),cloth),low:add(spine,cyl(.065,.05,1),cloth),el:add(spine,ball(.067),armor),hand:add(spine,ball(.062),dark),e:V(k*.35,.25,0),h:V(k*.3,0,.1)}));
const place=(m,a,b)=>{const d=b.clone().sub(a);m.scale.y=d.length();m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(UP,d.normalize())};
let phase=0,shootT=0,hurtT=0,time=0;
root.shoot=()=>shootT=.12;root.flinch=()=>hurtT=.25;
root.anim=(t,s={})=>{time+=t;shootT-=t;info.pulse(time);hurtT-=t;const k=Math.min(1,t*12),sp=s.speed||0,run=Math.min(1,sp/7),air=s.air>.05,cr=s.crouch&&!air;
phase+=sp*t*(sp>6?1.5:2.1);const sw=sp>.3?Math.sin(phase)*(.35+run*.55):0;
legs.forEach((l,i)=>{const w=i?-sw:sw;let a=-w,b=sp>.3?Math.max(0,Math.cos(phase+(i?Math.PI:0)))*(.5+run):0;
if(cr){a=-1.05+a*.5;b=1.7}if(air){a=i?-.3:-.8;b=1.2}l.th.rotation.x+=(a-l.th.rotation.x)*k;l.kn.rotation.x+=(b-l.kn.rotation.x)*k});
const hy=cr?.64:.95+(sp>.3?Math.abs(Math.cos(phase))*.04*run:Math.sin(time*2)*.008);hips.position.y+=(hy-hips.position.y)*k;
const lean=(hurtT>0?-.25:0)+(cr?.3:sp>7.5?.35:run*.12);spine.rotation.x+=(lean-spine.rotation.x)*k;
const gy=s.aim?.46:.3;gun.visible=!s.win;gun.position.y+=(gy-gun.position.y)*k;gun.position.z=.34-(shootT>0?.05:0);gun.rotation.x=s.reload?.5:s.aim||sp>7.5?(sp>7.5&&!s.aim?.35:0):.18;flash.visible=shootT>.07;
arms.forEach(a=>{const right=a.k<0,sh=V(a.k*.28,.54,0);let e,h;
if(s.win){e=V(a.k*.48,right?.75:.5,.05);h=V(a.k*.42,right?1.05+Math.sin(time*6)*.08:.25,.12)}
else{h=V(0,right?-.07:-.02,right?-.08:info.fore).applyEuler(gun.rotation).add(gun.position);if(s.reload&&!right)h=V(.1,.14+Math.sin(time*9)*.1,.4);e=V(a.k*.38,.28,right?.05:.2)}
a.e.lerp(e,k);a.h.lerp(h,k);place(a.up,sh,a.e);place(a.low,a.e,a.h);a.el.position.copy(a.e);a.hand.position.copy(a.h)})};
root.anim(1);return root}
return{ITEMS,load,save,make,gun:gunModel}})();
