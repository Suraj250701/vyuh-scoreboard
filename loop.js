/* Winter snow loop (12 s, seamless) for ?live=1 pages */
(()=>{const c=document.createElement('canvas');c.width=1920;c.height=1080;
c.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:99';document.body.append(c);
const x=c.getContext('2d'),P=Array.from({length:160},(_,i)=>({x:Math.random()*1920,y:Math.random()*1100,r:1+Math.random()*2.6,n:1+i%2}));
(function f(t){const k=(t%12000)/12000;x.clearRect(0,0,1920,1080);x.fillStyle='rgba(235,245,255,.7)';
for(const p of P){x.beginPath();x.arc(p.x+Math.sin((k*2+p.y/1100)*6.283)*18,(p.y+k*p.n*1100)%1100-10,p.r,0,6.283);x.fill()}requestAnimationFrame(f)})(0)})();
