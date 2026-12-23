
const $=id=>document.getElementById(id);
const R=new THREE.WebGLRenderer({antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,2));R.setSize(innerWidth,innerHeight);
document.body.prepend(R.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x1a120d);scene.fog=new THREE.Fog(0x1a120d,30,150);
const cam=new THREE.PerspectiveCamera(75,innerWidth/innerHeight,.1,300);cam.rotation.order='YXZ';scene.add(cam);
scene.add(new THREE.HemisphereLight(0xffcf9a,0x2a1a10,.9));
const sun=new THREE.DirectionalLight(0xffb070,.8);sun.position.set(40,80,20);scene.add(sun);
addEventListener('resize',()=>{R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()});

// ground
const gnd=new THREE.Mesh(new THREE.PlaneGeometry(400,400),new THREE.MeshLambertMaterial({color:0x1c1a18}));
gnd.rotation.x=-Math.PI/2;scene.add(gnd);
const gcv=document.createElement('canvas');gcv.width=gcv.height=1024;const gtex=new THREE.CanvasTexture(gcv);
const gpl=new THREE.Mesh(new THREE.PlaneGeometry(216,216),new THREE.MeshLambertMaterial({map:gtex}));gpl.rotation.x=-Math.PI/2;gpl.position.y=.03;scene.add(gpl);
function drawGround(parks){const g=gcv.getContext('2d'),k=1024/216,px=m=>(m+108)*k,R=[-72,-36,0,36,72];
  g.fillStyle='#7d786d';g.fillRect(0,0,1024,1024);
  for(const[i,j]of parks){g.fillStyle='#3c6b3a';g.fillRect(px(36*i+4),px(36*j+4),28*k,28*k)}
  g.fillStyle='#2b2b2e';for(const c of R){g.fillRect(px(c-4),0,8*k,1024);g.fillRect(0,px(c-4),1024,8*k)}
  g.fillStyle='#d9b84a';for(const c of R)for(let t=-106;t<106;t+=6){g.fillRect(px(c)-1,px(t),2,3*k);g.fillRect(px(t),px(c)-1,3*k,2)}
  g.fillStyle='#e8e8e8';for(const a of R)for(const b of R)for(let q=-3;q<=3;q+=1.5){g.fillRect(px(a+q)-1,px(b-6),3,2*k);g.fillRect(px(a-6),px(b+q)-1,2*k,3)}
  gtex.needsUpdate=true}

// voxel city
const S=2,MAXB=12000,key=(x,y,z)=>x+','+y+','+z;
const blocks=new Map(),inst=new THREE.InstancedMesh(new THREE.BoxGeometry(S*.96,S*.96,S*.96),new THREE.MeshLambertMaterial(),MAXB);
inst.frustumCulled=false;scene.add(inst);
const M=new THREE.Matrix4(),ZERO=new THREE.Matrix4().makeScale(0,0,0),C=new THREE.Color();
let nb=0,ladders=[];
const ladMat=new THREE.MeshBasicMaterial({color:0xd9a441}),ladRung=new THREE.InstancedMesh(new THREE.BoxGeometry(.9,.07,.07),ladMat,1200),ladRail=new THREE.InstancedMesh(new THREE.BoxGeometry(.08,1,.08),ladMat,40);
ladRung.frustumCulled=ladRail.frustumCulled=false;scene.add(ladRung);scene.add(ladRail);
function build(sd){
  const rnd=rng(sd);blocks.forEach(b=>{inst.setMatrixAt(b.i,ZERO)});blocks.clear();nb=0;const cand=[];
  const put=(x,y,z,hex)=>{if(nb>=MAXB)return;const k=key(x,y,z);if(blocks.has(k))return;M.makeTranslation((x+.5)*S,(y+.5)*S,(z+.5)*S);inst.setMatrixAt(nb,M);C.setHex(hex).offsetHSL(0,0,(rnd()-.5)*.05);inst.setColorAt(nb,C);blocks.set(k,{i:nb,x,y,z});nb++};
  const pal=[0x8d8f94,0x9c9a92,0x7a4a3a,0xa8654a,0xc2a878,0x6b7684,0x5d6670,0xb7b3a6],pick=()=>pal[(rnd()*pal.length)|0];
  const addLadder=(x0,z0,w,d,h)=>{const sd2=1+((rnd()*3)|0);let cx,cz,nx=0,nz=0,lx,lz;
    if(sd2===1){cx=x0+(w>>1);cz=z0+d;nz=1;lx=(cx+.5)*S;lz=cz*S+.12}
    else if(sd2===2){cx=x0-1;cz=z0+(d>>1);nx=-1;lx=(cx+1)*S-.12;lz=(cz+.5)*S}
    else{cx=x0+w;cz=z0+(d>>1);nx=1;lx=cx*S+.12;lz=(cz+.5)*S}
    cand.push({cx,cz,x:lx,z:lz,nx,nz,h,top:h*S})};
  const tower=(x0,z0,w,d,h,hex)=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(let z=0;z<d;z++){
    const edge=x===0||z===0||x===w-1||z===d-1;if(!edge&&y<h-1)continue;if(y===0&&z===0&&x===(w>>1))continue;
    let c=hex;if(edge&&y>0&&y<h-1&&(y&1)&&((x+z)&1))c=rnd()<.25?0xffd66b:0x1b2a44;put(x0+x,y,z0+z,c)}
    if(h>=5&&rnd()<.5)addLadder(x0,z0,w,d,h)};
  const tree=(x,z)=>{put(x,0,z,0x5a3a1e);put(x,1,z,0x5a3a1e);for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)for(let y=2;y<=3;y++){if(y===3&&dx&&dz)continue;put(x+dx,y,z+dz,rnd()<.5?0x2f7a3a:0x3f9a4a)}};
  const parks=[];
  for(let i=-2;i<=1;i++)for(let j=-2;j<=1;j++){
    const x0=2+18*i,z0=2+18*j,bx=x0+1,bz=z0+1,t=rnd();
    for(const cx of[x0,x0+13])for(const cz of[z0,z0+13]){for(let y=0;y<4;y++)put(cx,y,cz,0x3a3a3a);put(cx,4,cz,0xfff2b0)}
    if(t<.14){parks.push([i,j]);for(let n=0;n<5;n++)tree(bx+1+((rnd()*10)|0),bz+1+((rnd()*10)|0))}
    else if(t<.28)tower(bx,bz,12,12,8+((rnd()*5)|0),pick());
    else for(const ox of[0,7])for(const oz of[0,7]){const w=4+((rnd()*2)|0),d=4+((rnd()*2)|0);tower(bx+ox+((rnd()*(6-w))|0),bz+oz+((rnd()*(6-d))|0),w,d,3+((rnd()*8)|0),pick())}
  }
  for(let n=0;n<70;n++){const r=((rnd()*5)|0)-2,a=((rnd()*130)|0)-65,side=rnd()<.5?-2:1,rc=18*r,col=[0xc0392b,0x2c6fbb,0xe0e0e0,0x222222,0xd4a017][(rnd()*5)|0],az=rnd()<.5;
    if(Math.abs(a-18*Math.round(a/18))<4||(r===0&&Math.abs(a)<8))continue;
    const cx=az?rc+side:a,cz=az?a:rc+side;put(cx,0,cz,col);put(az?cx:cx+1,0,az?cz+1:cz,col)}
  ladders=cand.filter(L=>{for(let y=0;y<L.h;y++)if(blocks.has(key(L.cx,y,L.cz)))return false;return true}).slice(0,10);
  {let nr=0,na=0;const D=new THREE.Object3D();
   for(const L of ladders){const lt=L.nz?[1,0]:[0,1];
     for(const g of[-1,1]){D.position.set(L.x+lt[0]*g*.45,L.top/2+.1,L.z+lt[1]*g*.45);D.rotation.set(0,0,0);D.scale.set(1,L.top+.2,1);D.updateMatrix();ladRail.setMatrixAt(na++,D.matrix)}
     for(let y=.4;y<L.top+.3&&nr<1200;y+=.5){D.position.set(L.x,y,L.z);D.rotation.set(0,L.nz?0:Math.PI/2,0);D.scale.set(1,1,1);D.updateMatrix();ladRung.setMatrixAt(nr++,D.matrix)}}
   ladRung.count=nr;ladRail.count=na;ladRung.instanceMatrix.needsUpdate=ladRail.instanceMatrix.needsUpdate=true}
  inst.instanceMatrix.needsUpdate=true;inst.instanceColor.needsUpdate=true;drawGround(parks);
}

// particles
const PN=4000,pp=new Float32Array(PN*3).fill(-999),pc=new Float32Array(PN*3),pv=new Float32Array(PN*3),pl=new Float32Array(PN);let pi=0;
const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pp,3));pg.setAttribute('color',new THREE.BufferAttribute(pc,3));
const pts=new THREE.Points(pg,new THREE.PointsMaterial({size:.4,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
pts.frustumCulled=false;scene.add(pts);
function spark(x,y,z,ox,oy,oz,col,sp){
  const i=pi++%PN;pp.set([x,y,z],i*3);
  let dx=x-ox+Math.random()-.5,dy=y-oy+Math.random()-.2,dz=z-oz+Math.random()-.5;const l=Math.hypot(dx,dy,dz)||1;
  const s=sp*(.4+Math.random());pv.set([dx/l*s,dy/l*s+2,dz/l*s],i*3);pl[i]=.8+Math.random()*1.2;
  pc.set([col.r,col.g,col.b],i*3);
}

// audio
let ac;function boom(f,t,v){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain();
o.type='sawtooth';o.frequency.setValueAtTime(f,ac.currentTime);o.frequency.exponentialRampToValueAtTime(30,ac.currentTime+t);
g.gain.setValueAtTime(v,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+t);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+t)}catch(e){}}

// rifle model
const gun=new THREE.Group(),metal=new THREE.MeshLambertMaterial({color:0x7a5a30}),dark=new THREE.MeshLambertMaterial({color:0x2a2420});
const glow=new THREE.MeshBasicMaterial({color:0x4df0ff});
const barrel=new THREE.Mesh(new THREE.BoxGeometry(.08,.08,1),dark);barrel.position.z=-.3;gun.add(barrel);
const body=new THREE.Mesh(new THREE.BoxGeometry(.14,.16,.4),metal);body.position.set(0,-.04,.15);gun.add(body);
const rings=[0,1,2,3].map(i=>{const r=new THREE.Mesh(new THREE.BoxGeometry(.16,.16,.05),glow.clone());r.position.z=-.1-i*.2;gun.add(r);return r});
const hand=new THREE.Mesh(new THREE.BoxGeometry(.1,.1,.2),metal);hand.position.set(-.05,-.14,.1);gun.add(hand);
gun.position.set(.28,-.25,-.55);cam.add(gun);
const flashL=new THREE.PointLight(0x4df0ff,0,20);cam.add(flashL);

// state
const P={pos:new THREE.Vector3(0,1.7,0),vy:0,yaw:0,pitch:0,hp:100,en:100,cd:0,score:0};
let enemies=[],wave=1,over=true,locked=false,lockFail=false,look=false,firing=false,dmgCd=0;
const keys={},beams=[];
const eMat=new THREE.MeshLambertMaterial({color:0x2fbf5a,emissive:0x0a3a1a}),eGeo=new THREE.OctahedronGeometry(.9);

const G={sd:(Math.random()*1e9)|0,ep:0,w:1,sc:0,nid:1,vic:0,go:0,t:0,log:[],fx:[],fxn:0,ph:0,cd:0,sb:{},lz:[],lzn:0,em:[],emn:0,mode:0,tk:[0,0],dth:{},win:-1},GOAL=10,joinT=Date.now();
let room=null,hostFlag=true,spec=false,dead=false,seats=1,seat=0,builtSd=null,builtEp=0,lastW=1,sn=0,hn=0,lastSend=0,allies=[],pups=[],bul=[],ovc=0,shd=0,kn=0,lastFx=0,noteT=0,noteS="",exo=null,lastPh=0,lastCd=0,myName="",myKey="me",tabDown=false,lastSb=0,mg=0,lastLz=0,lzReady=0,lastEm=0,emReady=0,myF=-1,used=0,empT=0,prot=0,resT=0,phn=0,kdn=0,pen=0,modePicked=false,lastIns=-1,lzT=0,plKey='',kickShown=0,bombs=[],bombsN=3,bCd=0,bTimer=0,bn=0,jumps=0,prevSp=false,cOff=0;
const picked=new Set(),hitB=new Set(),logSet=new Set(),remotes=new Map(),host=()=>hostFlag;
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.4,'rgba(255,255,255,.35)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
function mergeG(list){let np=0,ni=0;for(const[g]of list){np+=g.attributes.position.count;ni+=g.index.count}
  const P=new Float32Array(np*3),N=new Float32Array(np*3),I=new Uint32Array(ni),nm=new THREE.Matrix3(),v=new THREE.Vector3(),n=new THREE.Vector3();let po=0,io=0;
  for(const[g,m]of list){const c=g.attributes.position.count;nm.getNormalMatrix(m);
    for(let i=0;i<c;i++){v.fromBufferAttribute(g.attributes.position,i).applyMatrix4(m);n.fromBufferAttribute(g.attributes.normal,i).applyMatrix3(nm).normalize();P.set([v.x,v.y,v.z],(po+i)*3);N.set([n.x,n.y,n.z],(po+i)*3)}
    for(let i=0;i<g.index.count;i++)I[io+i]=g.index.array[i]+po;po+=c;io+=g.index.count}
  const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.BufferAttribute(P,3));r.setAttribute('normal',new THREE.BufferAttribute(N,3));r.setIndex(new THREE.BufferAttribute(I,1));return r}
let SG=null;
function spiderGeo(){if(SG)return SG;
  const V=THREE.Vector3,Q=THREE.Quaternion,M4=THREE.Matrix4,I0=new Q(),body=[],lt=[];
  const at=(g,x,y,z,sx,sy,sz)=>[g,new M4().compose(new V(x,y,z),I0,new V(sx||1,sy||1,sz||1))];
  const bar=(a,b,r)=>{const d=b.clone().sub(a),q=new Q().setFromUnitVectors(new V(0,0,1),d.clone().normalize());return[new THREE.BoxGeometry(r,r,1),new M4().compose(a.clone().add(b).multiplyScalar(.5),q,new V(1,1,d.length()))]};
  const sp=new THREE.SphereGeometry(1,8,6);
  body.push(at(sp,0,.25,-.35,.85,.65,.85),at(sp,0,.45,.9,.95,.8,1.15),at(new THREE.BoxGeometry(.9,.55,.5),0,.1,-1),at(new THREE.BoxGeometry(.6,.14,1.5),0,1.05,.3),
    at(new THREE.BoxGeometry(.14,.5,.14),-.22,-.35,-1.3),at(new THREE.BoxGeometry(.14,.5,.14),.22,-.35,-1.3));
  for(let i=0;i<4;i++)for(const s of[-1,1]){const z=-.7+.45*i,k=(i-1.5)*.45,base=new V(s*.5,.2,z),knee=new V(s*1.7,1,z+k),foot=new V(s*2.5,-1.3,z+k*1.9),tip=new V(s*2.6,-1.6,z+k*1.9+.15);
    body.push(bar(base,knee,.2),bar(knee,foot,.15),bar(foot,tip,.09));lt.push(at(new THREE.BoxGeometry(.24,.24,.24),knee.x,knee.y+.1,knee.z))}
  for(const[x,y,z]of[[0,.2,-1.27],[.28,.12,-1.22],[-.28,.12,-1.22],[.15,-.05,-1.27],[-.15,-.05,-1.27]])lt.push(at(new THREE.SphereGeometry(.13,6,5),x,y,z));
  lt.push(at(new THREE.BoxGeometry(.22,.1,.7),0,1.28,.9),at(new THREE.BoxGeometry(.15,.15,.3),.82,.3,-.35),at(new THREE.BoxGeometry(.15,.15,.3),-.82,.3,-.35));
  return SG={body:mergeG(body),lights:mergeG(lt)}}
const bdMat=new THREE.MeshLambertMaterial({color:0x8a8d96,emissive:0x16171b}),hvMat=new THREE.MeshLambertMaterial({color:0x6a3a3a,emissive:0x1d0c0c}),EC=new THREE.Color(0xfff23a),empRings=[];
function droid(type){const H=type===1,sg=spiderGeo(),g=new THREE.Group(),m=new THREE.Group(),base=H?0xff2a2a:0x7dff2a,l=new THREE.Mesh(sg.lights,new THREE.MeshBasicMaterial({color:base}));
  m.add(new THREE.Mesh(sg.body,H?hvMat:bdMat),l);m.scale.setScalar(H?1.5:.75);g.add(m);
  const eye=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:base,transparent:true,opacity:.2,blending:THREE.AdditiveBlending,depthWrite:false}));eye.scale.setScalar(H?8:4.4);g.add(eye);
  let bar=null;if(H){bar=new THREE.Sprite(new THREE.SpriteMaterial({color:0xff2a2a}));bar.scale.set(3,.22,1);bar.position.y=3;g.add(bar)}
  g.userData={eye,lights:l,bar,base};return g}
const hvHp=w=>5+.5*w;
function ring(p){const m=new THREE.Mesh(new THREE.RingGeometry(.9,1,48),new THREE.MeshBasicMaterial({color:0xfff23a,transparent:true,side:THREE.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(p.x,Math.max(.2,p.y-1.5),p.z);scene.add(m);empRings.push({m,t:0})}
function emp(p){enemies.forEach(e=>{if(e.m.position.distanceTo(p)<45){e.emp=8;e.ch=0}});G.em.push([++G.emn,Math.round(p.x),Math.round(p.y),Math.round(p.z)].join(','));if(G.em.length>3)G.em.shift();ring(p);boom(150,.8,.3)}
function mkE(id,x,y,z,sp,type){type=type||0;const m=droid(type);m.position.set(x,y,z);scene.add(m);const hp=type?hvHp(G.w):1,e={id,type,hp,mhp:hp,lhp:hp,emp:0,m,eye:m.userData.eye,ph:Math.random()*9,sp,fc:3+Math.random()*4,sd:Math.random()<.5?1:-1,ch:0,cs:0,los:true,px:x,pz:z,yw:0,aim:new THREE.Vector3(),t:new THREE.Vector3(x,y,z)};enemies.push(e);return e}
function spawnWave(){
  const n=4+G.w*3;
  for(let i=0;i<n;i++){const a=Math.random()*6.283,d=50+Math.random()*30;mkE(G.nid++,Math.cos(a)*d,2+Math.random()*5,Math.sin(a)*d,4+G.w*.6+Math.random()*2)}
  const hv=G.w>=4?(G.w-2)>>1:0;for(let i=0;i<hv;i++){const a=Math.random()*6.283,d=55+Math.random()*20;mkE(G.nid++,Math.cos(a)*d,5+Math.random()*3,Math.sin(a)*d,3+G.w*.25,1)}
}
function newWorld(){
  enemies.forEach(e=>{scene.remove(e.m);if(e.tl)scene.remove(e.tl)});enemies=[];logSet.clear();G.log.length=0;allies.concat(pups,bul).forEach(o=>scene.remove(o.m));allies=[];pups=[];bul=[];G.fx.length=0;G.lz.length=0;G.em.length=0;ovc=shd=mg=0;picked.clear();hitB.clear();if(exo){scene.remove(exo.g);exo=null}
  G.ph=0;G.cd=0;G.sb={};G.tk=[0,0];G.dth={};G.win=-1;used=0;empT=0;prot=0;bombs.forEach(b=>scene.remove(b.m));bombs=[];bombsN=3;bCd=0;bTimer=0;jumps=0;cOff=0;build(G.sd);builtSd=G.sd;builtEp=G.ep;lastW=G.w;
  Object.assign(P,{hp:100,en:100,score:0,vy:0});dead=false;const k=Math.max(seat,0);P.pos.set((k%5)*2.4-4.8,1.7,Math.floor(k/5)*2.4+1);
}
function applyShot(p,q,who,r){
  r=r||5.5;const k=[p.x,p.y,p.z].map(v=>Math.round(v*2)).join(',')+(r===5.5?'':','+r*2);logSet.add(k);G.log.push(k);if(G.log.length>110)G.log.shift();
  atomise(p,r,CY,q,who);
}
function beam(mu,end,col,w){const len=mu.distanceTo(end),bm=new THREE.Mesh(new THREE.BoxGeometry(w||.07,w||.07,1),new THREE.MeshBasicMaterial({color:col||0x9ffaff,transparent:true}));bm.scale.z=len;bm.position.copy(mu).lerp(end,.5);bm.lookAt(end);scene.add(bm);beams.push({m:bm,l:.25})}
const RC=[0x4df0ff,0xff9d3c,0x9dff4d,0xff4dd2,0xb04dff,0xfff04d,0x4d7aff,0xff4d4d,0x4dffb0,0xffffff];
function mkAvatar(i,cc){const g=new THREE.Group(),c=cc!=null?cc:RC[i%10],L=x=>new THREE.MeshLambertMaterial({color:x}),B=x=>new THREE.MeshBasicMaterial({color:x});
  g.add(new THREE.Mesh(new THREE.BoxGeometry(.8,1.1,.5),L(0x8a5a2b)));
  const hd=new THREE.Mesh(new THREE.BoxGeometry(.5,.45,.45),L(0x6e4a2a));hd.position.y=.85;g.add(hd);
  const ey=new THREE.Mesh(new THREE.BoxGeometry(.4,.1,.05),B(c));ey.position.set(0,.88,-.24);g.add(ey);
  const gn=new THREE.Mesh(new THREE.BoxGeometry(.1,.1,1.1),B(c));gn.position.set(.35,.2,-.6);g.add(gn);scene.add(g);return g}
const PC=[0x2dffb0,0xff9a1f,0xa66bff,0xff4dff,0xfff23a],PNM=['HEALTH','OVERCHARGE','SHIELD','PLASMA MINIGUN','EMP BURST'],bGeo=new THREE.SphereGeometry(.3,8,6),bMat=new THREE.MeshBasicMaterial({color:0xff5a3c});
function burst(p,c,n){for(let k=0;k<n;k++)spark(p.x,p.y,p.z,p.x,p.y-.5,p.z,c,14)}
function hurt(n){n=Math.min(+n||0,30);P.hp-=n*(shd>0?.3:1);$('flash').style.opacity=.5;setTimeout(()=>$('flash').style.opacity=0,120);boom(180,.3,.3)}
function syncList(arr,str,mk,upd,rm,skip){const seen=new Set();
  if(typeof str==='string'&&str.length<4000)for(const q of str.split(';').slice(0,60)){const a=q.split(':').map(Number);if(a.length<3||a.some(isNaN)||(skip&&skip.has(a[0])))continue;seen.add(a[0]);let o=arr.find(x=>x.id===a[0]);if(!o)o=mk(a);upd(o,a)}
  return arr.filter(o=>seen.has(o.id)||(rm(o),false))}
function mkBul(id,x,y,z){const m=new THREE.Mesh(bGeo,bMat);m.position.set(x,y,z);scene.add(m);const o={id,m,v:new THREE.Vector3(),life:1,t:new THREE.Vector3(x,y,z)};bul.push(o);return o}
function mkPup(id,type,x,z,y){const g=new THREE.Group(),c=PC[type],sp=new THREE.Mesh(new THREE.OctahedronGeometry(.6),new THREE.MeshBasicMaterial({color:c}));sp.position.y=1.4;if(type===3)sp.scale.setScalar(1.8);g.add(sp);
  const col=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,30,8,1,true),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.25,blending:THREE.AdditiveBlending,depthWrite:false}));col.position.y=15;g.add(col);
  g.position.set(x,y||0,z);scene.add(g);const o={id,type,m:g,sp};pups.push(o);return o}
function mkAlly(a){const l=a[5],g=new THREE.Group(),L=x=>new THREE.MeshLambertMaterial({color:x}),add=(w,h,d,x,y,z,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o)};
  add(1.2,1.8,.9,0,0,0,L(0xd4a24a));add(.7,.6,.6,0,1.3,0,L(0x8a5a2b));add(.5,.1,.05,0,1.35,-.32,new THREE.MeshBasicMaterial({color:0x4df0ff}));
  add(.4,1.2,.4,-.4,-1.4,0,L(0x2a2420));add(.4,1.2,.4,.4,-1.4,0,L(0x2a2420));add(.3,.3,2,.9,.5,-.8,new THREE.MeshBasicMaterial({color:0x4df0ff}));add(.5,.5,.5,-.9,.8,0,L(0xb07a3a));
  g.scale.setScalar(1+.06*l);g.position.set(a[1],a[2],a[3]);scene.add(g);
  const o={id:a[0],m:g,t:new THREE.Vector3(a[1],a[2],a[3]),hp:a[4],lvl:l,fall:a[2]>3?1:0,cd:1,bc:0};allies.push(o);return o}
function dropAlly(l){const a=Math.random()*6.283,d=10+Math.random()*25;mkAlly([G.nid++,Math.cos(a)*d,45,Math.sin(a)*d,80+60*l,l]);if(allies.length>4)scene.remove(allies.shift().m)}
function dropPup(ty){let x=0,z=0;for(let i=0;i<20;i++){const a=Math.random()*6.283,d=5+Math.random()*28;x=Math.cos(a)*d;z=Math.sin(a)*d;if(!solid(x,1,z)&&!solid(x,3,z))break}
  mkPup(G.nid++,ty!=null?ty:[0,1,2,4][(Math.random()*4)|0],x,z);if(pups.length>6)scene.remove(pups.shift().m)}
function buildExo(){
  const g=new THREE.Group(),M=new THREE.MeshLambertMaterial({color:0x8a8f96}),Br=new THREE.MeshLambertMaterial({color:0xb07a3a}),D=new THREE.MeshLambertMaterial({color:0x2a2420}),E=new THREE.MeshBasicMaterial({color:0x4df0ff});
  const bx=(w,h,d,x,y,z,m,rz)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);if(rz)o.rotation.z=rz;g.add(o)};
  for(const s of[-1,1]){bx(1.2,.6,2,s*1.3,.3,.3,D);bx(.5,2.8,.5,s*1.3,2,0,M);bx(.2,2.6,.2,s*1.3,2,.5,Br);bx(.7,2,.7,s*1.3,4.4,0,M);bx(1,1,1,s*2.1,9.3,0,Br);bx(.6,2.2,.6,s*2.7,10.6,0,M,-s*.45);bx(.5,2.2,.5,s*3.3,12.4,0,Br,-s*.15);bx(.8,.8,.8,s*3.4,13.7,0,E)}
  bx(3,.8,1.3,0,5.8,0,M);bx(.5,2.4,.5,0,7.4,0,D);for(let i=0;i<4;i++)bx(2.6-i*.1,.16,1.5,0,6.6+i*.6,0,Br);bx(4.4,.5,.8,0,9.3,0,M);bx(.4,.6,.4,0,9.6,0,D);bx(1,1,1,0,10.3,0,M);bx(.8,.18,.1,0,10.35,.52,E);
  const core=new THREE.Mesh(new THREE.SphereGeometry(.55,12,10),E);core.position.set(0,7.6,.5);g.add(core);
  const L=new THREE.PointLight(0x4df0ff,3,40);L.position.set(0,7.6,1.5);g.add(L);
  const ar=new THREE.LineSegments(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0x9ffaff}));ar.geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(8*6*6),3));ar.frustumCulled=false;g.add(ar);
  g.position.set(0,0,-10);scene.add(g);atomise(new THREE.Vector3(0,4,-10),9,CY,true);
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);exo={g,L,core,ar,pts:[V(0,7.6,.5),V(3.4,13.7,0),V(-3.4,13.7,0),V(1.3,.5,.3),V(-1.3,.5,.3),V(0,10.3,.5),V(2.1,9.3,0),V(-2.1,9.3,0)]}}
function animFx(dt,now){
  updBombs(dt);
  for(let i=empRings.length-1;i>=0;i--){const r=empRings[i];r.t+=dt;r.m.scale.setScalar(1+r.t*70);r.m.material.opacity=Math.max(0,1-r.t/.7);if(r.t>.7){scene.remove(r.m);empRings.splice(i,1)}}
  pups.forEach(p=>p.sp.rotation.y+=dt*2.5);
  if(!hostFlag){allies.forEach(a=>a.m.position.lerp(a.t,Math.min(1,dt*10)));bul.forEach(b=>b.m.position.lerp(b.t,Math.min(1,dt*15)))}
  if(G.vic&&!exo)buildExo();else if(!G.vic&&exo){scene.remove(exo.g);exo=null}
  if(!exo)return;const tt=now/1000,pos=exo.ar.geometry.attributes.position.array,f=exo.pts[0];let i=0;
  exo.g.rotation.y=Math.sin(tt*.6)*.35;exo.L.intensity=2+Math.random()*4;exo.core.scale.setScalar(1+.15*Math.sin(tt*6));
  for(let a=0;a<8;a++){const e=exo.pts[1+((Math.random()*7)|0)];let px=f.x,py=f.y,pz=f.z;
    for(let k=1;k<=6;k++){const u=k/6,j=k<6?1.2:0,nx=f.x+(e.x-f.x)*u+(Math.random()-.5)*j,ny=f.y+(e.y-f.y)*u+(Math.random()-.5)*j,nz=f.z+(e.z-f.z)*u+(Math.random()-.5)*j;pos.set([px,py,pz,nx,ny,nz],i);i+=6;px=nx;py=ny;pz=nz}}
  exo.ar.geometry.attributes.position.needsUpdate=true;
  for(let k=0;k<6;k++){const p=exo.g.localToWorld(exo.pts[(Math.random()*8)|0].clone());spark(p.x,p.y,p.z,p.x,p.y-1,p.z,Math.random()<.5?CY:new THREE.Color(0xffffff),9)}
}
const ON_CLAUDE=/claude/i.test(location.hostname)&&typeof claude!=='undefined';
const cleanName=v=>{const n=String(v==null?'':v).replace(/[^A-Za-z]/g,'').slice(0,12);return n&&!BAD.test(n)&&!BADX.test(n)?n:'UNIT'},nmEl=$('nm');
function setTag(a){if(!a.tag){a.tag=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthTest:false}));a.tag.scale.set(3.2,.8,1);a.tag.position.y=1.6;a.tag.renderOrder=999;a.g.add(a.tag)}
  const cv=document.createElement('canvas');cv.width=256;cv.height=64;const g=cv.getContext('2d'),col='#'+('000000'+(a.cc!=null?a.cc:RC[a.ci%10]).toString(16)).slice(-6);
  g.fillStyle='rgba(18,14,11,.75)';g.fillRect(0,0,256,64);g.strokeStyle=col;g.lineWidth=3;g.strokeRect(2,2,252,60);g.fillStyle=col;g.font='bold 34px Courier New';g.textAlign='center';g.textBaseline='middle';g.fillText(a.name,128,34);
  if(a.tag.material.map)a.tag.material.map.dispose();a.tag.material.map=new THREE.CanvasTexture(cv);a.tag.material.needsUpdate=true}
function nameErr(){const v=nmEl.value.trim();if(!v)return 'ENTER A CALLSIGN';if(!/^[A-Za-z]+$/.test(v))return 'LETTERS ONLY - NO NUMBERS, SPACES OR SYMBOLS';if(v.length<2)return 'AT LEAST 2 LETTERS';if(v.length>12)return 'MAX 12 LETTERS';if(BAD.test(v)||BADX.test(v))return 'PLEASE CHOOSE A DIFFERENT NAME';
  if(room&&room.peers().some(p=>!p.sameTab&&cleanName(p.presence.n).toLowerCase()===v.toLowerCase()))return 'NAME ALREADY TAKEN IN THIS ROOM';if(G.mode===1&&myF<0)return 'CHOOSE A FACTION FOR PVP';return ''}
try{nmEl.value=cleanName(localStorage.getItem('agname')).replace(/^UNIT$/,'')}catch(e){}
nmEl.addEventListener('input',()=>{const v=nmEl.value,c=v.replace(/[^A-Za-z]/g,'');if(c!==v){nmEl.value=c;$('ne').textContent='LETTERS ONLY - NO NUMBERS, SPACES OR SYMBOLS'}else $('ne').textContent=''});
nmEl.addEventListener('click',e=>e.stopPropagation());
nmEl.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')engage(false)});
function renderSB(){const pv=G.mode===1,rows=[{n:myName||'YOU',k:k6(myKey),f:myF,d:dead,me:1}];
  remotes.forEach((a,id)=>rows.push({n:a.name||'UNIT',k:k6(id),f:a.f,d:a.hp<=0}));
  rows.forEach(r=>{r.s=G.sb[r.k]||0;r.x=G.dth[r.k]||0});rows.sort((a,b)=>b.s-a.s);
  const hdr=pv?'<span style="color:#ff4dff">LEGION '+num(G.tk[0])+'</span> &nbsp; <span style="color:#fff23a">'+num(G.tk[1])+' VOLT</span> &nbsp; FIRST TO '+KT:'SCOREBOARD &nbsp; SQUAD ATOMS '+num(host()?P.score:Math.max(P.score,G.sc));
  $('sbp').innerHTML='<div style="color:#ff9d3c;margin-bottom:6px">'+hdr+'</div>'+rows.map((r,i)=>'<div style="display:flex;justify-content:space-between;gap:24px;color:'+(pv&&(r.f===0||r.f===1)?FCSS[r.f]:(r.me?'#4df0ff':'#e8d9b8'))+'"><span>'+(i+1)+'. '+r.n+(r.d?' (DOWN)':'')+(r.me?' *':'')+'</span><b>'+num(r.s)+(pv?' / '+num(r.x):'')+'</b></div>').join('')}
function startMission(){if(hostFlag&&G.ph===0){G.ph=1;G.cd=5}}
let roomCode='',connecting=false,shBusy=0;
const parseCode=v=>{const m=String(v||'').trim().match(/(?:#|^)([A-Za-z0-9-]{4,24})$/);return m?m[1].toLowerCase():''};
const makeCode=()=>{const b=new Uint8Array(10);try{crypto.getRandomValues(b)}catch(e){for(let i=0;i<10;i++)b[i]=Math.random()*256}return[...b].map(x=>(x%36).toString(36)).join('')};
const setHash=c=>{try{history.replaceState(null,'',location.pathname+location.search+'#'+c)}catch(e){try{location.hash=c}catch(e2){}}};
// On claude.ai every viewer shares one underlying room, so each game only listens to peers that announce the same room code.
function wrapClaude(r,code){return{peers:()=>r.peers().filter(p=>p.sameTab||(p.presence&&p.presence.rc===code)),presence:o=>r.presence(Object.assign({},o,{rc:code}))}}
async function goOnline(code){if(room||connecting)return;connecting=true;$('rm').textContent='CONNECTING...';
  try{room=ON_CLAUDE?wrapClaude(await claude.use('room'),code):await netRoom(code)}catch(e){room=null}
  connecting=false;if(room){room.presence({t:joinT}).catch(()=>{});$('rm').textContent='SHARED GAME ONLINE'}else{roomCode='';$('rm').textContent='ONLINE UNAVAILABLE - PLAYING SOLO'}}
async function share(){if(!roomCode){roomCode=makeCode();setHash(roomCode);goOnline(roomCode)}
  let ok=false;
  try{await navigator.clipboard.writeText(inviteUrl());ok=true}catch(e){try{const t=document.createElement('textarea');t.value=inviteUrl();t.style.cssText='position:fixed;opacity:0';document.body.appendChild(t);t.select();ok=document.execCommand('copy');t.remove()}catch(e2){}}
  shBusy=1;$('sh').textContent=ok?'INVITE LINK COPIED - SEND IT TO UP TO 9 FRIENDS':'COPY THIS LINK: '+inviteUrl();setTimeout(()=>{shBusy=0},ok?3500:12000)}
$('jb').addEventListener('click',e=>{e.stopPropagation();const c=parseCode($('jn').value);
  if(!c){$('je').textContent='THAT DOES NOT LOOK LIKE AN INVITE LINK';return}
  if(roomCode){$('je').textContent='ALREADY IN A SHARED GAME - RELOAD THE PAGE TO SWITCH';return}
  $('je').textContent='';roomCode=c;setHash(c);goOnline(c)});
$('jn').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')$('jb').click()});
addEventListener('hashchange',()=>{if(parseCode(location.hash)!==roomCode)location.reload()});
$('sh').addEventListener('click',e=>{e.stopPropagation();share()});$('bs').addEventListener('click',e=>{e.stopPropagation();engage(true)});
/*NET*/
// Off-platform co-op: same room interface as the Claude runtime, built on PeerJS (WebRTC). First visitor hosts; the rest join.
// Everything crossing the wire is whitelisted, type-checked, clamped and rate-limited before it touches game state.
function netRoom(code){return new Promise(done=>{
  let ready=false;const fin=r=>{if(!ready){ready=true;done(r)}};setTimeout(()=>fin(null),9000);
  const CFG=window.GAME_CONFIG||{},DS=document.documentElement.dataset||{};
  const sc=document.createElement('script');sc.src=DS.peer||'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';sc.onerror=()=>fin(null);
  sc.onload=()=>{
    const hs=[...(location.host+location.pathname)].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7).toString(36);
    const RID='agauss-'+String(code).replace(/\W/g,'').slice(0,24)+'-'+hs;
    const N=(v,a,b)=>{v=+v;return Number.isFinite(v)?Math.max(a,Math.min(b,v)):undefined},INT=(v,a,b)=>{const x=N(v,a,b);return x===undefined?x:Math.round(x)};
    const ok=a=>a.every(x=>x!==undefined)?a:undefined,ST=(v,n)=>typeof v==='string'&&v.length<=n?v:undefined;
    const mapv=v=>{if(!v||typeof v!=='object'||Array.isArray(v))return;const r={};let n=0;for(const k of Object.keys(v)){if(n++>=16)break;if(/^[\w-]{1,6}$/.test(k)){const x=INT(v[k],0,1e6);if(x!==undefined)r[k]=x}}return r};
    const CS={p:v=>Array.isArray(v)&&v.length===3?ok([N(v[0],-130,130),N(v[1],-5,90),N(v[2],-130,130)]):undefined,yw:v=>N(v,-7,7),pt:v=>N(v,-2,2),hp:v=>N(v,0,100),ov:v=>v?1:0,f:v=>v===0||v===1?v:-1,
      n:v=>ST(v,12)!==undefined&&/^[A-Za-z]*$/.test(v)?v:undefined,
      s:v=>Array.isArray(v)&&(v.length===4||v.length===5)?ok([INT(v[0],0,1e9),INT(v[1],-300,300),INT(v[2],-10,200),INT(v[3],-300,300)].concat(v.length===5?[INT(v[4],0,20)]:[])):undefined,
      pk:v=>Array.isArray(v)&&v.length===2?ok([INT(v[0],0,1e9),INT(v[1],0,1e9)]):undefined,
      hx:v=>Array.isArray(v)&&v.length===2&&ST(v[1],90)!==undefined&&/^[\w:;-]*$/.test(v[1])&&INT(v[0],0,1e9)!==undefined?[INT(v[0],0,1e9),v[1]]:undefined,
      kd:v=>Array.isArray(v)&&v.length===2&&ST(v[1],6)!==undefined&&/^[\w-]+$/.test(v[1])&&INT(v[0],0,1e9)!==undefined?[INT(v[0],0,1e9),v[1]]:undefined,
      pe:v=>Array.isArray(v)&&v.length===5?ok([INT(v[0],0,1e9),INT(v[1],-300,300),INT(v[2],-10,200),INT(v[3],-300,300),INT(v[4],-1,1)]):undefined,
      bm:v=>Array.isArray(v)&&v.length===7?ok([INT(v[0],0,1e9),INT(v[1],-3000,3000),INT(v[2],-100,2000),INT(v[3],-3000,3000),INT(v[4],-400,400),INT(v[5],-400,400),INT(v[6],-400,400)]):undefined};
    const HS=Object.assign({},CS,{sd:v=>INT(v,0,2e9),ep:v=>INT(v,0,1e6),w:v=>INT(v,1,11),ph:v=>INT(v,0,2),cd:v=>N(v,0,12),md:v=>v===1?1:0,win:v=>v===1?1:v===0?0:-1,vic:v=>v?1:0,go:v=>v?1:0,ni:v=>INT(v,1,1e9),sc:v=>INT(v,0,1e9),
      tk:v=>Array.isArray(v)&&v.length===2?ok([INT(v[0],0,1e6),INT(v[1],0,1e6)]):undefined,sb:mapv,dth:mapv,e:v=>ST(v,6000),lg:v=>ST(v,4000),a:v=>ST(v,2000),u:v=>ST(v,2000),b:v=>ST(v,2000),fx:v=>ST(v,800),lz:v=>ST(v,800),em:v=>ST(v,400)});
    const sanitize=(o,sch)=>{const r={};if(!o||typeof o!=='object'||Array.isArray(o))return r;for(const k of Object.keys(sch))if(Object.prototype.hasOwnProperty.call(o,k)){const x=sch[k](o[k]);if(x!==undefined)r[k]=x}return r};
    const T=new Map(),mem=new Map(),sent=new Map(),conns=new Map(),banned=new Set(),mine={};let gone=[];
    let peer=null,myId=null,isH=false,hc=null,seq=0,iv=null,lostF=0,kickedF=0;
    const room={isKicked:false,
      peers(){const out=[];let me=false;for(const e of(isH?mem:T).values()){const s=e.id===myId;if(s)me=true;out.push({kind:'viewer',peer:e.id,sameTab:s,presence:e.pr})}
        if(!me&&myId)out.push({kind:'viewer',peer:myId,sameTab:true,presence:Object.assign({},mine,{t:1e17})});return out},
      presence(o){const{t,...r}=o;Object.assign(mine,r);if(isH){const e=mem.get(myId);if(e)Object.assign(e.pr,r)}else if(hc&&hc.open)hc.send({p:r});return Promise.resolve()},
      kick(id){const c=conns.get(id);if(!c)return;banned.add(id);try{c.send({kick:1})}catch(e){}setTimeout(()=>{try{c.close()}catch(e){}},300)}};
    const full=()=>[...mem.values()].map(e=>({id:e.id,o:e.ord,p:e.pr}));
    const tick=()=>{const d=[];for(const e of mem.values()){let sm=sent.get(e.id);if(!sm){sm={};sent.set(e.id,sm)}const p={};let n=0;
      for(const k in e.pr){const j=JSON.stringify(e.pr[k]);if(sm[k]!==j){sm[k]=j;p[k]=e.pr[k];n++}}if(n)d.push({id:e.id,o:e.ord,p})}
      if(d.length||gone.length){const m={d,g:gone};gone=[];conns.forEach(c=>c.open&&c.send(m))}};
    const hostInit=()=>{isH=true;seq=1;mem.clear();sent.clear();mem.set(myId,{id:myId,ord:1,pr:Object.assign({},mine,{t:1})});
      peer.on('connection',c=>{c._w=0;c._n=0;c._b=0;
        c.on('open',()=>{if(conns.size>=14||banned.has(c.peer)||typeof c.peer!=='string'||c.peer.length>80){try{c.close()}catch(e){}return}conns.set(c.peer,c);mem.set(c.peer,{id:c.peer,ord:++seq,pr:{t:seq}});c.send({f:1,d:full()})});
        c.on('data',m=>{const now=performance.now();if(now-c._w>1000){c._w=now;c._b=c._n>80?c._b+1:0;c._n=0}if(++c._n>80){if(c._b>=3)try{c.close()}catch(e){}return}
          const e=mem.get(c.peer);if(!e||!m||typeof m!=='object'||!m.p||typeof m.p!=='object'||Array.isArray(m.p)||Object.keys(m.p).length>24)return;
          let r;try{if(JSON.stringify(m.p).length>1500)return;r=sanitize(m.p,CS)}catch(x){return}Object.assign(e.pr,r)});
        c.on('close',()=>{conns.delete(c.peer);if(mem.delete(c.peer)){sent.delete(c.peer);gone.push(c.peer)}});c.on('error',()=>{})});
      clearInterval(iv);iv=setInterval(tick,70)};
    const lost=()=>{if(isH||lostF||kickedF)return;lostF=1;hc=null;const o=(T.get(myId)||{ord:5}).ord;T.clear();try{peer.destroy()}catch(e){}peer=null;setTimeout(()=>{lostF=0;start()},o*400+Math.random()*300)};
    const clientInit=()=>{isH=false;T.clear();const c=peer.connect(RID,{reliable:true,serialization:'json'});hc=c;
      c.on('open',()=>{c.send({p:mine});fin(room)});
      c.on('data',m=>{if(!m||typeof m!=='object')return;if(m.kick){kickedF=1;room.isKicked=true;try{c.close()}catch(e){}return}
        if(m.f)T.clear();for(const x of(Array.isArray(m.d)?m.d.slice(0,24):[])){if(!x||typeof x!=='object'||typeof x.id!=='string'||x.id.length>80)continue;const o=INT(x.o,1,1e6);if(o===undefined)continue;
          let e=T.get(x.id);if(!e){if(T.size>=24)continue;e={id:x.id,ord:o,pr:{}};T.set(x.id,e)}e.ord=o;Object.assign(e.pr,sanitize(x.p,o===1?HS:CS));e.pr.t=o}
        for(const g of(Array.isArray(m.g)?m.g.slice(0,24):[]))if(typeof g==='string')T.delete(g)});
      c.on('close',lost);c.on('error',lost)};
    const start=()=>{const p=new Peer(RID,CFG.peer);peer=p;
      p.on('open',id=>{myId=id;hostInit();fin(room)});
      p.on('error',e=>{if(e.type!=='unavailable-id'){fin(null);return}
        try{p.destroy()}catch(x){}const q=new Peer(undefined,CFG.peer);peer=q;q.on('open',id=>{myId=id;clientInit()});
        q.on('error',e2=>{if(e2.type==='peer-unavailable'){try{q.destroy()}catch(x){}setTimeout(start,2000)}else fin(null)})})};
    addEventListener('beforeunload',()=>{try{peer&&peer.destroy()}catch(e){}});
    start();
  };
  document.head.appendChild(sc);
})}
/*END*/
function laser(e,tgs){const p=e.m.position,d=e.aim.clone().sub(p).normalize();let len=60;
  for(let t=1;t<60;t++){const q=p.clone().addScaledVector(d,t);if(q.y<0||solid(q.x,q.y,q.z)){len=t;break}}
  const end=p.clone().addScaledVector(d,len);let hk='-',best=1e9;
  for(const t of tgs){const v=t.pos.clone().sub(p),u=Math.max(0,Math.min(len,v.dot(d)));if(p.clone().addScaledVector(d,u).distanceTo(t.pos)<(t.r||1.4)&&u<best){best=u;hk=t.key}}
  const dmg=Math.round((5+G.w*.8)*(e.type?1.7:1));beam(p.clone(),end,e.type?0xff3030:0xc8ff1a,e.type?.22:.12);boom(900,.2,.12);
  if(hk!=='-')tgs.forEach(t=>{if(t.key===hk&&t.me)hurt(dmg)});
  G.lz.push([++G.lzn,p.x,p.y,p.z,end.x,end.y,end.z].map((v,i)=>i?Math.round(v):v).concat([hk,dmg,e.type||0]).join(','));if(G.lz.length>6)G.lz.shift()}
function dropPlasma(){if(pups.some(p=>p.type===3))return;const L=ladders.length?ladders[(Math.random()*ladders.length)|0]:null;
  mkPup(G.nid++,3,L?L.x-L.nx*2:(Math.random()-.5)*60,L?L.z-L.nz*2:(Math.random()-.5)*60,L?L.top:0)}
function groundAt(x,z,f){let g=0;const r=.4;for(const[dx,dz]of[[0,0],[r,r],[-r,r],[r,-r],[-r,-r]]){const cx=Math.floor((x+dx)/S),cz=Math.floor((z+dz)/S);
  for(let cy=Math.floor((f+.3)/S)-1;cy>=0;cy--)if(blocks.has(key(cx,cy,cz))){g=Math.max(g,(cy+1)*S);break}}return g}
const FN=['IRON LEGION','VOLT COLLECTIVE'],FC=[0xff4dff,0xfff23a],FCSS=['#ff4dff','#fff23a'],KT=30,k6=id=>String(id).slice(-6);
function facOf(k){if(k6(myKey)===k)return myF;for(const[id,a]of remotes)if(k6(id)===k)return a.f;return -1}
function creditKill(k,v){G.sb[k]=(G.sb[k]||0)+1;G.dth[v]=(G.dth[v]||0)+1;const f=facOf(k);if(f===0||f===1)G.tk[f]++}
function respawn(){dead=false;P.hp=100;P.vy=0;prot=2;const xs=[-72,-36,0,36,72];P.pos.set(xs[(Math.random()*5)|0]+(Math.random()-.5)*4,1.7,(myF===1?72:-72)+(Math.random()-.5)*4);P.yaw=myF===1?0:Math.PI}
function hurtPvp(d,killer){P.hp-=d;$('flash').style.opacity=.5;setTimeout(()=>$('flash').style.opacity=0,120);boom(180,.3,.3);
  if(P.hp<=0&&!dead){dead=true;resT=4;boom(120,.8,.4);if(room)room.presence({kd:[++kdn,killer]}).catch(()=>{});if(hostFlag)creditKill(killer,k6(myKey))}}
function pvpEmp(){const p=P.pos;ring(p);boom(150,.8,.3);if(room)room.presence({pe:[++pen,Math.round(p.x),Math.round(p.y),Math.round(p.z),myF]}).catch(()=>{})}
function usePower(){if(G.mode!==1||dead||over||myF<0||G.ph!==2)return;
  if(Math.floor((G.sb[k6(myKey)]||0)/10)<=used){noteS='EARN 10 KILLS FOR EACH POWER';noteT=1.5;return}
  used++;if(myF===0){mg=25;noteS='PLASMA MINIGUN ONLINE'}else{pvpEmp();noteS='EMP BURST'}noteT=2}
$('mdpve').addEventListener('click',e=>{e.stopPropagation();if(hostFlag&&G.ph===0){G.mode=0;modePicked=true}});$('mdpvp').addEventListener('click',e=>{e.stopPropagation();if(hostFlag&&G.ph===0){G.mode=1;modePicked=true}});
$('bk').addEventListener('click',e=>{e.stopPropagation();if(hostFlag&&G.ph===0)modePicked=false});$('go').addEventListener('click',e=>{e.stopPropagation();engage(false)});
for(const f of[0,1])$('f'+f).addEventListener('click',e=>{e.stopPropagation();if(over||G.ph===0){myF=f;$('ne').textContent=''}});
const LIME='<span style="color:#c8ff1a">',RED='<span style="color:#ff2a2a">',E='</span>';
const INS_PVE='<b>OBJECTIVE</b> Survive 10 waves with your squad (up to 10 units). Clear every spider to advance. Fallen units revive when a wave is cleared.<br><b>CONTROLS</b> WASD move &middot; MOUSE aim &middot; LEFT CLICK fire gauss rifle &middot; SHIFT sprint &middot; SPACE jump (press again in the air to double jump) &middot; C crouch (slower, harder to hit) &middot; G throw a bomb (recharges) &middot; TAB scoreboard &middot; face a ladder and hold W / SPACE to climb<br><b>ENEMIES</b> '+LIME+'Lime spiders'+E+' fire lasers: watch for the warning line and dodge. '+RED+'Red heavy spiders'+E+' (wave 4+) take several hits.<br><b>PICKUPS</b> <span style="color:#2dffb0">mint health</span> &middot; <span style="color:#ff9a1f">orange overcharge</span> &middot; <span style="color:#a66bff">violet shield</span> &middot; <span style="color:#fff23a">yellow EMP (disables spider lasers for 8s)</span> &middot; <span style="color:#ff4dff">magenta plasma minigun, waiting at the top of a ladder</span><br><b>HOST</b> The first player in starts the mission with a countdown. Share the link to invite up to 9 friends.';
const INS_PVP='<b>OBJECTIVE</b> Pick a faction. The first faction to <b>30 kills</b> wins. You respawn at your faction base after 4 seconds.<br><b>CONTROLS</b> WASD move &middot; MOUSE aim &middot; LEFT CLICK fire gauss rifle &middot; SHIFT sprint &middot; SPACE jump (press again in the air to double jump) &middot; C crouch (slower, harder to hit) &middot; G throw a bomb (recharges) &middot; TAB scoreboard &middot; face a ladder and hold W / SPACE to climb &middot; <b>F</b> faction power<br><b>FACTIONS</b> <span style="color:#ff4dff">IRON LEGION</span> (north base) unlocks the <b>plasma minigun</b>. <span style="color:#fff23a">VOLT COLLECTIVE</span> (south base) unlocks an <b>EMP burst</b> that takes enemy weapons offline for 8s within 45m.<br><b>POWERS</b> Every <b>10 kills</b> unlocks one use of your faction power. Press F when it shows READY.<br><b>COMBAT</b> Gauss direct hit = 55 damage plus splash. Minigun = 12 per round. No friendly fire. Shots also blow holes in buildings.<br><b>HOST</b> The first player in starts the match. Share the link to invite friends.';
function engage(startToo){
  if(over){const er=nameErr();if(er){$('ne').textContent=er;return}myName=cleanName(nmEl.value);try{localStorage.setItem('agname',myName)}catch(e){}nmEl.disabled=true;if(G.mode===1&&G.ph>0)respawn()}
  over=false;$('ov').style.display='none';lockPtr();setTimeout(()=>{if(!locked&&!over)lockFail=true},700);if(startToo)startMission()}
const num=v=>{v=+v;return Number.isFinite(v)?Math.max(-1e9,Math.min(1e9,Math.round(v))):0};
const cl=(v,a,b,d)=>{v=+v;return Number.isFinite(v)?Math.max(a,Math.min(b,v)):(d==null?a:d)};
const BAD=/fuck|shit|bitch|cunt|nigg|whore|slut|hitler|pussy|asshole|retard|porn/i,BADX=/^(fag|faggot|rapist|nazi)/i;
const cleanMap=o=>{const r={};if(o&&typeof o==='object'&&!Array.isArray(o)){let n=0;for(const k of Object.keys(o)){if(n++>=16)break;if(/^[\w-]{1,6}$/.test(k))r[k]=Math.max(0,Math.min(1e6,num(o[k])))}}return r};
const inviteUrl=()=>ON_CLAUDE?'https://claude.ai/artifact/AJXbZTKQcrCxCMCb69FpUw'+(roomCode?'#'+roomCode:''):location.href;
const BBC=new THREE.Color(0x6f9bff),bombGeo=new THREE.SphereGeometry(.28,10,8);
function spawnBomb(p,v,mine){const m=new THREE.Mesh(bombGeo,new THREE.MeshBasicMaterial({color:0x3d6bff}));m.position.copy(p);scene.add(m);bombs.push({m,v:v.clone(),f:2.2,mine})}
function throwBomb(){if(bombsN<=0||bCd>0||over||dead||spec||empT>0)return;
  const d=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion),p=cam.position.clone().addScaledVector(d,.8),v=d.clone().multiplyScalar(17);v.y+=5;
  spawnBomb(p,v,true);bombsN--;bCd=.9;boom(260,.2,.12);
  if(room)room.presence({bm:[++bn,Math.round(p.x*10),Math.round(p.y*10),Math.round(p.z*10),Math.round(v.x*10),Math.round(v.y*10),Math.round(v.z*10)]}).catch(()=>{})}
function explodeBomb(b){const p=b.m.position,q=new THREE.Vector3(Math.round(p.x*2)/2,Math.max(0,Math.round(p.y*2)/2),Math.round(p.z*2)/2);
  applyShot(q,false,myKey,7);boom(110,.9,.45);burst(q,BBC,40);
  if(room)room.presence({s:[++sn,Math.round(q.x*2),Math.round(q.y*2),Math.round(q.z*2),14]}).catch(()=>{});
  if(G.mode===1&&G.ph===2){const v=[];remotes.forEach((a,id)=>{if(a.f!==myF&&a.hp>0&&!a.ov){const d=a.pos.distanceTo(q);if(d<7.5)v.push(k6(id)+':'+Math.max(10,Math.round(55*(1-d/7.5))))}});
    if(v.length&&room){room.presence({hx:[++phn,v.slice(0,4).join(';')]}).catch(()=>{});$('cross').style.borderColor='#ff2a2a';setTimeout(()=>$('cross').style.borderColor='',160)}}}
function updBombs(dt){bCd=Math.max(0,bCd-dt);if(bombsN<3){bTimer+=dt;if(bTimer>=18){bTimer=0;bombsN++}}else bTimer=0;
  for(let i=bombs.length-1;i>=0;i--){const b=bombs[i],p=b.m.position;b.f-=dt;b.v.y-=18*dt;
    for(const ax of['x','y','z']){const np=p.clone();np[ax]+=b.v[ax]*dt;if(np.y<.3){np.y=.3;b.v.y=Math.abs(b.v.y)*.4;b.v.x*=.7;b.v.z*=.7}if(solid(np.x,np.y,np.z))b.v[ax]*=-.4;else p[ax]=np[ax]}
    b.m.material.color.setHex(Math.floor(Math.max(0,b.f)*6)%2?0xffffff:0x3d6bff);
    let det=b.f<=0;
    if(b.mine&&!det){if(enemies.some(e=>e.m.position.distanceTo(p)<2.4))det=true;if(G.mode===1)remotes.forEach(a=>{if(a.f!==myF&&a.hp>0&&a.pos.distanceTo(p)<2.2)det=true})}
    if(det||b.f<-.6){if(b.mine&&b.f>-.6)explodeBomb(b);scene.remove(b.m);bombs.splice(i,1)}}}
function syncEnemies(s){
  const seen=new Set();
  if(typeof s==='string')for(const q of s.split(';').slice(0,80)){const a=q.split(':').map(Number);if((a.length!==7&&a.length!==11)||a.some(isNaN))continue;a[1]=cl(a[1],-140,140);a[2]=cl(a[2],-5,100);a[3]=cl(a[3],-140,140);a[4]=a[4]===1?1:0;a[5]=cl(a[5],0,30);a[6]=cl(a[6],0,10);if(a.length>7){a[8]=cl(a[8],-140,140);a[9]=cl(a[9],-5,100);a[10]=cl(a[10],-140,140)}seen.add(a[0]);
    let e=enemies.find(x=>x.id===a[0]);if(!e)e=mkE(a[0],a[1],a[2],a[3],0,a[4]);e.t.set(a[1],a[2],a[3]);e.hp=a[5];e.emp=a[6];e.mhp=hvHp(G.w);e.ch=a.length>7?1:0;if(e.ch)e.aim.set(a[8],a[9],a[10])}
  enemies=enemies.filter(e=>{if(seen.has(e.id))return true;kill(e);return false});
}
function syncNet(){
  const rk=room.peers().filter(p=>p.kind==='viewer').map(p=>({p,t:+p.presence.t||1e18})).sort((a,b)=>a.t-b.t||(a.p.peer<b.p.peer?-1:1));
  const mi=rk.findIndex(r=>r.p.sameTab),was=hostFlag;
  if(mi>=0)myKey=rk[mi].p.peer;seat=mi;seats=Math.min(rk.length,10)||1;spec=mi>=10;hostFlag=mi<=0;
  if(hostFlag&&!was){P.score=Math.max(P.score,G.sc);G.fxn=Math.max(G.fxn,lastFx);G.lzn=Math.max(G.lzn,lastLz);G.emn=Math.max(G.emn,lastEm)}
  const seen=new Set(),nowT=performance.now();
  rk.forEach((r,i)=>{
    const p=r.p,pr=p.presence;if(p.sameTab||i>=10)return;seen.add(p.peer);
    let a=remotes.get(p.peer);
    if(!a){a={bn:Array.isArray(pr.bm)?pr.bm[0]:0,bT:-1e9,sT:-1e9,hT:-1e9,kT:-1e9,eT:-1e9,pn:Array.isArray(pr.hx)?pr.hx[0]:0,kdn:Array.isArray(pr.kd)?pr.kd[0]:0,en:Array.isArray(pr.pe)?pr.pe[0]:0,ci:i,kn:Array.isArray(pr.pk)?pr.pk[0]:0,g:mkAvatar(i),pos:new THREE.Vector3(),tp:new THREE.Vector3(),hp:100,sn:Array.isArray(pr.s)?pr.s[0]:0,hn:Array.isArray(pr.ht)?pr.ht[0]:0};remotes.set(p.peer,a);if(Array.isArray(pr.p))a.pos.set(cl(pr.p[0],-130,130,0),cl(pr.p[1],-2,90,1.7),cl(pr.p[2],-130,130,0))}
    if(Array.isArray(pr.p))a.tp.set(cl(pr.p[0],-130,130,0),cl(pr.p[1],-2,90,1.7),cl(pr.p[2],-130,130,0));
    a.pos.lerp(a.tp,.35);a.hp=cl(pr.hp,0,100,100);a.ov=pr.ov?1:0;a.f=pr.f===0?0:pr.f===1?1:-1;
    {const want=G.mode===1&&(a.f===0||a.f===1)?a.f:-1;if(a.fw!==want){a.fw=want;scene.remove(a.g);a.g=mkAvatar(i,want>=0?FC[want]:null);a.cc=want>=0?FC[want]:null;a.tag=null;a.name=null}}
    {const nm=cleanName(pr.n);if(nm!==a.name){a.name=nm;setTag(a)}}
    a.g.position.set(a.pos.x,a.pos.y-.8,a.pos.z);a.g.rotation.y=cl(pr.yw,-7,7,0);a.g.rotation.x=a.hp>0?0:-1.4;a.g.visible=!(G.mode===1&&a.hp<=0);
    const s=pr.s;if(Array.isArray(s)&&s[0]!==a.sn){a.sn=s[0];if(nowT-a.sT>90&&(s.length===4||s.length===5)&&a.hp>0){a.sT=nowT;const end=new THREE.Vector3(cl(s[1],-260,260,0)/2,cl(s[2],0,180,0)/2,cl(s[3],-260,260,0)/2),rc=+s[4],mgS=rc===6,bmx=rc===14;applyShot(end,false,p.peer,mgS?3:bmx?7:5.5);if(bmx){burst(end,BBC,30);boom(110,.9,.3)}else{beam(a.pos.clone().add(new THREE.Vector3(0,-.2,0)),end,mgS?0xff4dff:undefined);boom(420,.4,.12)}}}
    const hx=pr.hx;if(Array.isArray(hx)&&hx[0]!==a.pn){a.pn=hx[0];if(nowT-a.hT>110&&a.hp>0&&(a.f===0||a.f===1)&&a.f!==myF&&G.mode===1&&G.ph===2&&!dead&&!over&&prot<=0&&typeof hx[1]==='string'&&hx[1].length<=90&&a.pos.distanceTo(P.pos)<260){a.hT=nowT;let n=0;for(const q of hx[1].split(';')){if(n++>=4)break;const[kk,dd]=q.split(':');if(kk===k6(myKey))hurtPvp(cl(dd,0,55,0),k6(p.peer))}}}
    const kd=pr.kd;if(Array.isArray(kd)&&kd[0]!==a.kdn){a.kdn=kd[0];if(hostFlag&&G.mode===1&&nowT-a.kT>3000&&typeof kd[1]==='string'&&/^[\w-]{1,6}$/.test(kd[1])){a.kT=nowT;const kf=facOf(kd[1]);if(kd[1]!==k6(p.peer)&&kf>=0&&a.f>=0&&kf!==a.f)creditKill(kd[1],k6(p.peer))}}
    const pe=pr.pe;if(Array.isArray(pe)&&pe[0]!==a.en){a.en=pe[0];if(nowT-a.eT>2500&&pe.length===5&&a.f===1&&G.mode===1){a.eT=nowT;const c=new THREE.Vector3(cl(pe[1],-130,130,0),cl(pe[2],0,90,0),cl(pe[3],-130,130,0));ring(c);boom(150,.8,.2);if(a.f!==myF&&c.distanceTo(P.pos)<45&&!over){empT=8;noteS='EMP HIT - WEAPONS OFFLINE';noteT=2}}}
    const bm=pr.bm;if(Array.isArray(bm)&&bm[0]!==a.bn){a.bn=bm[0];if(nowT-a.bT>600&&bm.length===7&&bombs.length<12&&a.hp>0){a.bT=nowT;spawnBomb(new THREE.Vector3(cl(bm[1],-3000,3000,0)/10,cl(bm[2],-100,2000,0)/10,cl(bm[3],-3000,3000,0)/10),new THREE.Vector3(cl(bm[4],-400,400,0)/10,cl(bm[5],-400,400,0)/10,cl(bm[6],-400,400,0)/10),false)}}
    const pk=pr.pk;if(Array.isArray(pk)&&pk[0]!==a.kn){a.kn=pk[0];if(hostFlag){const k=pups.findIndex(x=>x.id===pk[1]);if(k>=0&&pups[k].m.position.distanceTo(a.pos)<7){if(pups[k].type===4)emp(a.pos);scene.remove(pups[k].m);pups.splice(k,1)}}}
  });
  for(const[k,a]of remotes)if(!seen.has(k)){scene.remove(a.g);remotes.delete(k)}
  const hh=rk[0]&&!rk[0].p.sameTab?rk[0].p.presence:null;if(!hh)return;
  if(spec&&Array.isArray(hh.p)){P.pos.set(cl(hh.p[0],-130,130,0),cl(hh.p[1],-2,90,1.7),cl(hh.p[2],-130,130,0));P.yaw=cl(hh.yw,-7,7,0);P.pitch=cl(hh.pt,-2,2,0)}
  if(!hostFlag&&hh.sd!=null){
    const sd=Math.round(cl(hh.sd,0,2e9,0)),ep=Math.round(cl(hh.ep,0,1e6,0));if(sd!==builtSd||ep!==builtEp){G.sd=sd;G.ep=ep;newWorld()}
    G.w=Math.round(cl(hh.w,1,11,1));G.mode=hh.md===1?1:0;G.tk=Array.isArray(hh.tk)?[num(hh.tk[0]),num(hh.tk[1])]:G.tk;G.dth=cleanMap(hh.dth);G.win=hh.win===1?1:hh.win===0?0:-1;
    G.sb=cleanMap(hh.sb);G.ph=Math.round(cl(hh.ph,0,2,0));G.cd=cl(hh.cd,0,12,0);G.sc=num(hh.sc);G.vic=hh.vic?1:0;G.go=hh.go?1:0;G.nid=Math.max(G.nid,Math.round(cl(hh.ni,1,1e9,1)));
    if(typeof hh.lg==='string'&&hh.lg.length<4000)for(const k of hh.lg.split(';').slice(0,130))if(/^-?\d{1,3},\d{1,3},-?\d{1,3}(,\d{1,2})?$/.test(k)&&!logSet.has(k)){logSet.add(k);G.log.push(k);const c=k.split(',');atomise(new THREE.Vector3(c[0]/2,c[1]/2,c[2]/2),c[3]?c[3]/2:5.5,CY,true)}
    syncEnemies(typeof hh.e==='string'&&hh.e.length<6000?hh.e:'');
    allies=syncList(allies,hh.a,mkAlly,(o,a)=>{o.t.set(a[1],a[2],a[3]);o.hp=a[4];o.lvl=a[5]},o=>{burst(o.m.position,CY,25);scene.remove(o.m)});
    pups=syncList(pups,hh.u,a=>mkPup(a[0],cl(a[1],0,4,0)|0,a[2],a[3],a[4]),()=>{},o=>scene.remove(o.m),picked);
    bul=syncList(bul,hh.b,a=>mkBul(a[0],a[1],a[2],a[3]),(o,a)=>o.t.set(a[1],a[2],a[3]),o=>scene.remove(o.m));
    if(typeof hh.fx==='string')for(const q of hh.fx.split('|')){const c=q.split(',').map(Number);if(c.length===7&&!c.some(isNaN)&&c[0]>lastFx){lastFx=c[0];beam(new THREE.Vector3(c[1],c[2],c[3]),new THREE.Vector3(c[4],c[5],c[6]));boom(700,.25,.08)}}
    if(typeof hh.em==='string'){const ev=hh.em.split('|').map(q=>q.split(',').map(Number)).filter(c=>c.length===4&&!c.some(isNaN));
      if(!emReady){emReady=1;lastEm=Math.max(lastEm,0,...ev.map(c=>c[0]))}
      else for(const c of ev)if(c[0]>lastEm){lastEm=c[0];ring(new THREE.Vector3(c[1],c[2],c[3]));boom(150,.8,.2)}}
    if(typeof hh.lz==='string'){const ev=hh.lz.split('|').map(q=>q.split(',')).filter(c=>c.length===10&&!c.slice(0,7).some(x=>isNaN(+x)));
      if(!lzReady){lzReady=1;lastLz=Math.max(lastLz,0,...ev.map(c=>+c[0]))}
      else for(const c of ev){const id=+c[0];if(id>lastLz){lastLz=id;const V=(a,b,d)=>new THREE.Vector3(+a,+b,+d);beam(V(c[1],c[2],c[3]),V(c[4],c[5],c[6]),c[9]==='1'?0xff3030:0xc8ff1a,c[9]==='1'?.22:.12);boom(900,.2,.08);if(c[7]===String(myKey).slice(-6)&&!dead&&!over&&performance.now()-lzT>250){lzT=performance.now();hurt(cl(c[8],0,30,0))}}}}
  }
}
function sendPresence(){
  const f=v=>+v.toFixed(2),o={t:joinT,p:[f(P.pos.x),f(P.pos.y-cOff),f(P.pos.z)],yw:f(P.yaw),pt:f(P.pitch),hp:Math.max(0,Math.round(P.hp)),ov:over?1:0,n:myName,f:myF};
  if(hostFlag)Object.assign(o,{sd:G.sd,ep:G.ep,w:G.w,ph:G.ph,cd:+G.cd.toFixed(1),sb:G.sb,md:G.mode,tk:G.tk,dth:G.dth,win:G.win,sc:P.score|0,vic:G.vic,go:G.go,ni:G.nid,
    e:enemies.filter(e=>!e.dead).map(e=>[e.id,e.m.position.x.toFixed(1),e.m.position.y.toFixed(0),e.m.position.z.toFixed(1),e.type,Math.round(e.hp*10)/10,Math.round(e.emp*10)/10].join(':')+(e.ch?':1:'+e.aim.x.toFixed(1)+':'+e.aim.y.toFixed(1)+':'+e.aim.z.toFixed(1):'')).join(';'),lg:G.log.join(';'),
    a:allies.map(a=>[a.id,a.m.position.x.toFixed(1),a.m.position.y.toFixed(1),a.m.position.z.toFixed(1),Math.round(a.hp),a.lvl].join(':')).join(';'),
    u:pups.map(p=>[p.id,p.type,p.m.position.x.toFixed(1),p.m.position.z.toFixed(1),p.m.position.y.toFixed(1)].join(':')).join(';'),
    b:bul.map(b=>[b.id,b.m.position.x.toFixed(1),b.m.position.y.toFixed(1),b.m.position.z.toFixed(1)].join(':')).join(';'),fx:G.fx.join('|'),lz:G.lz.join('|'),em:G.em.join('|')});
  room.presence(o).catch(()=>{});
}

// destruction
function atomise(p,r,col,q,who){
  let c=0;const x0=Math.floor((p.x-r)/S),x1=Math.floor((p.x+r)/S),y0=Math.floor((p.y-r)/S),y1=Math.floor((p.y+r)/S),z0=Math.floor((p.z-r)/S),z1=Math.floor((p.z+r)/S);
  for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++){
    const b=blocks.get(key(x,y,z));if(!b)continue;
    const cx=(x+.5)*S,cy=(y+.5)*S,cz=(z+.5)*S;
    if(Math.hypot(cx-p.x,cy-p.y,cz-p.z)>r)continue;
    inst.setMatrixAt(b.i,ZERO);blocks.delete(key(x,y,z));c++;
    inst.getColorAt(b.i,C);if(!q)for(let k=0;k<3;k++)spark(cx+Math.random()-.5,cy+Math.random()-.5,cz+Math.random()-.5,p.x,p.y,p.z,C.r+C.g+C.b>.1?C:col,14);
  }
  if(c){inst.instanceMatrix.needsUpdate=true;P.score+=c}
  if(!q)for(let k=0;k<30;k++)spark(p.x,p.y,p.z,p.x,p.y-.5,p.z,col,18);
  let kc=0;if(host())enemies=enemies.filter(e=>{if(e.m.position.distanceTo(p)<r+1){e.hp-=(r>=7?6:r>=5?3:.9);if(e.hp<=0){kill(e);kc+=e.type?4:1;return false}}return true});
  if(host()&&who&&G.mode===0){const k=String(who).slice(-6);G.sb[k]=(G.sb[k]||0)+c+25*kc}
}
function kill(e){
  for(let k=0;k<40;k++)spark(e.m.position.x,e.m.position.y,e.m.position.z,e.m.position.x,e.m.position.y,e.m.position.z,new THREE.Color(0x9dff3a),16);
  scene.remove(e.m);if(e.tl)scene.remove(e.tl);if(host())P.score+=e.type?100:25;
}
const CY=new THREE.Color(0x4df0ff);

function fire(){
  const M=mg>0;if(P.cd>0||(!M&&P.en<25&&ovc<=0)||over||dead||spec||empT>0)return;
  P.cd=M?.16:(ovc>0?.2:.55);if(!M&&ovc<=0)P.en-=25;boom(M?260:520,M?.15:.5,.2);
  const d=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion),o=cam.position.clone(),r=M?3:5.5;
  if(M)d.add(new THREE.Vector3((Math.random()-.5)*.05,(Math.random()-.5)*.05,(Math.random()-.5)*.05)).normalize();
  let hit=null,victim=null;
  for(let t=.5;t<200;t+=.4){
    const p=o.clone().addScaledVector(d,t);
    if(p.y<=0){p.y=0;hit=p;break}
    if(blocks.has(key(Math.floor(p.x/S),Math.floor(p.y/S),Math.floor(p.z/S)))){hit=p;break}
    if(G.mode===1){for(const[id,a]of remotes){if(a.f===myF||a.hp<=0||a.ov)continue;
      if(p.distanceTo(a.pos)<.9||Math.hypot(p.x-a.pos.x,p.y-(a.pos.y-.9),p.z-a.pos.z)<.9){hit=p;victim=id;break}}if(victim!=null)break}
    if(enemies.some(e=>e.m.position.distanceTo(p)<(e.type?3:1.8))){hit=p;break}
  }
  const end=hit||o.clone().addScaledVector(d,200);
  const mu=new THREE.Vector3(.28,-.25,-1.1).applyMatrix4(cam.matrixWorld);
  beam(mu,end,M?0xff4dff:undefined,M?.04:undefined);
  gun.position.z=M?-.45:-.3;flashL.intensity=M?3:6;
  if(hit){hit.set(Math.round(hit.x*2)/2,Math.round(hit.y*2)/2,Math.round(hit.z*2)/2);applyShot(hit,false,myKey,r);
    if(room)room.presence({s:[++sn,Math.round(hit.x*2),Math.round(hit.y*2),Math.round(hit.z*2)].concat(M?[r*2]:[])}).catch(()=>{});
    if(G.mode===1&&G.ph===2){const v=[];if(victim!=null)v.push(k6(victim)+':'+(M?12:55));
      if(!M)remotes.forEach((a,id)=>{if(id!==victim&&a.f!==myF&&a.hp>0&&!a.ov&&a.pos.distanceTo(hit)<3.5)v.push(k6(id)+':25')});
      if(v.length&&room){room.presence({hx:[++phn,v.join(';')]}).catch(()=>{});$('cross').style.borderColor='#ff2a2a';setTimeout(()=>$('cross').style.borderColor='',160)}}}
}

// input
const cv=R.domElement;
function lockPtr(){try{const r=cv.requestPointerLock();if(r&&r.catch)r.catch(()=>{lockFail=true})}catch(e){lockFail=true}}
$('ov').addEventListener('click',()=>{if(!over)engage(false)});
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===cv;if(!locked&&!over)$('ov').style.display='flex',$('msg').textContent='PAUSED - CLICK TO RESUME'});
document.addEventListener('pointerlockerror',()=>{lockFail=true;$('ov').style.display='none'});
cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('mousedown',e=>{if(e.target!==cv)return;if(!locked&&!over&&$('ov').style.display==='none')lockPtr();if(e.button===2)look=true;else{firing=true;fire()}});
addEventListener('mouseup',e=>{if(e.button===2)look=false;else firing=false});
addEventListener('mousemove',e=>{if(over||$('ov').style.display!=='none')return;if(locked||(lockFail&&(look||firing))){P.yaw-=e.movementX*.0022;P.pitch=Math.max(-1.5,Math.min(1.5,P.pitch-e.movementY*.0022));cam.rotation.set(P.pitch,P.yaw,0)}});
addEventListener('keydown',e=>{if(e.code==='KeyF'&&!over)usePower();if(e.code==='KeyG'&&!over)throwBomb();if(e.code==='Tab'){e.preventDefault();tabDown=true}if(e.code==='Enter'&&hostFlag&&!over)startMission();keys[e.code]=true;if(e.code==='Space')e.preventDefault()});addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='Tab')tabDown=false});

const solid=(x,y,z)=>blocks.has(key(Math.floor(x/S),Math.floor(y/S),Math.floor(z/S)));
function hits(x,z){const r=.45,f=P.pos.y-1.7;for(const[dx,dz]of[[r,0],[-r,0],[0,r],[0,-r]])for(const h of[.3,1.5])if(solid(x+dx,f+h,z+dz))return true;return false}

let last=performance.now();
function loop(now){requestAnimationFrame(loop);try{frame(now)}catch(e){console.error(e);$('er').textContent='ERR: '+(e&&e.message)}}
function frame(now){
  if(room&&room.isKicked&&!kickShown){kickShown=1;room=null;over=true;$('ov').style.display='flex';$('msg').textContent='YOU WERE REMOVED FROM THE ROOM BY THE HOST';$('go').style.display='none';$('bs').style.display='none';try{document.exitPointerLock()}catch(e){}}
  const dt=Math.min((now-last)/1000,.05);last=now;
  if(room)syncNet();
  {
    let fx=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),sx=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);
    const act=!dead&&!spec&&!over;if(!act){fx=0;sx=0}
    let lad=null;if(act){const f0=P.pos.y-1.7,fwx=-Math.sin(P.yaw),fwz=-Math.cos(P.yaw);
      for(const L of ladders){const dx=P.pos.x-L.x,dz=P.pos.z-L.z,dn=dx*L.nx+dz*L.nz,la=Math.abs(-dx*L.nz+dz*L.nx);
        if(dn>0&&dn<1.7&&la<1&&f0<L.top+.1&&fwx*L.nx+fwz*L.nz<-.3&&(f0>.2||keys.KeyW||keys.Space)){lad=L;break}}}
    if(lad){fx=0;sx=0}
    const crouch=act&&!lad&&keys.KeyC&&P.pos.y<=1.7+groundAt(P.pos.x,P.pos.z,P.pos.y-1.7)+.05;cOff+=((crouch?.7:0)-cOff)*Math.min(1,dt*12);
    const l=Math.hypot(fx,sx)||1,sp=(crouch?4.5:(keys.ShiftLeft?15:9))*dt,s=Math.sin(P.yaw),c=Math.cos(P.yaw);
    const mx=(-s*fx+c*sx)/l*sp,mz=(-c*fx-s*sx)/l*sp;
    if(!hits(P.pos.x+mx,P.pos.z))P.pos.x+=mx;if(!hits(P.pos.x,P.pos.z+mz))P.pos.z+=mz;
    P.pos.x=Math.max(-95,Math.min(95,P.pos.x));P.pos.z=Math.max(-95,Math.min(95,P.pos.z));
    {const gh=groundAt(P.pos.x,P.pos.z,P.pos.y-1.7);
     if(lad){P.vy=0;P.pos.y+=((keys.Space||keys.KeyW?1:0)-(keys.KeyS?1:0))*5*dt;
       if(P.pos.y-1.7>=lad.top-.05){P.pos.x-=lad.nx*1.6;P.pos.z-=lad.nz*1.6;P.pos.y=lad.top+1.75}}
     else{const gr=P.pos.y<=1.7+gh+.02,jp=keys.Space&&!prevSp;if(gr)jumps=0;else if(jumps===0)jumps=1;
       if(act){if(gr&&keys.Space){P.vy=8;jumps=1}else if(!gr&&jp&&jumps<2){P.vy=7.5;jumps=2;burst(new THREE.Vector3(P.pos.x,P.pos.y-1.6,P.pos.z),CY,12);boom(520,.15,.12)}}
       P.vy-=22*dt;P.pos.y+=P.vy*dt}
     if(lad)jumps=0;prevSp=!!keys.Space;
     if(P.pos.y<1.7+gh){P.pos.y=1.7+gh;P.vy=0}}
    P.cd-=dt;P.en=Math.min(100,P.en+14*dt);if(firing)fire();dmgCd-=dt;
    // enemies
    ovc=Math.max(0,ovc-dt);shd=Math.max(0,shd-dt);mg=Math.max(0,mg-dt);empT=Math.max(0,empT-dt);prot=Math.max(0,prot-dt);noteT-=dt;
    const pp=[];if(!dead&&!over)pp.push(P.pos);remotes.forEach(r=>{if(r.hp>0&&!r.ov)pp.push(r.pos)});
    const tgs=[];if(!dead&&!over)tgs.push({pos:cam.position,key:String(myKey).slice(-6),me:1,r:cOff>.35?.85:1.4});remotes.forEach((r,id)=>{if(r.hp>0&&!r.ov)tgs.push({pos:r.pos,key:String(id).slice(-6)})});
    const clear=(a,b)=>{const d=b.clone().sub(a),L=d.length();d.normalize();for(let t=1;t<L;t++){const q=a.clone().addScaledVector(d,t);if(q.y<0||solid(q.x,q.y,q.z))return false}return true};
    for(const e of enemies){
      const p=e.m.position;e.ph+=dt*3;
      {const vx=p.x-e.px,vz=p.z-e.pz;if(vx*vx+vz*vz>2e-5)e.yw=Math.atan2(-vx,-vz);e.px=p.x;e.pz=p.z;if(e.ch)e.yw=Math.atan2(-(e.aim.x-p.x),-(e.aim.z-p.z));
       const df=((e.yw-e.m.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;e.m.rotation.y+=df*Math.min(1,dt*8);e.m.rotation.z=Math.sin(e.ph*.9)*.06}
      if(host()){
        if(e.emp>0){e.emp=Math.max(0,e.emp-dt);e.ch=0}
        let b=null,bd=1e9;for(const t of tgs){const d=t.pos.distanceTo(p);if(d<bd){bd=d;b=t}}
        if(e.ch){e.cs-=dt;if(e.cs<=0){e.ch=0;e.fc=Math.max(1.8,4.5-.2*G.w)+Math.random()*2;laser(e,tgs)}}
        else{
          if(b){const dx=b.pos.x-p.x,dz=b.pos.z-p.z,hd=Math.hypot(dx,dz)||1,mv=hd>22?1:hd<12?-.8:0;
            p.x+=(dx/hd*mv-dz/hd*e.sd*.35)*e.sp*dt;p.z+=(dz/hd*mv+dx/hd*e.sd*.35)*e.sp*dt}
          p.y+=((e.los?4+Math.sin(e.ph)*1.2:14)-p.y)*Math.min(1,dt*1.5);
          if(e.emp<=0&&(e.fc-=dt)<=0&&b&&bd<48){e.los=clear(p,b.pos);if(e.los){e.ch=1;e.cs=Math.max(.55,1.1-.06*G.w);e.aim.copy(b.pos)}else e.fc=.5}
        }
      }else p.lerp(e.t,Math.min(1,dt*12));
      {const ud=e.m.userData;ud.lights.material.color.setHex(e.emp>0?0x3a3a44:(e.ch?0xffffff:ud.base));e.eye.material.color.setHex(e.ch?0xffffff:ud.base);e.eye.material.opacity=e.emp>0?0:(e.ch?.9:.2);
        if(e.emp>0&&Math.random()<dt*14)burst(p,EC,3);if(e.hp<e.lhp-.05)burst(p,EC,0)||burst(p,new THREE.Color(0xff6a3c),14);e.lhp=e.hp;
        if(ud.bar)ud.bar.scale.x=Math.max(.01,3*Math.max(0,e.hp)/e.mhp)}e.m.scale.setScalar(e.ch?1.25:1);
      if(e.ch){if(!e.tl){e.tl=new THREE.Mesh(new THREE.BoxGeometry(.05,.05,1),new THREE.MeshBasicMaterial({color:e.type?0xff3030:0xc8ff1a,transparent:true,opacity:.7}));scene.add(e.tl)}
        const d=e.aim.clone().sub(p).normalize();e.tl.visible=true;e.tl.scale.z=50;e.tl.position.copy(p).addScaledVector(d,25);e.tl.lookAt(p.clone().addScaledVector(d,50))}
      else if(e.tl)e.tl.visible=false;
    }
    // drone bullets
    for(const b of bul){const p=b.m.position;
      if(host()){p.addScaledVector(b.v,dt);b.life-=dt;if(b.life<=0||p.y<0||solid(p.x,p.y,p.z))b.dead=true;
        else for(const a of allies)if(!a.fall&&a.m.position.distanceTo(p)<1.6){a.hp-=10;b.dead=true;break}}
      if(!dead&&!over&&!hitB.has(b.id)&&p.distanceTo(P.pos)<1.5){hitB.add(b.id);hurt(10)}}
    bul=bul.filter(b=>{if(b.dead){scene.remove(b.m);return false}return true});
    // allied automatons (host sim)
    if(host())for(const a of allies){
      const p=a.m.position;
      if(a.fall){p.y-=32*dt;if(p.y<=1.6){p.y=1.6;a.fall=0;applyShot(new THREE.Vector3(Math.round(p.x*2)/2,1,Math.round(p.z*2)/2),false);boom(90,.7,.4)}continue}
      let tgt=null,bd=1e9;for(const e of enemies){if(e.dead)continue;const d=e.m.position.distanceTo(p);if(d<bd){bd=d;tgt=e}}
      let goal=null;if(tgt&&bd>14)goal=tgt.m.position;else if(!tgt){let fd=1e9;for(const t of pp){const d=t.distanceTo(p);if(d<fd){fd=d;goal=t}}if(fd<8)goal=null}
      if(goal){const dx=goal.x-p.x,dz=goal.z-p.z,l=Math.hypot(dx,dz)||1,nx=p.x+dx/l*7*dt,nz=p.z+dz/l*7*dt;
        if(solid(nx,1,nz)||solid(nx,3.5,nz)){if((a.bc-=dt)<=0){a.bc=1.2;applyShot(new THREE.Vector3(Math.round((p.x+dx/l*3)*2)/2,1,Math.round((p.z+dz/l*3)*2)/2),false)}}else{p.x=nx;p.z=nz}
        a.m.rotation.y=Math.atan2(-dx,-dz)}
      a.cd-=dt;if(tgt&&bd<36&&a.cd<=0){a.cd=Math.max(.5,1.6-.1*a.lvl);const tp=tgt.m.position.clone(),r=2.5+.5*a.lvl;
        enemies.forEach(e=>{if(!e.dead&&e.m.position.distanceTo(tp)<r){e.dead=true;kill(e)}});
        const mu=p.clone();mu.y+=2;beam(mu,tp);boom(700,.25,.1);
        G.fx.push([++G.fxn,mu.x,mu.y,mu.z,tp.x,tp.y,tp.z].map((v,i)=>i?Math.round(v):v).join(','));if(G.fx.length>4)G.fx.shift()}
      if(a.hp<=0)a.dead=true;
    }
    allies=allies.filter(a=>{if(a.dead){burst(a.m.position,new THREE.Color(0xff9d3c),40);scene.remove(a.m);return false}return true});
    enemies=enemies.filter(e=>!e.dead);
    // powerups
    if(!dead&&!over)for(const p of pups){if(picked.has(p.id))continue;const q=p.m.position;if(Math.hypot(q.x-P.pos.x,q.z-P.pos.z)<2.2&&Math.abs(P.pos.y-1.7-q.y)<2.5){picked.add(p.id);
      if(p.type===0)P.hp=Math.min(100,P.hp+50);else if(p.type===1)ovc=12;else if(p.type===3)mg=25;else if(p.type===4){if(host())emp(P.pos)}else shd=12;noteS=PNM[p.type]+' ONLINE';noteT=2;boom(900,.3,.15);
      if(host())p.dead=1;else if(room)room.presence({pk:[++kn,p.id]}).catch(()=>{})}}
    pups=pups.filter(p=>{if(p.dead||(picked.has(p.id)&&!hostFlag)){scene.remove(p.m);return false}return true});
    if(P.hp<=0&&!dead){dead=true;boom(120,.8,.4)}
    if(G.mode===1&&dead&&G.ph===2){resT-=dt;if(resT<=0)respawn()}
    if(host()&&G.ph===1){G.cd-=dt;if(G.cd<=0){G.ph=2;if(G.mode===0){spawnWave();dropPlasma()}}}
    if(host()&&G.mode===1&&G.ph===2&&!G.vic&&(G.tk[0]>=KT||G.tk[1]>=KT)){G.vic=1;G.win=G.tk[0]>=KT?0:1;G.t=14}
    if(host()&&G.ph===2&&!G.vic&&!G.go&&G.mode===0){
      if(!enemies.length){const c=G.w;G.w++;if(G.w>GOAL){G.vic=1;G.t=14}else{spawnWave();dropPup();if(G.w>=3&&G.w%2===1)dropPup(4);dropPlasma()}}
      if(P.hp<=0&&![...remotes.values()].some(r=>r.hp>0)){G.go=1;G.t=5}
    }
    if(host()&&(G.vic||G.go)){G.t-=dt;if(G.t<=0){G.vic=G.go=0;G.sd=(Math.random()*1e9)|0;G.ep++;G.w=1;newWorld();G.ph=1;G.cd=6}}
    if(G.w>lastW){lastW=G.w;P.hp=Math.min(100,P.hp+15);if(dead){dead=false;P.hp=50}}
  }
  cam.position.copy(P.pos);if(dead)cam.position.y=P.pos.y-1.2;cam.position.y-=cOff;cam.rotation.set(P.pitch,P.yaw,0);cam.updateMatrixWorld();
  gun.position.z+=(-.55-gun.position.z)*Math.min(1,dt*10);flashL.intensity*=.8;
  rings.forEach((r,i)=>r.material.color.setHex(mg>0?0xff4dff:(P.en>=25?0x4df0ff:0x1a4a50)).multiplyScalar(.5+.5*Math.sin(now/200-i)*(P.en/100)+.4));
  for(let i=beams.length-1;i>=0;i--){const b=beams[i];b.l-=dt;b.m.material.opacity=Math.max(0,b.l*4);if(b.l<=0){scene.remove(b.m);beams.splice(i,1)}}
  for(let i=0;i<PN;i++){if(pl[i]<=0)continue;pl[i]-=dt;const j=i*3;pv[j+1]-=9*dt;pp[j]+=pv[j]*dt;pp[j+1]+=pv[j+1]*dt;pp[j+2]+=pv[j+2]*dt;
    if(pp[j+1]<0){pp[j+1]=0;pv[j+1]*=-.3;pv[j]*=.7;pv[j+2]*=.7}if(pl[i]<=0)pp[j+1]=-999}
  pg.attributes.position.needsUpdate=true;pg.attributes.color.needsUpdate=true;
  $('hp').firstChild.style.width=Math.max(0,P.hp)+'%';$('en').firstChild.style.width=P.en+'%';
  $('score').textContent=host()?P.score:Math.max(P.score,G.sc);$('foes').textContent=enemies.length;$('wave').textContent=Math.min(G.w,GOAL);$('sq').textContent=seats;
  if(G.ph===1&&lastPh!==1&&G.mode===1&&myF>=0&&!over)respawn();
  if(G.ph!==lastPh){if(lastPh===1&&G.ph===2){noteS='GO!';noteT=1.5;boom(300,.5,.3)}lastPh=G.ph}
  if(G.ph===1&&Math.ceil(G.cd)!==lastCd){lastCd=Math.ceil(G.cd);boom(660,.15,.15)}
  {const pv=G.mode===1,mk=k6(myKey);$('pve').style.display=pv?'none':'';$('pv').style.display=pv?'block':'none';$('sl').textContent=pv?'KILLS':'ATOMS';
   if($('ov').style.display!=='none'){const s2=!(hostFlag&&G.ph===0&&!modePicked);$('s1').style.display=s2?'none':'';$('s2').style.display=s2?'':'none';
     $('mdt').textContent='MODE: '+(pv?'PVP':'PVE CO-OP')+(hostFlag?'':' (SET BY HOST)');if(lastIns!==G.mode){lastIns=G.mode;$('ins').innerHTML=pv?INS_PVP:INS_PVE}
     $('bk').style.display=hostFlag&&G.ph===0?'':'none';
     if(!shBusy)$('sh').textContent=roomCode?'COPY INVITE LINK':'INVITE FRIENDS (SHARED GAME)';
     $('nst').textContent=roomCode?(room?'SHARED GAME - ROOM '+roomCode.toUpperCase()+' ('+seats+'/10 PLAYERS)':'CONNECTING TO SHARED GAME...'):'SOLO GAME - PRIVATE, NOBODY ELSE CAN JOIN';$('joinbox').style.display=!roomCode&&over?'':'none';$('go').textContent=over?(hostFlag?'ENTER LOBBY':'ENTER GAME'):'RESUME';
     if(room&&room.kick&&hostFlag){const ks=[...remotes.keys()].join();if(ks!==plKey){plKey=ks;const pl=$('plist');pl.textContent='';remotes.forEach((a,id)=>{const b=document.createElement('button');b.className='bt';b.style.cssText='padding:4px 10px;margin:2px';b.textContent='KICK '+(a.name||'UNIT');b.addEventListener('click',e=>{e.stopPropagation();room.kick(id)});pl.appendChild(b)})}$('plist').style.display=remotes.size?'':'none'}else $('plist').style.display='none'}
   $('fcbox').style.display=pv?'':'none';
   $('f0').style.background=myF===0?'#4a2a4a':'#2a2118';$('f1').style.background=myF===1?'#4a4a1a':'#2a2118';
   if(pv){const ks=G.sb[mk]||0,rdy=myF>=0&&Math.floor(ks/10)>used;$('score').textContent=ks;
     $('pv').innerHTML='<span style="color:#ff4dff">LEGION '+num(G.tk[0])+'</span> | FIRST TO '+KT+' | <span style="color:#fff23a">VOLT '+num(G.tk[1])+'</span><br>'+(myF<0?'':(rdy?'<b style="color:'+FCSS[myF]+'">'+['PLASMA MINIGUN','EMP BURST'][myF]+' READY - PRESS F</b>':'POWER '+num(ks%10)+'/10 KILLS'))}}
  {const sv=tabDown||G.vic||G.go;$('sbp').style.display=sv?'block':'none';if(sv&&now-lastSb>200){lastSb=now;renderSB()}}
  if(lockFail&&!locked&&!over)$('rm').textContent='CURSOR LOCK BLOCKED: HOLD A MOUSE BUTTON AND DRAG TO LOOK';
  $('bn').style.fontSize=G.ph===1?'56px':'22px';$('bs').style.display=hostFlag&&G.ph===0?'':'none';
  $('bmb').textContent=bombsN+'/3';$('fx').textContent=(empT>0?'WEAPONS OFFLINE '+empT.toFixed(0)+'s  ':'')+(mg>0?'PLASMA MINIGUN '+mg.toFixed(0)+'s  ':'')+(ovc>0?'OVERCHARGE '+ovc.toFixed(0)+'s  ':'')+(shd>0?'SHIELD '+shd.toFixed(0)+'s':'');
  $('bn').textContent=G.ph===1?'MISSION STARTS IN '+Math.max(1,Math.ceil(G.cd)):G.ph===0?(hostFlag?'PRESS ENTER TO START THE MISSION':'WAITING FOR HOST TO START'):G.vic?(G.mode===1?'WINNER: '+FN[G.win===1?1:0]:'MISSION COMPLETE - WELL DONE, UNITS'):G.go?'SQUAD LOST - REBOOTING':noteT>0?noteS:dead?(G.mode===1?'ATOMISED - RESPAWN IN '+Math.max(1,Math.ceil(resT)):'UNIT DOWN - REVIVE ON NEXT WAVE'):spec?'ROOM FULL - SPECTATING':'';
  if(room&&now-lastSend>66){lastSend=now;sendPresence()}
  animFx(dt,now);if(!document.hidden)R.render(scene,cam);
}
newWorld();requestAnimationFrame(loop);
setInterval(()=>{if(!document.hidden)return;const n=performance.now();let c=0;while(last<n&&c++<40)frame(Math.min(last+50,n))},500);
roomCode=parseCode(location.hash);if(roomCode)goOnline(roomCode);
