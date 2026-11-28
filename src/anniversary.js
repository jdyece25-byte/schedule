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
        <header><div aria-hidden="true" class="anniversary-hearts">♡ ♥ ♡</div><p>2026.11.29</p><h1 id="anniversary-title">우리 200일 축하해!</h1><p>함께한 200일, 앞으로도 예쁜 사랑 하자</p></header>
        <div class="anniversary-art"><img src="anniversary-portrait.png" alt="남친이 직접 그린 여자친구의 윤곽 그림"><a href="anniversary-letter.png" target="_blank" rel="noopener" aria-label="편지 원본 크게 보기 (새 탭)"><img src="anniversary-handwriting.png" alt="200일을 축하하며 쓴 손편지. 아래 큰 글씨로도 읽을 수 있어요."><span>손편지 원본 크게 보기 ↗</span></a></div>
        <details><summary>큰 글씨로 편지 읽기</summary><article aria-label="200일 편지">
          <p>안녕! 벌써 200일이네</p>
          <p>200일 기념으로 누나 모습 예쁘게 그려서 보여주고 싶었는데 채색이 넘 어렵더라 ㅎㅎ;; 그래서 윤곽만 그려봤어 (어때?)</p>
          <p>이렇게 너무 예쁜 여자친구와 200일 넘게 연애할 수 있다는 게 너ㅓㅓ무 좋아 ㅎ 내 애인이 되어줘서 정말 고맙구, 앞으로도 예쁜 사랑 하자!!</p>
          <p class="anniversary-love">사랑해!</p><p class="anniversary-sign">- 남친이 -</p>
        </article></details>`;
      dialog.querySelector('button').onclick = () => dialog.close();
      dialog.addEventListener('close', () => opener?.focus());
      document.body.appendChild(dialog);
    }
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }};
})();
