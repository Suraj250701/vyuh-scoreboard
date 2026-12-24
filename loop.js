/* 12 s winter loop over the artwork (?live=1): 3 layers of snow, lantern flicker, light sweep */
(()=>{const c=document.createElement('canvas');c.id='snow';c.width=1920;c.height=1080;
c.style.cssText='position:fixed;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none;z-index:99';document.body.append(c);
const x=c.getContext('2d'),P=Array.from({length:260},(_,i)=>{const d=i<170?0:i<240?1:2;return{x:Math.random()*1920,y:Math.random()*1140,r:[2,4,8][d]*(.7+Math.random()*.6),n:d+1,a:[.8,.7,.45][d]}});
const L=location.pathname.includes('war-stats')?[[60,50],[1840,55],[48,578],[1876,678],[70,1004],[1870,984]]:[];
function glow(px,py,r,col){const g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(px-r,py-r,r*2,r*2)}
function f(){const k=(Date.now()%12000)/12000,w=k*6.283;x.clearRect(0,0,1920,1080);
x.globalCompositeOperation='lighter';
L.forEach(([a,b],i)=>glow(a,b,130,`rgba(255,160,50,${.28+.16*Math.sin(w*9+i*2)+.08*Math.sin(w*23+i)})`));
const s=(k*3%1)*3200-600,g=x.createLinearGradient(s,0,s+260,90);g.addColorStop(0,'rgba(180,215,255,0)');g.addColorStop(.5,'rgba(180,215,255,.13)');g.addColorStop(1,'rgba(180,215,255,0)');x.fillStyle=g;x.fillRect(0,0,1920,1080);
x.globalCompositeOperation='source-over';
for(const p of P){x.fillStyle=`rgba(245,250,255,${p.a})`;x.beginPath();x.arc(p.x+Math.sin(w*2+p.y/180)*30,(p.y+k*p.n*1140)%1140-30,p.r,0,6.283);x.fill()}}
f();setInterval(f,33)})();
