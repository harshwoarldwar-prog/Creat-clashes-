// Volt: an original jointed hero built in code (Three.js r128)
const Hero=(()=>{const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z),UP=V(0,1,0);
const ITEMS={outfit:[['Night Ops',0,'#17191f','Epic'],['Crimson',100,'#6e1622','Rare'],['Arctic',150,'#c9d3df','Epic']],
hair:[['Swept',0,0,'Common'],['Crest',80,1,'Rare'],['Buzz',0,2,'Common']],
head:[['None',0,0,'Common'],['Cap',60,1,'Common'],['Neon Visor',120,2,'Epic']],
pack:[['None',0,0,'Common'],['Core Pack',90,1,'Rare']]};
function load(){let d={};try{d=JSON.parse(localStorage.ccHero)||{}}catch(e){}return{coins:d.coins||0,own:d.own||[],look:Object.assign({outfit:0,hair:0,head:0,pack:0},d.look)}}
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
const gun=grp(spine,.1,.3,.34);add(gun,box(.08,.11,.5),dark);add(gun,cyl(.022,.022,.3),armor,0,.02,.4).rotation.x=Math.PI/2;add(gun,box(.05,.18,.08),armor,0,-.12,.08);add(gun,box(.085,.015,.36),glow,0,.04,0);
const flash=add(gun,ball(.08),new T.MeshBasicMaterial({color:'#ffd23a'}),0,.02,.6);flash.visible=false;
const arms=[-1,1].map(k=>({k,up:add(spine,cyl(.08,.065,1),cloth),low:add(spine,cyl(.065,.05,1),cloth),el:add(spine,ball(.067),armor),hand:add(spine,ball(.062),dark),e:V(k*.35,.25,0),h:V(k*.3,0,.1)}));
const place=(m,a,b)=>{const d=b.clone().sub(a);m.scale.y=d.length();m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(UP,d.normalize())};
let phase=0,shootT=0,hurtT=0,time=0;
root.shoot=()=>shootT=.12;root.flinch=()=>hurtT=.25;
root.anim=(t,s={})=>{time+=t;shootT-=t;hurtT-=t;const k=Math.min(1,t*12),sp=s.speed||0,run=Math.min(1,sp/7),air=s.air>.05,cr=s.crouch&&!air;
phase+=sp*t*(sp>6?1.5:2.1);const sw=sp>.3?Math.sin(phase)*(.35+run*.55):0;
legs.forEach((l,i)=>{const w=i?-sw:sw;let a=-w,b=sp>.3?Math.max(0,Math.cos(phase+(i?Math.PI:0)))*(.5+run):0;
if(cr){a=-1.05+a*.5;b=1.7}if(air){a=i?-.3:-.8;b=1.2}l.th.rotation.x+=(a-l.th.rotation.x)*k;l.kn.rotation.x+=(b-l.kn.rotation.x)*k});
const hy=cr?.64:.95+(sp>.3?Math.abs(Math.cos(phase))*.04*run:Math.sin(time*2)*.008);hips.position.y+=(hy-hips.position.y)*k;
const lean=(hurtT>0?-.25:0)+(cr?.3:sp>7.5?.35:run*.12);spine.rotation.x+=(lean-spine.rotation.x)*k;
const gy=s.aim?.46:.3;gun.visible=!s.win;gun.position.y+=(gy-gun.position.y)*k;gun.position.z=.34-(shootT>0?.05:0);gun.rotation.x=s.reload?.5:s.aim||sp>7.5?(sp>7.5&&!s.aim?.35:0):.18;flash.visible=shootT>.07;
arms.forEach(a=>{const right=a.k<0,sh=V(a.k*.28,.54,0);let e,h;
if(s.win){e=V(a.k*.48,right?.75:.5,.05);h=V(a.k*.42,right?1.05+Math.sin(time*6)*.08:.25,.12)}
else{h=V(0,right?-.07:-.02,right?-.08:.22).applyEuler(gun.rotation).add(gun.position);if(s.reload&&!right)h=V(.1,.14+Math.sin(time*9)*.1,.4);e=V(a.k*.38,.28,right?.05:.2)}
a.e.lerp(e,k);a.h.lerp(h,k);place(a.up,sh,a.e);place(a.low,a.e,a.h);a.el.position.copy(a.e);a.hand.position.copy(a.h)})};
root.anim(1);return root}
return{ITEMS,load,save,make}})();
