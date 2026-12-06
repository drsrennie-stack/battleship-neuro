/* Vital Strike battle scenes.
   One short film per shot: lock, launch, the missile's flight, then a hit, a miss, or the ship going under.
   The game works without this file. If it or the ships folder is missing, the game uses its plain shot effect. */
(function(){
"use strict";
const BASE=((document.currentScript&&document.currentScript.src)||"").replace(/[^\/]*$/,"");
const API=window.VSCine={ok:!!window.THREE,preload(){},play(){ return Promise.resolve(false); }};
if(!API.ok) return;
let built=null;
API.preload=()=>{ if(built||!API.ok) return; try{ built=build(); }catch(e){ API.ok=false; } };
API.play=o=>{ API.preload(); return API.ok&&built?built.play(o||{}):Promise.resolve(false); };
API._dev=()=>{ API.preload(); return built; };

function build(){
const css=document.createElement("style"); css.textContent=`
.vcine{position:absolute;inset:0;z-index:60;background:rgba(8,8,9,.9);border-radius:inherit}
.vcine[hidden]{display:none}
.vcine .vc-wrap{position:absolute}
.vcine .vc-frame{position:relative;width:100%;background:#000;overflow:hidden;border-radius:6px}
.vcine canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.vcine .vc-frame::before,.vcine .vc-frame::after{content:"";position:absolute;left:0;right:0;height:9.5%;background:#000;z-index:3}
.vcine .vc-frame::before{top:0}.vcine .vc-frame::after{bottom:0}
.vcine .vc-grade{position:absolute;inset:0;z-index:2;pointer-events:none;background:radial-gradient(ellipse at 50% 50%,transparent 55%,rgba(0,0,0,.6) 100%),repeating-linear-gradient(0deg,rgba(255,255,255,.025) 0 1px,transparent 1px 3px)}
.vcine .vc-flash{position:absolute;inset:0;z-index:2;background:#ffd9a8;mix-blend-mode:screen;opacity:0;pointer-events:none}
.vcine .vc-hud{position:absolute;inset:11.5% 2.5%;z-index:4;pointer-events:none;font-family:"Plus Jakarta Sans",sans-serif;font-weight:700;letter-spacing:.2em;text-transform:uppercase;font-size:clamp(7px,1.15vw,13px);color:#E0B861}
.vcine .vc-hud div{position:absolute;text-shadow:0 0 8px rgba(0,0,0,.9)}
.vcine .vc-hud .tl{top:0;left:0}.vcine .vc-hud .tr{top:0;right:0;text-align:right}.vcine .vc-hud .bl{bottom:0;left:19.5%}.vcine .vc-hud .br{bottom:0;right:0;text-align:right}
.vcine .vc-hud .big{left:0;right:0;top:38%;text-align:center;font-weight:800;font-size:clamp(15px,3.6vw,46px);letter-spacing:.24em;color:#fff;opacity:0;transition:opacity 300ms ease}
.vcine .vc-hud .big.red{color:#C8321F;text-shadow:0 0 18px rgba(0,0,0,.95),0 2px 0 rgba(0,0,0,.8)}
.vcine .vc-hud .corner{width:3%;aspect-ratio:1;border:2px solid #E0B861;opacity:.8}
.vcine .vc-hud .c1{top:-1%;left:-.6%;border-right:0;border-bottom:0}.vcine .vc-hud .c2{top:-1%;right:-.6%;border-left:0;border-bottom:0}
.vcine .vc-hud .c3{bottom:-1%;left:-.6%;border-right:0;border-top:0}.vcine .vc-hud .c4{bottom:-1%;right:-.6%;border-left:0;border-top:0}
.vcine .vc-hudc{z-index:4;pointer-events:none}
.vcine .vc-ctl{display:flex;justify-content:flex-end;gap:10px;padding-top:10px}
.vcine .vc-ctl button{font:700 12px "DM Sans",system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#fff;background:#8A3324;border:0;border-radius:4px;padding:0 18px;min-height:44px;cursor:pointer}
.vcine .vc-ctl button.plain{background:transparent;box-shadow:inset 0 0 0 1px rgba(255,255,255,.45)}
.vcine .vc-ctl button:focus-visible{outline:3px solid #fff;outline-offset:3px}`;
document.head.appendChild(css);
const root=document.createElement("div"); root.className="vcine"; root.hidden=true; root.setAttribute("role","group"); root.setAttribute("aria-label","Battle scene");
root.innerHTML=`<div class="vc-wrap" data-vc="wrap"><div class="vc-frame" data-vc="frame"><canvas data-vc="c" aria-hidden="true"></canvas><div class="vc-grade"></div><div class="vc-flash" data-vc="flash"></div><canvas class="vc-hudc" data-vc="hudc" aria-hidden="true"></canvas>
<div class="vc-hud" aria-hidden="true"><div class="corner c1"></div><div class="corner c2"></div><div class="corner c3"></div><div class="corner c4"></div><div class="tl" data-vc="hTL">Vital Strike // Fire control</div><div class="tr" data-vc="hTR"></div><div class="bl" data-vc="hBL"></div><div class="br" data-vc="hBR"></div><div class="big" data-vc="hBig"></div></div></div>
<div class="vc-ctl"><button type="button" class="plain" data-vc="off">Turn scenes off</button><button type="button" data-vc="skip">Skip</button></div></div>`;
const $=id=>root.querySelector('[data-vc="'+id+'"]');
const T={LAUNCH:3,PITCH:4.4,CHASE:4.8,IMPACT:9.6,SINK:11.5,END:18.5};
let artFail=false, ready=null; function artDone(){ if(ready){ const f=ready; ready=null; f(); } }
/* ---------- renderer, sky, light ---------- */
const canvas=$("c"), renderer=new THREE.WebGLRenderer({canvas,antialias:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
renderer.outputEncoding=THREE.sRGBEncoding; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=.92;
const scene=new THREE.Scene(); scene.fog=new THREE.FogExp2(0x0a1118,.0026);
const cam=new THREE.PerspectiveCamera(38,16/9,.5,2500);
function size(){ const r=$("frame").getBoundingClientRect(); if(!r.width) return; renderer.setSize(r.width,r.height,false); cam.aspect=r.width/r.height; cam.updateProjectionMatrix(); }

function canvasTex(w,h,draw){ const c=document.createElement("canvas"); c.width=w; c.height=h; draw(c.getContext("2d"),w,h); const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; return t; }
/* dusk sky: dark above, a cold band and a thin warm line at the horizon */
const sky=new THREE.Mesh(new THREE.SphereGeometry(1800,32,16),new THREE.MeshBasicMaterial({side:THREE.BackSide,fog:false,map:canvasTex(8,512,(g,w,h)=>{
  const k=g.createLinearGradient(0,0,0,h); k.addColorStop(0,"#020406"); k.addColorStop(.36,"#07101a"); k.addColorStop(.47,"#1b2b3a"); k.addColorStop(.497,"#6a4a3a"); k.addColorStop(.503,"#3a3238"); k.addColorStop(.52,"#101a24"); k.addColorStop(1,"#05090d"); g.fillStyle=k; g.fillRect(0,0,w,h); })}));
scene.add(sky);
const MOON=new THREE.Vector3(250,62,-330).normalize();
const puffTex=canvasTex(128,128,(g,w)=>{ const k=g.createRadialGradient(w/2,w/2,2,w/2,w/2,w/2); k.addColorStop(0,"rgba(255,255,255,1)"); k.addColorStop(.35,"rgba(255,255,255,.55)"); k.addColorStop(1,"rgba(255,255,255,0)"); g.fillStyle=k; g.fillRect(0,0,w,w); });
function moonDisc(size,op){ const m=new THREE.Sprite(new THREE.SpriteMaterial({map:puffTex,color:0xdfe9ff,transparent:true,opacity:op,fog:false,depthWrite:false})); m.position.copy(MOON).multiplyScalar(1500); m.scale.set(size,size,1); return m; }
scene.add(moonDisc(150,.9)); scene.add(moonDisc(520,.22));
{ const n=500, a=new Float32Array(n*3); let sd=3; const r=()=>{ sd=(sd*16807)%2147483647; return sd/2147483647; };
  for(let i=0;i<n;i++){ const th=r()*Math.PI*2, ph=.12+r()*1.2, R=1600; a[i*3]=Math.cos(th)*Math.cos(ph)*R; a[i*3+1]=Math.sin(ph)*R; a[i*3+2]=Math.sin(th)*Math.cos(ph)*R; }
  const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.BufferAttribute(a,3)); scene.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xcfd8e6,size:2.2,sizeAttenuation:false,fog:false,transparent:true,opacity:.7}))); }
/* the sky is also what the water and the ships reflect */
const envCube=(()=>{ const face=(side,glow)=>{ const c=document.createElement("canvas"); c.width=c.height=256; const g=c.getContext("2d");
    if(side){ const k=g.createLinearGradient(0,0,0,256); k.addColorStop(0,"#020406"); k.addColorStop(.3,"#081119"); k.addColorStop(.46,"#22323f"); k.addColorStop(.497,"#8a5a40"); k.addColorStop(.51,"#2a2c33"); k.addColorStop(.6,"#0a1118"); k.addColorStop(1,"#030507"); g.fillStyle=k; g.fillRect(0,0,256,256);
      if(glow){ const m=g.createRadialGradient(31,104,2,31,104,90); m.addColorStop(0,"rgba(235,242,255,1)"); m.addColorStop(.12,"rgba(200,215,245,.75)"); m.addColorStop(1,"rgba(120,150,200,0)"); g.fillStyle=m; g.fillRect(0,0,256,256); } }
    else { g.fillStyle="#020406"; g.fillRect(0,0,256,256); }
    return c; };
  const t=new THREE.CubeTexture([face(1),face(1),face(0),face(0),face(1),face(1,true)]); t.encoding=THREE.sRGBEncoding; t.needsUpdate=true; return t; })();
scene.add(new THREE.HemisphereLight(0x6f86a6,0x05080b,.32));
const moon=new THREE.DirectionalLight(0xc6d6ff,1.5); moon.position.copy(MOON).multiplyScalar(400); scene.add(moon);
const fill=new THREE.DirectionalLight(0x5a6a80,.28); fill.position.set(-200,60,300); scene.add(fill);

/* ---------- ocean ---------- */
function rippleTex(){
  const n=256, c=document.createElement("canvas"); c.width=c.height=n; const g=c.getContext("2d"), img=g.createImageData(n,n), ws=[]; let sd=11; const r=()=>{ sd=(sd*16807)%2147483647; return sd/2147483647; };
  for(let i=0;i<22;i++) ws.push({kx:Math.round((r()*2-1)*10),ky:Math.round((r()*2-1)*10),ph:r()*6.283,a:.4+r()});
  const H=(x,y)=>{ let h=0; for(const w of ws) h+=w.a*Math.sin((x*w.kx+y*w.ky)*6.283/n+w.ph)/(1+.35*(Math.abs(w.kx)+Math.abs(w.ky))); return h; };
  for(let y=0;y<n;y++) for(let x=0;x<n;x++){ const dx=(H(x+1,y)-H(x-1,y))*2.2, dy=(H(x,y+1)-H(x,y-1))*2.2, l=Math.hypot(dx,dy,1), i=(y*n+x)*4;
    img.data[i]=(-dx/l*.5+.5)*255; img.data[i+1]=(-dy/l*.5+.5)*255; img.data[i+2]=(1/l*.5+.5)*255; img.data[i+3]=255; }
  g.putImageData(img,0,0); const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(120,120); return t;
}
const ripple=rippleTex();
const SEG=120, sea=new THREE.Mesh(new THREE.PlaneGeometry(1500,1500,SEG,SEG),new THREE.MeshPhongMaterial({color:0x050d14,specular:0x9fc4e8,shininess:95,envMap:envCube,reflectivity:.62,combine:THREE.MixOperation,normalMap:ripple,normalScale:new THREE.Vector2(1.05,1.05)}));
sea.rotation.x=-Math.PI/2; scene.add(sea);
const seaPos=sea.geometry.attributes.position, sx=[], sy=[];
for(let i=0;i<seaPos.count;i++){ sx.push(seaPos.getX(i)); sy.push(seaPos.getY(i)); }
function wave(x,z,t){ return Math.sin(x*.035+t*.9)*1.1+Math.sin(z*.05-t*.8)*.8+Math.sin((x+z)*.09+t*1.4)*.4+Math.sin((x-z)*.16-t*1.9)*.2; }
function seaAt(t){ for(let i=0;i<seaPos.count;i++) seaPos.setZ(i,wave(sx[i],-sy[i],t)); seaPos.needsUpdate=true; sea.geometry.computeVertexNormals(); ripple.offset.set(t*.03,t*.05); }

/* ---------- warships shaped from the fleet artwork: the side view gives every height, the top view gives the deck outline ---------- */
const ART={"dd":{"top":[0.323,0.326,0.323,0.343,0.343,0.343,0.338,0.338,0.338,0.337,0.337,0.337,0.337,0.338,0.349,0.35,0.338,0.337,0.335,0.337,0.335,0.335,0.335,0.335,0.335,0.335,0.34,0.34,0.34,0.334,0.334,0.314,0.314,0.322,0.322,0.323,0.325,0.326,0.331,0.322,0.325,0.385,0.385,0.385,0.385,0.383,0.383,0.383,0.383,0.383,0.383,0.382,0.382,0.383,0.383,0.385,0.396,0.411,0.416,0.419,0.419,0.42,0.42,0.42,0.42,0.42,0.419,0.417,0.416,0.41,0.37,0.307,0.306,0.313,0.314,0.313,0.304,0.32,0.371,0.371,0.368,0.396,0.395,0.392,0.429,0.432,0.432,0.51,0.544,0.541,0.517,0.535,0.565,0.575,0.575,0.571,0.545,0.548,0.554,0.617,0.681,0.613,0.61,0.551,0.539,0.534,0.629,0.642,0.647,0.647,0.647,0.641,0.624,0.615,0.711,0.726,0.733,0.735,0.735,0.733,0.821,0.838,0.863,0.905,0.915,0.915,0.914,0.912,0.911,0.909,0.917,0.921,0.997,1.0,0.999,0.927,0.927,0.923,0.857,0.826,0.861,0.864,0.578,0.542,0.477,0.513,0.596,0.669,0.514,0.514,0.593,0.729,0.756,0.513,0.471,0.408,0.41,0.389,0.41,0.429,0.438,0.438,0.432,0.489,0.505,0.511,0.513,0.513,0.511,0.502,0.483,0.431,0.441,0.441,0.578,0.59,0.396,0.386,0.377,0.377,0.376,0.389,0.389,0.358,0.325,0.331,0.334,0.334,0.334,0.334,0.332,0.332,0.331,0.328,0.326,0.306,0.307,0.307,0.307,0.307,0.307,0.307,0.307,0.325,0.325,0.322,0.32,0.32,0.32,0.323,0.323,0.319,0.317,0.431,0.338,0.323,0.314,0.314,0.316,0.314],"lo":[0.605,0.589,0.578,0.565,0.554,0.542,0.533,0.522,0.513,0.504,0.496,0.487,0.48,0.471,0.464,0.455,0.449,0.444,0.435,0.431,0.424,0.417,0.411,0.406,0.4,0.393,0.388,0.382,0.377,0.373,0.366,0.362,0.355,0.35,0.346,0.342,0.337,0.333,0.328,0.326,0.319,0.317,0.312,0.31,0.308,0.301,0.301,0.297,0.295,0.292,0.29,0.286,0.283,0.279,0.279,0.277,0.275,0.272,0.27,0.268,0.263,0.263,0.261,0.259,0.259,0.257,0.254,0.254,0.25,0.252,0.25,0.248,0.248,0.248,0.246,0.243,0.246,0.246,0.243,0.243,0.243,0.243,0.241,0.232,0.225,0.217,0.174,0.172,0.174,0.214,0.232,0.176,0.163,0.163,0.165,0.241,0.241,0.241,0.223,0.214,0.217,0.241,0.241,0.241,0.241,0.192,0.199,0.21,0.158,0.154,0.212,0.203,0.21,0.138,0.112,0.076,0.062,0.094,0.134,0.047,0.027,0.002,0.002,0.065,0.241,0.241,0.239,0.241,0.241,0.241,0.241,0.241,0.241,0.239,0.241,0.241,0.241,0.241,0.241,0.241,0.239,0.241,0.241,0.241,0.241,0.241,0.241,0.241,0.241,0.241,0.167,0.241,0.243,0.241,0.243,0.243,0.243,0.243,0.243,0.241,0.243,0.243,0.243,0.243,0.246,0.246,0.243,0.248,0.25,0.252,0.252,0.254,0.257,0.254,0.259,0.261,0.261,0.263,0.263,0.263,0.266,0.268,0.268,0.268,0.27,0.268,0.268,0.268,0.268,0.266,0.263,0.266,0.266,0.268,0.268,0.27,0.272,0.272,0.275,0.275,0.277,0.277,0.279,0.279,0.279,0.281,0.281,0.281,0.283,0.286,0.286,0.288,0.288,0.288,0.295,0.312,0.337,0.357,0.359,0.377,0.484],"hi":[0.625,0.643,0.656,0.665,0.676,0.69,0.699,0.71,0.721,0.73,0.741,0.748,0.759,0.77,0.777,0.783,0.79,0.797,0.801,0.808,0.812,0.819,0.826,0.83,0.835,0.842,0.848,0.855,0.862,0.866,0.871,0.877,0.884,0.891,0.895,0.902,0.906,0.913,0.917,0.922,0.926,0.931,0.933,0.938,0.942,0.946,0.949,0.953,0.955,0.958,0.96,0.964,0.967,0.969,0.969,0.971,0.973,0.975,0.978,0.98,0.98,0.982,0.984,0.984,0.987,0.987,0.989,0.989,0.991,0.991,0.991,0.993,0.993,0.996,0.996,0.996,0.998,0.998,0.998,0.998,0.998,0.998,0.998,0.998,0.998,0.998,0.998,0.998,0.998,0.998,0.998,0.998,0.998,0.998,0.998,0.998,0.998,0.998,0.998,0.998,0.998,0.998,0.998,0.998,0.998,0.996,0.998,0.996,0.996,0.996,0.996,0.996,0.996,0.996,0.996,0.996,0.996,0.996,0.996,0.996,0.996,0.996,0.996,0.996,0.996,0.996,0.996,0.996,0.996,0.996,0.996,0.996,0.996,0.996,0.996,0.996,0.996,0.993,0.996,0.993,0.993,0.993,0.993,0.993,0.993,0.993,0.996,0.993,0.993,0.993,0.993,0.993,0.993,0.993,0.993,0.993,0.991,0.991,0.991,0.991,0.991,0.989,0.989,0.989,0.987,0.987,0.984,0.984,0.982,0.982,0.98,0.98,0.978,0.975,0.975,0.973,0.973,0.973,0.971,0.971,0.969,0.967,0.967,0.964,0.962,0.96,0.96,0.958,0.958,0.955,0.953,0.953,0.951,0.949,0.949,0.946,0.944,0.944,0.942,0.942,0.94,0.94,0.94,0.938,0.938,0.935,0.935,0.935,0.933,0.933,0.931,0.931,0.929,0.917,0.904,0.891,0.888,0.884,0.862,0.821,0.808],"deck":0.316,"sw":2048,"sh":671,"tw":2048,"th":448},"pb":{"top":[0.321,0.328,0.363,0.363,0.358,0.411,0.416,0.409,0.409,0.409,0.409,0.414,0.409,0.409,0.409,0.409,0.409,0.409,0.416,0.414,0.409,0.409,0.409,0.409,0.409,0.414,0.409,0.409,0.409,0.409,0.494,0.501,0.501,0.501,0.501,0.496,0.496,0.496,0.496,0.496,0.496,0.496,0.496,0.496,0.496,0.496,0.496,0.499,0.501,0.501,0.504,0.509,0.509,0.516,0.535,0.543,0.545,0.547,0.547,0.55,0.55,0.55,0.552,0.552,0.55,0.55,0.547,0.545,0.54,0.516,0.46,0.406,0.363,0.363,0.428,0.428,0.426,0.426,0.428,0.433,0.436,0.438,0.44,0.443,0.445,0.448,0.45,0.453,0.457,0.555,0.562,0.569,0.577,0.582,0.616,0.616,0.62,0.623,0.625,0.635,0.635,0.63,0.63,0.63,0.63,0.63,0.63,0.652,0.686,0.708,0.71,0.71,0.703,0.674,0.676,0.742,0.766,0.779,0.783,0.783,0.781,0.774,0.757,0.633,0.813,0.842,0.903,0.944,0.956,0.961,0.961,0.961,0.954,0.939,0.847,0.81,0.81,0.822,0.818,0.956,0.966,0.966,0.966,0.964,0.998,0.988,0.929,0.929,0.91,0.647,0.742,0.844,0.844,0.509,0.509,0.625,0.752,0.754,0.506,0.506,0.506,0.474,0.431,0.431,0.448,0.433,0.428,0.428,0.38,0.38,0.372,0.38,0.377,0.436,0.465,0.479,0.487,0.487,0.487,0.484,0.484,0.484,0.484,0.487,0.484,0.487,0.484,0.477,0.465,0.431,0.372,0.372,0.372,0.377,0.372,0.372,0.372,0.372,0.375,0.372,0.372,0.372,0.37,0.37,0.37,0.375,0.377,0.37,0.37,0.37,0.37,0.375,0.37,0.37,0.375,0.375,0.297,0.294,0.275,0.263],"lo":[0.528,0.503,0.483,0.462,0.445,0.428,0.41,0.397,0.379,0.366,0.352,0.341,0.328,0.317,0.307,0.293,0.283,0.272,0.266,0.255,0.248,0.238,0.231,0.224,0.217,0.21,0.203,0.197,0.19,0.183,0.179,0.176,0.169,0.166,0.159,0.155,0.152,0.145,0.141,0.138,0.134,0.131,0.128,0.124,0.121,0.121,0.117,0.114,0.114,0.11,0.107,0.107,0.103,0.103,0.103,0.1,0.1,0.1,0.097,0.097,0.097,0.097,0.093,0.093,0.093,0.093,0.093,0.093,0.093,0.093,0.093,0.093,0.093,0.093,0.093,0.09,0.09,0.09,0.09,0.09,0.09,0.09,0.09,0.09,0.09,0.09,0.09,0.09,0.09,0.09,0.09,0.09,0.09,0.09,0.086,0.09,0.09,0.09,0.09,0.09,0.09,0.09,0.09,0.09,0.09,0.09,0.09,0.09,0.09,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.0,0.0,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.083,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.086,0.09,0.09,0.09,0.09,0.09,0.09,0.09,0.093,0.093,0.093,0.093,0.093,0.097,0.097,0.097,0.097,0.097,0.1,0.1,0.1,0.103,0.103,0.103,0.107,0.107,0.11,0.11,0.114,0.114,0.117,0.121,0.121,0.124,0.124,0.128,0.131,0.134,0.138,0.145,0.148,0.155,0.166,0.179,0.193,0.217,0.245,0.31],"hi":[0.552,0.576,0.597,0.617,0.631,0.652,0.669,0.686,0.7,0.714,0.728,0.741,0.755,0.766,0.779,0.79,0.8,0.81,0.821,0.828,0.838,0.845,0.855,0.862,0.869,0.876,0.883,0.89,0.893,0.9,0.903,0.91,0.914,0.921,0.924,0.931,0.934,0.938,0.941,0.945,0.948,0.952,0.955,0.955,0.959,0.962,0.966,0.966,0.969,0.969,0.972,0.976,0.976,0.979,0.979,0.979,0.983,0.983,0.983,0.986,0.986,0.986,0.986,0.986,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.993,0.993,0.993,0.993,0.993,0.993,0.993,0.993,0.997,0.997,0.997,0.993,0.993,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.997,0.993,0.997,0.993,0.993,0.993,0.993,0.993,0.993,0.993,0.993,0.993,0.993,0.993,0.993,0.993,0.993,0.993,0.993,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.986,0.986,0.986,0.986,0.986,0.986,0.986,0.986,0.983,0.983,0.983,0.983,0.979,0.979,0.979,0.979,0.979,0.979,0.976,0.976,0.976,0.976,0.972,0.972,0.972,0.969,0.969,0.966,0.966,0.962,0.962,0.959,0.959,0.955,0.955,0.952,0.952,0.948,0.945,0.941,0.938,0.934,0.928,0.924,0.914,0.9,0.886,0.866,0.834,0.766],"deck":0.37,"sw":1694,"sh":411,"tw":1670,"th":290},"cv":{"top":[0.379,0.394,0.397,0.399,0.4,0.402,0.403,0.405,0.405,0.406,0.408,0.419,0.431,0.433,0.433,0.433,0.434,0.428,0.434,0.429,0.436,0.436,0.437,0.436,0.574,0.515,0.431,0.431,0.431,0.433,0.439,0.431,0.439,0.44,0.433,0.44,0.44,0.44,0.44,0.44,0.44,0.44,0.44,0.443,0.44,0.442,0.488,0.492,0.497,0.502,0.512,0.515,0.515,0.514,0.508,0.503,0.5,0.495,0.492,0.506,0.523,0.531,0.531,0.528,0.525,0.525,0.523,0.465,0.462,0.44,0.44,0.449,0.448,0.485,0.491,0.495,0.5,0.511,0.514,0.514,0.511,0.506,0.503,0.498,0.495,0.494,0.511,0.531,0.531,0.529,0.518,0.525,0.525,0.523,0.466,0.463,0.442,0.442,0.448,0.443,0.448,0.459,0.466,0.471,0.497,0.5,0.502,0.574,0.574,0.644,0.656,0.755,0.673,0.673,0.686,0.699,0.699,0.721,0.748,0.756,0.758,0.899,0.926,0.933,0.928,0.911,0.917,0.969,0.974,0.997,0.998,0.975,0.974,0.92,0.913,0.913,0.939,0.939,0.916,0.733,0.725,0.722,0.655,0.655,0.655,0.635,0.515,0.517,0.698,0.584,0.603,0.621,0.624,0.623,0.615,0.583,0.583,0.509,0.515,0.515,0.514,0.514,0.451,0.446,0.449,0.445,0.483,0.488,0.494,0.502,0.511,0.512,0.511,0.506,0.502,0.497,0.494,0.498,0.521,0.528,0.528,0.5,0.511,0.521,0.521,0.521,0.466,0.463,0.445,0.448,0.448,0.448,0.456,0.448,0.448,0.449,0.456,0.454,0.449,0.454,0.454,0.456,0.454,0.452,0.491,0.451,0.448,0.448,0.446,0.557,0.558,0.439,0.439,0.436,0.434,0.431,0.429,0.399,0.396,0.393],"lo":[0.477,0.47,0.449,0.446,0.436,0.419,0.404,0.401,0.398,0.396,0.393,0.37,0.367,0.367,0.375,0.38,0.377,0.375,0.372,0.361,0.361,0.37,0.359,0.349,0.348,0.345,0.343,0.34,0.341,0.311,0.3,0.298,0.296,0.295,0.293,0.275,0.291,0.293,0.295,0.288,0.287,0.288,0.28,0.261,0.253,0.253,0.253,0.253,0.253,0.253,0.251,0.251,0.259,0.269,0.267,0.242,0.237,0.24,0.227,0.224,0.224,0.224,0.224,0.224,0.222,0.222,0.232,0.237,0.237,0.235,0.233,0.23,0.225,0.225,0.205,0.195,0.195,0.195,0.195,0.195,0.195,0.195,0.195,0.196,0.195,0.195,0.195,0.203,0.213,0.184,0.172,0.164,0.159,0.159,0.159,0.156,0.147,0.142,0.142,0.142,0.142,0.142,0.148,0.169,0.169,0.169,0.169,0.161,0.138,0.129,0.127,0.129,0.137,0.153,0.155,0.153,0.153,0.1,0.04,0.043,0.039,0.043,0.002,0.048,0.047,0.04,0.11,0.113,0.098,0.193,0.195,0.195,0.19,0.158,0.15,0.148,0.148,0.148,0.15,0.172,0.172,0.172,0.172,0.172,0.172,0.182,0.201,0.217,0.217,0.219,0.195,0.19,0.19,0.19,0.19,0.19,0.19,0.19,0.19,0.193,0.193,0.195,0.205,0.219,0.219,0.219,0.221,0.219,0.219,0.219,0.219,0.219,0.219,0.2,0.196,0.196,0.195,0.196,0.195,0.196,0.196,0.196,0.196,0.196,0.196,0.205,0.206,0.206,0.208,0.221,0.238,0.253,0.246,0.246,0.251,0.29,0.274,0.275,0.293,0.296,0.296,0.3,0.304,0.327,0.33,0.325,0.325,0.327,0.329,0.33,0.33,0.332,0.333,0.333,0.346,0.362,0.383,0.399,0.417,0.446,0.456],"hi":[0.704,0.713,0.734,0.742,0.746,0.75,0.754,0.757,0.76,0.765,0.773,0.786,0.791,0.794,0.815,0.82,0.82,0.812,0.797,0.8,0.802,0.805,0.808,0.82,0.824,0.828,0.831,0.834,0.837,0.836,0.866,0.874,0.878,0.881,0.882,0.886,0.887,0.881,0.884,0.895,0.897,0.897,0.897,0.897,0.897,0.897,0.894,0.903,0.913,0.921,0.929,0.945,0.957,0.968,0.969,0.969,0.974,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.99,0.986,0.969,0.969,0.969,0.969,0.969,0.969,0.969,0.969,0.969,0.969,0.992,1.0,0.998,0.998,0.998,0.998,0.998,0.99,0.969,0.969,0.969,0.96,0.96,0.96,0.96,0.96,0.958,0.953,0.953,0.953,0.953,0.953,0.955,0.968,0.971,0.971,0.971,0.973,0.973,0.973,0.973,0.973,0.969,0.958,0.96,0.96,0.96,0.96,0.979,0.997,0.997,0.979,0.979,0.979,0.979,0.979,0.979,0.979,0.976,0.992,0.998,0.997,0.998,0.998,0.998,0.998,0.998,0.994,0.971,0.973,0.973,0.973,0.973,0.979,0.979,0.979,0.979,0.979,0.979,0.979,0.979,0.979,0.969,0.96,0.958,0.96,0.958,0.96,0.958,0.958,0.958,0.958,0.958,0.958,0.968,0.969,0.969,0.969,0.977,0.989,0.989,0.989,0.989,0.989,0.989,0.984,0.969,0.963,0.947,0.947,0.947,0.947,0.947,0.947,0.958,0.96,0.96,0.96,0.96,0.96,0.96,0.955,0.948,0.952,0.945,0.936,0.91,0.919,0.923,0.923,0.921,0.919,0.918,0.918,0.916,0.907,0.871,0.874,0.873,0.87,0.845,0.845,0.844,0.841,0.839,0.837,0.834,0.824,0.818,0.815,0.81,0.792,0.779,0.746,0.741],"deck":0.434,"sw":2048,"sh":652,"tw":2048,"th":621},"ss":{"top":[0.299,0.327,0.35,0.365,0.381,0.393,0.404,0.414,0.421,0.429,0.437,0.442,0.447,0.452,0.457,0.462,0.464,0.47,0.472,0.475,0.48,0.482,0.49,0.485,0.487,0.49,0.49,0.492,0.492,0.492,0.518,0.518,0.518,0.495,0.495,0.495,0.52,0.528,0.53,0.53,0.528,0.528,0.53,0.53,0.53,0.528,0.495,0.495,0.495,0.495,0.525,0.528,0.528,0.579,0.731,0.744,0.751,0.769,0.81,0.812,0.807,0.777,0.964,0.962,0.774,0.774,0.977,0.985,0.98,0.901,0.909,0.906,0.995,0.997,0.904,0.909,0.909,0.759,0.754,0.751,0.749,0.741,0.706,0.629,0.546,0.495,0.495,0.495,0.495,0.495,0.495,0.495,0.51,0.51,0.51,0.492,0.492,0.495,0.523,0.523,0.523,0.523,0.492,0.492,0.492,0.492,0.492,0.52,0.52,0.523,0.523,0.52,0.52,0.52,0.523,0.523,0.523,0.52,0.513,0.513,0.513,0.513,0.513,0.513,0.513,0.495,0.495,0.495,0.495,0.495,0.492,0.492,0.492,0.492,0.492,0.492,0.492,0.495,0.495,0.495,0.508,0.508,0.508,0.508,0.495,0.492,0.492,0.523,0.525,0.525,0.525,0.525,0.525,0.525,0.525,0.523,0.492,0.492,0.492,0.492,0.492,0.492,0.492,0.495,0.495,0.492,0.492,0.492,0.492,0.505,0.503,0.503,0.503,0.5,0.5,0.497,0.485,0.482,0.482,0.48,0.477,0.477,0.475,0.472,0.47,0.467,0.464,0.459,0.457,0.454,0.449,0.447,0.442,0.439,0.437,0.431,0.429,0.424,0.419,0.416,0.411,0.447,0.518,0.594,0.655,0.66,0.66,0.662,0.66,0.66,0.66,0.66,0.657,0.622,0.365,0.429,0.462,0.467,0.393,0.393],"lo":[0.481,0.41,0.365,0.335,0.308,0.286,0.267,0.248,0.233,0.218,0.207,0.195,0.184,0.177,0.169,0.162,0.158,0.15,0.147,0.139,0.135,0.132,0.128,0.124,0.12,0.12,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.056,0.053,0.053,0.053,0.053,0.056,0.053,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.117,0.12,0.12,0.12,0.12,0.12,0.124,0.124,0.124,0.128,0.128,0.132,0.135,0.135,0.139,0.143,0.147,0.15,0.154,0.158,0.162,0.165,0.173,0.177,0.184,0.188,0.195,0.203,0.211,0.222,0.229,0.233,0.244,0.252,0.259,0.267,0.278,0.286,0.293,0.301,0.308,0.316,0.323,0.312,0.237,0.154,0.075,0.008,0.004,0.004,0.0,0.004,0.004,0.004,0.004,0.004,0.008,0.417,0.421,0.256,0.241,0.357,0.361,0.485],"hi":[0.586,0.662,0.707,0.733,0.759,0.778,0.797,0.812,0.823,0.838,0.85,0.857,0.865,0.872,0.88,0.883,0.891,0.895,0.898,0.902,0.906,0.91,0.914,0.914,0.914,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.97,0.974,0.974,0.974,0.974,0.974,0.974,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.921,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.921,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.921,0.921,0.917,0.917,0.921,0.921,0.921,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.921,0.921,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.921,0.917,0.917,0.917,0.917,0.921,0.917,0.917,0.917,0.917,0.921,0.921,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.917,0.914,0.914,0.914,0.91,0.91,0.906,0.906,0.902,0.898,0.895,0.895,0.891,0.887,0.883,0.876,0.872,0.868,0.861,0.857,0.85,0.842,0.835,0.827,0.82,0.812,0.805,0.797,0.786,0.778,0.767,0.759,0.752,0.741,0.733,0.726,0.718,0.707,0.699,0.703,0.767,0.842,0.914,0.985,1.0,1.0,1.0,1.0,1.0,1.0,1.0,0.996,0.996,0.594,0.586,0.737,0.756,0.726,0.654,0.53],"deck":0.47,"sw":2048,"sh":394,"tw":2048,"th":266}};
let artLeft=0;
function artShip(key,L,num,o){ o=o||{};
  const g=new THREE.Group(), body=new THREE.Group(); g.add(body); g.userData.body=body; g.userData.radar=new THREE.Object3D();
  const A=ART[key], NX=A.top.length, HT=L*A.sh/A.sw, BEAM=L*A.th/A.tw*.86, DECK=A.deck*HT, Y0=-(o.water||.085)*HT;
  const maxUp=Math.max.apply(null,A.top)*HT-DECK, S=o.S||[-1,-.6,-.32,-.1,.1,.32,.6,1], NB=S.length-1, C=o.c||0, RR=o.r||[.11,.33,.61], MINUP=(o.minUp||0)*maxUp; g.userData.L=L; g.userData.deck=DECK+Y0; g.userData.beam=BEAM; g.userData.top=DECK+Y0+maxUp;
  const cap=r=>r<RR[0]?1e9:r<RR[1]?maxUp*.66:r<RR[2]?maxUp*.37:0;
  const X=i=>L/2-L*i/NX, Zat=(i,sv)=>{ const mid=(A.lo[i]+A.hi[i])/2, hw=(A.hi[i]-A.lo[i])/2; return (.5-(mid+hw*sv))*BEAM; };
  const Hc=(i,b)=>{ if(i<0||i>=NX||b<0||b>=NB) return 0; if(A.hi[i]-A.lo[i]<.02&&A.hi[i+1]-A.lo[i+1]<.02) return 0; const h=A.top[i]*HT; if(h<=DECK) return h; if(h-DECK<MINUP) return DECK; return DECK+Math.min(h-DECK,cap(Math.abs((S[b]+S[b+1])/2-C))); };
  const tp=[],tu=[],tn=[], wp=[],wu=[],wn=[], mp=[],mu=[],mn=[];
  const quad=(P,U,N,a,b,c,d,n,uv)=>{ const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2]; const face=(uy*vz-uz*vy)*n[0]+(uz*vx-ux*vz)*n[1]+(ux*vy-uy*vx)*n[2]; (face>=0?[a,b,c,a,c,d]:[a,c,b,a,d,c]).forEach(v=>{ P.push(v[0],v[1]+Y0,v[2]); N.push(n[0],n[1],n[2]); const q=uv(v); U.push(q[0],q[1]); }); };
  const uvSide=v=>[(L/2-v[0])/L,v[1]/HT];
  const topUV=v=>[(L/2-v[0])/L,.5+v[2]/BEAM];
  for(let i=0;i<NX;i++) for(let b=0;b<NB;b++){ const h=Hc(i,b); if(h<=0) continue;
    const x0=X(i), x1=X(i+1), za0=Zat(i,S[b]), zb0=Zat(i,S[b+1]), za1=Zat(i+1,S[b]), zb1=Zat(i+1,S[b+1]);
    quad(tp,tu,tn,[x0,h,za0],[x0,h,zb0],[x1,h,zb1],[x1,h,za1],[0,1,0],topUV);
    const hf=Hc(i-1,b), hb=Hc(i+1,b), hl=Hc(i,b-1), hr=Hc(i,b+1);
    if(hf<h) quad(wp,wu,wn,[x0,hf,zb0],[x0,h,zb0],[x0,h,za0],[x0,hf,za0],[1,0,0],uvSide);
    if(hb<h) quad(wp,wu,wn,[x1,hb,za1],[x1,h,za1],[x1,h,zb1],[x1,hb,zb1],[-1,0,0],uvSide);
    if(hl<h) quad(mp,mu,mn,[x0,hl,za0],[x0,h,za0],[x1,h,za1],[x1,hl,za1],[0,0,1],uvSide);          /* this side would show the art mirrored, so its hull number is painted out */
    if(hr<h) quad(wp,wu,wn,[x1,hr,zb1],[x1,h,zb1],[x0,h,zb0],[x0,hr,zb0],[0,0,-1],uvSide);         /* this side shows the art the right way round */
  }
  const geo=(P,U,N)=>{ const q=new THREE.BufferGeometry(); q.setAttribute("position",new THREE.Float32BufferAttribute(P,3)); q.setAttribute("normal",new THREE.Float32BufferAttribute(N,3)); q.setAttribute("uv",new THREE.Float32BufferAttribute(U,2)); return q; };
  const tex=(src,paint)=>{ const c=document.createElement("canvas"), t=new THREE.CanvasTexture(c); c.width=c.height=4; artLeft++;
    const im=new Image(); im.onload=()=>{ c.width=im.naturalWidth; c.height=im.naturalHeight; const x=c.getContext("2d"); x.drawImage(im,0,0);
      if(paint&&num) try{ const px=x.getImageData(Math.max(0,num[0]*c.width-6),(num[1]+num[3])/2*c.height,1,1).data; x.fillStyle="rgb("+px[0]+","+px[1]+","+px[2]+")"; x.fillRect(num[0]*c.width,num[1]*c.height,(num[2]-num[0])*c.width,(num[3]-num[1])*c.height); }catch(e){}
      t.needsUpdate=true; artLeft--; if(!artLeft) artDone(); }; im.onerror=()=>{ artFail=true; };
    im.src=src; t.anisotropy=8; t.encoding=renderer.outputEncoding; return t; };
  const mat=m=>new THREE.MeshStandardMaterial({map:m,emissive:0xffffff,emissiveMap:m,emissiveIntensity:.5,roughness:.6,metalness:.35,envMapIntensity:.5,alphaTest:.35,side:THREE.DoubleSide});
  const sideT=tex(BASE+"ships/"+key+"-side.webp"), farT=tex(BASE+"ships/"+key+"-side.webp",true), topT=tex(BASE+"ships/"+key+"-top.webp");
  body.add(new THREE.Mesh(geo(tp,tu,tn),mat(topT)), new THREE.Mesh(geo(wp,wu,wn),mat(sideT)), new THREE.Mesh(geo(mp,mu,mn),mat(farT)));
  return g;
}
const SPEC={dd:[54,[.115,.75,.235,.9]],cv:[80,[.08,.65,.19,.79],{S:[-1,-.9,-.78,-.62,-.46,-.34,-.2,1],c:-.62,r:[.09,.2,.35],minUp:.2}],ss:[58,[.29,.3,.37,.5],{water:.3}],pb:[44,[.1,.66,.24,.86]]};
const mine=artShip("dd",54,SPEC.dd[1]), foes={}; let foe=null, INC=false, MISS=false, SC=1, GRID="", FOVK=1;
const MINE=new THREE.Vector3(-70,0,10), FOE=new THREE.Vector3(170,0,-46);
mine.position.copy(MINE); mine.rotation.y=.18; scene.add(mine);


/* ---------- missile and its path ---------- */
const missile=new THREE.Group();
{ /* a sea-skimming anti-ship missile: pointed nose, slim body, swept wings at mid body, tail fins, a darker booster and nozzle */
  const std=(c,r,m)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,envMapIntensity:.8,side:THREE.DoubleSide});
  const skin=std(0xb9c0c6,.38,.55), dark=std(0x2a2e33,.5,.6), nose=std(0x6f767d,.3,.3), band=new THREE.MeshBasicMaterial({color:0xC8321F}), hot=new THREE.MeshBasicMaterial({color:0xffd9a0});
  const R=.3, prof=[[0,3.55],[.07,3.45],[.16,3.2],[.235,2.85],[.285,2.4],[R,1.9],[R,-1.75],[.33,-1.8],[.33,-2.75],[.27,-2.85],[.2,-3.05],[.24,-3.2]].map(q=>new THREE.Vector2(q[0],q[1]));
  const body=new THREE.Mesh(new THREE.LatheGeometry(prof,20),skin); body.rotation.z=-Math.PI/2; missile.add(body);
  const lathe=(pts,mat)=>{ const m=new THREE.Mesh(new THREE.LatheGeometry(pts.map(q=>new THREE.Vector2(q[0],q[1])),20),mat); m.rotation.z=-Math.PI/2; missile.add(m); return m; };
  lathe([[0,3.56],[.072,3.46],[.165,3.21],[.24,2.86],[.262,2.66]],nose);                 /* seeker dome */
  lathe([[.335,-1.8],[.335,-2.76],[.275,-2.86],[.2,-3.06],[.245,-3.21]],dark);            /* booster and nozzle */
  lathe([[.305,1.72],[.305,1.6]],band); lathe([[.305,-.2],[.305,-.28]],dark); lathe([[.305,-1.5],[.305,-1.58]],dark);   /* marking bands */
  const glow=new THREE.Mesh(new THREE.CircleGeometry(.2,16),hot); glow.rotation.y=-Math.PI/2; glow.position.x=-3.2; missile.add(glow);
  const fin=(x,root,tip,span,sweep,mat)=>{ const sh=new THREE.Shape(); sh.moveTo(0,0); sh.lineTo(-root,0); sh.lineTo(-sweep-tip,span); sh.lineTo(-sweep,span); sh.closePath();
    const geo=new THREE.ExtrudeGeometry(sh,{depth:.035,bevelEnabled:false}); geo.translate(0,R*.9,-.0175);
    for(let k=0;k<4;k++){ const f=new THREE.Mesh(geo,mat), h=new THREE.Group(); h.add(f); h.position.x=x; h.rotation.x=k*Math.PI/2+Math.PI/4; missile.add(h); } };
  fin(.75,1.25,.45,.62,.8,skin);          /* wings */
  fin(-2.05,.75,.32,.5,.42,skin);         /* tail fins */
  const duct=new THREE.Mesh(new THREE.BoxGeometry(1.5,.16,.3),dark); duct.position.set(-.6,-R-.05,0); missile.add(duct);   /* air intake under the body */
}
scene.add(missile);
const cell=new THREE.Vector3(9.2,4.2,0).applyAxisAngle(new THREE.Vector3(0,1,0),mine.rotation.y).add(MINE);
const hit=new THREE.Vector3(FOE.x+4,4.2,FOE.z+2);
let path=new THREE.CatmullRomCurve3([cell.clone(),cell.clone().add(new THREE.Vector3(.4,16,0)),cell.clone().add(new THREE.Vector3(6,31,-1)),cell.clone().add(new THREE.Vector3(34,33,-6)),
  new THREE.Vector3(6,13,-16),new THREE.Vector3(60,6.4,-27),new THREE.Vector3(120,5.6,-38),hit.clone()],false,"catmullrom",.5);
const ease=k=>k*k*(3-2*k), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,k)=>a+(b-a)*k;
function pathU(t){ if(t<=T.LAUNCH) return 0; if(t<T.PITCH){ const k=(t-T.LAUNCH)/(T.PITCH-T.LAUNCH); return .16*k*k; } const k=clamp((t-T.PITCH)/(T.IMPACT-T.PITCH),0,1); return .16+.84*(k*.55+ease(k)*.45); }

/* ---------- particles: every puff is a function of time, so the shot can be replayed or paused anywhere ---------- */
let seed=7; const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; }, rs=()=>rnd()*2-1;
function sprites(n,add,color){ const a=[]; for(let i=0;i<n;i++){ const m=new THREE.SpriteMaterial({map:puffTex,color,transparent:true,opacity:0,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}); const s=new THREE.Sprite(m); s.visible=false; s.userData={a:rnd(),b:rnd(),c:rnd(),vx:rs(),vy:rnd(),vz:rs()}; scene.add(s); a.push(s); } return a; }
const smoke=sprites(60,false,0x0c0c0d), trail=sprites(90,false,0x8f969f), pad=sprites(26,false,0x7f868f), flame=sprites(10,true,0xff8a30), fire=sprites(60,true,0xff5412), blast=sprites(48,true,0xff7a22), sparks=sprites(40,true,0xff9a3a), core=sprites(3,true,0xffd9a0);
const ringM=new THREE.Mesh(new THREE.RingGeometry(.82,1,48),new THREE.MeshBasicMaterial({color:0xc8d6e2,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide})); ringM.rotation.x=-Math.PI/2; ringM.position.set(0,1.4,0); scene.add(ringM);
const glow=new THREE.PointLight(0xffa050,0,160,1.6); scene.add(glow);
const boom=new THREE.PointLight(0xff8a3a,0,420,1.4); boom.position.copy(hit).add(new THREE.Vector3(0,6,0)); scene.add(boom);
/* picks the ship the shot is aimed at (or open water for a miss) and aims the missile at its near side */
function setTarget(key){ MISS=!key; Object.keys(foes).forEach(k=>foes[k].visible=false); const k=key&&SPEC[key]?key:"pb";
  if(!foes[k]){ const V=SPEC[k], s=artShip(k,V[0],V[1],V[2]); s.position.copy(FOE); s.rotation.y=2.36; scene.add(s); foes[k]=s; }
  foe=foes[k]; foe.visible=!MISS; foe.userData.body.rotation.set(0,0,0);
  hit.set(FOE.x-(MISS?0:foe.userData.beam*.55),MISS?.6:clamp(foe.userData.deck*.6,1.4,4.2),FOE.z);
  path=new THREE.CatmullRomCurve3([cell.clone(),cell.clone().add(new THREE.Vector3(.4,16,0)),cell.clone().add(new THREE.Vector3(6,31,-1)),cell.clone().add(new THREE.Vector3(34,33,-6)),
    new THREE.Vector3(6,13,-16),new THREE.Vector3(60,6.4,-27),new THREE.Vector3(120,5.6,-38),hit.clone()],false,"catmullrom",.5);
  boom.position.copy(hit).add(new THREE.Vector3(0,6,0)); blast.forEach(s=>s.material.color.set(MISS?0xcfe3f5:0xff7a22)); SC=MISS?1:clamp(foe.userData.L/50,1,1.7); }
const put=(s,x,y,z,size,op)=>{ s.visible=op>.004; if(!s.visible) return; s.position.set(x,y,z); s.scale.set(size,size,1); s.material.opacity=op; };

const p=new THREE.Vector3(), q=new THREE.Vector3(), dir=new THREE.Vector3(), look=new THREE.Vector3(), tmp=new THREE.Vector3();

/* ---------- target box and radar scope, drawn on a flat layer over the scene ---------- */
const hc=$("hudc"), hg=hc.getContext("2d"), AMBER="#E0B861", RED="#E8351F", LOCK=1.75, SWEEP=2.6;
const tgtAngle=Math.atan2(FOE.z-MINE.z,FOE.x-MINE.x);
function hudSize(){ const r=$("frame").getBoundingClientRect(), d=Math.min(window.devicePixelRatio||1,2); if(!r.width) return; hc.width=Math.round(r.width*d); hc.height=Math.round(r.height*d); }
const mono=px=>"700 "+px+"px 'Plus Jakarta Sans',system-ui,sans-serif";
function drawHud(t,u,range){
  const W=hc.width, H=hc.height, g=hg, k=W/1280; g.clearRect(0,0,W,H); g.lineCap="butt";
  /* --- target box: brackets close in on the ship, then lock and turn red --- */
  const showBox=!INC&&((t>.55&&t<T.LAUNCH+.2)||(t>T.CHASE+.5&&t<T.IMPACT-.12));
  if(showBox){
    tmp.set(FOE.x,7,FOE.z).project(cam);
    if(tmp.z<1&&Math.abs(tmp.x)<1.2&&Math.abs(tmp.y)<1.2){
      const cx=(tmp.x*.5+.5)*W, cy=(-tmp.y*.5+.5)*H;
      const e=new THREE.Vector3(1,0,0).applyQuaternion(cam.quaternion).multiplyScalar(foe.userData.L*.55).add(q.set(FOE.x,7,FOE.z)).project(cam);
      const half=clamp(Math.abs((e.x*.5+.5)*W-cx)*1.12,26*k,H*.36), locked=t>=LOCK, col=locked?RED:AMBER;
      const acq=clamp((t-.55)/(LOCK-.55),0,1), grow=locked?1:1+(1-ease(acq))*1.6, hw=half*grow, hh=half*.62*grow, L=Math.max(10*k,hw*.28);
      g.strokeStyle=col; g.fillStyle=col; g.shadowColor=col; g.shadowBlur=8*k; g.lineWidth=2.2*k;
      g.globalAlpha=locked?1:(.55+.45*Math.abs(Math.sin(t*14)));
      [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([sx,sy])=>{ g.beginPath(); g.moveTo(cx+sx*hw,cy+sy*(hh-L)); g.lineTo(cx+sx*hw,cy+sy*hh); g.lineTo(cx+sx*(hw-L),cy+sy*hh); g.stroke(); });
      g.lineWidth=1.4*k;                                                          /* cross lines that stop short of the centre */
      [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{ g.beginPath(); g.moveTo(cx+dx*hw*.34,cy+dy*hh*.34); g.lineTo(cx+dx*(dx?hw:0)*.86+0,cy+dy*(dy?hh:0)*.86); g.stroke(); });
      const d=7*k; g.beginPath(); g.moveTo(cx,cy-d); g.lineTo(cx+d,cy); g.lineTo(cx,cy+d); g.lineTo(cx-d,cy); g.closePath(); g.stroke(); g.fillRect(cx-1.2*k,cy-1.2*k,2.4*k,2.4*k);
      for(let i=-4;i<=4;i++){ g.beginPath(); g.moveTo(cx+i*hw*.2,cy+hh+6*k); g.lineTo(cx+i*hw*.2,cy+hh+(i%2?10:15)*k); g.stroke(); }   /* range ticks under the box */
      g.globalAlpha=1; g.shadowBlur=0;
      const right=cx+hw+150*k<W, lx=right?cx+hw+26*k:cx-hw-26*k, ly=cy-hh*.5; g.textAlign=right?"left":"right"; g.textBaseline="middle";
      g.lineWidth=1.2*k; g.beginPath(); g.moveTo(cx+(right?hw:-hw),cy-hh); g.lineTo(lx-(right?6:-6)*k,ly-12*k); g.stroke();
      g.font=mono(12*k); const say=MISS?"NO RETURN":locked?"LOCK":"ACQUIRING";
      [[MISS?"GRID "+GRID:"TGT 01  HOSTILE",0],["RNG "+range.toFixed(1)+" NM",16],["BRG 074  SPD 18 KT",32]].forEach(([tx,dy])=>g.fillText(tx,lx,ly+dy*k));
      if(locked||Math.sin(t*14)>0){ g.font=mono(15*k); const w=g.measureText(say).width+16*k, bx=right?lx:lx-w; g.fillRect(bx,ly+46*k,w,22*k); g.fillStyle="#0B0B0D"; g.textAlign="left"; g.fillText(say,bx+8*k,ly+57.5*k); }
    }
  }
  /* --- radar scope, bottom left: a sweep, the enemy contact, and the missile track --- */
  const R=H*.115, rx=W*.025+R+8*k, ry=H*.885-R-10*k, sw=(t*SWEEP)%(Math.PI*2), gone=t>T.SINK+4.2;
  g.save(); g.beginPath(); g.arc(rx,ry,R,0,7); g.fillStyle="rgba(6,10,8,.72)"; g.fill(); g.clip();
  g.strokeStyle="rgba(224,184,97,.32)"; g.lineWidth=1*k; [.33,.66,1].forEach(f=>{ g.beginPath(); g.arc(rx,ry,R*f-.5,0,7); g.stroke(); });
  g.beginPath(); g.moveTo(rx-R,ry); g.lineTo(rx+R,ry); g.moveTo(rx,ry-R); g.lineTo(rx,ry+R); g.stroke();
  for(let i=0;i<40;i++){ const a=sw-i*.035; g.beginPath(); g.moveTo(rx,ry); g.arc(rx,ry,R,a-.04,a); g.closePath(); g.fillStyle="rgba(224,184,97,"+(.34*(1-i/40)).toFixed(3)+")"; g.fill(); }
  g.strokeStyle=AMBER; g.lineWidth=1.6*k; g.beginPath(); g.moveTo(rx,ry); g.lineTo(rx+Math.cos(sw)*R,ry+Math.sin(sw)*R); g.stroke();
  const fade=a=>{ let d=(sw-a)%(Math.PI*2); if(d<0) d+=Math.PI*2; return Math.exp(-d/SWEEP*1.5); };
  const scale=R*.72/Math.hypot(FOE.x-MINE.x,FOE.z-MINE.z), bx=rx+(FOE.x-MINE.x)*scale, by=ry+(FOE.z-MINE.z)*scale;
  if(!gone&&!MISS&&!INC){ const f=fade(tgtAngle), hot=t>T.IMPACT; g.fillStyle=RED; g.shadowColor=RED; g.shadowBlur=10*k*f; g.globalAlpha=(hot?(.35+.65*Math.abs(Math.sin(t*9))):1)*(.25+.75*f);
    g.beginPath(); g.arc(bx,by,(3.4+2.2*f)*k,0,7); g.fill(); g.globalAlpha=.5*f; g.lineWidth=1.2*k; g.strokeStyle=RED; g.beginPath(); g.arc(bx,by,(6+9*(1-f))*k,0,7); g.stroke(); g.globalAlpha=1; g.shadowBlur=0; }
  if(t>T.LAUNCH&&t<T.IMPACT){ const mx=rx+(p.x-MINE.x)*scale, my=ry+(p.z-MINE.z)*scale; g.strokeStyle="rgba(255,255,255,.5)"; g.setLineDash([3*k,3*k]); g.beginPath(); g.moveTo(rx,ry); g.lineTo(mx,my); g.stroke(); g.setLineDash([]); g.fillStyle="#fff"; g.fillRect(mx-2*k,my-2*k,4*k,4*k); }
  g.fillStyle=AMBER; g.beginPath(); g.moveTo(rx+5*k,ry); g.lineTo(rx-4*k,ry-3.5*k); g.lineTo(rx-4*k,ry+3.5*k); g.closePath(); g.fill();      /* own ship */
  g.restore();
  g.strokeStyle=AMBER; g.lineWidth=1.6*k; g.beginPath(); g.arc(rx,ry,R,0,7); g.stroke();
  for(let i=0;i<36;i++){ const a=i*Math.PI/18, l=(i%9===0?7:3.5)*k; g.beginPath(); g.moveTo(rx+Math.cos(a)*R,ry+Math.sin(a)*R); g.lineTo(rx+Math.cos(a)*(R+l),ry+Math.sin(a)*(R+l)); g.stroke(); }
  g.fillStyle=(gone||INC)?RED:AMBER; g.font=mono(10.5*k); g.textAlign="left"; g.textBaseline="alphabetic"; g.fillText(INC?"THREAT INBOUND":gone?"CONTACT LOST":"SURFACE SEARCH  5 NM",rx-R,ry-R-12*k);
}
function draw(t){
  seaAt(t);
  /* ships ride the swell */
  const bob=(g,o,ph)=>{ g.position.y=wave(o.x,o.z,t)*.35; g.userData.body.rotation.x=Math.sin(t*.7+ph)*.035; g.userData.body.rotation.z=Math.sin(t*.5+ph)*.02; g.userData.radar.rotation.y=t*2.2; };
  bob(mine,MINE,0); bob(foe,FOE,2);
  /* the enemy ship after the hit: lists, settles by the stern, goes under */
  if(t>T.IMPACT){ const k=clamp((t-T.IMPACT)/(T.END-T.IMPACT),0,1), s=ease(clamp((t-T.SINK)/(T.END-T.SINK),0,1)); const b=foe.userData.body;
    b.rotation.x=lerp(0,.42,ease(clamp(k*1.6,0,1)))+Math.sin(t*1.3)*.01; b.rotation.z=lerp(0,-.3,s); foe.position.y+=-(foe.userData.top+2)*s*s-1.2*k; }
  else { foe.userData.body.position.y=0; }
  /* missile */
  const u=pathU(t), flying=t>T.LAUNCH&&t<T.IMPACT; path.getPoint(u,p); path.getPoint(Math.min(1,u+.004),q); dir.copy(q).sub(p).normalize();
  missile.visible=flying; if(flying){ missile.position.copy(p); missile.quaternion.setFromUnitVectors(new THREE.Vector3(1,0,0),dir); missile.rotateX(Math.sin(t*1.7)*.12); }
  glow.intensity=flying?2.2+Math.sin(t*60)*.4:0; if(flying) glow.position.copy(p).addScaledVector(dir,-3);
  flame.forEach((s,i)=>{ const k=i/flame.length; if(!flying) return put(s,0,0,0,1,0); tmp.copy(p).addScaledVector(dir,-2.6-k*5.5); put(s,tmp.x,tmp.y,tmp.z,(1.5-k*1.1)*(1+Math.sin(t*50+i)*.15),.8-k*.7); });
  /* smoke trail: each puff is left behind at a moment on the path and drifts */
  trail.forEach((s,i)=>{ const born=T.LAUNCH+(i/trail.length)*(T.IMPACT-T.LAUNCH), age=t-born; if(age<0||age>9) return put(s,0,0,0,1,0);
    path.getPoint(pathU(born),tmp); const d=s.userData; put(s,tmp.x+d.vx*age*.7,tmp.y+age*(.5+d.vy*.6),tmp.z+d.vz*age*.7,1.8+age*2.2,clamp(.42-age*.05,0,.42)*clamp(age*6,0,1)); });
  /* launch smoke rolling off the deck */
  pad.forEach((s,i)=>{ const d=s.userData, age=t-T.LAUNCH-d.a*.5; if(age<0||age>6) return put(s,0,0,0,1,0); put(s,cell.x+d.vx*age*5,cell.y+.5+age*(1+d.vy*2.2),cell.z+d.vz*age*5,3+age*4,clamp(.55-age*.09,0,.55)); });
  /* impact */
  const a=t-T.IMPACT;
  blast.forEach((s,i)=>{ const d=s.userData; if(a<0||a>1.6) return put(s,0,0,0,1,0); const r=a*(14+d.a*26), m=MISS?.3:1; put(s,hit.x+d.vx*r*m,hit.y+2+Math.abs(d.vy)*r*(MISS?1.1:.8),hit.z+d.vz*r*m,(7+a*24*(.5+d.b))*(MISS?.32:1),clamp(1-a/1.6,0,1)*(MISS?.3:.75)); });
  core.forEach((s,i)=>{ if(MISS||a<0) return put(s,0,0,0,1,0); const k=clamp(1-a/1.1,0,1), burn=a>1?.28+Math.sin(t*9+i*2)*.06:0; put(s,hit.x-2+i*3,hit.y+3+foe.position.y*(a>1?1:0),hit.z,a<1.1?14+a*30:13+i*3,Math.max(k*.95,burn*clamp(1-(a-7)/2,0,1))); });
  sparks.forEach((s,i)=>{ const d=s.userData; if(MISS||a<0) return put(s,0,0,0,1,0); const v=18+d.a*26; if(a>1.7) return put(s,0,0,0,1,0); put(s,hit.x+d.vx*v*a,hit.y+3+(10+d.vy*24)*a-14*a*a,hit.z+d.vz*v*a,.45+d.b*.4,clamp(1-a/1.7,0,1)); });
  if(a<0||a>2.6){ ringM.visible=false; } else { ringM.visible=true; ringM.position.x=hit.x; ringM.position.z=hit.z; const r=8+a*46; ringM.scale.set(r,r,1); ringM.material.opacity=clamp(.4-a*.16,0,.4); }
  /* fire and a column of black smoke that keep going */
  fire.forEach((s,i)=>{ const d=s.userData; if(MISS||a<.15) return put(s,0,0,0,1,0); const life=.9+d.a*.7, age=((a+d.b*life)%life), k=age/life, sinkY=foe.position.y;
    put(s,hit.x-8+d.c*17+d.vx*k*2,hit.y+sinkY+k*(5+d.vy*7),hit.z+1+d.vz*3,(4+d.a*4.5)*(1-k*.5),(1-k)*.8*clamp(1-(a-6.8)/2.4,0,1)); });
  smoke.forEach((s,i)=>{ const d=s.userData; if(MISS||a<.3) return put(s,0,0,0,1,0); const life=5.5+d.a*3, age=((a+d.b*life)%life); if(age>a) return put(s,0,0,0,1,0); const k=age/life;
    put(s,hit.x-5+d.c*12+age*(2.4+d.vx),Math.max(2,hit.y+foe.position.y+3)+age*(4.6+d.vy*1.6),hit.z+age*(1.2+d.vz),5+age*5.5,clamp(1-k,0,1)*.95); });
  boom.intensity=a<0?0:(a<.25?22:(Math.max(4.5,10*Math.exp(-(a-.25)*1.2))+Math.sin(t*23)*.9)*clamp(1-(a-7)/2,0,1));
  if(MISS) boom.intensity*=.12;
  $("flash").style.opacity=a<0?0:clamp(1-a/.28,0,1)*.75*(MISS?.25:1);

  /* ---------- camera ---------- */
  let shake=0;
  if(t<T.LAUNCH){ const k=t/T.LAUNCH; cam.position.set(lerp(-122,-112,k),lerp(4.2,5.4,k),lerp(58,50,k)); look.set(MINE.x+8,8.5,MINE.z); cam.fov=32; }
  else if(t<T.CHASE){ const k=(t-T.LAUNCH)/(T.CHASE-T.LAUNCH); cam.position.set(cell.x+20-k*3,2.6+k*1.2,cell.z+30); look.copy(p).lerp(tmp.set(cell.x,9,cell.z),.3); cam.fov=46; shake=.12*(1-k); }
  else if(t<T.IMPACT-.25){ const k=(t-T.CHASE)/(T.IMPACT-.25-T.CHASE); tmp.set(dir.x,0,dir.z).normalize(); cam.position.set(p.x-tmp.x*lerp(20,11,k)+tmp.z*lerp(5,2.4,k),Math.max(2.6,p.y+lerp(2.6,1.5,k)),p.z-tmp.z*lerp(20,11,k)-tmp.x*lerp(5,2.4,k)); look.set(lerp(p.x+tmp.x*60,hit.x,k),lerp(Math.max(5,p.y-1),7,k),lerp(p.z+tmp.z*60,hit.z,k)); cam.fov=lerp(50,60,k); shake=.04+.1*k; }
  else { const k=clamp((t-T.IMPACT+.25)/(T.END-T.IMPACT),0,1), ang=.9-k*.35, r=lerp(92,74,k)*SC; cam.position.set(FOE.x+Math.sin(ang)*r*-.55,lerp(4.5,8,k)*SC,FOE.z+Math.cos(ang)*r); look.set(FOE.x,lerp(9,6,k),FOE.z); cam.fov=36; shake=a>0?Math.max(0,1.5-a*1.1):0; }
  cam.position.x+=Math.sin(t*71)*shake; cam.position.y+=Math.sin(t*93+1)*shake*.7;
  if(FOVK!==1) cam.fov=2*Math.atan(Math.tan(cam.fov*Math.PI/360)*FOVK)*180/Math.PI;
  cam.updateProjectionMatrix(); cam.lookAt(look);

  /* ---------- heads-up text ---------- */
  const range=clamp(4.2*(1-clamp((u-.16)/.84,0,1)),0,4.2), tti=Math.max(0,T.IMPACT-t);
  $("hTR").textContent=INC?(t<T.IMPACT?"Incoming missile // Bearing 254":MISS?"Splash point":"Damage report"):t<T.IMPACT?(MISS?"Target: grid "+GRID+" // Bearing 074":"Target: surface contact // Bearing 074"):MISS?"Splash point":"Battle damage assessment";
  $("hBL").textContent=INC?(t<T.IMPACT?"Brace for impact":MISS?"Missed us":"We are hit"):t<T.LAUNCH?"Weapons free":t<T.IMPACT?"Missile away":MISS?"No contact":"Impact confirmed";
  $("hBR").textContent=t<T.LAUNCH?"Range 4.2 NM":t<T.IMPACT?"Range "+range.toFixed(1)+" NM // Impact in "+tti.toFixed(1)+" s":"";
  const big=$("hBig"); let word="", red=false;
  if(t>LOCK+.05&&t<2.9) word=MISS?"Grid "+GRID:"Target locked"; else if(t>T.LAUNCH+.1&&t<T.LAUNCH+1.3) word="Missile away"; else if(a>.4&&a<2.2){ word=MISS?"Miss":"Direct hit"; red=!MISS; } else if(t>T.SINK+1.5){ word="Target destroyed"; red=true; }
  if(INC){ word=""; red=true; if(t>T.CHASE&&t<T.IMPACT-.5){ if(Math.sin(t*9)>-.3) word="Incoming"; } else if(a>.4&&a<2.2){ word=MISS?"Missed us":"We are hit"; red=!MISS; } else if(t>T.SINK+1.5) word="Ship lost"; }
  if(word){ big.textContent=word; big.classList.toggle("red",red); } big.style.opacity=word?1:0;
  drawHud(t,u,range);
  renderer.render(scene,cam);
}

/* ---------- the three cuts. Each row is [from, to, speed] on the full 18 second shot. ---------- */
const CUTS={miss:[[2.3,3,1.2],[3,4.8,2],[4.8,9.35,3.2],[9.35,10.9,1.1]],hit:[[2.3,3,1.2],[3,4.8,2],[4.8,9.35,3.2],[9.35,11.2,1.1]],sink:[[1.2,3,1.2],[3,4.8,1.5],[4.8,9.35,2.2],[9.35,11.5,1],[11.5,18.5,1.75]]};
const CUTS_IN={miss:[[4.8,9.35,2.6],[9.35,10.9,1.1]],hit:[[4.8,9.35,2.6],[9.35,11.2,1.1]],sink:[[4.8,9.35,2.4],[9.35,11.5,1],[11.5,18.5,2]]};
let CUT=CUTS.hit;
const total=()=>CUT.reduce((s,g)=>s+(g[1]-g[0])/g[2],0);
const shotAt=r=>{ for(const g of CUT){ const d=(g[1]-g[0])/g[2]; if(r<=d) return g[0]+r*g[2]; r-=d; } return CUT[CUT.length-1][1]; };
const realAt=t=>{ if(t<CUT[0][0]) return -1; let r=0; for(const g of CUT){ if(t<=g[1]) return r+(t-g[0])/g[2]; r+=(g[1]-g[0])/g[2]; } return null; };

/* ---------- sound, made in the browser and timed to the cut ---------- */
let nodes=[];
function stopSound(){ nodes.forEach(n=>{ try{ n.stop&&n.stop(); }catch(e){} try{ n.disconnect&&n.disconnect(); }catch(e){} }); nodes=[]; }
function sounds(AC){
  stopSound(); const t0=AC.currentTime+.03, END=total(), keep=n=>{ nodes.push(n); return n; };
  const noise=()=>{ const b=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate), d=b.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; const s=AC.createBufferSource(); s.buffer=b; s.loop=true; return s; };
  const comp=keep(AC.createDynamicsCompressor()); comp.threshold.value=-14; comp.knee.value=18; comp.ratio.value=6; comp.attack.value=.003; comp.release.value=.3; comp.connect(AC.destination);
  const out=keep(AC.createGain()); out.gain.value=.85; out.connect(comp);
  const verb=keep(AC.createConvolver()), wet=keep(AC.createGain()); { const len=AC.sampleRate*3.2, b=AC.createBuffer(2,len,AC.sampleRate); for(let c=0;c<2;c++){ const d=b.getChannelData(c); for(let k=0;k<len;k++) d[k]=(Math.random()*2-1)*Math.pow(1-k/len,2.6); } verb.buffer=b; }
  wet.gain.value=.5; verb.connect(wet); wet.connect(comp);
  const drive=keep(AC.createWaveShaper()); { const c=new Float32Array(1024); for(let k=0;k<1024;k++){ const x=k/512-1; c[k]=Math.tanh(x*3.2); } drive.curve=c; } drive.connect(out); drive.connect(verb);
  /* turns a moment on the full shot into a moment in this cut. span: a sound that lasts through a stretch of the shot and is squeezed with it */
  const when=(at,dur,span)=>{ if(span){ const a=Math.max(0,realAt(Math.max(at,CUT[0][0]))), e=realAt(at+dur), b=e===null?END:Math.max(0,e); return b-a>.08?[a,b-a]:null; } const r=realAt(at); return r===null||r<0?null:[r,dur]; };
  const env=(g,at,peak,att,dur)=>{ g.gain.setValueAtTime(.0001,t0+at); g.gain.exponentialRampToValueAtTime(peak,t0+at+Math.min(att,dur*.9)); g.gain.exponentialRampToValueAtTime(.0001,t0+at+dur); };
  const burst=(at0,dur0,peak,type,f1,f2,o)=>{ o=o||{}; const w=when(at0,dur0,o.span); if(!w) return null; const at=w[0], dur=w[1], n=keep(noise()), f=AC.createBiquadFilter(), g=AC.createGain(); f.type=type; f.Q.value=o.q||.8; f.frequency.setValueAtTime(f1,t0+at); f.frequency.exponentialRampToValueAtTime(f2,t0+at+dur);
    env(g,at,peak,o.att||Math.min(.08,dur*.2),dur); n.connect(f); f.connect(g); g.connect(o.to||out); if(o.echo) g.connect(verb); n.start(t0+at); n.stop(t0+at+dur+.1); return g; };
  const tone=(at0,dur0,peak,f1,f2,type,o)=>{ o=o||{}; const w=when(at0,dur0,o.span); if(!w) return; const at=w[0], dur=w[1], osc=keep(AC.createOscillator()), g=AC.createGain(); osc.type=type||"sine"; osc.frequency.setValueAtTime(f1,t0+at); osc.frequency.exponentialRampToValueAtTime(f2,t0+at+dur);
    env(g,at,peak,o.att||.05,dur); osc.connect(g); g.connect(o.to||out); if(o.echo) g.connect(verb); osc.start(t0+at); osc.stop(t0+at+dur+.1); };
  const lfo=(g,rate,depth)=>{ if(!g) return; const l=keep(AC.createOscillator()), d=AC.createGain(); l.frequency.value=rate; d.gain.value=depth; l.connect(d); d.connect(g.gain); l.start(t0); l.stop(t0+END+1); };
  const click=(at,peak)=>burst(at,.035,peak,"highpass",1800,3200,{att:.002});
  /* fire control: radio click, searching beeps, lock tone, radar ping with an echo */
  click(.5,.2); for(let x=.6;x<LOCK;x+=.19) tone(x,.07,.07,2100,2100,"square"); if(!MISS){ tone(LOCK,.8,.08,2400,2400,"square"); tone(2.35,.35,.08,2400,2400,"square"); } click(LOCK+.85,.2);
  if(!MISS){ let a=tgtAngle; while(a<0) a+=Math.PI*2; for(let n=0;n<8;n++){ const at=(a+n*Math.PI*2)/SWEEP; if(at<T.SINK+4) tone(at,.5,.09,1480,1440,"sine",{att:.01,echo:true}); } }
  if(INC) for(let x=T.CHASE,k=0;x<T.IMPACT-.3;x+=.42,k++) tone(x,.2,.13,k%2?660:880,k%2?660:880,"square",{att:.01});   /* threat alarm, two notes */
  /* tension: a low note that swells up to the launch, and again up to the hit */
  tone(1.2,T.LAUNCH-1.2,.16,55,58,"sawtooth",{att:1,span:true}); tone(T.CHASE,T.IMPACT-T.CHASE,.2,49,73,"sawtooth",{att:1.2,span:true});
  /* launch: a hard crack, a low blast, a roar that climbs, and crackle as the booster lights */
  burst(T.LAUNCH,.1,1.2,"highpass",400,900,{att:.001}); burst(T.LAUNCH,1.6,1.3,"lowpass",260,60,{att:.01,to:drive}); burst(T.LAUNCH,2.4,1.2,"lowpass",4200,600,{att:.02,to:drive});
  burst(T.LAUNCH,2.4,1.5,"bandpass",260,2600,{q:.5,echo:true}); burst(T.LAUNCH,1.6,.9,"lowpass",900,200,{to:drive});
  { const r=realAt(T.LAUNCH); if(r!==null&&r>=0) for(let k=0;k<22;k++){ const n=keep(noise()), f=AC.createBiquadFilter(), g=AC.createGain(), at=r+.05+k*.04+Math.random()*.03; f.type="highpass"; f.frequency.value=2200; env(g,at,.3+Math.random()*.35,.002,.035); n.connect(f); f.connect(g); g.connect(out); n.start(t0+at); n.stop(t0+at+.1); } }
  /* flight: a jet roar with a whine that drops in pitch as it passes */
  lfo(burst(T.LAUNCH+.5,T.IMPACT-T.LAUNCH-.5,.42,"bandpass",1500,700,{q:.7,span:true}),23,.1); burst(T.LAUNCH+.5,T.IMPACT-T.LAUNCH-.5,.34,"lowpass",420,300,{span:true});
  tone(T.LAUNCH+.6,T.IMPACT-T.LAUNCH-.6,.035,2300,1250,"sawtooth",{span:true}); tone(T.IMPACT-1.1,1.1,.3,90,220,"sawtooth",{att:.3,span:true});
  if(MISS){ /* a miss: the missile slaps into open water and a column of spray falls back */
    burst(T.IMPACT,.12,.7,"highpass",500,1200,{att:.002}); burst(T.IMPACT,1.1,.8,"lowpass",900,140,{att:.01,to:drive}); burst(T.IMPACT+.05,2,.5,"bandpass",2600,1100,{q:.5,att:.15,echo:true}); return; }
  /* the hit, made only from noise: a hard crack, a roar that darkens as it fades, deep rumble underneath, and the echo */
  { const at=T.IMPACT; burst(at,.09,1,"highpass",400,900,{att:.001}); burst(at,.3,.9,"bandpass",2400,700,{att:.002,q:.4,echo:true});
    burst(at,3.4,1,"lowpass",5000,110,{att:.004,to:drive}); burst(at+.02,4.5,.9,"lowpass",140,45,{att:.03,to:drive}); burst(at+.15,5.5,.4,"lowpass",420,70,{att:.25,echo:true}); }
  for(let k=0;k<12;k++) burst(T.IMPACT+.25+Math.random()*1.4,.5+Math.random()*.5,.05+Math.random()*.06,"bandpass",2200+Math.random()*2500,1500,{q:6});   /* debris raining into the sea */
  /* fire: a steady low roar with pops and crackles */
  lfo(burst(T.IMPACT+.5,T.END-T.IMPACT-1.2,.13,"lowpass",900,500,{att:.6,span:true}),.4,.04); for(let x=T.IMPACT+.6;x<T.END-2;x+=.08+Math.random()*.25) click(x,.05+Math.random()*.13);
  /* the hull giving way: low moans, then water rushing over the deck and bubbles */
  [T.SINK+.4,T.SINK+2.4,T.SINK+4.2].forEach((x,k)=>{ tone(x,1.9,.22,74-k*8,38,"sine",{att:.4,echo:true}); tone(x+.1,1.5,.05,230-k*25,120,"sine",{att:.3,echo:true}); });
  burst(T.SINK+2.5,T.END-T.SINK-2.5,.3,"lowpass",500,1400,{att:1.2,echo:true,span:true}); for(let k=0;k<16;k++) tone(T.SINK+3+Math.random()*3,.12,.05,300+Math.random()*500,700+Math.random()*600,"sine",{att:.01});
}

/* ---------- playing one scene over the game ---------- */
let busy=false;
function place(o){ const host=o.host, hr=host.getBoundingClientRect(), an=(o.anchor||host).getBoundingClientRect(), framed=window.parent!==window, CTL=56;
  let W=Math.min(hr.width-2,1280); const asp=W<560?4/3:16/9; if(!framed) W=Math.min(W,(window.innerHeight-16-CTL)*asp); const H=W/asp;
  let top=an.top-hr.top; if(!framed) top=Math.min(Math.max(top,8-hr.top),window.innerHeight-H-CTL-8-hr.top); top=Math.max(0,Math.min(top,hr.height-H-CTL));
  const w=$("wrap"); w.style.width=W+"px"; w.style.top=top+"px"; w.style.left=Math.max(0,(hr.width-W)/2)+"px"; $("frame").style.height=H+"px"; FOVK=(16/9)/asp; $("hTL").style.display=W<560?"none":""; }
function play(o){ return new Promise(res=>{
  if(busy||artFail||!o.host||!CUTS[o.kind]) return res(false);
  busy=true; let done=false, raf=0, started=0, wait=0; const prev=document.activeElement;
  const end=ok=>{ if(done) return; done=true; cancelAnimationFrame(raf); clearTimeout(wait); ready=null; stopSound(); root.hidden=true; if(root.parentNode) root.parentNode.removeChild(root); busy=false; try{ if(prev&&prev.focus) prev.focus({preventScroll:true}); }catch(e){} res(ok); };
  try{
    INC=!!o.incoming; CUT=(INC?CUTS_IN:CUTS)[o.kind]; GRID=o.grid||""; setTarget(o.kind==="miss"?null:o.ship); $("hTL").textContent=INC?"Vital Strike // Threat warning":"Vital Strike // Fire control";
    o.host.appendChild(root); root.hidden=false; place(o); size(); hudSize(); draw(CUT[0][0]);
    $("skip").onclick=()=>end(true); $("off").onclick=()=>{ try{ if(o.onOff) o.onOff(); }catch(e){} end(true); };
    const go=()=>{ if(done) return; if(o.ac){ try{ sounds(o.ac); }catch(e){} } started=performance.now(); const len=total();
      const fr=now=>{ if(done) return; const r=(now-started)/1000; if(r>=len){ draw(shotAt(len)); wait=setTimeout(()=>end(true),200); return; } draw(shotAt(r)); raf=requestAnimationFrame(fr); };
      raf=requestAnimationFrame(fr); try{ $("skip").focus({preventScroll:true}); }catch(e){} try{ if(o.scroll) o.scroll($("wrap")); }catch(e){} };
    if(!artLeft) go(); else { ready=go; wait=setTimeout(()=>{ if(!started) end(false); },4000); }
  }catch(e){ end(false); }
}); }
/* load every ship up front so the first scene does not wait */
Object.keys(SPEC).forEach(k=>{ if(!foes[k]){ const V=SPEC[k], s=artShip(k,V[0],V[1],V[2]); s.position.copy(FOE); s.rotation.y=2.36; s.visible=false; scene.add(s); foes[k]=s; } });
return {play, draw, shotAt, total, setTarget, size, hudSize, place, root, cuts:CUTS, setCut:(k,inc)=>{ INC=!!inc; CUT=(INC?CUTS_IN:CUTS)[k]; }};
}
})();
