/* =========================================================================
 * APP CONTROLLER — FLIPBOOK INTERAKTIF
 * Fitur: StPageFlip, Navigasi, TOC Drawer, Zoom, Fullscreen,
 *        Penilaian Sikap, Refleksi (localStorage), Kuis & Skor Otomatis
 * ========================================================================= */

(function () {
  const D = window.EBOOK_DATA;
  const TOTAL = D.meta.totalPages;
  const STORE_KEY = "sabar_ebook_state_v1";

  let pageFlip = null;
  let zoomLevel = 1;
  const ZOOM_STEP = 0.15;
  const ZOOM_MIN = 0.7;
  const ZOOM_MAX = 1.6;

  /* Load persisted state */
  const state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          quiz: parsed.quiz || {},
          attitudes: parsed.attitudes || {},
          reflections: parsed.reflections || { r1: "", r2: "" }
        };
      }
    } catch (_) {}
    return { quiz: {}, attitudes: {}, reflections: { r1: "", r2: "" } };
  }

  function saveState() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  /* Toast helper */
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
  }

  /* Render all 36 pages into DOM */
  const flipbookEl = document.getElementById("flipbook");
  flipbookEl.innerHTML = window.renderAllPages();

  /* Inline typography is used throughout the source pages; scale those sizes
     together with the shared styles so dense pages remain consistently legible. */
  flipbookEl.querySelectorAll(".page-content [style]").forEach((el) => {
    const inlineSize = el.style.fontSize;
    const pixels = inlineSize.match(/^([\d.]+)px$/);
    if (pixels) el.style.fontSize = `${(Number(pixels[1]) * 1.12).toFixed(1)}px`;
  });

  /* Initialize StPageFlip */
  function initFlipbook() {
    const isNarrow = window.innerWidth <= 860;
    const availW = Math.max(300, window.innerWidth - (isNarrow ? 20 : 140));
    const availH = Math.max(360, window.innerHeight - (isNarrow ? 138 : 172));

    /* Maintain authentic 540:740 book aspect ratio */
    const baseW = 540;
    const baseH = 740;
    const ratio = baseW / baseH;

    let pageH = Math.min(availH, baseH);
    let pageW = Math.round(pageH * ratio);

    if (!isNarrow && pageW * 2 > availW) {
      pageW = Math.floor(availW / 2);
      pageH = Math.round(pageW / ratio);
    } else if (isNarrow && pageW > availW) {
      pageW = Math.floor(availW);
      pageH = Math.round(pageW / ratio);
    }

    pageFlip = new St.PageFlip(flipbookEl, {
      width: baseW,
      height: baseH,
      size: "fixed",
      minWidth: 280,
      maxWidth: 680,
      minHeight: 380,
      maxHeight: 930,
      showCover: true,
      usePortrait: isNarrow,
      maxShadowOpacity: 0.38,
      drawShadow: true,
      flippingTime: 650,
      mobileScrollSupport: true,
      clickEventForward: false,
      swipeDistance: 30,
      showPageCorners: true
    });

    pageFlip.loadFromHTML(document.querySelectorAll("#flipbook .page"));

    /* Apply responsive visual scale via CSS transform wrapper */
    fitScale(pageW, pageH, baseW, isNarrow);

    pageFlip.on("flip", (e) => {
      updateNavUI(e.data);
    });

    updateNavUI(0);
  }

  let baseFitScale = 1;
  function fitScale(targetPageW, targetPageH, baseW, isNarrow) {
    baseFitScale = targetPageW / baseW;
    applyTransform();
  }

  function computeFitScale() {
    const isNarrow = window.innerWidth <= 860;
    const availW = Math.max(290, window.innerWidth - (isNarrow ? 18 : 148));
    const availH = Math.max(360, window.innerHeight - (isNarrow ? 138 : 172));
    const spreadW = isNarrow ? 540 : 1080;
    const scaleW = availW / spreadW;
    const scaleH = availH / 740;
    return Math.min(scaleW, scaleH, 1.05);
  }

  function applyTransform() {
    const wrap = document.getElementById("book-scale-wrap");
    const vp = document.getElementById("zoom-viewport");
    const eff = computeFitScale() * zoomLevel;
    /* In landscape mode the front cover occupies only the right page of the
       spread. Shift that single page left by half a page so it sits centered. */
    const isLandscapeCover = window.innerWidth > 860 && pageFlip?.getCurrentPageIndex() === 0;
    const coverShift = isLandscapeCover ? -270 * eff : 0;
    const isZoomed = zoomLevel > 1.02;
    const centerOffset = isZoomed ? "" : "translate(-50%, -50%) ";
    wrap.style.transform = `${centerOffset}translateX(${coverShift.toFixed(2)}px) scale(${eff.toFixed(4)})`;
    /* Keep scrollable dimensions accurate when zoomed */
    const readout = document.getElementById("btn-zoom-reset");
    if (readout) readout.textContent = `${Math.round(zoomLevel * 100)}%`;

    if (zoomLevel > 1.02) {
      vp.classList.add("is-zoomed");
    } else {
      vp.classList.remove("is-zoomed");
    }
  }

  /* Update page number, progress bar, prev/next disabled state, active TOC */
  function updateNavUI(pageIndex) {
    const current = pageIndex + 1;
    const input = document.getElementById("page-input");
    const totalEl = document.getElementById("page-total");
    const progress = document.getElementById("progress-fill");
    const isFirst = pageIndex <= 0;
    const isLast = pageIndex >= TOTAL - 1;

    if (input) input.value = current;
    if (totalEl) totalEl.textContent = TOTAL;
    if (progress) progress.style.width = `${(current / TOTAL) * 100}%`;

    ["btn-prev", "side-prev", "btn-first"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.disabled = isFirst;
    });
    ["btn-next", "side-next", "btn-last"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.disabled = isLast;
    });

    /* Highlight active item in TOC drawer */
    document.querySelectorAll("#toc-drawer-list .toc-item").forEach(btn => {
      const pg = Number(btn.getAttribute("data-jump-page"));
      btn.classList.toggle("active", pg === current || pg === current + 1);
    });
    applyTransform();
  }

  function goToPage(oneBased) {
    const clamped = Math.max(1, Math.min(TOTAL, Number(oneBased) || 1));
    if (pageFlip) pageFlip.turnToPage(clamped - 1);
    updateNavUI(clamped - 1);
    closeToc();
  }

  /* =====================================================================
   * TOC DRAWER
   * ===================================================================== */
  const tocDrawer = document.getElementById("toc-drawer");
  const tocBackdrop = document.getElementById("toc-backdrop");
  const tocDrawerList = document.getElementById("toc-drawer-list");

  function buildTocDrawer() {
    tocDrawerList.innerHTML = D.toc.map(g => `
      <div class="toc-group" style="margin-bottom:14px;">
        <div class="toc-group-title">${g.group}</div>
        ${g.items.map(it => `
          <button type="button" class="toc-item" data-jump-page="${it.page}">
            <span>${it.label}</span>
            <span class="toc-dots"></span>
            <span class="toc-pg">${it.page}</span>
          </button>
        `).join("")}
      </div>
    `).join("");
  }

  function openToc() {
    tocBackdrop.hidden = false;
    tocDrawer.classList.add("open");
    tocDrawer.setAttribute("aria-hidden", "false");
  }
  function closeToc() {
    tocBackdrop.hidden = true;
    tocDrawer.classList.remove("open");
    tocDrawer.setAttribute("aria-hidden", "true");
  }

  /* =====================================================================
   * FULLSCREEN
   * ===================================================================== */
  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {
        showToast("Mode layar penuh tidak didukung browser ini.");
      });
    } else {
      document.exitFullscreen?.();
    }
  }
  document.addEventListener("fullscreenchange", () => {
    const isFs = !!document.fullscreenElement;
    document.getElementById("fs-enter-icon").style.display = isFs ? "none" : "block";
    document.getElementById("fs-exit-icon").style.display = isFs ? "block" : "none";
    setTimeout(applyTransform, 180);
  });

  /* =====================================================================
   * PENILAIAN SIKAP (HAL 29) & REFLEKSI (HAL 28)
   * ===================================================================== */
  function syncAttitudes() {
    let filled = 0;
    D.attitudes.forEach((_, idx) => {
      const val = state.attitudes[idx];
      if (val) {
        filled++;
        const r = document.querySelector(`input.att-radio[data-att-idx="${idx}"][value="${val}"]`);
        if (r) r.checked = true;
      } else {
        document.querySelectorAll(`input.att-radio[data-att-idx="${idx}"]`).forEach(r => r.checked = false);
      }
    });
    const sum = document.getElementById("att-summary");
    if (sum) sum.textContent = `Terisi: ${filled} dari ${D.attitudes.length} pernyataan`;
  }

  function syncReflections() {
    const r1 = document.getElementById("refl-1");
    const r2 = document.getElementById("refl-2");
    if (r1) r1.value = state.reflections.r1 || "";
    if (r2) r2.value = state.reflections.r2 || "";
  }

  /* =====================================================================
   * KUIS INTERAKTIF & SKOR OTOMATIS (SINKRON BUKU + MODAL)
   * ===================================================================== */
  function computeQuizStats() {
    let answered = 0;
    let correct = 0;
    D.quiz.forEach(q => {
      const chosen = state.quiz[q.id];
      if (chosen) {
        answered++;
        if (chosen === q.answer) correct++;
      }
    });
    const wrong = answered - correct;
    const score = Math.round((correct / D.quiz.length) * 100);
    return { answered, correct, wrong, score, total: D.quiz.length };
  }

  function renderQuizModalBody() {
    const body = document.getElementById("quiz-modal-body");
    if (!body) return;
    body.innerHTML = D.quiz.map(q => {
      const chosen = state.quiz[q.id];
      const isShortGrid = q.options.every(o => o.text.length <= 3);
      return `
        <div class="q-card">
          <div class="q-head">
            <span class="q-badge">${q.id}</span>
            <span>${q.prompt}</span>
          </div>
          ${q.arabicHtml ? `<div class="q-arab">${q.arabicHtml}</div>` : ""}
          ${q.tableHtml ? `
            <table class="q-mini-table" style="font-size:11.5px;">
              ${q.tableHtml.map(r => `
                <tr>
                  <td style="width:28px;text-align:center;font-weight:700;padding:4px;">${r.no}</td>
                  <td class="ar-cell" style="width:45%;font-size:18px;padding:4px;">${r.lafal}</td>
                  <td style="padding:4px 8px;">${r.arti}</td>
                </tr>
              `).join("")}
            </table>
          ` : ""}
          <div class="q-question">${q.question}</div>
          <div class="q-options ${isShortGrid ? "grid-opts" : ""}">
            ${q.options.map(o => {
              let cls = "q-opt";
              if (chosen) {
                if (o.key === q.answer) cls += " is-correct";
                else if (o.key === chosen && chosen !== q.answer) cls += " is-wrong";
              }
              return `
                <button type="button" class="${cls}" data-quiz-id="${q.id}" data-quiz-opt="${o.key}">
                  <span class="opt-key">${o.key}.</span>
                  <span class="${o.isArabic ? "opt-ar" : ""}">${o.text}</span>
                </button>
              `;
            }).join("")}
          </div>
          ${chosen ? `
            <div class="q-explain">
              <strong>${chosen === q.answer ? "✓ Jawaban Benar!" : `✕ Belum tepat (Kunci: ${q.answer}).`}</strong>
              ${q.explanation}
            </div>
          ` : ""}
        </div>
      `;
    }).join("");
  }

  function syncQuizUI() {
    const stats = computeQuizStats();

    /* Badge di navbar */
    const badge = document.getElementById("quiz-nav-badge");
    if (badge) badge.textContent = `${stats.answered}/${stats.total}`;

    /* Opsi di dalam halaman flipbook (hal. 30–32) */
    document.querySelectorAll("#flipbook .q-opt").forEach(btn => {
      const qId = Number(btn.getAttribute("data-quiz-id"));
      const opt = btn.getAttribute("data-quiz-opt");
      const q = D.quiz.find(x => x.id === qId);
      const chosen = state.quiz[qId];
      btn.classList.remove("selected", "is-correct", "is-wrong");
      if (chosen) {
        if (opt === q.answer) btn.classList.add("is-correct");
        else if (opt === chosen && chosen !== q.answer) btn.classList.add("is-wrong");
      }
    });

    /* Rekap hasil di halaman 33 */
    const scoreEl = document.getElementById("book-score-val");
    const msgEl = document.getElementById("book-score-msg");
    const ansEl = document.getElementById("stat-answered");
    const corEl = document.getElementById("stat-correct");
    const wrgEl = document.getElementById("stat-wrong");
    const gridEl = document.getElementById("book-review-grid");

    if (scoreEl) scoreEl.textContent = stats.score;
    if (ansEl) ansEl.textContent = `${stats.answered}/${stats.total}`;
    if (corEl) corEl.textContent = stats.correct;
    if (wrgEl) wrgEl.textContent = stats.wrong;

    if (msgEl) {
      if (stats.answered === 0) {
        msgEl.textContent = "Silakan jawab 10 soal kuis pada halaman 30–32 atau melalui tombol Mode Kuis Penuh.";
      } else if (stats.answered < stats.total) {
        msgEl.textContent = `Progres: ${stats.answered} dari ${stats.total} soal terjawab. Lanjutkan hingga selesai!`;
      } else if (stats.score >= 90) {
        msgEl.textContent = "Mumtaz! Penguasaan Anda terhadap Bab 1 sangat baik.";
      } else if (stats.score >= 70) {
        msgEl.textContent = "Baik! Anda memahami pokok bahasan Sabar dalam Menghadapi Musibah & Ujian.";
      } else {
        msgEl.textContent = "Tetap semangat! Pelajari kembali halaman ayat, tajwid, dan tafsir, lalu coba lagi.";
      }
    }

    if (gridEl) {
      gridEl.innerHTML = D.quiz.map(q => {
        const chosen = state.quiz[q.id];
        const ok = chosen === q.answer;
        const cls = !chosen ? "" : ok ? "ok" : "no";
        const statusTxt = !chosen ? "Belum dijawab" : ok ? `Benar (${chosen})` : `Salah (${chosen} → ${q.answer})`;
        return `<div class="review-chip ${cls}"><strong>Soal ${q.id}:</strong> ${statusTxt}</div>`;
      }).join("");
    }

    /* Update modal progress & body */
    const mAns = document.getElementById("modal-quiz-answered");
    const mScore = document.getElementById("modal-quiz-score");
    const mBar = document.getElementById("modal-quiz-bar");
    if (mAns) mAns.textContent = `Terjawab: ${stats.answered} dari ${stats.total}`;
    if (mScore) mScore.textContent = `Skor Sementara: ${stats.score}/100`;
    if (mBar) mBar.style.width = `${(stats.answered / stats.total) * 100}%`;

    const modal = document.getElementById("quiz-modal");
    if (modal && !modal.hidden) {
      renderQuizModalBody();
    }
  }

  function selectQuizAnswer(qId, optKey) {
    state.quiz[qId] = optKey;
    saveState();
    syncQuizUI();
    const q = D.quiz.find(x => x.id === qId);
    if (q) {
      showToast(optKey === q.answer ? `Soal ${qId}: Benar! (+10)` : `Soal ${qId}: Belum tepat (Kunci: ${q.answer})`);
    }
  }

  /* Handle in-book answers on the flipbook root so PageFlip's gesture layer
     cannot swallow a click near the bottom of a dense quiz page. */
  flipbookEl.addEventListener("click", (e) => {
    const option = e.target.closest("[data-quiz-id][data-quiz-opt]");
    if (!option || !flipbookEl.contains(option)) return;
    e.preventDefault();
    e.stopPropagation();
    selectQuizAnswer(Number(option.getAttribute("data-quiz-id")), option.getAttribute("data-quiz-opt"));
  });

  function resetQuiz() {
    state.quiz = {};
    saveState();
    syncQuizUI();
    showToast("Kuis berhasil direset.");
  }

  const quizModal = document.getElementById("quiz-modal");
  function openQuizModal() {
    quizModal.hidden = false;
    renderQuizModalBody();
    syncQuizUI();
  }
  function closeQuizModal() {
    quizModal.hidden = true;
  }

  /* =====================================================================
   * EVENT BINDINGS
   * ===================================================================== */
  buildTocDrawer();
  initFlipbook();
  syncAttitudes();
  syncReflections();
  syncQuizUI();

  /* Topbar & bottombar buttons */
  document.getElementById("btn-toc").addEventListener("click", openToc);
  document.getElementById("btn-close-toc").addEventListener("click", closeToc);
  tocBackdrop.addEventListener("click", closeToc);

  document.getElementById("btn-prev").addEventListener("click", () => pageFlip.flipPrev());
  document.getElementById("side-prev").addEventListener("click", () => pageFlip.flipPrev());
  document.getElementById("btn-next").addEventListener("click", () => pageFlip.flipNext());
  document.getElementById("side-next").addEventListener("click", () => pageFlip.flipNext());
  document.getElementById("btn-first").addEventListener("click", () => goToPage(1));
  document.getElementById("btn-last").addEventListener("click", () => goToPage(TOTAL));

  document.getElementById("btn-zoom-in").addEventListener("click", () => {
    zoomLevel = Math.min(ZOOM_MAX, +(zoomLevel + ZOOM_STEP).toFixed(2));
    applyTransform();
  });
  document.getElementById("btn-zoom-out").addEventListener("click", () => {
    zoomLevel = Math.max(ZOOM_MIN, +(zoomLevel - ZOOM_STEP).toFixed(2));
    applyTransform();
  });
  document.getElementById("btn-zoom-reset").addEventListener("click", () => {
    zoomLevel = 1;
    applyTransform();
    showToast("Zoom direset ke 100%.");
  });

  document.getElementById("btn-fullscreen").addEventListener("click", toggleFullscreen);

  /* Page number input jump (avoid double-fire between Enter & change) */
  const pageInput = document.getElementById("page-input");
  let skipNextChange = false;
  pageInput.addEventListener("change", () => {
    if (skipNextChange) { skipNextChange = false; return; }
    goToPage(pageInput.value);
  });
  pageInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      skipNextChange = true;
      goToPage(pageInput.value);
      pageInput.blur();
    }
  });

  /* Quiz Modal buttons */
  document.getElementById("btn-open-quiz").addEventListener("click", openQuizModal);
  document.getElementById("btn-close-quiz").addEventListener("click", closeQuizModal);
  document.getElementById("btn-modal-reset-quiz").addEventListener("click", resetQuiz);
  document.getElementById("btn-modal-view-result").addEventListener("click", () => {
    closeQuizModal();
    goToPage(33);
  });
  quizModal.addEventListener("click", (e) => {
    if (e.target === quizModal) closeQuizModal();
  });

  /* Global delegated clicks inside pages & drawers */
  document.addEventListener("click", (e) => {
    const jump = e.target.closest("[data-jump-page]");
    if (jump) {
      e.stopPropagation();
      goToPage(jump.getAttribute("data-jump-page"));
      return;
    }

    const qBtn = e.target.closest("[data-quiz-id][data-quiz-opt]");
    if (qBtn) {
      e.stopPropagation();
      selectQuizAnswer(Number(qBtn.getAttribute("data-quiz-id")), qBtn.getAttribute("data-quiz-opt"));
      return;
    }

    if (e.target.closest("[data-open-quiz-modal]")) {
      e.stopPropagation();
      openQuizModal();
      return;
    }

    if (e.target.closest("#btn-back-to-cover")) {
      e.stopPropagation();
      goToPage(1);
      return;
    }

    if (e.target.closest("#btn-book-reset-quiz")) {
      e.stopPropagation();
      resetQuiz();
      return;
    }

    if (e.target.closest("#btn-reset-att")) {
      e.stopPropagation();
      state.attitudes = {};
      saveState();
      syncAttitudes();
      showToast("Checklist sikap direset.");
    }
  });

  /* Attitude checklist changes */
  document.addEventListener("change", (e) => {
    const radio = e.target.closest(".att-radio");
    if (radio) {
      state.attitudes[radio.getAttribute("data-att-idx")] = radio.value;
      saveState();
      syncAttitudes();
    }
  });

  /* Prevent StPageFlip from flipping while typing/interacting with inputs & interactive widgets inside pages */
  ["mousedown", "touchstart", "pointerdown"].forEach(evtName => {
    flipbookEl.addEventListener(evtName, (e) => {
      if (e.target.closest("button, input, textarea, label, a, .flip-card, .obs-hotspot, .tajwid-row-click, .hotspot-pill, .tab-pill, .hub-card, .cover-start-btn")) {
        e.stopPropagation();
      }
    }, true);
  });

  /* Reflection notes auto-save */
  ["refl-1", "refl-2"].forEach((id, i) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("input", () => {
        state.reflections[i === 0 ? "r1" : "r2"] = el.value;
        saveState();
      });
    }
  });

  /* Keyboard shortcuts */
  document.addEventListener("keydown", (e) => {
    if (e.target.matches("input, textarea")) return;
    if (e.key === "Escape") {
      closeToc();
      closeQuizModal();
      return;
    }
    /* Do not turn book pages while a modal interaction is in progress. */
    if (document.querySelector(".modal-backdrop:not([hidden])")) return;
    if (e.key === "ArrowRight" || e.key === "PageDown") pageFlip.flipNext();
    if (e.key === "ArrowLeft" || e.key === "PageUp") pageFlip.flipPrev();
  });

  /* Responsive resize */
  let resizeTimer = null;
  let lastNarrow = window.innerWidth <= 860;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      applyTransform();
      const nowNarrow = window.innerWidth <= 860;
      if (nowNarrow !== lastNarrow && pageFlip) {
        const curIdx = pageFlip.getCurrentPageIndex();
        lastNarrow = nowNarrow;
        /* Re-update orientation mode smoothly */
        pageFlip.updateFromHtml(document.querySelectorAll("#flipbook .page"));
        pageFlip.turnToPage(curIdx);
      }
    }, 160);
  });
  /* =====================================================================
   * GENIALLY-STYLE INTERACTIVITY ENGINE:
   * Ambient Particles, Confetti, Web Audio SFX, Hotspots, Flip Cards,
   * Mode Hafalan, Info Popup, 3-Sabar Tabs, & Kuis Roda Spin-the-Wheel
   * ===================================================================== */
  let soundEnabled = true;
  let audioCtx = null;

  function ensureAudio() {
    if (!soundEnabled) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, dur, type = "sine", vol = 0.06, slideTo = null) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function playFlipSfx() {
    const ctx = ensureAudio();
    if (!ctx) return;
    const dur = 0.14;
    const bufSize = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize) * 0.4;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1400, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(750, ctx.currentTime + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  }

  function playPopSfx() { playTone(520, 0.09, "triangle", 0.06, 680); }
  function playTickSfx() { playTone(880, 0.035, "square", 0.025, 620); }
  function playCorrectSfx() {
    playTone(523.25, 0.14, "triangle", 0.07);
    setTimeout(() => playTone(659.25, 0.14, "triangle", 0.07), 90);
    setTimeout(() => playTone(783.99, 0.28, "triangle", 0.08), 180);
  }
  function playWrongSfx() {
    playTone(260, 0.18, "sawtooth", 0.04, 195);
  }

  /* Sound toggle button */
  const btnSound = document.getElementById("btn-sound");
  if (btnSound) {
    btnSound.addEventListener("click", () => {
      soundEnabled = !soundEnabled;
      document.getElementById("sound-on-icon").style.display = soundEnabled ? "block" : "none";
      document.getElementById("sound-off-icon").style.display = soundEnabled ? "none" : "block";
      btnSound.title = soundEnabled ? "Suara Efek Flip & Kuis (Aktif)" : "Suara Efek (Mati)";
      showToast(soundEnabled ? "Efek suara diaktifkan." : "Efek suara dimatikan.");
      if (soundEnabled) playPopSfx();
    });
  }

  /* Show Interactive Elements (Genially-style pulse beacon) */
  const btnHotspots = document.getElementById("btn-hotspots");
  if (btnHotspots) {
    btnHotspots.addEventListener("click", () => {
      const active = document.body.classList.toggle("show-hotspots");
      btnHotspots.style.background = active ? "rgba(197, 155, 78, 0.35)" : "";
      btnHotspots.style.borderColor = active ? "#f4dc9e" : "";
      playPopSfx();
      showToast(active ? "Elemen interaktif disorot!" : "Sorotan interaktif dimatikan.");
    });
  }

  /* Keep page content steady; the flipbook already animates the page turn. */
  if (pageFlip) {
    pageFlip.on("flip", () => {
      playFlipSfx();
    });
  }

  /* Ambient floating gold dust particles */
  (function initParticles() {
    const canvas = document.getElementById("ambient-particles");
    if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);
    window.addEventListener("resize", () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    });
    const dots = Array.from({ length: 34 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 2.4 + 0.8,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -Math.random() * 0.35 - 0.1,
      a: Math.random() * 0.5 + 0.2,
      phase: Math.random() * Math.PI * 2
    }));
    function tick(t) {
      ctx.clearRect(0, 0, w, h);
      dots.forEach(d => {
        d.x += d.vx;
        d.y += d.vy;
        if (d.y < -10) { d.y = h + 10; d.x = Math.random() * w; }
        if (d.x < -10) d.x = w + 10;
        if (d.x > w + 10) d.x = -10;
        const glow = d.a * (0.65 + 0.35 * Math.sin(t * 0.0018 + d.phase));
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(197, 155, 78, ${glow.toFixed(3)})`;
        ctx.fill();
      });
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  })();

  /* Confetti celebration burst */
  const confettiCanvas = document.getElementById("confetti-canvas");
  let confettiPieces = [];
  let confettiRunning = false;
  function launchConfetti() {
    if (!confettiCanvas) return;
    const ctx = confettiCanvas.getContext("2d");
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
    const colors = ["#d4b16a", "#0b4f3e", "#1fa368", "#f6eed9", "#e6b84c", "#ffffff"];
    for (let i = 0; i < 90; i++) {
      confettiPieces.push({
        x: window.innerWidth * 0.5 + (Math.random() - 0.5) * 200,
        y: window.innerHeight * 0.35,
        vx: (Math.random() - 0.5) * 11,
        vy: -Math.random() * 10 - 3,
        size: Math.random() * 7 + 4,
        rot: Math.random() * 360,
        vrot: (Math.random() - 0.5) * 12,
        color: colors[i % colors.length],
        life: 1
      });
    }
    if (!confettiRunning) {
      confettiRunning = true;
      function frame() {
        ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
        confettiPieces = confettiPieces.filter(p => p.life > 0.02);
        confettiPieces.forEach(p => {
          p.vy += 0.28;
          p.x += p.vx;
          p.y += p.vy;
          p.rot += p.vrot;
          p.life -= 0.013;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rot * Math.PI) / 180);
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
          ctx.restore();
        });
        if (confettiPieces.length > 0) requestAnimationFrame(frame);
        else { confettiRunning = false; ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height); }
      }
      requestAnimationFrame(frame);
    }
  }

  /* Info Modal Helper */
  const infoModal = document.getElementById("info-modal");
  function openInfoModal(eyebrow, title, bodyHtml) {
    document.getElementById("info-modal-eyebrow").textContent = eyebrow;
    document.getElementById("info-modal-title").textContent = title;
    document.getElementById("info-modal-body").innerHTML = bodyHtml;
    infoModal.hidden = false;
    playPopSfx();
  }
  function closeInfoModal() {
    if (infoModal) infoModal.hidden = true;
  }
  document.getElementById("btn-close-info")?.addEventListener("click", closeInfoModal);
  document.getElementById("btn-ok-info")?.addEventListener("click", closeInfoModal);
  infoModal?.addEventListener("click", (e) => { if (e.target === infoModal) closeInfoModal(); });

  /* Refleksi mendalam untuk Observasi Visual (Gambar 1.2–1.6) */
  const obsDeepTips = [
    "Ketika diuji sakit, kesabaran bukan berarti diam tanpa usaha. Tetap berikhtiar berobat sembari menenangkan hati dengan dzikir dan keyakinan bahwa Allah Maha Penyembuh.",
    "Berdoa dan ikhtiar harus berjalan seiring: menjaga adab, saling menyapa penuh doa, dan menaati ikhtiar kesehatan adalah wujud nyata tawakal menurut Quraish Shihab.",
    "Doa adalah senjata seorang mukmin saat menghadapi wabah atau krisis berat. Mengingat Allah membuat jiwa tetap tegar di tengah ketidakpastian.",
    "Membaca Al-Qur’an dan menjaga ibadah fardhu maupun sunnah mengalirkan ketenangan batin sehingga kita tidak mudah putus asa menghadapi ujian.",
    "Kesabaran sejati melahirkan kepedulian sosial: berbagi rezeki dan bantuan kepada sesama yang terdampak musibah adalah bukti syukur dan empati."
  ];

  /* Konten Tab Perbandingan 3 Macam Sabar (Hal. 24) */
  const sabarTabs = {
    taat: `<strong>Sabar dalam Ketaatan:</strong> Istiqamah menjalankan salat, berdoa, dan mengajak keluarga/teman dalam kebaikan (QS. Thaha: 132 &amp; QS. Al-Kahfi: 28).`,
    maksiat: `<strong>Sabar Menjauhi Maksiat:</strong> Menahan diri dari ghibah di media sosial, perundungan (<em>bullying</em>), caci maki, dan perilaku menyakiti sesama.`,
    takdir: `<strong>Sabar Menerima Takdir:</strong> Berlapang dada menghadapi sakit, kehilangan, atau bencana sambil meneladani keteguhan para rasul <em>ulul azmi</em> (QS. Al-Ahqaf: 35).`
  };

  /* Delegated clicks for Flip Cards, Hotspots, Tajwid Rows, Hafalan, Observations, Tabs, Wheel */
  document.addEventListener("click", (e) => {
    const flipCard = e.target.closest(".flip-card");
    if (flipCard) {
      e.stopPropagation();
      flipCard.classList.toggle("is-flipped");
      playPopSfx();
      return;
    }

    const tajwidEl = e.target.closest("[data-tajwid-rule]");
    if (tajwidEl) {
      e.stopPropagation();
      const lafal = tajwidEl.getAttribute("data-tajwid-lafal");
      const rule = tajwidEl.getAttribute("data-tajwid-rule");
      const reason = tajwidEl.getAttribute("data-tajwid-reason");
      const surah = tajwidEl.getAttribute("data-tajwid-surah") || "Hukum Tajwid";
      openInfoModal(surah, rule, `
        <div class="info-ar">${lafal}</div>
        <p><strong>Penjelasan &amp; Alasan:</strong> ${reason}</p>
        <p style="font-size:11.5px;color:var(--emerald-800);background:var(--emerald-50);padding:8px 10px;border-radius:7px;">
          <strong>Tips Tartil:</strong> Ucapkan lafal secara perlahan sebanyak 3 kali sambil memperhatikan makhraj dan kadar dengung / pantulan huruf.
        </p>
      `);
      return;
    }

    const obsEl = e.target.closest("[data-obs-idx]");
    if (obsEl) {
      e.stopPropagation();
      const idx = Number(obsEl.getAttribute("data-obs-idx"));
      const item = D.observations[idx];
      if (item) {
        openInfoModal(`Refleksi Visual • ${item.code}`, item.title, `
          <p>${item.desc}</p>
          <p style="font-size:12px;background:#fdf9ef;border-left:3px solid var(--gold-500);padding:9px 12px;border-radius:6px;">
            <strong>Hikmah Mendalam:</strong> ${obsDeepTips[idx] || ""}
          </p>
        `);
      }
      return;
    }

    const hafalanBtn = e.target.closest("[data-toggle-hafalan]");
    if (hafalanBtn) {
      e.stopPropagation();
      const key = hafalanBtn.getAttribute("data-toggle-hafalan");
      const targets = key === "baqarah"
        ? [document.getElementById("hafalan-baqarah"), document.getElementById("hafalan-baqarah-2")]
        : [document.getElementById("hafalan-ibrahim")];
      let masked = false;
      targets.forEach(t => { if (t) masked = t.classList.toggle("hafalan-masked"); });
      hafalanBtn.querySelector("span:last-child").textContent = masked ? "Tampilkan Ayat" : "Mode Hafalan";
      playPopSfx();
      showToast(masked ? "Ayat disamarkan! Klik ayat untuk mengintip." : "Ayat ditampilkan kembali.");
      return;
    }

    const maskedAyah = e.target.closest(".mushaf-arabic.hafalan-masked");
    if (maskedAyah) {
      e.stopPropagation();
      maskedAyah.classList.remove("hafalan-masked");
      playPopSfx();
      return;
    }

    const tabBtn = e.target.closest("[data-sabar-tab]");
    if (tabBtn) {
      e.stopPropagation();
      const key = tabBtn.getAttribute("data-sabar-tab");
      document.querySelectorAll("[data-sabar-tab]").forEach(b => b.classList.toggle("active", b === tabBtn));
      const panel = document.getElementById("sabar-tab-panel");
      if (panel && sabarTabs[key]) {
        panel.innerHTML = sabarTabs[key];
      }
      playPopSfx();
      return;
    }

    if (e.target.closest("[data-open-wheel-modal]")) {
      e.stopPropagation();
      openWheelModal();
      return;
    }
  });

  /* =====================================================================
   * GAME KUIS RODA KESABARAN (GENIALLY-INSPIRED SPIN WHEEL)
   * ===================================================================== */
  const wheelModal = document.getElementById("wheel-modal");
  const wheelSvg = document.getElementById("wheel-svg");
  const wheelRotor = document.getElementById("wheel-rotor");
  const wheelDots = document.getElementById("wheel-dots");
  const wheelPanel = document.getElementById("wheel-question-panel");
  const wheelHint = document.getElementById("wheel-hint");
  const wheelPointsEl = document.getElementById("wheel-points");
  const btnSpin = document.getElementById("btn-spin-wheel");

  const wheelTopics = [
    "Al-Baqarah", "Mufradat", "Sabar", "Istirjā’", "Tajwid",
    "Taat", "Ibrahim 9", "Arti Ayat", "Tajwid 2", "Hikmah"
  ];
  const sliceColors = ["#0b4f3e", "#d4b16a", "#146c56", "#efe3c2", "#083a2e", "#c59b4e", "#116650", "#f4ebd2", "#0a4738", "#caa255"];
  let wheelAngle = 0;
  let wheelSpinning = false;
  let activeWheelQId = null;

  function buildWheelSvg() {
    if (!wheelSvg) return;
    const cx = 160, cy = 160, r = 152;
    const n = D.quiz.length;
    const step = 360 / n;
    let html = "";
    for (let i = 0; i < n; i++) {
      const a0 = ((i * step - 90) * Math.PI) / 180;
      const a1 = (((i + 1) * step - 90) * Math.PI) / 180;
      const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
      const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
      const mid = ((i + 0.5) * step - 90) * (Math.PI / 180);
      const tx = cx + 98 * Math.cos(mid);
      const ty = cy + 98 * Math.sin(mid);
      const isDark = i % 2 === 0;
      const textFill = isDark ? "#f6eed9" : "#0a3c2f";
      const deg = (i + 0.5) * step - 90;
      html += `
        <path d="M${cx},${cy} L${x0.toFixed(1)},${y0.toFixed(1)} A${r},${r} 0 0,1 ${x1.toFixed(1)},${y1.toFixed(1)} Z"
              fill="${sliceColors[i]}" stroke="rgba(255,248,225,0.45)" stroke-width="1.5"/>
        <g transform="translate(${tx.toFixed(1)},${ty.toFixed(1)}) rotate(${deg.toFixed(1)})">
          <text x="0" y="-3" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="11" font-weight="800" fill="${textFill}">${i + 1}</text>
          <text x="0" y="9" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="8.2" font-weight="700" fill="${textFill}">${wheelTopics[i]}</text>
        </g>
      `;
    }
    wheelSvg.innerHTML = html;
  }

  function syncWheelHud() {
    const stats = computeQuizStats();
    if (wheelPointsEl) wheelPointsEl.textContent = stats.correct * 10;
    if (wheelDots) {
      wheelDots.innerHTML = D.quiz.map(q => {
        const chosen = state.quiz[q.id];
        let cls = "w-dot";
        if (chosen) cls += chosen === q.answer ? " done-ok" : " done-no";
        if (q.id === activeWheelQId) cls += " active";
        return `<span class="${cls}" title="Soal ${q.id}">${q.id}</span>`;
      }).join("");
    }
  }

  function renderWheelQuestion(qId) {
    activeWheelQId = qId;
    const q = D.quiz.find(x => x.id === qId);
    if (!q || !wheelPanel) return;
    const chosen = state.quiz[q.id];
    const isShortGrid = q.options.every(o => o.text.length <= 3);

    wheelPanel.innerHTML = `
      <div class="q-card" style="border:none;padding:2px;gap:8px;background:transparent;">
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <span class="sec-tag gold">Soal #${q.id} • ${wheelTopics[qId - 1]}</span>
          <span style="font-size:10px;font-weight:700;color:var(--emerald-800);">+10 POIN</span>
        </div>
        <div class="q-head" style="font-size:12.5px;line-height:1.45;">
          <span>${q.prompt}</span>
        </div>
        ${q.arabicHtml ? `<div class="q-arab" style="font-size:20px;line-height:2.05;padding:7px 10px;">${q.arabicHtml}</div>` : ""}
        ${q.tableHtml ? `
          <div class="q-mini-grid">
            ${q.tableHtml.map((r, i) => `
              <div class="q-mini-chip ${i === 4 ? "span-2" : ""}" style="font-size:10px;padding:3px 6px;">
                <span class="c-no">${r.no}</span>
                <span class="c-ar" style="font-size:15px;">${r.lafal}</span>
                <span class="c-tx">${r.arti}</span>
              </div>
            `).join("")}
          </div>
        ` : ""}
        <div class="q-question" style="font-size:12.2px;">${q.question}</div>
        <div class="q-options ${isShortGrid ? "grid-opts" : ""}" style="gap:5px;">
          ${q.options.map(o => {
            let cls = "q-opt";
            if (chosen) {
              if (o.key === q.answer) cls += " is-correct";
              else if (o.key === chosen && chosen !== q.answer) cls += " is-wrong";
            }
            return `
              <button type="button" class="${cls}" data-wheel-qid="${q.id}" data-wheel-opt="${o.key}" style="font-size:11.6px;padding:7px 10px;">
                <span class="opt-key">${o.key}.</span>
                <span class="${o.isArabic ? "opt-ar" : ""}" style="${o.isArabic ? "font-size:18px;" : ""}">${o.text}</span>
              </button>
            `;
          }).join("")}
        </div>
        ${chosen ? `
          <div style="font-size:11.2px;line-height:1.45;padding:8px 10px;border-radius:7px;background:${chosen === q.answer ? "var(--success-bg)" : "var(--danger-bg)"};color:${chosen === q.answer ? "var(--success)" : "var(--danger)"};">
            <strong>${chosen === q.answer ? "🎉 Benar! +10 POIN!" : `✕ Belum tepat (Kunci: ${q.answer}).`}</strong> ${q.explanation}
          </div>
          <button type="button" class="btn-emerald" id="btn-wheel-next-spin" style="align-self:flex-start;">Putar Soal Berikutnya →</button>
        ` : ""}
      </div>
    `;
    syncWheelHud();
  }

  function spinWheel() {
    if (wheelSpinning) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const remaining = D.quiz.filter(q => !state.quiz[q.id]);
    const pool = remaining.length > 0 ? remaining : D.quiz;
    const chosenQ = pool[Math.floor(Math.random() * pool.length)];
    const targetIdx = chosenQ.id - 1;
    const step = 360 / D.quiz.length;

    /* Putar roda minimal 5 putaran penuh lalu berhenti tepat di bawah jarum atas (270 deg / -90 deg) */
    const segmentCenter = (targetIdx + 0.5) * step;
    const desiredMod = (360 - segmentCenter) % 360;
    const currentMod = wheelAngle % 360;
    const delta = ((desiredMod - currentMod) + 360) % 360;
    wheelAngle += 360 * 5 + delta;

    wheelSpinning = true;
    btnSpin.disabled = true;
    wheelRotor.classList.add("is-spinning");
    if (wheelHint) wheelHint.textContent = "Roda berputar... semoga beruntung!";

    /* Rapid tick sounds decelerating */
    let ticks = 0;
    const tickLoop = () => {
      if (reduceMotion || !wheelSpinning || ticks > 18) return;
      playTickSfx();
      ticks++;
      setTimeout(tickLoop, 70 + ticks * 16);
    };
    tickLoop();

    wheelRotor.style.transform = `rotate(${wheelAngle}deg)`;

    setTimeout(() => {
      wheelSpinning = false;
      btnSpin.disabled = false;
      wheelRotor.classList.remove("is-spinning");
      playPopSfx();
      renderWheelQuestion(chosenQ.id);
      if (wheelHint) {
        wheelHint.innerHTML = remaining.length > 0
          ? `Terpilih: <strong>Soal #${chosenQ.id} (${wheelTopics[targetIdx]})</strong>!`
          : `Semua soal sudah terjawab! Kamu mendapat <strong>${computeQuizStats().correct * 10}/100 POIN</strong>.`;
      }
    }, reduceMotion ? 0 : 4300);
  }

  function openWheelModal() {
    if (!wheelModal) return;
    wheelModal.hidden = false;
    buildWheelSvg();
    syncWheelHud();
    if (activeWheelQId) renderWheelQuestion(activeWheelQId);
    playPopSfx();
  }
  function closeWheelModal() {
    if (wheelModal) wheelModal.hidden = true;
  }

  document.getElementById("btn-open-wheel")?.addEventListener("click", openWheelModal);
  document.getElementById("btn-close-wheel")?.addEventListener("click", closeWheelModal);
  document.getElementById("btn-spin-wheel")?.addEventListener("click", spinWheel);
  document.getElementById("btn-reset-wheel")?.addEventListener("click", () => {
    resetQuiz();
    activeWheelQId = null;
    syncWheelHud();
    wheelPanel.innerHTML = `
      <div class="wheel-empty-state">
        <div class="we-badge">🎯</div>
        <h3>Permainan Direset!</h3>
        <p>Putar roda kembali untuk menjawab ulang seluruh 10 soal Bab 1 dan mengumpulkan 100 POIN.</p>
        <button type="button" class="btn-gold-lg" id="btn-spin-wheel-alt">Putar Roda Sekarang →</button>
      </div>
    `;
  });
  document.getElementById("btn-wheel-to-result")?.addEventListener("click", () => {
    closeWheelModal();
    goToPage(33);
  });
  wheelModal?.addEventListener("click", (e) => {
    if (e.target === wheelModal) closeWheelModal();
    if (e.target.closest("#btn-spin-wheel-alt") || e.target.closest("#btn-wheel-next-spin")) {
      spinWheel();
    }
    const wOpt = e.target.closest("[data-wheel-qid][data-wheel-opt]");
    if (wOpt) {
      const qId = Number(wOpt.getAttribute("data-wheel-qid"));
      const opt = wOpt.getAttribute("data-wheel-opt");
      const q = D.quiz.find(x => x.id === qId);
      state.quiz[qId] = opt;
      saveState();
      syncQuizUI();
      renderWheelQuestion(qId);
      if (q && opt === q.answer) {
        playCorrectSfx();
        launchConfetti();
      } else {
        playWrongSfx();
      }
    }
  });

  /* Escape closes info & wheel modals too */
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeInfoModal();
      closeWheelModal();
    }
  });

})();
