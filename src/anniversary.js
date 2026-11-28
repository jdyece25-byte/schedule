/* Date-only anniversary gift; does not modify schedule data. */
(() => {
  'use strict';
  let dialog, opener;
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
      dialog.addEventListener('close', () => opener?.focus());
      document.body.appendChild(dialog);
    }
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }};
})();
