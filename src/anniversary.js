/* Date-only anniversary gift; does not modify schedule data. */
(() => {
  'use strict';
  let dialog, opener, frame = 0;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  function stopIntro() {
    cancelAnimationFrame(frame); frame=0;
    dialog?.querySelector('.anniversary-camera')?.remove();
    dialog?.classList.remove('anniversary-intro');
  }
  function startIntro() {
    stopIntro();
    if (motion.matches || document.hidden || !dialog.open) return;
    const canvas=document.createElement('canvas');
    canvas.className='anniversary-camera';
    canvas.setAttribute('aria-hidden','true');
    dialog.appendChild(canvas);
    const ctx=canvas.getContext('2d');
    if (!ctx) { canvas.remove(); return; }
    const w=innerWidth, h=innerHeight, dpr=Math.min(devicePixelRatio||1,2);
    canvas.width=w*dpr; canvas.height=h*dpr; ctx.scale(dpr,dpr);
    dialog.classList.add('anniversary-intro');
    // A world-space camera follows the rocket; near and far stars move at different speeds.
    const stars = Array.from({length:220}, () => ({x:Math.random()*w,y:(Math.random()*5-3)*h,
      depth:.3+Math.random()*.7,size:.4+Math.random()*1.1,phase:Math.random()*6}));
    const palette=['#ffd477','#ff81c5','#94dfff','#b7a1ff','#ffbd70','#9ef2cf','#ffe8a6'];
    // Each shell expands to a screen-sized peony, with long luminous falling trails.
    const shells=palette.map((color,index)=>({color,at:4.35+index*.53,
      x:[.34,.78,.18,.64,.38,.84,.5][index]*w,
      y:[.26,.43,.61,.18,.74,.68,.46][index]*h,
      radius:Math.max(w,h)*(.55+(index%3)*.09),
      sparks:Array.from({length:130},(_,i)=>({angle:i/130*Math.PI*2+Math.random()*.025,
        reach:.6+Math.random()*.4,life:2.8+Math.random()*.8,phase:Math.random()*6}))}));
    const glows=palette.map(color=>{
      const sprite=document.createElement('canvas');sprite.width=32;sprite.height=32;
      const g=sprite.getContext('2d'),light=g.createRadialGradient(16,16,0,16,16,16);
      light.addColorStop(0,'#fffbe9');light.addColorStop(.14,color);light.addColorStop(1,color+'00');
      g.fillStyle=light;g.fillRect(0,0,32,32);return sprite;
    });
    // Rasterize three Korean lines once, then let the second volley form their glyphs.
    const lettering = document.createElement('canvas');
    lettering.width = Math.ceil(w); lettering.height = Math.ceil(h);
    const ink = lettering.getContext('2d', {willReadFrequently:true});
    const fontSize = Math.min(w*.155, h*.09, 72), lineGap = fontSize*1.6;
    ink.font = `700 ${fontSize}px "Apple SD Gothic Neo", "Noto Sans CJK KR", sans-serif`;
    ink.textAlign = 'center'; ink.textBaseline = 'middle'; ink.fillStyle = '#fff';
    const words = ['200일'];
    const letterSparks = [];
    for (let row=0; row<words.length; row++) {
      ink.clearRect(0,0,w,h);
      const cy=h*.46+(row-(words.length-1)/2)*lineGap;
      ink.fillText(words[row],w/2,cy);
      const pixels=ink.getImageData(0,0,lettering.width,lettering.height).data;
      for(let y=Math.max(0,Math.floor(cy-fontSize));y<Math.min(h,cy+fontSize);y+=3){
        for(let x=0;x<w;x+=3){
          if(pixels[(y*lettering.width+x)*4+3]<100)continue;
          letterSparks.push({x,y,row,cy,delay:Math.random()*.15,phase:Math.random()*6});
        }
      }
    }
    const trail = [], started = performance.now();
    const smooth = x => { x=Math.max(0,Math.min(1,x)); return x*x*(3-2*x); };
    function render(now) {
      const t=(now-started)/1000;
      const camera=-h*1.55*smooth((t-.8)/3.6);
      const zoom=1-.15*smooth((t-4.3)/1.1);
      ctx.clearRect(0,0,w,h);
      // Fade the camera shot into the illustrated couple after the firework bloom.
      ctx.globalAlpha=1-smooth((t-12.6)/1.9);
      ctx.save();
      const sky=ctx.createLinearGradient(0,0,w,h);
      sky.addColorStop(0,'#090f2e');sky.addColorStop(.55,'#20234b');sky.addColorStop(1,'#584069');
      ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
      ctx.translate(w/2,h*.35);ctx.scale(zoom,zoom);ctx.translate(-w/2,-h*.35);
      for(const star of stars){
        const y=star.y-camera*star.depth;
        if(y<-20||y>h+20)continue;
        ctx.fillStyle=`rgba(244,229,206,${.35+.3*Math.sin(t*.8+star.phase)**2})`;
        ctx.beginPath();ctx.arc(star.x,y,star.size,0,Math.PI*2);ctx.fill();
      }
      // Broad translucent cloud bands pass below the rising camera.
      for(let i=0;i<5;i++){
        const y=h*(.2+i*.32)-camera*.65;
        const cloud=ctx.createRadialGradient(w*(i%2?.8:.2),y,0,w*.5,y,w*.8);
        cloud.addColorStop(0,'#9b7aa41f');cloud.addColorStop(1,'#9b7aa400');
        ctx.fillStyle=cloud;ctx.fillRect(-w,y-h*.15,w*3,h*.3);
      }
      for(let layer=0;layer<3;layer++){
        const y=h*(.73+layer*.09)-camera*(.75+layer*.12);
        ctx.fillStyle=['#292b4a','#181e38','#10162c'][layer];ctx.beginPath();ctx.moveTo(-w,h*4);
        for(let i=-1;i<=12;i++)ctx.lineTo(i*w/10,y-Math.sin(i*1.6+layer)*h*.05-Math.cos(i*.7)*h*.04);
        ctx.lineTo(w*2,h*4);ctx.fill();
      }
      const progress=Math.max(0,Math.min(1,(t-.35)/4));
      const rocket={x:w*(.5+Math.sin(progress*Math.PI*1.5)*.16),y:h*(.92-2.22*progress)};
      if(t>.35&&t<4.35){
        trail.push({...rocket,at:t});
        while(trail.length>75||trail[0]?.at<t-.65)trail.shift();
        for(let i=1;i<trail.length;i++){
          const p=trail[i],q=trail[i-1];ctx.strokeStyle=`rgba(255,211,132,${i/trail.length*.8})`;
          ctx.lineWidth=1+i/trail.length*2;ctx.beginPath();ctx.moveTo(q.x,q.y-camera);ctx.lineTo(p.x,p.y-camera);ctx.stroke();
          if(i%3===0){
            ctx.fillStyle=`rgba(255,218,151,${i/trail.length*.7})`;
            ctx.beginPath();ctx.arc(p.x+Math.sin(i*2.4+t*3)*9,p.y-camera+(t-p.at)*28,1.2,0,Math.PI*2);ctx.fill();
          }
        }
        const y=rocket.y-camera;
        const glow=ctx.createRadialGradient(rocket.x,y,0,rocket.x,y,24);
        glow.addColorStop(0,'#fff4ce');glow.addColorStop(.15,'#ffdb92cc');glow.addColorStop(1,'#ffbd6000');
        ctx.fillStyle=glow;ctx.fillRect(rocket.x-24,y-24,48,48);
        ctx.fillStyle='#fff7df';ctx.beginPath();ctx.arc(rocket.x,y,2.8,0,Math.PI*2);ctx.fill();
      }
      // Large, overlapping shells fill all quadrants without full-screen flashes.
      ctx.globalCompositeOperation='lighter';
      for(let b=0;b<shells.length;b++){
        const shell=shells[b],age=t-shell.at;
        if(age<0)continue;
        for(const p of shell.sparks){
          if(age>p.life)continue;
          const point=at=>{
            const radius=shell.radius*(1-Math.exp(-at*1.25))*p.reach;
            return {x:shell.x+Math.cos(p.angle)*radius,
              y:shell.y+Math.sin(p.angle)*radius+20*at*at};
          };
          const head=point(age),alpha=(1-smooth((t-12.6)/1.9))*Math.min(1,age*8)*Math.max(0,1-age/p.life);
          ctx.strokeStyle=shell.color;
          for(let tail=3;tail>0;tail--){
            const from=point(Math.max(0,age-tail*.075)),to=point(Math.max(0,age-(tail-1)*.075));
            ctx.globalAlpha=alpha*(1-tail*.19);ctx.lineWidth=tail===1?2:1.2;
            ctx.beginPath();ctx.moveTo(from.x,from.y);ctx.lineTo(to.x,to.y);ctx.stroke();
          }
          ctx.globalAlpha=alpha*(.75+.25*Math.sin(t*8+p.phase)**2);
          ctx.drawImage(glows[b],head.x-7,head.y-7,14,14);
        }
      }
      // A staggered second volley bursts into the exact message, then drifts away.
      for(const p of letterSparks){
        const age=t-(7.9+p.row*.48+p.delay);
        if(age<0)continue;
        const spread=1-(1-Math.min(1,age/1.45))**3;
        const dissolve=smooth((t-12.6)/1.9);
        const x=w/2+(p.x-w/2)*spread+Math.sin(p.phase)*dissolve*18;
        const y=p.cy+(p.y-p.cy)*spread+dissolve*dissolve*75;
        const prev=Math.max(0,age-.065),before=1-(1-Math.min(1,prev/1.45))**3;
        const colorIndex=[0,1,2][p.row];
        ctx.globalAlpha=Math.min(1,age*5)*(1-dissolve)*(.78+.22*Math.sin(t*4+p.phase)**2);
        if(age<1.5){
          ctx.strokeStyle=palette[colorIndex];ctx.lineWidth=1;
          ctx.beginPath();ctx.moveTo(w/2+(p.x-w/2)*before,p.cy+(p.y-p.cy)*before);ctx.lineTo(x,y);ctx.stroke();
        }
        ctx.drawImage(glows[colorIndex],x-3.2,y-3.2,6.4,6.4);
        ctx.fillStyle=palette[colorIndex];ctx.fillRect(x-.65,y-.65,1.3,1.3);
      }
      ctx.restore();ctx.globalAlpha=1;
      if(t<14.5&&dialog.open&&!document.hidden)frame=requestAnimationFrame(render);
      else stopIntro();
    }
    frame=requestAnimationFrame(render);
  }

  motion.addEventListener('change', () => { if(motion.matches) stopIntro(); });
  document.addEventListener('visibilitychange', () => { if(document.hidden) stopIntro(); });
  window.ScheduleAnniversary = {open() {
    opener = document.activeElement;
    if (!dialog) {
      dialog = document.createElement('dialog');
      dialog.className = 'anniversary-dialog';
      dialog.setAttribute('aria-labelledby', 'anniversary-title');
      dialog.innerHTML = `<button type="button" class="anniversary-close" aria-label="편지 닫기" autofocus>×</button>
        <header><p>2026.11.29</p><h1 id="anniversary-title">200일</h1></header>
        <div class="anniversary-art"><img src="anniversary-portrait.png" alt="직접 그린 여자친구의 윤곽 그림"><img src="anniversary-handwriting.png" alt="200일 기념 손편지"></div>`;
      dialog.querySelector('button').onclick = () => dialog.close();
      dialog.addEventListener('close', () => { stopIntro(); window.ScheduleNavigation?.closed(dialog); opener?.focus(); });
      document.body.appendChild(dialog);
    }
    if (!dialog.open) dialog.showModal();
    window.ScheduleNavigation?.opened(dialog);
    dialog.scrollTop = 0;
    startIntro();
  }};
})();
