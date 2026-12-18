(() => {
  'use strict';

  // =========================================================================
  // 1. WEB AUDIO API SYNTHESIZER (Zero external audio files)
  // =========================================================================
  const SoundFX = (() => {
    let ctx = null;
    let enabled = true;

    function ensureContext() {
      if (!enabled) return null;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!ctx) ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return ctx;
    }

    // Unlock audio smoothly on first user interaction (iOS Safari / Android Chrome)
    function unlock() {
      ensureContext();
    }
    ['touchstart', 'pointerdown', 'click'].forEach((ev) => {
      window.addEventListener(ev, unlock, { once: true, passive: true });
    });

    function tone(freq, type, startTime, duration, peakGain, endFreq = null) {
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);
      }
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(peakGain, startTime + Math.min(0.015, duration * 0.25));
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.02);
    }

    return {
      isEnabled: () => enabled,
      toggle() {
        enabled = !enabled;
        if (enabled) {
          ensureContext();
          this.click();
        }
        return enabled;
      },
      click() {
        const c = ensureContext();
        if (!c) return;
        const t = c.currentTime;
        tone(680, 'triangle', t, 0.055, 0.12, 420);
      },
      multiCheck() {
        const c = ensureContext();
        if (!c) return;
        const t = c.currentTime;
        tone(587.33, 'sine', t, 0.09, 0.14);
        tone(880, 'sine', t + 0.055, 0.13, 0.14);
      },
      success() {
        const c = ensureContext();
        if (!c) return;
        const t = c.currentTime;
        tone(523.25, 'triangle', t, 0.12, 0.16);
        tone(659.25, 'triangle', t + 0.075, 0.13, 0.16);
        tone(783.99, 'triangle', t + 0.15, 0.22, 0.18);
      },
      error() {
        const c = ensureContext();
        if (!c) return;
        const t = c.currentTime;
        tone(185, 'sawtooth', t, 0.16, 0.2, 130);
        tone(142, 'square', t + 0.09, 0.22, 0.16, 98);
      },
      dodge() {
        const c = ensureContext();
        if (!c) return;
        const t = c.currentTime;
        tone(460, 'sine', t, 0.11, 0.12, 230);
      },
      stampSlam() {
        const c = ensureContext();
        if (!c) return;
        const t = c.currentTime;
        // Sub-bass heavy thud
        tone(115, 'sine', t, 0.28, 0.45, 32);
        tone(72, 'triangle', t, 0.22, 0.3, 28);
        // Short mechanical impact noise burst
        const bufSize = Math.floor(c.sampleRate * 0.12);
        const buf = c.createBuffer(1, bufSize, c.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.22));
        }
        const noise = c.createBufferSource();
        noise.buffer = buf;
        const filter = c.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(950, t);
        const g = c.createGain();
        g.gain.setValueAtTime(0.32, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
        noise.connect(filter);
        filter.connect(g);
        g.connect(c.destination);
        noise.start(t);
      },
      fanfare() {
        const c = ensureContext();
        if (!c) return;
        const t = c.currentTime;
        const notes = [
          { f: 523.25, at: 0.0, d: 0.16 },
          { f: 659.25, at: 0.11, d: 0.16 },
          { f: 783.99, at: 0.22, d: 0.18 },
          { f: 1046.5, at: 0.36, d: 0.48 },
          { f: 783.99, at: 0.36, d: 0.46 },
          { f: 659.25, at: 0.36, d: 0.44 }
        ];
        notes.forEach((n) => {
          tone(n.f, 'triangle', t + n.at, n.d, 0.15);
          tone(n.f * 2, 'sine', t + n.at, n.d * 0.7, 0.05);
        });
      }
    };
  })();

  // =========================================================================
  // 2. QUIZ DATA (Strictly matching all 9 required questions)
  // =========================================================================
  const QUESTIONS = [
    {
      code: 'ПРОВЕРКА // 01',
      text: 'Как по-настоящему зовут Хлеба?',
      multi: false,
      options: [
        { text: 'Глеб', correct: false },
        { text: 'Руслан', correct: false },
        { text: 'Артём', correct: false },
        { text: 'Семён', correct: true }
      ]
    },
    {
      code: 'ПРОВЕРКА // 02',
      text: 'Архив 2016 года: с чего вообще началась наша с тобой дружба?',
      multi: false,
      options: [
        { text: 'Мы поделили последний кусок пиццы во дворе', correct: false },
        { text: 'Ты подбежал, чем-то меня облил и убежал, а я не догнал', correct: true },
        { text: 'Вместе застряли в лифте общаги', correct: false },
        { text: 'Познакомились на футболе через год', correct: false }
      ]
    },
    {
      code: 'ПРОВЕРКА // 03',
      text: 'Проверка памяти: на каких этажах общаги мы жили до моего переезда летом 2021?',
      multi: false,
      options: [
        { text: 'Я на 1-м, ты на 5-м', correct: false },
        { text: 'Оба жили на 4-м', correct: false },
        { text: 'Я на 2-м, ты на 6-м', correct: true },
        { text: 'Я на 6-м, ты на 2-м', correct: false }
      ]
    },
    {
      code: 'ПРОВЕРКА // 04',
      text: 'Эра Minecraft Bedrock (2021): как назывался наш второй сервер и какой ник был у нашего первого друга там?',
      multi: false,
      options: [
        { text: 'Oasys PE #2 и друг ALEXBLACK', correct: true },
        { text: 'Hypixel и друг STEVE228', correct: false },
        { text: 'MinePlex и друг DARKWOLF', correct: false },
        { text: '2b2t и друг HEROBRINE', correct: false }
      ]
    },
    {
      code: 'ПРОВЕРКА // 05',
      text: 'Как назывался наш клан на сервере?',
      multi: false,
      options: [
        { text: 'Нубики', correct: true },
        { text: 'ЛКН', correct: false },
        { text: 'Валькирия', correct: false },
        { text: 'Дырявые', correct: false }
      ]
    },
    {
      code: 'ПРОВЕРКА // 06',
      text: 'Что случилось с тем заброшенным домом на сервере, который мы нашли, починили и обустроили?',
      multi: false,
      options: [
        { text: 'Его взорвал крипер через 5 минут', correct: false },
        { text: 'Мы продали его за два алмаза', correct: false },
        { text: 'Мы улетели, потеряли его, но спустя время снова нашли', correct: true },
        { text: 'Его конфисковал военкомат', correct: false }
      ]
    },
    {
      code: 'ПРОВЕРКА // 07',
      text: 'Финансовый тест: на что лучше потратить деньги?',
      multi: true,
      options: [
        { text: 'На себя', correct: false },
        { text: 'Купить робуксы', correct: false },
        { text: 'Купить пиво своему лучшему другу (Владу)', correct: true },
        { text: 'Купить шаурму своему лучшему другу (Владу)', correct: true }
      ]
    },
    {
      code: 'ПРОВЕРКА // 08',
      text: 'Самый важный вопрос комиссии: когда мы идём пить?',
      multi: true,
      options: [
        { text: 'Завтра', correct: true },
        { text: 'Послезавтра', correct: true },
        { text: 'После-послезавтра', correct: true },
        { text: 'После-после-послезавтра', correct: true },
        { text: 'Никогда', correct: false }
      ]
    },
    {
      code: 'ПРОВЕРКА // 09',
      text: 'Финал: Дмитрий Андреевич, вы готовы официально принять звание 19-летнего и получить награду?',
      isFinalChoice: true
    }
  ];

  const RUNAWAY_LABELS = ['Не выйдет', 'Мимо!', 'Жми ДА!', 'Не убежишь'];

  // =========================================================================
  // 3. DOM REFERENCES & STATE
  // =========================================================================
  const appShell = document.getElementById('appShell');
  const soundToggle = document.getElementById('soundToggle');
  const soundIcon = document.getElementById('soundIcon');
  const errorToast = document.getElementById('errorToast');
  const shockwave = document.getElementById('shockwave');

  const screens = {
    loading: document.getElementById('screen-loading'),
    dossier: document.getElementById('screen-dossier'),
    quiz: document.getElementById('screen-quiz'),
    finale: document.getElementById('screen-finale')
  };

  // Boot elements
  const bootLog = document.getElementById('bootLog');
  const bootCursor = document.getElementById('bootCursor');
  const bootProgressFill = document.getElementById('bootProgressFill');
  const bootPercent = document.getElementById('bootPercent');
  const bootStatusText = document.getElementById('bootStatusText');

  // Quiz elements
  const startQuizBtn = document.getElementById('startQuizBtn');
  const quizCounter = document.getElementById('quizCounter');
  const errorCounterEl = document.getElementById('errorCounter');
  const quizProgressFill = document.getElementById('quizProgressFill');
  const questionCard = document.getElementById('questionCard');
  const qCode = document.getElementById('qCode');
  const qMultiBadge = document.getElementById('qMultiBadge');
  const qTitle = document.getElementById('qTitle');
  const qHint = document.getElementById('qHint');
  const qOptions = document.getElementById('qOptions');

  // Finale & Video Modal elements
  const stampSeal = document.getElementById('stampSeal');
  const openVideoBtn = document.getElementById('openVideoBtn');
  const moreBeerBtn = document.getElementById('moreBeerBtn');
  const videoModal = document.getElementById('videoModal');
  const videoBackdrop = document.getElementById('videoBackdrop');
  const closeVideoBtn = document.getElementById('closeVideoBtn');
  const secretVideo = document.getElementById('secretVideo');

  let currentQuestion = 0;
  let errorCount = 0;
  let isTransitioning = false;
  let errorToastTimer = null;
  let runawayMoves = 0;
  let activeRunawayBtn = null;

  // =========================================================================
  // 4. SOUND TOGGLE & SCREEN HELPERS
  // =========================================================================
  soundToggle.addEventListener('click', () => {
    const on = SoundFX.toggle();
    soundIcon.textContent = on ? '🔊' : '🔇';
    soundToggle.classList.toggle('is-muted', !on);
  });

  function triggerScreenShake() {
    appShell.classList.remove('screen-shake');
    void appShell.offsetWidth;
    appShell.classList.add('screen-shake');
    setTimeout(() => appShell.classList.remove('screen-shake'), 460);
  }

  function showErrorToast() {
    errorToast.classList.add('is-visible');
    if (errorToastTimer) clearTimeout(errorToastTimer);
    errorToastTimer = setTimeout(() => {
      errorToast.classList.remove('is-visible');
    }, 2200);
  }

  function switchScreen(fromKey, toKey) {
    const fromEl = screens[fromKey];
    const toEl = screens[toKey];

    if (fromEl) {
      fromEl.classList.remove('screen--active');
      setTimeout(() => {
        fromEl.hidden = true;
      }, 300);
    }

    setTimeout(() => {
      toEl.hidden = false;
      window.scrollTo({ top: 0, behavior: 'instant' });
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          toEl.classList.add('screen--active');
        });
      });
    }, fromEl ? 280 : 0);
  }

  function fireShockwave() {
    shockwave.classList.remove('is-firing');
    void shockwave.offsetWidth;
    shockwave.classList.add('is-firing');
  }

  // =========================================================================
  // 5. SCREEN 1: BOOT TYPEWRITER (~3.6s + 0.7s freeze at 99%)
  // =========================================================================
  const BOOT_LINES = [
    { text: '> Подключение к реестру призывников РБ... OK', pct: 24, status: 'Установление защищённого канала...' },
    { text: '> Регион: г. Могилёв, Могилёвская область', pct: 46, status: 'Запрос базы Могилёвского военкомата...' },
    { text: '> Поиск гражданина: Колпаков Д. А. ...', pct: 68, status: 'Сопоставление учётной карточки...' },
    { text: '> Дата рождения: 19.12.2007 (19 лет)', pct: 86, status: 'Сверка возрастной категории...' },
    { text: '> Статус: Весенний призыв — требуется проверка данных', pct: 99, status: 'Проверка контрольной суммы...' }
  ];

  function sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  function formatBootLine(raw) {
    return raw
      .replace('OK', '<span class="ok-tag">OK</span>')
      .replace('Весенний призыв — требуется проверка данных', '<span class="warn-tag">Весенний призыв — требуется проверка данных</span>');
  }

  async function runBootSequence() {
    for (let i = 0; i < BOOT_LINES.length; i++) {
      const item = BOOT_LINES[i];
      const lineEl = document.createElement('div');
      lineEl.className = 'boot-line';
      bootLog.appendChild(lineEl);

      // Fast, crisp typewriter (~13ms per char -> total ~3.0s across 5 lines)
      const chars = item.text;
      for (let c = 1; c <= chars.length; c += 2) {
        lineEl.textContent = chars.slice(0, c);
        await sleep(18);
      }
      lineEl.innerHTML = formatBootLine(chars);

      bootProgressFill.style.width = `${item.pct}%`;
      bootPercent.textContent = `${item.pct}%`;
      bootStatusText.textContent = item.status;
      await sleep(110);
    }

    // Dramatic 0.7s freeze at 99%
    await sleep(700);

    // Click to 100%!
    bootProgressFill.style.width = '100%';
    bootPercent.textContent = '100%';
    bootStatusText.textContent = 'Личное дело №19-ДК загружено ✓';
    bootCursor.style.display = 'none';
    SoundFX.click();

    await sleep(340);
    switchScreen('loading', 'dossier');
  }

  // =========================================================================
  // 6. SCREEN 2 -> SCREEN 3 (INTERACTIVE 9-QUESTION QUIZ)
  // =========================================================================
  startQuizBtn.addEventListener('click', () => {
    SoundFX.click();
    currentQuestion = 0;
    errorCount = 0;
    updateQuizHud();
    renderQuestion(0, false);
    switchScreen('dossier', 'quiz');
  });

  function updateQuizHud() {
    quizCounter.textContent = `Вопрос ${currentQuestion + 1} из ${QUESTIONS.length}`;
    errorCounterEl.innerHTML = `Ошибки: <strong>${errorCount}</strong>`;
    const pct = Math.round(((currentQuestion) / QUESTIONS.length) * 100);
    quizProgressFill.style.width = `${Math.max(8, pct)}%`;
  }

  function cleanupRunaway() {
    if (activeRunawayBtn && activeRunawayBtn.parentNode === document.body) {
      activeRunawayBtn.remove();
    }
    activeRunawayBtn = null;
  }

  function renderQuestion(idx, animate = true) {
    cleanupRunaway();
    const q = QUESTIONS[idx];

    const populate = () => {
      updateQuizHud();
      qCode.textContent = q.code;
      qTitle.textContent = q.text;
      qOptions.innerHTML = '';

      if (q.isFinalChoice) {
        qMultiBadge.hidden = true;
        qHint.hidden = true;
        renderFinalChoiceQuestion();
        return;
      }

      if (q.multi) {
        const totalCorrect = q.options.filter((o) => o.correct).length;
        let remaining = totalCorrect;
        qMultiBadge.hidden = false;
        qHint.hidden = false;
        qHint.textContent = `Выберите ВСЕ правильные варианты (осталось выбрать: ${remaining})`;

        q.options.forEach((opt) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'opt-btn';
          btn.innerHTML = `<span class="opt-text"></span><span class="opt-check" aria-hidden="true">✅</span>`;
          btn.querySelector('.opt-text').textContent = opt.text;

          btn.addEventListener('click', () => {
            if (isTransitioning || btn.classList.contains('is-correct')) return;

            if (opt.correct) {
              btn.classList.remove('is-wrong');
              btn.classList.add('is-correct');
              remaining--;

              if (remaining > 0) {
                SoundFX.multiCheck();
                qHint.textContent = `Верно! Выберите остальные правильные варианты (осталось: ${remaining})`;
              } else {
                isTransitioning = true;
                SoundFX.success();
                qHint.textContent = 'Отлично! Все правильные варианты выбраны ✓';
                setTimeout(() => goNextQuestion(), 520);
              }
            } else {
              handleWrongAnswer(btn);
            }
          });
          qOptions.appendChild(btn);
        });
      } else {
        qMultiBadge.hidden = true;
        qHint.hidden = true;

        q.options.forEach((opt) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'opt-btn';
          btn.innerHTML = `<span class="opt-text"></span><span class="opt-check" aria-hidden="true">✅</span>`;
          btn.querySelector('.opt-text').textContent = opt.text;

          btn.addEventListener('click', () => {
            if (isTransitioning) return;

            if (opt.correct) {
              isTransitioning = true;
              btn.classList.remove('is-wrong');
              btn.classList.add('is-correct');
              SoundFX.success();
              setTimeout(() => goNextQuestion(), 460);
            } else {
              handleWrongAnswer(btn);
            }
          });
          qOptions.appendChild(btn);
        });
      }
    };

    if (!animate) {
      populate();
      return;
    }

    questionCard.classList.add('slide-out');
    setTimeout(() => {
      populate();
      questionCard.classList.remove('slide-out');
      questionCard.classList.add('slide-in-prep');
      void questionCard.offsetWidth;
      questionCard.classList.remove('slide-in-prep');
      isTransitioning = false;
    }, 260);
  }

  function handleWrongAnswer(btn) {
    errorCount++;
    errorCounterEl.innerHTML = `Ошибки: <strong>${errorCount}</strong>`;
    SoundFX.error();
    triggerScreenShake();
    showErrorToast();

    btn.classList.remove('is-wrong');
    void btn.offsetWidth;
    btn.classList.add('is-wrong');
    setTimeout(() => btn.classList.remove('is-wrong'), 650);
  }

  function goNextQuestion() {
    currentQuestion++;
    if (currentQuestion < QUESTIONS.length) {
      renderQuestion(currentQuestion, true);
    } else {
      enterFinale();
    }
  }

  // Question 9: "ТАК ТОЧНО! 🫡" vs runaway "Отставить!"
  function renderFinalChoiceQuestion() {
    runawayMoves = 0;
    const wrap = document.createElement('div');
    wrap.className = 'q9-actions';

    const yesBtn = document.createElement('button');
    yesBtn.type = 'button';
    yesBtn.className = 'btn-yes-final';
    yesBtn.textContent = 'ТАК ТОЧНО! 🫡';
    yesBtn.addEventListener('click', () => {
      if (isTransitioning) return;
      isTransitioning = true;
      cleanupRunaway();
      SoundFX.click();
      quizProgressFill.style.width = '100%';
      enterFinale();
    });

    const noBtn = document.createElement('button');
    noBtn.type = 'button';
    noBtn.className = 'btn-runaway';
    noBtn.textContent = 'Отставить!';
    activeRunawayBtn = noBtn;

    function dodgeButton(e) {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      SoundFX.dodge();

      // Move to document.body so fixed positioning is 100% immune to card transforms!
      if (!noBtn.classList.contains('is-escaped')) {
        const rect = noBtn.getBoundingClientRect();
        document.body.appendChild(noBtn);
        noBtn.classList.add('is-escaped');
        noBtn.style.left = `${rect.left}px`;
        noBtn.style.top = `${rect.top}px`;
      }

      // Cycle witty label
      noBtn.textContent = RUNAWAY_LABELS[runawayMoves % RUNAWAY_LABELS.length];
      runawayMoves++;

      // Measure button & safe viewport bounds (respecting header & bottom safe area)
      const vw = window.visualViewport ? window.visualViewport.width : window.innerWidth;
      const vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
      const rect = noBtn.getBoundingClientRect();
      const bw = Math.max(rect.width, 150);
      const bh = Math.max(rect.height, 52);

      const padX = 16;
      const minTop = 86;
      const maxTop = Math.max(minTop + 20, vh - bh - 28);
      const maxLeft = Math.max(padX + 10, vw - bw - padX);

      // Avoid pointer / touch position so it actually escapes the finger!
      let touchX = vw / 2;
      let touchY = vh / 2;
      if (e && e.touches && e.touches[0]) {
        touchX = e.touches[0].clientX;
        touchY = e.touches[0].clientY;
      } else if (e && typeof e.clientX === 'number') {
        touchX = e.clientX;
        touchY = e.clientY;
      }

      let bestX = padX;
      let bestY = minTop;
      let bestDist = -1;
      for (let attempt = 0; attempt < 12; attempt++) {
        const cx = padX + Math.random() * (maxLeft - padX);
        const cy = minTop + Math.random() * (maxTop - minTop);
        const d = Math.hypot(cx + bw / 2 - touchX, cy + bh / 2 - touchY);
        if (d > bestDist) {
          bestDist = d;
          bestX = cx;
          bestY = cy;
        }
      }

      noBtn.style.left = `${Math.round(bestX)}px`;
      noBtn.style.top = `${Math.round(bestY)}px`;
    }

    // Mobile-first touchstart + click + desktop pointer hover
    noBtn.addEventListener('touchstart', dodgeButton, { passive: false });
    noBtn.addEventListener('click', dodgeButton);
    noBtn.addEventListener('mouseenter', (e) => {
      if (window.matchMedia('(hover: hover)').matches) {
        dodgeButton(e);
      }
    });

    wrap.appendChild(yesBtn);
    wrap.appendChild(noBtn);
    qOptions.appendChild(wrap);
  }

  // =========================================================================
  // 7. SCREEN 4: FINALE, STAMP SLAM, CONFETTI + BEER CANVAS & VIDEO MODAL
  // =========================================================================
  function enterFinale() {
    cleanupRunaway();
    switchScreen('quiz', 'finale');

    setTimeout(() => {
      isTransitioning = false;
      fireShockwave();

      // Slam the official red stamp ГОДЕН А-19
      stampSeal.classList.remove('is-slammed');
      void stampSeal.offsetWidth;
      stampSeal.classList.add('is-slammed');

      // Sync impact shake + sound right as stamp lands!
      setTimeout(() => {
        SoundFX.stampSlam();
        triggerScreenShake();
        launchCelebrationBurst(1.0);
      }, 220);

      setTimeout(() => {
        SoundFX.fanfare();
        launchCelebrationBurst(0.8);
      }, 520);
    }, 340);
  }

  moreBeerBtn.addEventListener('click', () => {
    SoundFX.fanfare();
    fireShockwave();
    triggerScreenShake();
    launchCelebrationBurst(1.15);
  });

  // Video Modal Controls (auto-play WITH sound directly inside user click!)
  function openVideoModal() {
    SoundFX.click();
    videoModal.hidden = false;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => {
      videoModal.classList.add('is-open');
    });
    secretVideo.currentTime = 0;
    secretVideo.muted = false;
    const playPromise = secretVideo.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Fallback if browser requires explicit tap on native play control
      });
    }
  }

  function closeVideoModal() {
    secretVideo.pause();
    videoModal.classList.remove('is-open');
    document.body.style.overflow = '';
    setTimeout(() => {
      videoModal.hidden = true;
    }, 260);
  }

  openVideoBtn.addEventListener('click', openVideoModal);
  closeVideoBtn.addEventListener('click', closeVideoModal);
  videoBackdrop.addEventListener('click', closeVideoModal);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !videoModal.hidden) {
      closeVideoModal();
    }
  });

  // =========================================================================
  // 8. 60 FPS CANVAS FIREWORKS (CONFETTI + FLYING BEER EMOJIS 🍺)
  // =========================================================================
  const fxCanvas = document.getElementById('fxCanvas');
  const fxCtx = fxCanvas.getContext('2d');
  let particles = [];
  let animFrameId = null;

  function resizeFxCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    fxCanvas.width = Math.floor(window.innerWidth * dpr);
    fxCanvas.height = Math.floor(window.innerHeight * dpr);
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeFxCanvas();
  window.addEventListener('resize', resizeFxCanvas, { passive: true });

  const CONFETTI_COLORS = ['#fbbf24', '#4ade80', '#ef4444', '#38bdf8', '#f472b6', '#a78bfa', '#ffffff', '#fb923c'];

  function launchCelebrationBurst(intensity = 1.0) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const origins = [
      { x: vw * 0.2, y: vh * 0.55 },
      { x: vw * 0.5, y: vh * 0.36 },
      { x: vw * 0.8, y: vh * 0.55 }
    ];

    const confettiCount = Math.round(95 * intensity);
    const beerCount = Math.round(18 * intensity);

    for (let i = 0; i < confettiCount; i++) {
      const o = origins[i % origins.length];
      const angle = Math.random() * Math.PI * 2;
      const speed = 3.2 + Math.random() * 9.5;
      particles.push({
        kind: 'confetti',
        x: o.x,
        y: o.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4.2,
        w: 6 + Math.random() * 7,
        h: 4 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.26,
        flip: Math.random() * Math.PI * 2,
        vflip: 0.14 + Math.random() * 0.16,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        life: 1,
        decay: 0.008 + Math.random() * 0.007
      });
    }

    for (let b = 0; b < beerCount; b++) {
      const fromLeft = b % 2 === 0;
      particles.push({
        kind: 'beer',
        x: fromLeft ? vw * 0.14 : vw * 0.86,
        y: vh * 0.85,
        vx: (fromLeft ? 1 : -1) * (2.2 + Math.random() * 5.2),
        vy: -(8.5 + Math.random() * 6.5),
        size: 24 + Math.random() * 14,
        rot: (Math.random() - 0.5) * 0.6,
        vrot: (Math.random() - 0.5) * 0.12,
        life: 1,
        decay: 0.009 + Math.random() * 0.005
      });
    }

    if (!animFrameId) {
      animFrameId = requestAnimationFrame(tickFx);
    }
  }

  function tickFx() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    fxCtx.clearRect(0, 0, vw, vh);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.kind === 'beer' ? 0.24 : 0.19;
      p.vx *= 0.988;
      p.rot += p.vrot;
      p.life -= p.decay;

      if (p.life <= 0 || p.y > vh + 80) {
        particles.splice(i, 1);
        continue;
      }

      fxCtx.save();
      fxCtx.globalAlpha = Math.min(1, p.life * 1.4);
      fxCtx.translate(p.x, p.y);
      fxCtx.rotate(p.rot);

      if (p.kind === 'confetti') {
        p.flip += p.vflip;
        fxCtx.scale(1, Math.cos(p.flip));
        fxCtx.fillStyle = p.color;
        fxCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      } else {
        fxCtx.font = `${Math.round(p.size)}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
        fxCtx.textAlign = 'center';
        fxCtx.textBaseline = 'middle';
        fxCtx.fillText('🍺', 0, 0);
      }
      fxCtx.restore();
    }

    if (particles.length > 0) {
      animFrameId = requestAnimationFrame(tickFx);
    } else {
      animFrameId = null;
      fxCtx.clearRect(0, 0, vw, vh);
    }
  }

  // Kick off Screen 1 immediately on load!
  runBootSequence();
})();
