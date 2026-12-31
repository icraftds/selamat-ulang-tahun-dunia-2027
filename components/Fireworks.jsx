"use client";
import { useEffect, useRef } from "react";

export function Fireworks() {
  const skyRef = useRef(null);
  const fireworksRef = useRef(null);
  useEffect(() => {
    const sky = skyRef.current;
    const canvas = fireworksRef.current;
    if (!sky || !canvas) return;
    const background = sky.getContext('2d');
    const ctx = canvas.getContext('2d');
    if (!background || !ctx) return;
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const colors = [38, 49, 328, 277, 182, 207, 15];
    const sparks = [];
    const flashes = [];
    const rockets = [];
    let width, height, ratio, last = 0, animationFrame = null;
    let timers = [];
    const random = (min, max) => min + Math.random() * (max - min);
    function resize() {
      width = innerWidth; height = innerHeight; ratio = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(2500000 / (width * height)));
      for (const item of [sky, canvas]) {
        item.width = width * ratio; item.height = height * ratio;
        item.getContext('2d').setTransform(ratio, 0, 0, ratio, 0, 0);
      }
      background.clearRect(0, 0, width, height);
      const starCount = Math.min(360, Math.floor(width * height / 3700));
      for (let i = 0; i < starCount; i++) {
        const x = random(0, width), y = random(0, height), r = random(.25, 1.3);
        background.fillStyle = 'rgba(239,221,255,' + random(.18,.8) + ')';
        background.beginPath(); background.arc(x,y,r,0,Math.PI*2); background.fill();
      }
    }
    function burst(x, y, hue = colors[Math.floor(Math.random()*colors.length)]) {
      const size = Math.min(width, height) / 740;
      const amount = reduceMotion.matches ? 24 : width < 768 ? 64 : 84;
      const velocity = Math.max(.65, Math.min(1.35, size));
      for (let i = 0; i < amount; i++) {
        const angle = 2*Math.PI*i/amount + random(-.045,.045);
        const speed = random(2.4, 7.2) * velocity;
        sparks.push({x,y,px:x,py:y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,
          hue: hue+random(-18,18), life: 1, decay: random(.009,.017), thickness: random(.7,1.65)});
      }
      flashes.push({x,y,hue,life:1});
      if (sparks.length > 1200) sparks.splice(0, sparks.length - 1200);
      scheduleFrame();
    }
    function launch(x,y,hue) {
      if (reduceMotion.matches) { burst(x,y,hue); return; }
      rockets.push({x: x+random(-38,38), y:height+12, targetX:x, targetY:y, hue, progress:0});
      scheduleFrame();
    }
    function scheduleFrame() {
      if (animationFrame === null && !document.hidden) animationFrame = requestAnimationFrame(frame);
    }
    function frame(now) {
      animationFrame = null;
      if (document.hidden) return;
      if (last && now-last < 30) { scheduleFrame(); return; }
      const dt = last ? Math.min(3, (now-last)/16.67) : 1;
      last = now;
      ctx.clearRect(0,0,width,height);
      ctx.globalCompositeOperation = 'lighter';
      for (let i=rockets.length-1;i>=0;i--) {
        const r=rockets[i], px=r.x, py=r.y;
        r.progress += .038*dt;
        r.x += (r.targetX-r.x)*.13*dt;
        r.y += (r.targetY-r.y)*.13*dt;
        ctx.strokeStyle = 'hsla('+r.hue+',100%,75%,.9)';
        ctx.lineWidth=2;
        ctx.beginPath(); ctx.moveTo(px,py);ctx.lineTo(r.x,r.y);ctx.stroke();
        if (r.progress >= 1 || r.y-r.targetY < 9) {
          burst(r.targetX,r.targetY,r.hue); rockets.splice(i,1);
        }
      }
      for (let i=flashes.length-1;i>=0;i--) {
        const f=flashes[i]; f.life-=.085*dt;
        if (f.life<=0) {flashes.splice(i,1);continue;}
        const glow=ctx.createRadialGradient(f.x,f.y,0,f.x,f.y,90);
        glow.addColorStop(0,'hsla('+f.hue+',100%,75%,'+(f.life*.43)+')');
        glow.addColorStop(1,'transparent');
        ctx.fillStyle=glow;ctx.fillRect(f.x-90,f.y-90,180,180);
      }
      for (let i=sparks.length-1;i>=0;i--) {
        const p=sparks[i];p.life-=p.decay*dt;
        if(p.life<=0){sparks.splice(i,1);continue;}
        p.px=p.x;p.py=p.y;
        p.vx*=Math.pow(.981,dt);p.vy*=Math.pow(.981,dt);p.vy+=.055*dt;
        p.x+=p.vx*dt;p.y+=p.vy*dt;
        ctx.strokeStyle='hsla('+p.hue+',100%,'+(60+p.life*30)+'%,'+p.life+')';
        ctx.lineWidth=p.thickness;
        ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.px-p.vx*2.3,p.py-p.vy*2.3);ctx.stroke();
        if (p.life>.35 && Math.random()<.14) {
          ctx.fillStyle='rgba(255,247,218,'+(p.life*.8)+')';ctx.fillRect(p.x,p.y,1.6,1.6);
        }
      }
      ctx.globalCompositeOperation = 'source-over';
      if (sparks.length || rockets.length || flashes.length) scheduleFrame();
      else last = 0;
    }
    function show() {
      timers.forEach(clearTimeout);timers=[];
      const positions=[[.15,.24],[.83,.22],[.28,.16],[.72,.32],[.09,.55],[.9,.53],[.49,.12],[.23,.4],[.78,.46]];
      positions.forEach(([x,y],i) => {
        timers.push(setTimeout(()=>launch(width*x,height*y,colors[i%colors.length]),i*230));
      });
    }
    const onPointer = event => {
      if (event.button !== 0 || event.target.closest('button, a, form, input, textarea')) return;
      burst(event.clientX, event.clientY);
    };
    const onKey = event => {
      if (event.code === 'Space' && event.target === document.body) {
        event.preventDefault();
        show();
      }
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    window.addEventListener('celebrate',show);
    window.addEventListener('resize',resize);
    function onVisibility() {
      if (document.hidden) {
        if (animationFrame !== null) cancelAnimationFrame(animationFrame);
        animationFrame = null;
        last = 0;
        sparks.length = rockets.length = flashes.length = 0;
        ctx.clearRect(0,0,width,height);
        timers.forEach(clearTimeout);
        timers = [];
      }
    }
    document.addEventListener('visibilitychange', onVisibility);
    resize();
    const auto = setInterval(() => {
      if (reduceMotion.matches || document.hidden) return;
      const side = Math.random() < .5 ? random(.05,.27) : random(.73,.95);
      launch(width*side, height*random(.16,.65), colors[Math.floor(Math.random()*colors.length)]);
    }, 1250);
    const opening = setTimeout(() => { if (!reduceMotion.matches) show(); }, 450);
    return () => {
      if (animationFrame !== null) cancelAnimationFrame(animationFrame);
      clearInterval(auto);
      clearTimeout(opening);
      timers.forEach(clearTimeout);
      window.removeEventListener('resize',resize);
      window.removeEventListener('celebrate',show);
      document.removeEventListener('pointerdown',onPointer);
      document.removeEventListener('keydown',onKey);
      document.removeEventListener('visibilitychange',onVisibility);
    };
  }, []);
  return <><canvas ref={skyRef} id="sky" aria-hidden="true" /><canvas ref={fireworksRef} id="fireworks" aria-hidden="true" /></>;
}
