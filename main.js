/* ============================================
   main.js — كل تفاعلات الصفحة الرئيسية
   ============================================ */

/* ══════════════════════════════════════════
   1. PARTICLES في الـ Hero
══════════════════════════════════════════ */
(function createHeroParticles() {
  const container = document.getElementById('heroParticles');
  if (!container) return;
  for (let i = 0; i < 40; i++) {
    const p = document.createElement('div');
    const size = Math.random() * 3 + 1.5;
    p.style.cssText = `
      position: absolute;
      width: ${size}px;
      height: ${size}px;
      border-radius: 50%;
      background: ${Math.random() > 0.5 ? '#F0D080' : '#C9A84C'};
      left: ${Math.random() * 100}%;
      bottom: -10px;
      opacity: 0;
      animation: floatUp ${(Math.random() * 6 + 5).toFixed(1)}s ease-in infinite;
      animation-delay: ${(Math.random() * 10).toFixed(1)}s;
    `;
    container.appendChild(p);
  }
})();

(function addFloatKeyframe() {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes floatUp {
      0%   { transform: translateY(0) scale(1); opacity: 0; }
      10%  { opacity: 0.7; }
      80%  { opacity: 0.25; }
      100% { transform: translateY(-100vh) scale(0.3); opacity: 0; }
    }
    @keyframes shake {
      0%,100% { transform: translateX(0); }
      20%     { transform: translateX(-8px); }
      40%     { transform: translateX(8px); }
      60%     { transform: translateX(-5px); }
      80%     { transform: translateX(5px); }
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
    .btn-loading::after {
      content: '';
      display: inline-block;
      width: 14px; height: 14px;
      border: 2px solid rgba(201,168,76,0.4);
      border-top-color: #F0D080;
      border-radius: 50%;
      animation: spin 0.7s linear infinite;
      margin-right: 8px;
      vertical-align: middle;
    }
  `;
  document.head.appendChild(style);
})();


/* ══════════════════════════════════════════
   2. COUNTDOWN — العداد التنازلي
══════════════════════════════════════════ */
const WEDDING_DATE = new Date('2027-12-12T20:00:00');

function updateCountdown() {
  const now  = new Date();
  const diff = WEDDING_DATE - now;
  if (diff <= 0) {
    ['cd-days','cd-hours','cd-mins','cd-secs','hcp-days','hcp-hours','hcp-mins'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = '00';
    });
    return;
  }
  const days  = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const mins  = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const secs  = Math.floor((diff % (1000 * 60)) / 1000);
  function pad(n) { return String(n).padStart(2, '0'); }
  setVal('hcp-days',  pad(days));
  setVal('hcp-hours', pad(hours));
  setVal('hcp-mins',  pad(mins));
  setValAnimated('cd-days',  pad(days));
  setValAnimated('cd-hours', pad(hours));
  setValAnimated('cd-mins',  pad(mins));
  setValAnimated('cd-secs',  pad(secs));
}

function setVal(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

let _prevVals = {};
function setValAnimated(id, val) {
  const el = document.getElementById(id);
  if (!el) return;
  if (_prevVals[id] !== val) {
    el.classList.remove('flip');
    void el.offsetWidth;
    el.classList.add('flip');
    el.textContent = val;
    _prevVals[id] = val;
    setTimeout(() => el.classList.remove('flip'), 200);
  }
}

updateCountdown();
setInterval(updateCountdown, 1000);


/* ══════════════════════════════════════════
   3. SCROLL REVEAL
══════════════════════════════════════════ */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const delay = (entry.target.dataset.delay || 0) * 120;
        setTimeout(() => entry.target.classList.add('visible'), delay);
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -50px 0px' }
);

document.querySelectorAll('.reveal').forEach((el) => {
  const siblings = Array.from(el.parentElement.querySelectorAll('.reveal'));
  el.dataset.delay = siblings.indexOf(el);
  revealObserver.observe(el);
});


/* ══════════════════════════════════════════
   4. EMAILJS — الإعدادات
══════════════════════════════════════════ */
const EMAILJS_SERVICE_ID  = 'service_3ls0d8o';
const EMAILJS_TEMPLATE_ID = 'template_duxr486';
const EMAILJS_PUBLIC_KEY  = 'ON-m9UiHGTUiTbWw-';

window.addEventListener('load', function () {
  if (typeof emailjs !== 'undefined') {
    emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
    console.log('EmailJS ready');
  } else {
    console.warn('EmailJS SDK not loaded');
  }
});


/* ══════════════════════════════════════════
   5. RSVP — تأكيد الحضور
══════════════════════════════════════════ */
async function submitRSVP() {
  const nameEl       = document.getElementById('rsvpName');
  const attendanceEl = document.querySelector('input[name="attendance"]:checked');
  const messageEl    = document.getElementById('rsvpMessage');
  const submitBtn    = document.querySelector('.rsvp-btn');

  const name       = nameEl ? nameEl.value.trim() : '';
  const attendance = attendanceEl ? attendanceEl.value : '';
  const message    = (messageEl && messageEl.value.trim()) ? messageEl.value.trim() : 'لا توجد رسالة';

  // Validation
  if (!name) {
    shakeInput('rsvpName');
    showFieldError('rsvpName', 'من فضلك أدخل اسمك');
    return;
  }
  if (!attendance) {
    showFieldError('rsvp-radio-wrap', 'من فضلك اختر هل ستحضر أم لا');
    return;
  }

  // Loading state
  const originalHTML      = submitBtn.innerHTML;
  submitBtn.disabled      = true;
  submitBtn.innerHTML     = '<span class="btn-loading">جاري الإرسال</span>';
  submitBtn.style.opacity = '0.7';

  const attendanceText = attendance === 'yes' ? 'نعم سيحضر' : 'للاسف لن يتمكن من الحضور';

  const now      = new Date();
  const sendTime = now.toLocaleString('ar-EG', {
    year: 'numeric', month: 'long', day: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });

  // المتغيرات تتطابق مع التمبليت بالظبط
  const templateParams = {
    name    : name,
    title   : attendanceText,
    message : 'الحضور: ' + attendanceText + '\n\nرسالة التهنئة:\n' + message,
    time    : sendTime,
    email   : 'khameesmohamed942@gmail.com'
  };

  try {
    const response = await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams);
    console.log('EmailJS success:', response.status);
    showRSVPSuccess(name, attendance);
  } catch (err) {
    console.error('EmailJS error:', err);
    submitBtn.disabled      = false;
    submitBtn.innerHTML     = originalHTML;
    submitBtn.style.opacity = '1';
    showRSVPError();
  }
}


function showRSVPSuccess(name, attendance) {
  const formDiv    = document.getElementById('rsvpForm');
  const successDiv = document.getElementById('rsvpSuccess');
  const msgEl      = document.getElementById('rsvpSuccessMsg');

  if (msgEl) {
    msgEl.innerHTML = attendance === 'yes'
      ? 'يسعدنا حضورك يا <strong>' + name + '</strong>! في انتظارك في يوم الفرح'
      : 'شكراً لردك يا <strong>' + name + '</strong>، نتمنى نشوفك في مناسبة قريبة';
  }

  if (formDiv) {
    formDiv.style.transition = 'all 0.4s ease';
    formDiv.style.opacity    = '0';
    formDiv.style.transform  = 'scale(0.95)';
  }

  setTimeout(function () {
    if (formDiv)    formDiv.classList.add('d-none');
    if (successDiv) {
      successDiv.classList.remove('d-none');
      successDiv.style.transition = 'all 0.5s ease';
      successDiv.style.opacity    = '0';
      successDiv.style.transform  = 'scale(0.9)';
      void successDiv.offsetWidth;
      successDiv.style.opacity   = '1';
      successDiv.style.transform = 'scale(1)';
    }
  }, 400);
}


function showRSVPError() {
  let errDiv = document.getElementById('rsvpErrorMsg');
  if (!errDiv) {
    errDiv = document.createElement('div');
    errDiv.id = 'rsvpErrorMsg';
    errDiv.style.cssText = 'margin-top:1rem;padding:0.8rem 1rem;background:rgba(192,57,43,0.15);border:1px solid rgba(192,57,43,0.4);color:#E07060;font-size:0.88rem;text-align:center;font-family:Cairo,sans-serif;';
    document.getElementById('rsvpForm').appendChild(errDiv);
  }
  errDiv.textContent = 'حدث خطأ أثناء الإرسال، تأكد من اتصالك بالإنترنت وحاول مجدداً';
  errDiv.style.display = 'block';
  setTimeout(function () { errDiv.style.display = 'none'; }, 6000);
}


function showFieldError(id, msg) {
  const el = document.getElementById(id);
  if (!el) return;
  let hint = el.parentElement.querySelector('.field-hint');
  if (!hint) {
    hint = document.createElement('small');
    hint.className = 'field-hint';
    hint.style.cssText = 'color:#E07060;font-size:0.78rem;display:block;margin-top:0.3rem;';
    el.parentElement.appendChild(hint);
  }
  hint.textContent = msg;
  el.addEventListener('input', function () { hint.textContent = ''; }, { once: true });
}


function shakeInput(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.style.animation = 'shake 0.4s ease';
  el.addEventListener('animationend', function () { el.style.animation = ''; }, { once: true });
}


/* ══════════════════════════════════════════
   6. SCROLL — ACTIVE NAV
══════════════════════════════════════════ */
window.addEventListener('scroll', function () {
  const scrollY = window.scrollY + 100;
  document.querySelectorAll('section[id]').forEach(function (section) {
    const id = section.getAttribute('id');
    const inView = scrollY >= section.offsetTop && scrollY < section.offsetTop + section.offsetHeight;
    document.querySelectorAll('a[href="#' + id + '"]').forEach(function (link) {
      link.classList.toggle('active', inView);
    });
  });
});


/* ══════════════════════════════════════════
   7. SMOOTH PAGE ENTRANCE
══════════════════════════════════════════ */
document.body.style.opacity    = '0';
document.body.style.transition = 'opacity 0.8s ease';
window.addEventListener('load', function () {
  requestAnimationFrame(function () {
    document.body.style.opacity = '1';
  });
});