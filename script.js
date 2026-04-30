/* ==========================================================
   WELLO — STATIC SCRIPT
   Handles: footer year, scroll-reveal, accordion, reservation modal
   ========================================================== */

(function () {
  'use strict';

  /* ----- Lucide icons ----- */
  function renderIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }
  renderIcons();

  /* ----- Footer year ----- */
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ----- Scroll-reveal animations (IntersectionObserver) ----- */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    document.querySelectorAll('.anim-on-scroll').forEach(el => io.observe(el));
  } else {
    document.querySelectorAll('.anim-on-scroll').forEach(el => el.classList.add('visible'));
  }

  /* ----- FAQ Accordion ----- */
  document.querySelectorAll('.accordion-trigger').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.parentElement;
      const wasOpen = item.classList.contains('open');
      // close all
      item.parentElement.querySelectorAll('.accordion-item').forEach(i => i.classList.remove('open'));
      if (!wasOpen) item.classList.add('open');
    });
  });

  /* ----- Reservation Modal ----- */
  const modal = document.getElementById('reserve-modal');
  const numberGrid = document.getElementById('number-grid');
  const toStep2Btn = document.getElementById('to-step-2');
  const backBtn = document.getElementById('back-to-step-1');
  const form = document.getElementById('reserve-form');
  const confirmBtn = document.getElementById('confirm-btn');
  const confirmedNum = document.getElementById('confirmed-num');
  const step2Title = document.getElementById('step2-title');
  const reservedCountEl = document.getElementById('reserved-count');
  const progressFillEl = document.getElementById('progress-fill');

  // Initial reserved (mock state)
  let reservedNumbers = [2, 4, 7, 8, 12, 13, 14, 19, 23, 24, 25, 31, 33, 40, 42, 45, 48, 50];
  let selectedNumber = null;

  function pad(n) { return String(n).padStart(2, '0'); }

  function updateProgress() {
    const count = reservedNumbers.length;
    reservedCountEl.textContent = count;
    progressFillEl.style.width = (count / 50 * 100) + '%';
  }

  function renderNumbers() {
    numberGrid.innerHTML = '';
    for (let i = 1; i <= 50; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'num-btn';
      btn.textContent = pad(i);
      btn.dataset.num = i;
      if (reservedNumbers.includes(i)) btn.disabled = true;
      if (selectedNumber === i) btn.classList.add('selected');
      btn.addEventListener('click', () => {
        selectedNumber = i;
        numberGrid.querySelectorAll('.num-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        toStep2Btn.disabled = false;
      });
      numberGrid.appendChild(btn);
    }
  }

  function showStep(n) {
    modal.querySelectorAll('.modal-step').forEach(s => {
      s.hidden = parseInt(s.dataset.step, 10) !== n;
    });
  }

  function openModal() {
    selectedNumber = null;
    toStep2Btn.disabled = true;
    renderNumbers();
    showStep(1);
    form.reset();
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  // Open buttons
  document.querySelectorAll('[data-open-reserve]').forEach(btn => {
    btn.addEventListener('click', openModal);
  });
  // Close buttons & overlay click
  document.querySelectorAll('[data-close-reserve]').forEach(btn => {
    btn.addEventListener('click', closeModal);
  });
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  // ESC to close
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });

  // Step navigation
  toStep2Btn.addEventListener('click', () => {
    if (!selectedNumber) return;
    step2Title.textContent = 'Edition ' + pad(selectedNumber) + '/50';
    showStep(2);
  });
  backBtn.addEventListener('click', () => showStep(1));

  // Form submit
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!selectedNumber) return;
    confirmBtn.disabled = true;
    confirmBtn.textContent = 'Securing…';
    // simulate network
    await new Promise(r => setTimeout(r, 1200));
    reservedNumbers = [...reservedNumbers, selectedNumber].sort((a, b) => a - b);
    confirmedNum.textContent = pad(selectedNumber) + '/50';
    updateProgress();
    confirmBtn.disabled = false;
    confirmBtn.textContent = 'Confirm Reservation';
    showStep(3);
  });

  // Initialize
  updateProgress();
})();
