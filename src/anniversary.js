/* Date-only anniversary gift; does not modify schedule data. */
(() => {
  'use strict';
  let dialog, opener, introTimer;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  function stopIntro() {
    clearTimeout(introTimer);
    dialog?.querySelector('.anniversary-fireworks')?.remove();
    dialog?.classList.remove('anniversary-intro');
  }
  function startIntro() {
    stopIntro();
    if (motion.matches || document.hidden) return;
    const sky = document.createElement('div');
    sky.className = 'anniversary-fireworks';
    sky.setAttribute('aria-hidden', 'true');
    const stars = document.createElement('div');
    stars.className = 'anniversary-stars';
    for(let i=0;i<90;i++) {
      const star = document.createElement('i');
      star.style.left = (i*37%100)+'%';
      star.style.top = (i*61%100)+'%';
      stars.appendChild(star);
    }
    sky.appendChild(stars);
    const rocket = document.createElement('div');
    rocket.className = 'anniversary-rocket';
    sky.appendChild(rocket);
    const title = document.createElement('strong');
    title.textContent = '200일'; sky.appendChild(title);
    const colors = ['#ffd58a', '#ff9ac7', '#a6ddff', '#c5b4ff', '#aff0cf'];
    [[50,30],[72,24],[50,48],[22,62],[78,60]].forEach(([x,y],n) => {
      const burst = document.createElement('div');
      burst.className = 'anniversary-burst';
      burst.style.left = x+'%'; burst.style.top = y+'%';
      for(let i=0;i<56;i++) {
        const spark = document.createElement('i');
        const angle = i/56*Math.PI*2;
        const radius = 95+(i%3)*30;
        spark.style.setProperty('--dx', Math.cos(angle)*radius+'px');
        spark.style.setProperty('--dy', Math.sin(angle)*radius+'px');
        spark.style.setProperty('--delay', (3+n*.4)+'s');
        spark.style.background = colors[n];
        burst.appendChild(spark);
      }
      sky.appendChild(burst);
    });
    dialog.appendChild(sky);
    dialog.classList.add('anniversary-intro');
    introTimer = setTimeout(stopIntro, 7500);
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
