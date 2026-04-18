
/* ============================================
   landing.js — تفاعلات صفحة الدخول
   ============================================ */

// ── إنشاء الجسيمات الذهبية ──
(function createParticles() {
  const container = document.getElementById('particles');
  if (!container) return;

  const count = 55;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';

    // حجم عشوائي بين 2 و 6 بكسل
    const size = Math.random() * 4 + 2;
    p.style.width  = size + 'px';
    p.style.height = size + 'px';

    // موضع أفقي عشوائي
    p.style.left = Math.random() * 100 + '%';
    p.style.bottom = '-10px';

    // تأخير وسرعة عشوائية
    const dur   = (Math.random() * 6 + 5).toFixed(1) + 's';
    const delay = (Math.random() * 8).toFixed(1) + 's';
    p.style.setProperty('--dur',   dur);
    p.style.setProperty('--delay', delay);

    // بعض الجسيمات تكون أكبر وأكثر لمعاناً (نجوم صغيرة)
    if (Math.random() > 0.75) {
      p.style.borderRadius = '0';
      p.style.transform = 'rotate(45deg)';
      p.style.background = '#F0D080';
    }

    container.appendChild(p);
  }
})();


// ── الانتقال إلى الصفحة الرئيسية ──
function goToMain() {
  const btn     = document.getElementById('enterBtn');
  const overlay = document.getElementById('transitionOverlay');

  // تأثير الزرار أثناء الضغط
  btn.style.transform = 'scale(0.95)';
  btn.innerHTML = '<span class="btn-text">لحظة...</span>';

  // تشغيل الـ overlay بعد 300ms
  setTimeout(() => {
    overlay.classList.add('active');
  }, 300);

  // الانتقال الفعلي بعد 1.1 ثانية
  setTimeout(() => {
    window.location.href = 'main.html';
  }, 1100);
}


// ── تأثير Parallax خفيف على الخلفية بحركة الماوس ──
document.addEventListener('mousemove', function(e) {
  const wrapper = document.querySelector('.landing-wrapper');
  if (!wrapper) return;

  const xRatio = (e.clientX / window.innerWidth  - 0.5) * 12;
  const yRatio = (e.clientY / window.innerHeight - 0.5) * 8;

  wrapper.style.backgroundPosition =
    `calc(center + ${xRatio}px) calc(center + ${yRatio}px)`;

  // حرك الـ pseudo-element عبر CSS variable
  wrapper.style.setProperty('--px', xRatio + 'px');
  wrapper.style.setProperty('--py', yRatio + 'px');
});


// ── Keyboard shortcut: Enter يفتح الصفحة ──
document.addEventListener('keydown', function(e) {
  if (e.key === 'Enter' || e.key === ' ') {
    goToMain();
  }
});


// ── Touch: اضغط أي مكان على الموبايل ──
let touchStartY = 0;
document.addEventListener('touchstart', e => {
  touchStartY = e.touches[0].clientY;
}, { passive: true });

document.addEventListener('touchend', e => {
  const diff = touchStartY - e.changedTouches[0].clientY;
  // لو swipe لأعلى أكثر من 60px → انتقل
  if (diff > 60) goToMain();
}, { passive: true });