const awal=[{n:"SPLU Pecangaan Jepara",k:"Colokan AC",st:"🟢 Lancar",alt:12,lat:-6.6955,lng:110.7082},{n:"SPKLU PLN ULP Jepara",k:"AC 22 kW",st:"🟢 Lancar",alt:8,lat:-6.593727,lng:110.666148},{n:"SPKLU PLN UP3 Kudus",k:"DC Fast & AC",st:"🟢 Lancar",alt:18,lat:-6.8251,lng:110.8336}];
const KAPASITAS_WH=3744,MODE_WH={drive:28,sport:36};
let data=JSON.parse(localStorage.getItem("ev_poly_v1")||"null")||awal;
let modeAktif=localStorage.getItem("ev_fox_mode")||"drive";
let whPerKm=parseFloat(localStorage.getItem("ev_fox_whkm")||MODE_WH[modeAktif]);
let sisaWh=parseFloat(localStorage.getItem("ev_fox_wh")||(KAPASITAS_WH*0.91));
let pos=null,watchId=null,syncTimer=null,menungguSync=false,suhuInfo="";

function efek(el){if(navigator.vibrate)navigator.vibrate(25);const c=document.createElement("span");c.className="ripple";const d=Math.max(el.clientWidth,el.clientHeight);c.style.width=c.style.height=d+"px";c.style.left=(el.clientWidth/2-d/2)+"px";c.style.top=(el.clientHeight/2-d/2)+"px";el.appendChild(c);setTimeout(()=>c.remove(),550);}
function bukaPEV(){if(window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.AppLauncher){window.Capacitor.Plugins.AppLauncher.openUrl({url:"com.polytron.ev_app"});}else{alert("Buka aplikasi Polytron EV lalu tekan tombol Sync.");}}
function syncDariPolytron(){menungguSync=true;if(window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.AppLauncher){window.Capacitor.Plugins.AppLauncher.openUrl({url:"com.polytron.ev_app"});}else{prosesInputSync();}}
function prosesInputSync(){menungguSync=false;const curP=Math.round((sisaWh/KAPASITAS_WH)*100);const inp=prompt("Masukkan % Baterai dari Polytron EV:",curP);if(inp===null||inp.trim()==="")return;const p=Math.min(100,Math.max(0,parseFloat(inp)||0));sisaWh=(p/100)*KAPASITAS_WH;localStorage.setItem("ev_fox_wh",sisaWh);const suhu=prompt("Opsional - Suhu BLDC di Polytron EV (°C):","");suhuInfo=(suhu&&suhu.trim()!=="")?(parseInt(suhu)>=85?" • 🔥 BLDC "+suhu+"°C":" • 🌡️ "+suhu+"°C"):"";updateTampilanBaterai();render();}
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&menungguSync)setTimeout(prosesInputSync,350);});
function setMode(m){modeAktif=m;whPerKm=MODE_WH[m];localStorage.setItem("ev_fox_mode",m);localStorage.setItem("ev_fox_whkm",whPerKm);updateTampilanBaterai();render();}
function cariBebas(){const q=document.getElementById("cariInput").value.trim();if(!q)return alert("Ketik nama tempat.");window.location.href="geo:0,0?q="+encodeURIComponent(q);}
function updateTampilanBaterai(){const p=Math.min(100,Math.max(0,Math.round((sisaWh/KAPASITAS_WH)*100)));const sisaKm=sisaWh/whPerKm;document.getElementById("persenBat").value=p;document.getElementById("kwhTxt").textContent=(sisaWh/1000).toFixed(2)+" kWh";document.getElementById("sisaKmTxt").textContent=sisaKm.toFixed(1)+" km";document.getElementById("whKmTxt").textContent=Math.round(whPerKm);document.getElementById("mDrive").classList.toggle("active",modeAktif==="drive");document.getElementById("mSport").classList.toggle("active",modeAktif==="sport");const bar=document.getElementById("progBar");bar.style.width=p+"%";bar.style.background=p<=20?"linear-gradient(90deg,#dc2626,#f87171)":(p<=50?"linear-gradient(90deg,#d97706,#fbbf24)":"linear-gradient(90deg,#059669,#34d399)");const mnt=Math.round((100-p)*2.4),jam=Math.floor(mnt/60),sisaMnt=mnt%60;document.getElementById("casInfo").textContent=(p>=99?"Baterai penuh siap jalan":"Cas 100%: ~"+(jam>0?jam+"j ":"")+sisaMnt+"m")+suhuInfo;}
function ubahPersen(){const p=Math.min(100,Math.max(0,parseFloat(document.getElementById("persenBat").value)||0));sisaWh=(p/100)*KAPASITAS_WH;localStorage.setItem("ev_fox_wh",sisaWh);updateTampilanBaterai();render();}
function aturMotor(){const b=prompt("Konsumsi daya Fox 350 (Wh/km):\n• 28 = Drive (~134 km)\n• 36 = Sport (~104 km)",whPerKm);if(!b)return;whPerKm=Math.max(15,Math.min(80,parseFloat(b)||28));localStorage.setItem("ev_fox_whkm",whPerKm);updateTampilanBaterai();render();}
function simpanStore(){localStorage.setItem("ev_poly_v1",JSON.stringify(data));}
function cariCharge(){setTimeout(()=>{window.location.href="geo:0,0?q="+encodeURIComponent("SPKLU SPLU Polytron Fast Charging terdekat");},120);}
function cariDarurat(){setTimeout(()=>{window.location.href="geo:0,0?q="+encodeURIComponent("Tambal Ban Bengkel Motor terdekat");},120);}
function cariSai(){setTimeout(()=>{window.location.href="geo:0,0?q="+encodeURIComponent("Sa'i Fried Chicken terdekat");},120);}
function cariMinimarket(){setTimeout(()=>{window.location.href="geo:0,0?q="+encodeURIComponent("Alfamart Indomaret terdekat");},120);}
function navigasiCepat(){const t=prompt("Tujuan (mode cepat motor):");if(t)window.location.href="google.navigation:q="+encodeURIComponent(t)+"&mode=l";}
function navigasiMotor(){const t=prompt("Tujuan (jalur utama anti-gang):");if(t)window.location.href="google.navigation:q="+encodeURIComponent(t)+"&mode=d&avoid=t";}
function ruteEstafet(){const s=prompt("1. Tempat singgah ngecas:");if(!s)return;const a=prompt("2. Kota tujuan akhir:");if(a)window.location.href="google.navigation:q="+encodeURIComponent(s)+"&mode=d&avoid=t";}
async function syncSPKLU(){const c=pos||{lat:-6.6955,lng:110.7082};try{const q=`[out:json][timeout:12];(node["amenity"="charging_station"](around:35000,${c.lat},${c.lng});way["amenity"="charging_station"](around:35000,${c.lat},${c.lng}););out center;`;const res=await fetch("https://overpass-api.de"+encodeURIComponent(q));const json=await res.json();let tambah=0;(json.elements||[]).forEach(el=>{const lat=el.lat||(el.center&&el.center.lat),lng=el.lon||(el.center&&el.center.lon);if(!lat||!lng)return;const nama=(el.tags&&(el.tags.name||el.tags.operator))||"SPKLU / Charging Station";if(!data.some(d=>hitungKm(d.lat,d.lng,lat,lng)<0.15)){data.push({n:nama,k:"Auto-Sync Peta",st:"🟢 Lancar",alt:0,lat:lat,lng:lng});tambah++;}});if(tambah>0){simpanStore();render();}}catch(e){}}
function aturIntervalSync(){if(syncTimer)clearInterval(syncTimer);const mnt=parseInt(document.getElementById("syncInt").value)||0;localStorage.setItem("ev_sync_mnt",mnt);if(mnt>0){syncSPKLU();syncTimer=setInterval(syncSPKLU,mnt*60000);}}
function simpanLokasi(){const n=prompt("Nama tempat charge:");if(!n)return;navigator.geolocation.getCurrentPosition(p=>{const alt=p.coords.altitude?Math.round(p.coords.altitude):0;data.unshift({n:n,k:"Titik Pribadi",st:"🟢 Lancar",alt:alt,lat:p.coords.latitude,lng:p.coords.longitude});simpanStore();pos={lat:p.coords.latitude,lng:p.coords.longitude,alt:alt};render();},()=>alert("Aktifkan GPS HP."),{enableHighAccuracy:true});}
function ubahStatus(i){const s=["🟢 Lancar","🟡 Antre / Lambat","🔴 Rusak / Bahaya"];data[i].st=s[(s.indexOf(data[i].st)+1)%s.length];simpanStore();render();}
function salinData(){const r=data.map(s=>"• "+s.n+" ["+(s.st||"🟢")+"] ("+s.lat.toFixed(5)+", "+s.lng.toFixed(5)+")").join("\n");if(navigator.clipboard){navigator.clipboard.writeText("Titik Charge EV:\n"+r);alert("Disalin!");}else prompt("Salin:",r);}
function hapus(i){if(confirm("Hapus titik ini?")){data.splice(i,1);simpanStore();render();}}
function jalanKe(lat,lng){window.location.href="google.navigation:q="+lat+","+lng+"&mode=d&avoid=t";}
function hitungKm(a,b,c,d){const R=6371,x=(c-a)*Math.PI/180,y=(d-b)*Math.PI/180,k=Math.sin(x/2)**2+Math.cos(a*Math.PI/180)*Math.cos(c*Math.PI/180)*Math.sin(y/2)**2;return R*2*Math.atan2(Math.sqrt(k),Math.sqrt(1-k));}
function render(){const c=pos||{lat:-6.6955,lng:110.7082,alt:12};const kw=(document.getElementById("cariInput").value||"").toLowerCase();const spdTxt=c.spd?(" • "+Math.round(c.spd)+" km/j"):"";document.getElementById("elevInfo").textContent=(watchId?"Lacak Aktif":"Standby")+" • "+Math.round(c.alt||0)+" mdpl"+spdTxt;const urut=data.map((s,i)=>Object.assign({},s,{i:i,d:hitungKm(c.lat,c.lng,s.lat,s.lng)})).filter(s=>!kw||s.n.toLowerCase().includes(kw)||s.k.toLowerCase().includes(kw)).sort((a,b)=>a.d-b.d);document.getElementById("list").innerHTML=urut.map(s=>{const ba=(s.alt||0)-(c.alt||0),im=ba>60?" • 🔺 Nanjak":(ba<-60?" • 🔻 Turun":"");const fTanjak=ba>60?1.28:(ba<-60?0.92:1.0);const butuhWh=s.d*whPerKm*fTanjak;const sisaTiba=Math.round(((sisaWh-butuhWh)/KAPASITAS_WH)*100);const aman=sisaTiba>=12;const infoTiba=sisaTiba>0?"Tiba sisa ~"+sisaTiba+"% ("+((sisaWh-butuhWh)/1000).toFixed(2)+" kWh)":"Baterai habis di jalan!";return '<div class="item '+(aman?'':'far')+'"><div><h3>'+s.n+'</h3><p>'+s.k+' • <b>'+s.d.toFixed(1)+' km</b>'+im+'<br><span style="color:'+(aman?'#38bdf8':'#f87171')+'">'+infoTiba+'</span></p><span class="st-tag" onclick="ubahStatus('+s.i+')">'+(s.st||'🟢 Lancar')+'</span></div><div style="display:flex;align-items:center;gap:4px"><button class="go-btn" onclick="jalanKe('+s.lat+','+s.lng+')">Jalan</button><button class="del-btn" onclick="hapus('+s.i+')">✕</button></div></div>';}).join("");}
function mulaiLacak(){const btn=document.getElementById("gpsBtn");if(watchId!==null){navigator.geolocation.clearWatch(watchId);watchId=null;btn.textContent="📍 Lacak";render();return;}btn.textContent="⏳...";watchId=navigator.geolocation.watchPosition(p=>{const spdKmh=p.coords.speed?(p.coords.speed*3.6):0;const b={lat:p.coords.latitude,lng:p.coords.longitude,alt:p.coords.altitude||0,spd:spdKmh};if(pos){const j=hitungKm(pos.lat,pos.lng,b.lat,b.lng);if(j>=0.015&&j<5){const bedaAlt=b.alt-(pos.alt||0);const fElev=bedaAlt>4?1.3:(bedaAlt<-4?0.85:1.0);const fAngin=spdKmh>75?1.3:(spdKmh>60?1.15:1.0);sisaWh=Math.max(0,sisaWh-(j*whPerKm*fElev*fAngin));localStorage.setItem("ev_fox_wh",sisaWh);updateTampilanBaterai();}}pos=b;btn.textContent="🟢 Lacak";render();},()=>{btn.textContent="📍 Lacak";watchId=null;alert("Aktifkan izin lokasi HP.");},{enableHighAccuracy:true,maximumAge:2000});}
const savedInt=localStorage.getItem("ev_sync_mnt");if(savedInt!==null)document.getElementById("syncInt").value=savedInt;
updateTampilanBaterai();render();aturIntervalSync();

async function bacaTeksPolytron(txt){
  if(!txt)return false;
  const mBat=txt.match(/Baterai[\s\S]{0,30}?(\d{1,3})\s*%/i)||txt.match(/(\d{1,3})\s*%/);
  const mEst=txt.match(/Estimasi[\s\S]{0,30}?(\d{1,3})\s*km/i);
  const mBldc=txt.match(/BLDC[\s\S]{0,30}?(\d{2,3})\s*°?C/i);
  if(mBat){
    const p=Math.min(100,Math.max(0,parseInt(mBat[1])));
    sisaWh=(p/100)*KAPASITAS_WH;
    localStorage.setItem("ev_fox_wh",sisaWh);
    localStorage.setItem("ev_last_clip",txt);
    if(mEst&&p>5){const est=parseInt(mEst[1]);if(est>3){whPerKm=Math.round(sisaWh/est);localStorage.setItem("ev_fox_whkm",whPerKm);}}
    if(mBldc){const b=parseInt(mBldc[1]);suhuInfo=b>=85?" • 🔥 BLDC "+b+"°C":" • 🌡️ BLDC "+b+"°C";}
    updateTampilanBaterai();render();
    return true;
  }
  return false;
}
async function autoBacaClipboard(){
  try{
    const txt=await navigator.clipboard.readText();
    if(txt&&txt!==localStorage.getItem("ev_last_clip")&&(txt.includes("Baterai")||txt.includes("Fox")||txt.includes("Odometer"))){
      if(await bacaTeksPolytron(txt))alert("✅ Sync Polytron EV: "+Math.round((sisaWh/KAPASITAS_WH)*100)+"%");
    }
  }catch(e){}
}
async function prosesInputSync(){
  menungguSync=false;
  try{
    const txt=await navigator.clipboard.readText();
    if(txt&&txt!==localStorage.getItem("ev_last_clip")&&(txt.includes("Baterai")||txt.includes("Fox")||txt.includes("Odometer"))){
      if(await bacaTeksPolytron(txt)){alert("✅ Tersinkron otomatis dari Polytron EV!");return;}
    }
  }catch(e){}
  const curP=Math.round((sisaWh/KAPASITAS_WH)*100);
  const inp=prompt("Tempel teks layar Polytron EV atau ketik % baterai:",curP);
  if(!inp)return;
  if(await bacaTeksPolytron(inp))return;
  const p=Math.min(100,Math.max(0,parseFloat(inp)||0));
  sisaWh=(p/100)*KAPASITAS_WH;localStorage.setItem("ev_fox_wh",sisaWh);
  updateTampilanBaterai();render();
}
document.addEventListener("visibilitychange",()=>{if(!document.hidden){setTimeout(autoBacaClipboard,350);if(menungguSync)setTimeout(prosesInputSync,450);}});
