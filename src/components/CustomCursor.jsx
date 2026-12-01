import { useEffect, useRef } from 'react';

export default function CustomCursor(){
 const dot=useRef(null),ring=useRef(null);
 useEffect(()=>{
  if(!window.matchMedia('(hover:hover) and (pointer:fine)').matches)return;
  let x=-100,y=-100,rx=-100,ry=-100,raf=0;
  const move=e=>{x=e.clientX;y=e.clientY;if(dot.current)dot.current.style.transform=`translate3d(${x-4}px,${y-4}px,0)`};
  const animate=()=>{rx+=(x-rx)*.16;ry+=(y-ry)*.16;if(ring.current)ring.current.style.transform=`translate3d(${rx-19}px,${ry-19}px,0)`;raf=requestAnimationFrame(animate)};
  const hover=e=>{if(ring.current)ring.current.classList.toggle('active',!!e.target.closest('a,button,[role="button"]'))};
  window.addEventListener('pointermove',move,{passive:true});document.addEventListener('pointerover',hover);animate();
  return()=>{cancelAnimationFrame(raf);window.removeEventListener('pointermove',move);document.removeEventListener('pointerover',hover)};
 },[]);
 return <><span ref={dot} className="custom-cursor custom-cursor-dot"/><span ref={ring} className="custom-cursor custom-cursor-ring"/></>;
}