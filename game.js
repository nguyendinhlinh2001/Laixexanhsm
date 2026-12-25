import * as THREE from "three";

const $ = id => document.getElementById(id);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xbad9d6);
scene.fog = new THREE.Fog(0xbad9d6, 70, 260);

const renderer = new THREE.WebGLRenderer({antialias:true,powerPreference:"high-performance"});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(innerWidth,innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
$("view").appendChild(renderer.domElement);

const hemi = new THREE.HemisphereLight(0xeefcff,0x557064,2);
const sun = new THREE.DirectionalLight(0xfff1d5,2.2);
sun.position.set(-35,60,-20);
scene.add(hemi,sun);

const mat = color => new THREE.MeshLambertMaterial({color});
const box = (parent,x,y,z,w,h,d,material) => {
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);parent.add(m);return m;
};
const canvasTexture=(w,h,draw)=>{
  const c=document.createElement("canvas");c.width=w;c.height=h;draw(c,c.getContext("2d"));
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=2;return t;
};

const roadTexture=canvasTexture(256,256,(c,x)=>{
  x.fillStyle="#586268";x.fillRect(0,0,256,256);
  x.fillStyle="#667177";for(let i=0;i<650;i++){const p=(i*73)%256;x.fillRect(p,(i*47)%256,1,1)}
  x.fillStyle="#e9ecdf";for(let z=18;z<256;z+=64){x.fillRect(124,z,8,34)}
  x.fillStyle="#d9aa47";x.fillRect(62,0,3,256);x.fillRect(191,0,3,256);
});
roadTexture.wrapS=roadTexture.wrapT=THREE.RepeatWrapping;roadTexture.repeat.set(1,40);
const sidewalkTexture=canvasTexture(128,128,(c,x)=>{
  x.fillStyle="#b9b8ac";x.fillRect(0,0,128,128);
  x.strokeStyle="#96998f";x.lineWidth=2;for(let i=0;i<128;i+=16){x.beginPath();x.moveTo(i,0);x.lineTo(i,128);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(128,i);x.stroke()}
});
sidewalkTexture.wrapS=sidewalkTexture.wrapT=THREE.RepeatWrapping;sidewalkTexture.repeat.set(2,80);

const world=new THREE.Group();scene.add(world);
box(world,0,-.25,0,18,.5,1200,new THREE.MeshLambertMaterial({map:roadTexture}));
for(const side of [-1,1]){
  box(world,side*10,-.04,0,2.2,.25,1200,new THREE.MeshLambertMaterial({map:sidewalkTexture}));
  box(world,side*13.5,-.35,0,5,.3,1200,mat(0x75a588));
}

// Zebra crossings and Vietnamese-style street furniture
for(let z=-540;z<560;z+=70){
  for(let x=-7;x<=7;x+=2){box(world,x,.02,z,1.15,.025,7,mat(0xecece1))}
  if(z%210===0){
    for(const side of [-1,1]){
      box(world,side*7.8,2.2,z,.12,4.4,.12,mat(0x596a66));
      box(world,side*7.8,4.45,z,.9,.12,.25,mat(0xcce7d6));
    }
  }
}

const buildingColors=[0xd5b5a1,0xb9c6c2,0xe1d0b2,0xa9bcb7,0xd3bec5];
for(let z=-560,i=0;z<560;z+=30,i++){
  for(const side of [-1,1]){
    const h=12+(i*7)%24,w=8+(i%3)*1.5,x=side*(17+(i%2)*2);
    box(world,x,h/2-.3,z,w,h,18,mat(buildingColors[(i+(side>0?2:0))%buildingColors.length]));
    for(let y=3;y<h-2;y+=4){
      box(world,x,y,z-9.05,w*.65,.12,.04,mat(0x557e80));
    }
    if(i%4===0){
      const sign=canvasTexture(256,64,(c,xctx)=>{
        xctx.fillStyle=i%8===0?"#167d70":"#f4c95d";xctx.fillRect(0,0,256,64);
        xctx.fillStyle="#fff";xctx.font="bold 30px Arial";xctx.textAlign="center";
        xctx.fillText(i%8===0?"SIÊU THỊ":"CÀ PHÊ XANH",128,43);
      });
      box(world,x,3,z-9.3,w*.75,.8,.12,new THREE.MeshLambertMaterial({map:sign}));
    }
  }
  if(i%2===0){
    for(const side of [-1,1]){
      const trunk=box(world,side*8.4,.8,z+8,.28,1.6,.28,mat(0x765840));
      const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.25,0),mat(i%4===0?0x459c66:0x64ad77));crown.position.set(side*8.4,2.05,z+8);world.add(crown);
    }
  }
}

const chargers=[];
for(const z of [-420,-180,150,420]){
  const station=new THREE.Group();station.position.set(z<0?7.2:-7.2,0,z);world.add(station);
  box(station,0,.8,0,1.6,1.6,.9,mat(0x087a66));box(station,0,1.35,-.48,.95,.28,.06,mat(0x77f0d1));
  box(station,0,.12,0,2.2,.12,3.5,mat(0x1eb69b));
  const sign=new THREE.Mesh(new THREE.BoxGeometry(1.9,1.1,.12),mat(0xeafff8));sign.position.set(0,2.35,-.55);station.add(sign);
  box(station,0,2.35,-.62,1.65,.82,.05,mat(0x087a66));
  chargers.push(station);
}

const trafficLights=[];
for(const z of [-280,0,280]){
  for(const side of [-1,1]){
    const g=new THREE.Group();g.position.set(side*8.8,0,z);world.add(g);
    box(g,0,2.5,0,.12,5,.12,mat(0x44514f));
    box(g,0,4.2,0,.7,1.7,.3,mat(0x263431));
    for(let i=0;i<3;i++){const lamp=new THREE.Mesh(new THREE.SphereGeometry(.18,8,6),mat(i===0?0x27352f:i===1?0x4a4526:0x4a2528));lamp.position.set(0,3.7+i*.42,-.18);g.add(lamp)}
    g.userData.lights=g.children.slice(-3);trafficLights.push(g);
  }
}

const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,500);
let cameraMode=0;
camera.position.set(0,5,-10);
const look=new THREE.Vector3();

let save={money:100000,unlocked:["bike"],vehicle:"bike",trips:0,rating:5};
try{
  const s=JSON.parse(localStorage.getItem("xanh-sm-save")||"null");
  if(s){save={...save,...s,money:Number(s.money)||100000,rating:THREE.MathUtils.clamp(Number(s.rating)||5,1,5)}}
}catch(e){}
const persist=()=>{try{localStorage.setItem("xanh-sm-save",JSON.stringify(save))}catch(e){}};
const moneyText=n=>Math.round(n).toLocaleString("vi-VN")+"đ";

const vehicleSpecs=[
  {id:"bike",name:"Xanh SM Bike",cost:0,note:"VinFast Feliz S • xanh ngọc",icon:"◉"},
  {id:"taxi",name:"Xanh SM Taxi",cost:150000,note:"VF 5 / VF e34 • kinh doanh",icon:"▰"},
  {id:"luxury",name:"Xanh SM Luxury",cost:450000,note:"VF 8 • hạng sang",icon:"◆"}
];

class SoundManager{
  constructor(){try{this.muted=localStorage.getItem("xanh-sm-muted")==="true"}catch{this.muted=false};this.ctx=null;this.master=null;this.engine=null;this.engineGain=null}
  unlock(){
    if(!this.ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;this.ctx=new AC();this.master=this.ctx.createGain();this.master.gain.value=this.muted?0:.32;this.master.connect(this.ctx.destination);this.engine=this.ctx.createOscillator();this.engine.type="sine";this.engineGain=this.ctx.createGain();this.engineGain.gain.value=0;this.engine.connect(this.engineGain);this.engineGain.connect(this.master);this.engine.start()}
    if(this.ctx.state==="suspended")this.ctx.resume();
  }
  tone(f,delay,d,wave="sine",v=.16,end=f){
    if(!this.ctx||this.muted)return;const t=this.ctx.currentTime+delay,o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type=wave;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(30,end),t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(this.master);o.start(t);o.stop(t+d+.03);
  }
  bell(){this.unlock();this.tone(760,.02,.22,"sine",.18,980);this.tone(980,.16,.25,"triangle",.16,1180);this.tone(1180,.34,.3,"sine",.14,1050)}
  horn(){this.unlock();if(!this.ctx||this.muted)return;const t=this.ctx.currentTime,f=this.ctx.createBiquadFilter(),g=this.ctx.createGain();f.type="lowpass";f.frequency.value=1100;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.34,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+.5);f.connect(g);g.connect(this.master);for(const [wave,freq]of [["sawtooth",392],["square",415]]){const o=this.ctx.createOscillator();o.type=wave;o.frequency.value=freq;o.connect(f);o.start(t);o.stop(t+.52)}}
  collision(){this.unlock();if(!this.ctx||this.muted)return;const t=this.ctx.currentTime,o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type="sine";o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(45,t+.25);g.gain.setValueAtTime(.28,t);g.gain.exponentialRampToValueAtTime(.0001,t+.28);o.connect(g);g.connect(this.master);o.start(t);o.stop(t+.29);const len=this.ctx.sampleRate*.18,b=this.ctx.createBuffer(1,len,this.ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);const n=this.ctx.createBufferSource(),f=this.ctx.createBiquadFilter(),ng=this.ctx.createGain();n.buffer=b;f.type="lowpass";f.frequency.value=900;ng.gain.setValueAtTime(.18,t);ng.gain.exponentialRampToValueAtTime(.0001,t+.18);n.connect(f);f.connect(ng);ng.connect(this.master);n.start(t)}
  engine(speed){if(!this.ctx||!this.engine)return;this.engine.frequency.setTargetAtTime(55+Math.min(Math.abs(speed),85)*2.2,this.ctx.currentTime,.12);this.engineGain.gain.setTargetAtTime(this.muted?0:Math.min(.04,Math.abs(speed)*.0005),this.ctx.currentTime,.14)}
  charge(active,battery){if(!active||!this.ctx||this.muted)return;if(battery>=99.9&&!this.full){this.full=true;this.tone(1040,.02,.28,"sine",.18,1320)}else if(battery<99.9&&this.ctx.currentTime>(this.lastCharge||0)){this.lastCharge=this.ctx.currentTime+2;this.tone(260,.02,.38,"sine",.09,520);this.full=false}}
  toggle(){this.unlock();this.muted=!this.muted;try{localStorage.setItem("xanh-sm-muted",String(this.muted))}catch(e){}if(this.master)this.master.gain.setTargetAtTime(this.muted?0:.32,this.ctx.currentTime,.03);$("sound-button").textContent=this.muted?"🔇":"🔊"}
}
const sound=new SoundManager();
try{sound.muted=localStorage.getItem("xanh-sm-muted")==="true"}catch(e){}
document.addEventListener("pointerdown",()=>sound.unlock(),{once:true,capture:true});
document.addEventListener("keydown",()=>sound.unlock(),{once:true,capture:true});

const wheelTexture=()=>canvasTexture(512,512,(c,x)=>{
  x.fillStyle="#111";x.fillRect(0,0,512,512);x.fillStyle="#00bfa5";x.font="bold 62px Arial";x.textAlign="center";x.fillText("XANH SM",256,285);x.fillStyle="#ffd95a";x.fillRect(145,315,222,42);x.fillStyle="#222";x.font="bold 24px Arial";x.fillText("30K-888.88",256,344);
});

let vehicle=new THREE.Group();scene.add(vehicle);
const tireMat=mat(0x1b2020),bikeMat=mat(0x00bfa5),darkMat=mat(0x183b36);
function makeBike(){
  box(vehicle,0,.75,0,.46,.32,1.35,bikeMat);box(vehicle,0,1.08,.3,.5,.5,.5,bikeMat);box(vehicle,0,1.42,.2,.8,.08,.9,darkMat);
  for(const z of [-.62,.65]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.16,10),tireMat);w.rotation.z=Math.PI/2;w.position.set(0,.36,z);vehicle.add(w)}
  box(vehicle,0,1.55,-.1,.42,.55,.34,darkMat);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.24,10,7),mat(0xc48a66));head.position.set(0,1.98,.12);vehicle.add(head);
  const helmet=new THREE.Mesh(new THREE.SphereGeometry(.29,10,7,0,Math.PI*2,0,Math.PI*.58),bikeMat);helmet.position.set(0,2.08,.1);vehicle.add(helmet);
  box(vehicle,0,1.98,.33,.36,.12,.04,mat(0x99d1cf));
  box(vehicle,0,1.02,.72,.25,.12,.06,mat(0xfff1aa));
  const logo=new THREE.Mesh(new THREE.PlaneGeometry(.42,.17),new THREE.MeshLambertMaterial({map:wheelTexture(),transparent:true}));logo.position.set(.46,.96,.15);logo.rotation.y=Math.PI/2;vehicle.add(logo);
}
function makeCar(luxury=false){
  const body=mat(luxury?0x008c7d:0x00a98f),width=luxury?1.85:1.62;
  box(vehicle,0,.65,0,width,.72,3.2,body);box(vehicle,0,1.2,-.18,width*.82,.7,1.55,mat(0x668f8e));
  box(vehicle,0,.32,0,width+.12,.16,2.8,darkMat);
  for(const x of [-width/2,width/2])for(const z of [-1.05,1.05]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.18,12),tireMat);w.rotation.z=Math.PI/2;w.position.set(x,.38,z);vehicle.add(w)}
  for(const x of [-.5,.5])box(vehicle,x,.82,1.62,.22,.14,.05,mat(0xfff2bb));
  for(const x of [-.5,.5])box(vehicle,x,.82,-1.62,.22,.14,.05,mat(0xff3345));
  box(vehicle,0,.82,-1.66,.88,.12,.05,mat(0xffc54e));
  const plate=new THREE.Mesh(new THREE.PlaneGeometry(.82,.24),new THREE.MeshLambertMaterial({map:wheelTexture()}));plate.position.set(0,.72,-1.64);plate.rotation.y=Math.PI;vehicle.add(plate);
  const logo=new THREE.Mesh(new THREE.PlaneGeometry(.55,.18),new THREE.MeshLambertMaterial({map:wheelTexture(),transparent:true}));logo.position.set(width/2+.01,.94,.2);logo.rotation.y=Math.PI/2;vehicle.add(logo);
}
function buildVehicle(){vehicle.clear();if(save.vehicle==="bike")makeBike();else makeCar(save.vehicle==="luxury")}
buildVehicle();

const leftHeadlight=new THREE.SpotLight(0xfff1b8,0,38,Math.PI/7,.55,1);
leftHeadlight.position.set(-.55,1,1.7);const leftTarget=new THREE.Object3D();leftTarget.position.set(-.55,0,18);scene.add(leftTarget);leftHeadlight.target=leftTarget;scene.add(leftHeadlight);
const rightHeadlight=leftHeadlight.clone();rightHeadlight.position.set(.55,1,1.7);const rightTarget=new THREE.Object3D();rightTarget.position.set(.55,0,18);scene.add(rightTarget);rightHeadlight.target=rightTarget;scene.add(rightHeadlight);

const npcs=[];
for(let i=0;i<10;i++){
  const g=new THREE.Group();box(g,0,.55,0,1.45,.62,2.7,mat([0xf2eee5,0x4d91b2,0xffbd55,0xaab8b1,0xe16965][i%5]));
  box(g,0,1.02,-.12,1.1,.45,1.25,mat(0x638b8a));
  g.position.set(i%2?-1.8:1.8,0,-180+i*38);g.userData.speed=2.5+(i%4)*.8;npcs.push(g);scene.add(g);
}

const inputs={left:false,right:false,throttle:false,brake:false};
const keys={ArrowLeft:"left",KeyA:"left",ArrowRight:"right",KeyD:"right",ArrowUp:"throttle",KeyW:"throttle",ArrowDown:"brake",KeyS:"brake",Space:"brake"};
window.addEventListener("keydown",e=>{if(e.code==="KeyH"){sound.horn();e.preventDefault();return}if(e.code==="KeyC"){cameraMode=(cameraMode+1)%3;e.preventDefault();return}if(e.code==="KeyL"){headlights=!headlights;e.preventDefault();return}const k=keys[e.code];if(k){inputs[k]=true;e.preventDefault()}});
window.addEventListener("keyup",e=>{const k=keys[e.code];if(k)inputs[k]=false});
document.querySelectorAll("[data-control]").forEach(b=>{
  b.addEventListener("pointerdown",e=>{e.preventDefault();b.setPointerCapture(e.pointerId);if(b.dataset.control==="horn")sound.horn();else inputs[b.dataset.control]=true;b.classList.add("active")});
  const up=e=>{e.preventDefault();if(b.dataset.control==="horn")return;inputs[b.dataset.control]=false;b.classList.remove("active")};
  b.addEventListener("pointerup",up);b.addEventListener("pointercancel",up);
});

let steering=0;
const wheel=$("steering-wheel");
wheel.addEventListener("pointerdown",e=>{wheel.setPointerCapture(e.pointerId);steeringDrag(e)});
wheel.addEventListener("pointermove",e=>{if(e.buttons)steeringDrag(e)});
wheel.addEventListener("pointerup",()=>{steering=0;wheel.style.transform="rotate(0deg)"});
function steeringDrag(e){const r=wheel.getBoundingClientRect();const x=e.clientX-(r.left+r.width/2);steering=THREE.MathUtils.clamp(x/45,-1,1);wheel.style.transform=`rotate(${steering*85}deg)`}

let playerX=0,playerZ=0,speed=0,battery=100,rating=save.rating||5,collisionCool=0;
let trip=null,offer=null,offerTime=15,headlights=false,weather="day";

function toast(t){const m=$("toast");m.textContent=t;m.classList.add("show");clearTimeout(m.hideTimer);m.hideTimer=setTimeout(()=>m.classList.remove("show"),2200)}
function updateHud(){
  $("money").textContent=moneyText(save.money);$("rating").textContent=save.rating.toFixed(2);$("speed").textContent=Math.round(Math.abs(speed));
  $("battery").textContent=Math.ceil(battery)+"%";$("battery-bar").style.width=battery+"%";$("range").textContent=`Tầm xa ước tính: ${Math.round(battery*1.8)} km`;
  document.querySelectorAll(".gear-row b").forEach(b=>b.classList.toggle("active",speed<-.8&&b.textContent==="R"||Math.abs(speed)<.8&&b.textContent==="P"||speed>=.8&&b.textContent==="D"));
  const navDir=trip?speed>20?"THẲNG":"THEO MŨI TÊN":"CHỜ CUỐC";
  $("road-name").textContent=trip?trip.phase==="pickup"?trip.pickup:trip.drop:"Đường Trần Hưng Đạo";
  $("nav-distance").textContent=trip?`${Math.max(0,Math.round(Math.hypot(trip.phase==="pickup"?trip.pickX-playerX:trip.dropX-playerX,trip.phase==="pickup"?trip.pickZ-playerZ:trip.dropZ-playerZ)*10))} m`:navDir;
  $("turn-arrow").textContent=trip?(steering<-0.2?"←":steering>0.2?"→":"↑"):"↑";
}

const pickups=["Vincom Bà Triệu","Landmark 81","Ga Metro Bến Thành","Chợ Đêm Hàng Da","Công viên Thống Nhất"];
const drops=["Hồ Hoàn Kiếm","Chợ Bến Thành","Times City","Phố đi bộ Nguyễn Huệ","Nhà hát thành phố"];
function showOffer(){
  const s=save.vehicle==="bike"?"Xanh SM Bike":save.vehicle==="luxury"?"Xanh SM Luxury":"Xanh SM Taxi";
  const p=pickups[Math.floor(Math.random()*pickups.length)],d=drops[Math.floor(Math.random()*drops.length)];
  offer={pickup:p,drop:d,distance:1.5+Math.random()*3,fare:38000+Math.floor(Math.random()*32)*1000,service:s,pickX:(Math.random()-.5)*9,pickZ:playerZ+45+Math.random()*45,dropX:(Math.random()-.5)*9,dropZ:playerZ+180+Math.random()*120};
  $("pickup-name").textContent=p;$("drop-name").textContent=d;$("trip-service").textContent=s;$("trip-fare").textContent=moneyText(offer.fare);$("trip-distance").textContent=offer.distance.toFixed(1).replace(".",",")+" km";
  $("countdown").textContent="15";$("trip-sheet").hidden=false;$("trip-actions").hidden=false;$("trip-progress").hidden=true;offerTime=15;sound.bell();
}
$("accept-trip").onclick=()=>{if(!offer)return;trip={...offer,phase:"pickup"};offer=null;$("trip-actions").hidden=true;$("trip-progress").hidden=false;$("pickup-action").hidden=false;$("finish-action").hidden=true;makeMarker(0x20d2a8);toast("Cuốc đã nhận. Hãy đến điểm đón.");sound.bell()};
$("skip-trip").onclick=()=>{$("trip-sheet").hidden=true;offer=null;offerTime=20};
$("pickup-action").onclick=()=>{if(!trip)return;trip.phase="drop";$("pickup-action").hidden=true;$("finish-action").hidden=false;makeMarker(0xff5663);toast("Đã đón khách. Đi đến điểm trả.")};
$("finish-action").onclick=()=>{if(!trip)return;const fare=trip.fare;save.money+=fare;save.trips=(save.trips||0)+1;save.rating=THREE.MathUtils.clamp(save.rating+.03,1,5);persist();trip=null;marker.visible=false;$("trip-sheet").hidden=true;offerTime=12;toast("Hoàn thành cuốc! "+moneyText(fare));sound.bell()};

$("shop-button").onclick=()=>{renderShop();$("shop-modal").hidden=false};
$("close-shop").onclick=()=>{$("shop-modal").hidden=true};
$("settings-button").onclick=()=>{$("settings-modal").hidden=false};
$("close-settings").onclick=()=>{$("settings-modal").hidden=false};
$("camera-button").onclick=()=>{cameraMode=(cameraMode+1)%3;toast(["Góc sau xe","Góc lái","Góc trên cao"][cameraMode])};
$("sound-button").onclick=()=>sound.toggle();
$("light-button").onclick=()=>{headlights=!headlights;toast(headlights?"Đèn pha đang bật":"Đèn pha đã tắt")};
$("online-button").onclick=()=>{$("online-button").classList.toggle("offline");$("online-button").querySelector("span").textContent=$("online-button").classList.contains("offline")?"Ngoại tuyến":"Đang trực tuyến"};
document.querySelectorAll("[data-weather]").forEach(b=>b.onclick=()=>{
  weather=b.dataset.weather;document.querySelectorAll("[data-weather]").forEach(x=>x.classList.remove("active"));b.classList.add("active");
  if(weather==="day"){scene.background.set(0xbad9d6);scene.fog.color.set(0xbad9d6);hemi.intensity=2;sun.intensity=2.2}
  if(weather==="sunset"){scene.background.set(0xdba58a);scene.fog.color.set(0xdba58a);hemi.intensity=1.5;sun.intensity=1.8}
  if(weather==="night"){scene.background.set(0x0b1830);scene.fog.color.set(0x0b1830);hemi.intensity=.55;sun.intensity=.35}
});
function renderShop(){
  const list=$("vehicle-list");list.replaceChildren();
  for(const v of vehicleSpecs){const card=document.createElement("div");card.className="vehicle-card";const unlocked=(save.unlocked||["bike"]).includes(v.id);card.innerHTML=`<i>${v.icon}</i><div><strong>${v.name}</strong><small>${v.note}</small></div>`;const button=document.createElement("button");button.textContent=unlocked?(save.vehicle===v.id?"ĐANG DÙNG":"CHỌN"):moneyText(v.cost);button.disabled=unlocked?save.vehicle===v.id:save.money<v.cost;button.onclick=()=>{if(!unlocked){save.money-=v.cost;save.unlocked.push(v.id)}save.vehicle=v.id;buildVehicle();persist();renderShop();toast("Đã chọn "+v.name);};card.append(button);list.append(card)}
}

function damage(){
  if(collisionCool>0)return;collisionCool=2;sound.collision();save.money=Math.max(0,save.money-7000);save.rating=THREE.MathUtils.clamp(save.rating-.1,1,5);persist();toast("Va chạm! Trừ 7.000đ và 0.10 sao");
}
function rescue(){battery=35;speed=0;save.money=Math.max(0,save.money-25000);persist();toast("Cứu hộ: pin 35%, phí 25.000đ")}

const marker=new THREE.Group();scene.add(marker);
function makeMarker(color){
  marker.clear();const beam=new THREE.Mesh(new THREE.CylinderGeometry(.35,.8,6,8,1,true),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.45,depthWrite:false}));beam.position.y=3.3;marker.add(beam);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(1.1,.08,6,16),new THREE.MeshBasicMaterial({color}));ring.rotation.x=Math.PI/2;marker.add(ring);
}
makeMarker(0x16c6a2);

let offerTimer=4,chargeAt=0,atCharger=false,lastMap=0;
const clock=new THREE.Clock();
function animate(){
  requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);collisionCool=Math.max(0,collisionCool-dt);
  steering=inputs.left?-1:inputs.right?1:steering;
  if(inputs.throttle&&battery>0)speed+=28*dt;else if(inputs.brake)speed*=Math.max(0,1-dt*5.5);else speed*=Math.max(0,1-dt*1.1);
  speed=THREE.MathUtils.clamp(speed,-12,save.vehicle==="bike"?72:92);
  battery=Math.max(0,battery-(inputs.throttle?dt*(.025+Math.abs(speed)*.00055):0));
  playerX+=steering*dt*(1.7+Math.abs(speed)*.05)*(speed<0?-1:1);playerX=THREE.MathUtils.clamp(playerX,-13,13);playerZ+=speed*dt*.12;
  vehicle.position.set(playerX,0,playerZ);vehicle.rotation.y=steering*.16;
  leftHeadlight.position.set(playerX-.55,1,playerZ+1.7);leftTarget.position.set(playerX-.55,0,playerZ+18);
  rightHeadlight.position.set(playerX+.55,1,playerZ+1.7);rightTarget.position.set(playerX+.55,0,playerZ+18);
  leftHeadlight.intensity=rightHeadlight.intensity=headlights&&(weather==="night"||weather==="sunset")?2.8:0;
  if(cameraMode===0){camera.position.lerp(new THREE.Vector3(playerX,5.2,playerZ-10.5),1-Math.exp(-5*dt));look.lerp(new THREE.Vector3(playerX,1.1,playerZ+7),1-Math.exp(-6*dt))}
  if(cameraMode===1){camera.position.lerp(new THREE.Vector3(playerX,2.05,playerZ+1),1-Math.exp(-8*dt));look.lerp(new THREE.Vector3(playerX,1.7,playerZ+15),1-Math.exp(-8*dt))}
  if(cameraMode===2){camera.position.lerp(new THREE.Vector3(playerX,28,playerZ-10),1-Math.exp(-4*dt));look.lerp(new THREE.Vector3(playerX,0,playerZ+8),1-Math.exp(-5*dt))}
  camera.lookAt(look);

  const lightPhase=Math.floor(performance.now()/7000)%3;
  for(const g of trafficLights){
    for(let i=0;i<g.userData.lights.length;i++){
      const active=(lightPhase===0&&i===2)||(lightPhase===1&&i===1)||(lightPhase===2&&i===0);
      g.userData.lights[i].material.color.set(active?(i===0?0xff4d57:i===1?0xffd55e:0x47d7a7):0x26352f);
    }
  }
  for(const npc of npcs){
    let stop=false;
    if(lightPhase===2){
      for(const g of trafficLights){
        if(Math.abs(npc.position.z-g.position.z)<12)stop=true;
      }
    }
    if(!stop)npc.position.z+=npc.userData.speed*dt;
    if(npc.position.z>playerZ+100)npc.position.z=playerZ-260;if(npc.position.z<playerZ-280)npc.position.z=playerZ+100;if(Math.abs(npc.position.x-playerX)<1.4&&Math.abs(npc.position.z-playerZ)<2.2&&Math.abs(speed)>8)damage()}
  if(Math.abs(playerX)>8.3&&Math.abs(speed)>12)damage();

  atCharger=false;if(battery<100)for(const s of chargers){if(Math.hypot(s.position.x-playerX,s.position.z-playerZ)<3&&Math.abs(speed)<8){atCharger=true;battery=Math.min(100,battery+dt*10);chargeAt+=dt;if(chargeAt>.9){chargeAt=0;save.money=Math.max(0,save.money-2000);persist()}break}}
  $("charge-panel").hidden=!atCharger;$("charge-progress").style.width=atCharger?battery+"%":"0";
  sound.charge(atCharger,battery);sound.engine(speed);
  if(battery<=0)rescue();

  if(trip){
    const tx=trip.phase==="pickup"?trip.pickX:trip.dropX,tz=trip.phase==="pickup"?trip.pickZ:trip.dropZ;
    marker.visible=true;marker.position.set(tx,-.2,tz);
  }else{marker.visible=false;offerTimer-=dt;if(offerTimer<=0&&!offer){showOffer();offerTimer=30}}
  if(offer){offerTime-=dt;if(offerTime<=0){$("trip-sheet").hidden=true;offer=null;offerTime=20}}
  $("countdown").textContent=Math.max(0,Math.ceil(offerTime));
  lastMap+=dt;if(lastMap>.12){drawMap();lastMap=0}
  updateHud();renderer.render(scene,camera);
}

function drawMap(){
  const c=$("minimap"),x=c.getContext("2d"),w=c.width,h=c.height;x.clearRect(0,0,w,h);x.fillStyle="#eef6f3";x.fillRect(0,0,w,h);x.fillStyle="#cbd5d1";x.fillRect(w/2-12,0,24,h);x.strokeStyle="#aab9b4";x.setLineDash([6,6]);x.beginPath();x.moveTo(w/2-12,h);x.lineTo(w/2-12,0);x.moveTo(w/2+12,h);x.lineTo(w/2+12,0);x.stroke();x.setLineDash([]);
  if(trip){const tx=trip.phase==="pickup"?trip.pickX:trip.dropX,tz=trip.phase==="pickup"?trip.pickZ:trip.dropZ;x.strokeStyle="#00bfa5";x.lineWidth=5;x.beginPath();x.moveTo(w/2,h/2);x.lineTo(w/2+(tx-playerX)*4,h/2-(tz-playerZ)*.7);x.stroke()}
  x.fillStyle="#00a98f";x.beginPath();x.moveTo(w/2,h/2-9);x.lineTo(w/2+8,h/2+8);x.lineTo(w/2,h/2+4);x.lineTo(w/2-8,h/2+8);x.closePath();x.fill();
}
updateHud();animate();

window.addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.setSize(innerWidth,innerHeight)});
