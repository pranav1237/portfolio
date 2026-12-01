import { useEffect, useRef } from 'react';

export default function ParticleBackground(){
  const canvasRef=useRef(null);
  useEffect(()=>{
    const canvas=canvasRef.current;
    if(!canvas) return;
    const ctx=canvas.getContext('2d');
    if(!ctx) return;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mobile=window.matchMedia('(max-width: 700px)').matches;
    const count=mobile?80:220;
    let width=0,height=0,raf=0;
    const pointer={x:0,y:0};
    const particles=Array.from({length:count},()=>({x:Math.random(),y:Math.random(),z:.2+Math.random()*.8,vx:(Math.random()-.5)*.00012,vy:(Math.random()-.5)*.00012,r:.6+Math.random()*1.3,hue:Math.random()>.5?185:270}));
    const resize=()=>{width=window.innerWidth;height=window.innerHeight;const dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=width*dpr;canvas.height=height*dpr;canvas.style.width=width+'px';canvas.style.height=height+'px';ctx.setTransform(dpr,0,0,dpr,0,0)};
    const move=e=>{pointer.x=(e.clientX/Math.max(width,1)-.5)*22;pointer.y=(e.clientY/Math.max(height,1)-.5)*22};
    const draw=()=>{
      ctx.clearRect(0,0,width,height);
      const pts=particles.map(p=>{if(!reduced){p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>1)p.vx*=-1;if(p.y<0||p.y>1)p.vy*=-1}return{x:p.x*width+pointer.x*p.z,y:p.y*height+pointer.y*p.z,p}});
      for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++){const a=pts[i],b=pts[j],dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy);if(d<105){ctx.strokeStyle='rgba(0,220,255,'+(1-d/105)*.12+')';ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}}
      for(const q of pts){ctx.beginPath();ctx.arc(q.x,q.y,q.p.r,0,Math.PI*2);ctx.fillStyle=q.p.hue===185?'rgba(0,245,255,.72)':'rgba(168,85,247,.65)';ctx.shadowBlur=9;ctx.shadowColor=q.p.hue===185?'#00f5ff':'#a855f7';ctx.fill()}ctx.shadowBlur=0;
      if(!reduced)raf=requestAnimationFrame(draw);
    };
    resize();window.addEventListener('resize',resize);window.addEventListener('pointermove',move,{passive:true});draw();
    return()=>{cancelAnimationFrame(raf);window.removeEventListener('resize',resize);window.removeEventListener('pointermove',move)};
  },[]);
  return <canvas ref={canvasRef} className="particle-background" aria-hidden="true"/>;
}