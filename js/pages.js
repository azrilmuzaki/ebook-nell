/* =========================================================================
 * RENDERER 36 HALAMAN E-BOOK FLIPBOOK
 * "SABAR DALAM MENGHADAPI MUSIBAH DAN UJIAN"
 * ========================================================================= */

(function () {
  const D = window.EBOOK_DATA;

  /* Helper frame halaman interior */
  function wrapPage(num, headLeft, headRight, innerHtml, extraClass = "") {
    return `
      <div class="page page-paper ${extraClass}" data-page="${num}">
        <div class="page-inner">
          <div class="page-running-head">
            <span>${headLeft}</span>
            <span class="head-dot">◆</span>
            <span>${headRight}</span>
          </div>
          <div class="page-content">
            ${innerHtml}
          </div>
          <div class="page-running-foot">
            <span>Sabar dalam Menghadapi Musibah &amp; Ujian • Bab 1</span>
            <span class="page-num-badge">${num}</span>
          </div>
        </div>
      </div>
    `;
  }

  /* Helper SVG ikon untuk Gambar 1.2–1.6 */
  const obsIcons = [
    /* 1.2 Sabar dan tabah (hati tenang & perawatan) */
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M12 8v6"/><path d="M9 11h6"/></svg>`,
    /* 1.3 Berdoa dan ikhtiar (salam & usaha bersama) */
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`,
    /* 1.4 Sabar dan berdoa (munajat & cahaya) */
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/><path d="M19 3v4"/><path d="M21 5h-4"/></svg>`,
    /* 1.5 Tekun beribadah (Al-Qur'an terbuka) */
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`,
    /* 1.6 Peduli kepada orang miskin (tangan berbagi) */
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M11 12h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 14"/><path d="m7 18 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9"/><path d="m2 13 6 6"/></svg>`
  ];

  /* Helper tabel Tajwid (baris interaktif klik untuk tips bacaan) */
  function renderTajwidTable(rows, surahLabel = "Ayat") {
    return `
      <table class="ebook-table">
        <thead>
          <tr>
            <th style="width:28px;text-align:center;">No</th>
            <th style="width:142px;text-align:center;">Lafal</th>
            <th style="width:118px;">Hukum Bacaan</th>
            <th>Alasan</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map(r => `
            <tr class="tajwid-row-click" data-tajwid-lafal="${r.lafal}" data-tajwid-rule="${r.hukum}" data-tajwid-reason="${r.alasan}" data-tajwid-surah="${surahLabel}" title="Klik untuk detail cara membaca">
              <td class="td-no">${r.no}</td>
              <td class="td-ar">${r.lafal}</td>
              <td class="td-rule">${r.hukum}</td>
              <td>${r.alasan}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    `;
  }

  /* Helper tabel Mufradat 4-kolom */
  function renderMufradatTable(pairs) {
    return `
      <table class="ebook-table mufradat">
        <thead>
          <tr>
            <th style="width:27%;">Lafal</th>
            <th style="width:23%;">Arti</th>
            <th class="col-sep" style="width:27%;">Lafal</th>
            <th style="width:23%;">Arti</th>
          </tr>
        </thead>
        <tbody>
          ${pairs.map(p => `
            <tr>
              <td class="td-ar-wrap">${p[0]}</td>
              <td class="td-arti">${p[1]}</td>
              <td class="td-ar-wrap col-sep">${p[2]}</td>
              <td class="td-arti">${p[3]}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    `;
  }

  /* Helper kartu kuis di dalam halaman flipbook */
  function renderInBookQuizCard(q) {
    const isShortGrid = q.options.every(o => o.text.length <= 3);
    return `
      <div class="q-card" data-q-card="${q.id}">
        <div class="q-head">
          <span class="q-badge">${q.id}</span>
          <span>${q.prompt}</span>
        </div>
        ${q.arabicHtml ? `<div class="q-arab">${q.arabicHtml}</div>` : ""}
        ${q.tableHtml ? `
          <table class="q-mini-table">
            ${q.tableHtml.map(r => `
              <tr>
                <td style="width:20px;text-align:center;font-weight:700;">${r.no}</td>
                <td class="ar-cell" style="width:46%;">${r.lafal}</td>
                <td>${r.arti}</td>
              </tr>
            `).join("")}
          </table>
        ` : ""}
        <div class="q-question">${q.question}</div>
        <div class="q-options ${isShortGrid ? "grid-opts" : ""}">
          ${q.options.map(o => `
            <button type="button" class="q-opt" data-quiz-id="${q.id}" data-quiz-opt="${o.key}">
              <span class="opt-key">${o.key}.</span>
              <span class="${o.isArabic ? "opt-ar" : ""}">${o.text}</span>
            </button>
          `).join("")}
        </div>
      </div>
    `;
  }

  /* Generator daftar 36 halaman */
  window.renderAllPages = function () {
    const pages = [];

    /* ================= HAL 1: COVER DEPAN ================= */
    pages.push(`
      <div class="page page-cover" data-page="1" data-density="hard">
        <img class="cover-bg-img" src="assets/cover_art.jpg" alt="Ilustrasi kubah islami emerald dan emas" />
        <div class="cover-scrim"></div>
        <div class="cover-inner">
          <div class="cover-top-badge">◆ E-Book Digital Interaktif • Bab 1 ◆</div>

          <div class="cover-title-block">
            <div class="cover-kicker">Kajian Pendidikan Agama Islam</div>
            <h2 class="cover-title">SABAR DALAM<br/>MENGHADAPI<br/>MUSIBAH &amp; UJIAN</h2>
            <div class="cover-divider"></div>
            <p class="cover-subtitle">Berdasarkan QS. Al-Baqarah/2: 155–156, QS. Ibrahim/14: 9,<br/>Hadis Terkait, Tafsir, Nilai Karakter, dan Evaluasi Interaktif</p>
            <button type="button" class="cover-start-btn" data-jump-page="3" data-interactive>
              <span>Mulai Membaca</span>
              <span>→</span>
            </button>
          </div>

          <div style="width:100%;display:flex;flex-direction:column;align-items:center;">
            <div class="cover-identity">
              <div class="id-label">Disusun Oleh</div>
              <div class="id-name">${D.meta.author}</div>
              <div class="id-meta">NIM: ${D.meta.nim} &nbsp;|&nbsp; Kelas: ${D.meta.className}</div>
            </div>
            <p class="cover-source">Sumber Materi: Buku PAI &amp; Budi Pekerti Kelas XII • Kemendikbudristek RI, 2022 (Bab 1)</p>
          </div>
        </div>
      </div>
    `);

    /* ================= HAL 2: IDENTITAS & PENGANTAR ================= */
    pages.push(wrapPage(2, "Halaman Pembuka", "Identitas & Pengantar", `
      <span class="sec-tag gold">Sampul Dalam</span>
      <h2 class="sec-title sm">Identitas &amp; Kata Pengantar</h2>
      <div class="card-emerald owner-profile-card">
        <figure class="owner-portrait-wrap">
          <img class="owner-portrait" src="assets/owner_portrait.jpeg" alt="${D.meta.author}, pemilik dan penyusun e-book" width="92" height="134" />
          <figcaption>Pemilik E-Book</figcaption>
        </figure>
        <dl class="identity-grid">
          <dt>Judul E-Book</dt><dd>${D.meta.title}</dd>
          <dt>Nama Pembuat</dt><dd>${D.meta.author}</dd>
          <dt>NIM</dt><dd>${D.meta.nim}</dd>
          <dt>Kelas</dt><dd>${D.meta.className}</dd>
          <dt>Cakupan</dt><dd>Eksklusif 1 Bab (${D.meta.sourceChapter})</dd>
          <dt>Sumber PDF</dt><dd>${D.meta.sourceTitle} — ${D.meta.sourceAuthors} (${D.meta.sourcePublisher}, ISBN ${D.meta.sourceIsbn})</dd>
        </dl>
      </div>

      <h3 class="subhead" style="margin-top:2px;font-size:14.5px;">Kata Pengantar</h3>
      <p class="body-p compact" style="font-size:10.1px;line-height:1.45;">
        <em>Assalamu’alaikum warahmatullahi wabarakatuh.</em> Puji syukur ke hadirat Allah Swt. atas segala rahmat dan karunia-Nya sehingga e-book digital interaktif berjudul <strong>“Sabar dalam Menghadapi Musibah dan Ujian”</strong> ini dapat disusun dengan baik. E-book ini dirancang khusus bagi mahasiswa sebagai media belajar modern yang runtut, akurat, dan mudah dipahami.
      </p>
      <p class="body-p compact" style="font-size:10.1px;line-height:1.45;">
        Seluruh isi e-book ini secara eksklusif bersumber dari <strong>Bab 1</strong> buku <em>Pendidikan Agama Islam dan Budi Pekerti untuk SMA/SMK/MA Kelas XII</em> (hal. 1–38), tanpa memasukkan materi dari bab lain. Ayat Al-Qur’an, tajwid, mufradat, asbabun nuzul, tafsir, hadis, serta nilai karakter dipertahankan sesuai rujukan sumber.
      </p>

      <div class="card-gold" style="padding:8px 11px;">
        <div style="font-size:9px;font-weight:700;color:var(--gold-600);text-transform:uppercase;letter-spacing:0.1em;margin-bottom:3px;">Panduan Penggunaan Flipbook</div>
        <ul style="padding-left:15px;font-size:9.6px;line-height:1.42;color:var(--ink-700);">
          <li>Geser tepi halaman atau tekan tombol <strong>Sebelumnya / Berikutnya</strong> (serta panah keyboard ← →).</li>
          <li>Gunakan <strong>Daftar Isi</strong> pada bilah atas untuk melompat langsung ke subbagian materi.</li>
          <li>Atur ukuran baca dengan fitur <strong>Zoom In / Out</strong> dan mode <strong>Fullscreen</strong> agar lebih nyaman.</li>
          <li>Jawab <strong>Penilaian Sikap</strong> (hal. 29), tulis <strong>Refleksi</strong> (hal. 28), dan kerjakan <strong>Kuis Interaktif</strong> (hal. 30–33 atau tombol <em>Kuis</em> di atas) untuk memperoleh skor otomatis.</li>
        </ul>
      </div>

      <p class="body-p compact" style="margin-top:auto;text-align:right;font-style:italic;color:var(--emerald-900);font-size:9.9px;line-height:1.38;">
        Semoga bermanfaat dan menguatkan ketabahan kita dalam setiap ujian kehidupan.<br/>
        <strong>— ${D.meta.author}</strong>
      </p>
    `));

    /* ================= HAL 3: DAFTAR ISI INTERAKTIF & MENU HUB ================= */
    pages.push(wrapPage(3, "Navigasi", "Daftar Isi Interaktif", `
      <div class="hub-grid">
        <button type="button" class="hub-card" data-jump-page="4" data-interactive>
          <span class="hub-ico">🎯</span><span>Tujuan</span>
        </button>
        <button type="button" class="hub-card" data-jump-page="9" data-interactive>
          <span class="hub-ico">📖</span><span>Ayat</span>
        </button>
        <button type="button" class="hub-card" data-jump-page="19" data-interactive>
          <span class="hub-ico">🕌</span><span>Tafsir</span>
        </button>
        <button type="button" class="hub-card gold" data-open-wheel-modal data-interactive>
          <span class="hub-ico">🎡</span><span>Kuis Roda</span>
        </button>
      </div>
      <div style="display:flex;flex-direction:column;gap:1.5px;">
        ${D.toc.map(g => `
          <div class="toc-group">
            <div class="toc-group-title">${g.group}</div>
            ${g.items.map(it => `
              <button type="button" class="toc-item" data-jump-page="${it.page}" style="padding:1px 5px;font-size:8.7px;line-height:1.17;">
                <span>${it.label}</span>
                <span class="toc-dots"></span>
                <span class="toc-pg">${it.page}</span>
              </button>
            `).join("")}
          </div>
        `).join("")}
      </div>
      <div class="card-emerald" style="margin-top:auto;padding:4px 9px;font-size:8.4px;line-height:1.28;">
        <strong>Catatan Cakupan:</strong> Eksklusif <em>Bab 1: Sabar dalam Menghadapi Musibah &amp; Ujian</em> (PDF hal. 23–60 / buku hal. 1–38).
      </div>
    `));

    /* ================= HAL 4: A. TUJUAN PEMBELAJARAN ================= */
    pages.push(wrapPage(4, "Bagian A", "Tujuan Pembelajaran", `
      <span class="sec-tag">A. Tujuan Pembelajaran</span>
      <h2 class="sec-title">Capaian yang Diharapkan</h2>
      <p class="sec-lead">Setelah mempelajari materi bab ini, pembaca diharapkan mampu mencapai enam tujuan pembelajaran berikut:</p>
      <div class="obj-list" style="margin-top:4px;">
        ${D.objectives.map((t, i) => `
          <div class="obj-card">
            <div class="obj-num">${i + 1}</div>
            <p>${t}</p>
          </div>
        `).join("")}
      </div>
      <div class="card-gold" style="margin-top:auto;text-align:center;padding:12px 14px;">
        <div class="arab-inline" style="font-size:21px;display:block;margin-bottom:2px;color:var(--emerald-900);">وَبَشِّرِ الصّٰبِرِيْنَ</div>
        <p style="font-size:10.3px;font-style:italic;color:var(--ink-700);">“Dan sampaikanlah kabar gembira kepada orang-orang yang sabar.”</p>
        <span style="font-size:9px;font-weight:700;color:var(--gold-600);letter-spacing:0.08em;">QS. AL-BAQARAH/2: 155</span>
      </div>
    `));

    /* ================= HAL 5: B. TADABUR ================= */
    pages.push(wrapPage(5, "Bagian B", "Tadabur", `
      <span class="sec-tag">B. Tadabur</span>
      <h2 class="sec-title">Memahami Musibah, Ujian &amp; Tawakal</h2>
      <p class="body-p">
        Kalian mungkin sering mendengar dan membaca kata <strong>musibah</strong>. Kata musibah berasal dari Bahasa Arab <em>ashaaba, yushiibu, mushiibatan</em> yang berarti segala yang menimpa pada sesuatu baik berupa kesenangan maupun kesusahan. Namun, umumnya dipahami musibah selalu identik dengan kesusahan. Padahal, kesenangan yang dirasakan pada hakikatnya musibah juga. Dengan musibah, Allah Swt. hendak menguji siapa yang paling baik amalnya.
      </p>
      <p class="body-p">
        <strong>Ujian</strong> dalam bahasa Arab disebut <em>Balaa’</em>. Dalam istilah kehidupan, <em>balaa’</em> dapat diartikan cobaan yang diberikan kepada hamba-Nya untuk mengujinya atau mengetahui kualitas manusia itu sendiri. Orang yang mendapat ujian atau cobaan diharapkan bersikap <strong>sabar</strong> dalam menjalani apa yang sedang menimpa dirinya. Sabar berarti menahan diri dalam melaksanakan sesuatu dan meninggalkan sesuatu.
      </p>
      <p class="body-p">
        Adapun <strong>Tawakal</strong> berasal dari bahasa Arab dengan kata dasarnya <em>wakl</em> yang berarti menyerahkan, membiarkan, serta merasa cukup (pekerjaan itu dikerjakan oleh seorang wakil). Menurut <strong>Quraish Shihab</strong> dalam <em>Tafsir Al-Mishbah</em>, tawakal adalah berusaha dengan sungguh-sungguh sejauh batas kemampuan manusiawi untuk mewujudkan sesuatu yang diinginkan, dibarengi berserah diri kepada Allah Swt. atas apa yang telah diusahakan. Tawakal bukan berarti penyerahan mutlak nasib kepada Allah Swt. semata, melainkan harus didahului dengan usaha manusiawi sesuai batas kemampuannya.
      </p>

      <!-- 3D Interactive Flip Cards: Klik untuk Membalik! -->
      <div style="margin-top:auto;">
        <div style="font-size:8.8px;font-weight:700;text-transform:uppercase;letter-spacing:0.12em;color:var(--gold-600);text-align:center;margin-bottom:5px;">✦ Klik Kartu 3D untuk Membalik &amp; Membuka Makna ✦</div>
        <div class="flip-cards-row">
          <button type="button" class="flip-card" data-interactive aria-label="Balik kartu Musibah">
            <div class="flip-card-inner">
              <div class="flip-face flip-front">
                <span class="ff-ar">مُصِيْبَةٌ</span>
                <span class="ff-title">MUSIBAH</span>
                <span class="ff-tap">Klik Balik</span>
              </div>
              <div class="flip-face flip-back">
                <strong>Akar Kata</strong>
                <p><em>Ashaaba – yushiibu – mushiibatan</em>. Segala yang menimpa manusia, baik kesenangan maupun kesusahan, untuk menguji siapa yang paling baik amalnya.</p>
              </div>
            </div>
          </button>

          <button type="button" class="flip-card" data-interactive aria-label="Balik kartu Balaa'">
            <div class="flip-card-inner">
              <div class="flip-face flip-front gold-theme">
                <span class="ff-ar">بَلَاءٌ</span>
                <span class="ff-title">BALAA’ (UJIAN)</span>
                <span class="ff-tap">Klik Balik</span>
              </div>
              <div class="flip-face flip-back">
                <strong>Makna Ujian</strong>
                <p>Cobaan dari Allah Swt. untuk mengetahui kualitas manusia. Sikap utama menghadapi ujian adalah <em>sabar</em>: menahan diri dalam taat &amp; menjauhi larangan.</p>
              </div>
            </div>
          </button>

          <button type="button" class="flip-card" data-interactive aria-label="Balik kartu Tawakal">
            <div class="flip-card-inner">
              <div class="flip-face flip-front">
                <span class="ff-ar">تَوَكُّلٌ</span>
                <span class="ff-title">TAWAKAL</span>
                <span class="ff-tap">Klik Balik</span>
              </div>
              <div class="flip-face flip-back">
                <strong>Menurut Quraish Shihab</strong>
                <p>Berusaha sungguh-sungguh sejauh batas kemampuan manusiawi, dibarengi berserah diri kepada Allah Swt. atas hasil usaha tersebut.</p>
              </div>
            </div>
          </button>
        </div>
      </div>
    `));

    /* ================= HAL 6: C. INFOGRAFIS & PETA KONSEP ================= */
    pages.push(wrapPage(6, "Bagian C", "Infografis & Peta Konsep", `
      <span class="sec-tag">C. Infografis</span>
      <h2 class="sec-title">Peta Konsep Pembelajaran</h2>
      <p class="sec-lead">Alur kajian Bab 1 dari pemahaman teks Al-Qur’an menuju pembentukan karakter tabah, sabar, dan tawakal.</p>

      <div class="card" style="padding:12px 10px;background:#fdfcf8;margin:4px 0;">
        <svg viewBox="0 0 460 365" style="width:100%;height:auto;display:block;">
          <defs>
            <marker id="arrE" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,0 L7,3.5 L0,7 Z" fill="#0B4F3E"/></marker>
          </defs>
          <!-- Garis konektor utama -->
          <path d="M122 175 L146 175 M146 46 L146 310" stroke="#0B4F3E" stroke-width="1.6" fill="none"/>
          <line x1="146" y1="46" x2="164" y2="46" stroke="#0B4F3E" stroke-width="1.5" marker-end="url(#arrE)"/>
          <line x1="146" y1="134" x2="164" y2="134" stroke="#0B4F3E" stroke-width="1.5" marker-end="url(#arrE)"/>
          <line x1="146" y1="222" x2="164" y2="222" stroke="#0B4F3E" stroke-width="1.5" marker-end="url(#arrE)"/>
          <line x1="146" y1="310" x2="164" y2="310" stroke="#0B4F3E" stroke-width="1.5" marker-end="url(#arrE)"/>

          <!-- Konektor ke Berpikir Kritis -->
          <path d="M308 46 Q388 46 388 142" stroke="#C59B4E" stroke-width="1.6" fill="none" marker-end="url(#arrE)"/>
          <path d="M308 134 L328 134 L328 175 L344 175" stroke="#0B4F3E" stroke-width="1.4" fill="none" marker-end="url(#arrE)"/>
          <path d="M308 222 L328 222 L328 175" stroke="#0B4F3E" stroke-width="1.4" fill="none"/>
          <path d="M308 310 L328 310 L328 190" stroke="#0B4F3E" stroke-width="1.4" fill="none"/>
          <line x1="388" y1="208" x2="388" y2="270" stroke="#0B4F3E" stroke-width="1.6" marker-end="url(#arrE)"/>

          <!-- Node Sumber Ayat -->
          <rect x="6" y="130" width="116" height="92" rx="12" fill="#0B4F3E" stroke="#C59B4E" stroke-width="1.8"/>
          <text x="64" y="158" text-anchor="middle" font-family="Cormorant Garamond" font-size="13.5" font-weight="700" fill="#ebd8ae">Q.S. al-Baqarah/2:</text>
          <text x="64" y="175" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="11" font-weight="700" fill="#FFFFFF">155–156</text>
          <line x1="28" y1="184" x2="100" y2="184" stroke="#C59B4E" stroke-width="0.9"/>
          <text x="64" y="201" text-anchor="middle" font-family="Cormorant Garamond" font-size="13" font-weight="700" fill="#ebd8ae">Q.S. Ibrahim/14: 9</text>

          <!-- 4 Node Kajian -->
          <rect x="166" y="14" width="142" height="64" rx="10" fill="#e7f1ed" stroke="#0B4F3E" stroke-width="1.2"/>
          <text x="237" y="42" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="10.2" font-weight="700" fill="#083a2e">Membaca, Paham</text>
          <text x="237" y="57" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="10" fill="#2f3f39">Arti Kata &amp; Tajwid</text>

          <rect x="166" y="102" width="142" height="64" rx="10" fill="#f6eed9" stroke="#a67d33" stroke-width="1.2"/>
          <text x="237" y="130" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="10.2" font-weight="700" fill="#083a2e">Isi Kandungan &amp;</text>
          <text x="237" y="145" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="10" fill="#2f3f39">Asbabun Nuzul</text>

          <rect x="166" y="190" width="142" height="64" rx="10" fill="#e7f1ed" stroke="#0B4F3E" stroke-width="1.2"/>
          <text x="237" y="218" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="10.2" font-weight="700" fill="#083a2e">Hakikat Sabar dalam</text>
          <text x="237" y="233" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="10" fill="#2f3f39">Musibah dan Ujian</text>

          <rect x="166" y="278" width="142" height="64" rx="10" fill="#f6eed9" stroke="#a67d33" stroke-width="1.2"/>
          <text x="237" y="306" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="10.2" font-weight="700" fill="#083a2e">Makna Ayat Sejarah</text>
          <text x="237" y="321" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="10" fill="#2f3f39">Kaum Terdahulu</text>

          <!-- Berpikir Kritis -->
          <ellipse cx="388" cy="175" rx="54" ry="32" fill="#e7f1ed" stroke="#0B4F3E" stroke-width="1.6"/>
          <text x="388" y="172" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="10.5" font-weight="700" fill="#0B4F3E">Berpikir</text>
          <text x="388" y="186" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="10.5" font-weight="700" fill="#0B4F3E">Kritis</text>

          <!-- Hasil: Tabah, Sabar, Tawakal -->
          <ellipse cx="388" cy="306" rx="60" ry="36" fill="#0B4F3E" stroke="#C59B4E" stroke-width="2"/>
          <text x="388" y="301" text-anchor="middle" font-family="Cormorant Garamond" font-size="13" font-weight="700" fill="#ebd8ae">Tabah, Sabar</text>
          <text x="388" y="318" text-anchor="middle" font-family="Cormorant Garamond" font-size="13" font-weight="700" fill="#FFFFFF">dan Tawakal</text>
        </svg>
      </div>

      <div class="activity-box">
        <div class="act-title">◆ Aktivitas 1.1</div>
        <ol>
          <li>Bacalah dan renungkan kisah inspiratif pada halaman berikutnya untuk mengawali pembelajaran!</li>
          <li>Amati ilustrasi pada halaman 8, kemudian jelaskan makna yang dikandungnya terkait dengan tema pelajaran!</li>
        </ol>
      </div>
    `));

    /* ================= HAL 7: D. KISAH INSPIRATIF ================= */
    pages.push(wrapPage(7, "Bagian D", "Kisah Inspiratif", `
      <span class="sec-tag gold">D. Kisah Inspiratif</span>
      <h2 class="sec-title sm">Kisah Seorang Siswi Belajar Daring</h2>
      <div class="story-img-wrap">
        <img src="assets/kisah_inspiratif.jpg" alt="Ilustrasi siswi muslimah belajar daring dengan tenang dan penuh semangat" />
      </div>
      <p class="body-p compact">
        Hampir satu setengah tahun lebih mayoritas siswa belajar secara daring. Tidak terkecuali si <strong>Fulanah</strong> yang duduk di bangku kelas XI salah satu SMK favorit di kotanya. Ia putri dari pasangan keluarga yang kurang mampu, namun semangatnya yang luar biasa membuatnya mampu membagi waktu antara tugas sekolah secara daring dan membantu pekerjaan rumah. Ia tidak pernah mengeluh dengan keadaan yang dialami; justru keadaan tersebut memantik semangat menggebu untuk membahagiakan kedua orang tuanya.
      </p>
      <p class="body-p compact">
        Sebagai anak perempuan dari tiga bersaudara, ia sangat menyayangi adiknya yang masih balita. Di samping aktif sebagai anggota pramuka Bantara di sekolahnya, ia juga aktif dalam kegiatan sosial remaja kampung halamannya. Sikapnya menumbuhkan simpati dari para guru, dan <em>alhamdulillah</em> prestasinya di kelas termasuk siswi yang menonjol.
      </p>
      <p class="body-p compact">
        Di rumah ia membagi waktu antara belajar daring menggunakan ponsel sederhana di pagi hari, menyelesaikan tugas asinkronus tepat waktu, membantu pekerjaan rumah, dan mengasuh adiknya. Orang tuanya bekerja di rumah makan yang terdampak pandemi sehingga memengaruhi ketersediaan kuota internet. Ketika pembelajaran berangsur tatap muka meski terbatas, ia sangat bersyukur karena dapat kembali bertemu teman dan guru serta menghemat biaya pulsa.
      </p>
      <div class="card-emerald" style="margin-top:auto;font-size:9.8px;line-height:1.4;">
        <strong>Hikmah:</strong> Keterbatasan ekonomi dan situasi sulit bukan penghalang untuk berprestasi apabila dihadapi dengan kesabaran, rasa syukur, dan kerja keras.
      </div>
    `));

    /* ================= HAL 8: OBSERVASI VISUAL (GAMBAR 1.2–1.6) ================= */
    pages.push(wrapPage(8, "Aktivitas 1.1", "Observasi Visual", `
      <span class="sec-tag">Observasi &amp; Refleksi Visual</span>
      <h2 class="sec-title sm">Amati &amp; Maknai Sikap Kesabaran</h2>
      <p class="sec-lead">Representasi visual tema Gambar 1.2–1.6 pada sumber bab. Jelaskan makna tersirat yang terkandung dalam masing-masing sikap berikut:</p>

      <div class="obs-grid" style="margin-top:4px;">
        ${D.observations.map((o, idx) => {
          const photos = [
            { src: "patient_care.jpg", alt: "Keluarga mendampingi pasien yang sedang menjalani perawatan", credit: "Foto: RDNE Stock project / Pexels" },
            { src: "masked_greeting.jpg", alt: "Dua perempuan memakai masker saling menyapa dengan aman", credit: "Foto: Gustavo Fring / Pexels" },
            { src: "prayer_woman.jpg", alt: "Seseorang berdoa dengan kedua tangan terangkat", credit: "Foto: SERHAT TUG / Pexels" },
            { src: "quran_reader.jpg", alt: "Muslimah membaca Al-Quran di masjid", credit: "Foto: Dwi Setyo / Pexels" },
            { src: "community_cleanup.jpg", alt: "Relawan bergotong royong membersihkan puing setelah bencana", credit: "Foto: Ludwig Kwan / Pexels" }
          ];
          const photo = photos[idx];
          return `
            <div class="obs-card obs-hotspot ${idx === 4 ? "span-2" : ""}" data-obs-idx="${idx}" data-interactive role="button" tabindex="0" title="Klik untuk membuka refleksi mendalam">
              <span class="obs-tap-badge">+</span>
              ${photo ? `<img class="obs-photo ${idx <= 1 ? "obs-photo-scene" : ""} ${idx === 4 ? "obs-photo-wide" : ""}" src="assets/${photo.src}" alt="${photo.alt}" />` : `<div class="obs-icon">${obsIcons[idx]}</div>`}
              <div>
                <div class="obs-code">${o.code}</div>
                <div class="obs-title">${o.title}</div>
                <p class="obs-desc">${o.desc}</p>
                ${photo ? `<span class="photo-credit">${photo.credit}</span>` : ""}
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `));

    /* ================= HAL 27: F. PENERAPAN KARAKTER ================= */
    pages.push(wrapPage(27, "Bagian F", "Penerapan Karakter", `
      <span class="sec-tag">F. Penerapan Karakter</span>
      <h2 class="sec-title sm">Nilai Karakter Pelajar Pancasila</h2>
      <p class="sec-lead" style="font-size:10.1px;">Profil Pelajar Pancasila: <strong>Religius, Kebhinekaan Global, Bergotong Royong, Mandiri, Bernalar Kritis, Kreatif.</strong></p>

      <table class="ebook-table" style="font-size:9.3px;margin-top:2px;">
        <thead>
          <tr>
            <th style="width:26px;text-align:center;">No</th>
            <th>Butir Sikap &amp; Teladan Sehari-hari</th>
            <th style="width:118px;text-align:center;">Nilai Karakter</th>
          </tr>
        </thead>
        <tbody>
          ${D.characters.map(c => `
            <tr>
              <td class="td-no">${c.no}</td>
              <td style="line-height:1.42;padding:7px 8px;">${c.story}</td>
              <td style="text-align:center;padding:7px 6px;"><span class="value-pill">${c.value}</span></td>
            </tr>
          `).join("")}
        </tbody>
      </table>

      <div class="card-emerald" style="margin-top:auto;font-size:9.7px;line-height:1.42;">
        <div class="character-relevance">
          <img src="assets/student_study.jpg" alt="Mahasiswi tekun belajar dengan buku" />
          <p><strong>Relevansi bagi Mahasiswa:</strong> Nilai kesabaran terwujud dalam ketangguhan akademik, disiplin menjaga ibadah, nalar kritis mencari solusi, kemandirian menghadapi kendala, serta semangat gotong royong membantu sesama.</p>
        </div>
        <div class="visual-photo-credit">Foto: Soc Nang Dong / Pexels</div>
      </div>
    `));

    /* ================= HAL 28: G. REFLEKSI & H. RANGKUMAN ================= */
    pages.push(wrapPage(28, "Bagian G & H", "Refleksi & Rangkuman", `
      <span class="sec-tag gold">G. Refleksi</span>
      <h2 class="sec-title sm">Refleksi Diri &amp; Rangkuman Bab 1</h2>
      <div class="reflection-intro">
        <img src="assets/hope_sunrise.jpg" alt="Matahari terbit di padang berkabut, ilustrasi harapan dan ketenangan" />
        <p class="body-p compact" style="font-size:10px;">
        Kesusahan dari bencana akan terasa ringan apabila kita menyadari bahwa Allah Swt. sedang menguji hamba-Nya dan mengarahkan kita kepada pilihan terbaik. Tuliskan refleksimu (tersimpan otomatis di perangkatmu):
        </p>
        <div class="visual-photo-credit">Foto: Joachim Schnurle / Pexels</div>
      </div>

      <div class="card" style="padding:8px 10px;background:#fdfbf6;">
        <label class="refl-label" for="refl-1">1) Tuliskan minimal 3 musibah yang dialami bangsa Indonesia saat ini:</label>
        <textarea id="refl-1" class="refl-textarea" rows="2" placeholder="Contoh: banjir di musim hujan, tanah longsor, dampak ekonomi..."></textarea>
        <label class="refl-label" for="refl-2">2) Solusi apa yang kamu tawarkan untuk mengatasi musibah tersebut?</label>
        <textarea id="refl-2" class="refl-textarea" rows="2" placeholder="Tuliskan solusi konkret disertai sikap sabar, ikhtiar, dan gotong royong..."></textarea>
      </div>

      <span class="sec-tag" style="margin-top:6px;">H. Rangkuman</span>
      <div class="card-emerald" style="padding:10px 13px;display:flex;flex-direction:column;gap:6px;margin-top:2px;">
        <div style="font-size:10px;line-height:1.44;">
          <strong>1) Sabar</strong> artinya menahan diri dalam mengerjakan sesuatu dan meninggalkan sesuatu. Sabar dibagi tiga bagian:
          <ul style="padding-left:18px;margin-top:2px;">
            <li>Sabar dalam mengerjakan ketaatan kepada Allah Swt.</li>
            <li>Sabar dalam meninggalkan kemaksiatan.</li>
            <li>Sabar dalam menerima takdir Allah Swt.</li>
          </ul>
        </div>
        <div style="font-size:10px;line-height:1.44;">
          <strong>2) Musibah</strong> adalah kejadian apa saja yang menimpa manusia yang tidak dikehendaki, antara lain sakit, wabah penyakit, rugi berusaha, kehilangan barang, meninggal dunia, dan bencana alam.
        </div>
        <div style="font-size:10px;line-height:1.44;">
          <strong>3) Tawakal</strong> artinya menyandarkan diri hanya kepada Allah Swt. tatkala menghadapi musibah, teguh hati disertai jiwa tenang serta berusaha semaksimal mungkin sehingga tidak sedih atau kecewa terhadap keputusan-Nya.
        </div>
      </div>
    `));

    /* ================= HAL 29: I.1 PENILAIAN SIKAP INTERAKTIF ================= */
    pages.push(wrapPage(29, "I.1 Penilaian Sikap", "Checklist Interaktif", `
      <span class="sec-tag">I. Penilaian • 1. Penilaian Sikap</span>
      <h2 class="sec-title sm">Refleksi Sikap Kesabaran</h2>
      <p class="sec-lead" style="font-size:9.8px;">Pilih tanda pada kolom yang sesuai: <strong>SS</strong> (Sangat Setuju), <strong>S</strong> (Setuju), <strong>TS</strong> (Tidak Setuju), <strong>STS</strong> (Sangat Tidak Setuju).</p>

      <table class="ebook-table att-table" style="font-size:8.9px;">
        <thead>
          <tr>
            <th style="width:22px;text-align:center;">No</th>
            <th>Pernyataan</th>
            <th class="col-opt">SS</th>
            <th class="col-opt">S</th>
            <th class="col-opt">TS</th>
            <th class="col-opt">STS</th>
          </tr>
        </thead>
        <tbody>
          ${D.attitudes.map((stmt, idx) => `
            <tr>
              <td class="td-no">${idx + 1}</td>
              <td style="line-height:1.34;padding:5px 6px;">${stmt}</td>
              ${["SS","S","TS","STS"].map(opt => `
                <td class="col-opt">
                  <input type="radio" class="att-radio" name="att-${idx}" value="${opt}" data-att-idx="${idx}" aria-label="Pernyataan ${idx+1} ${opt}" />
                </td>
              `).join("")}
            </tr>
          `).join("")}
        </tbody>
      </table>

      <div class="att-status" style="margin-top:auto;">
        <span id="att-summary">Terisi: 0 dari 6 pernyataan</span>
        <button type="button" class="btn-outline" id="btn-reset-att" style="padding:3px 9px;font-size:9.5px;">Reset</button>
      </div>
    `));

    /* ================= HAL 30: KUIS SOAL 1–3 ================= */
    pages.push(wrapPage(30, "I.2.a Penilaian Pengetahuan", "Kuis Interaktif (Soal 1–3)", `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
        <span class="sec-tag gold">Kuis Interaktif • 1/3</span>
        <button type="button" class="btn-emerald" data-open-quiz-modal style="padding:4px 9px;font-size:9.2px;">Buka Mode Kuis Penuh</button>
      </div>
      <div class="quiz-page-list" tabindex="0" aria-label="Soal kuis 1 sampai 3, gulir untuk melihat seluruh soal">
        ${D.quiz.slice(0, 3).map(renderInBookQuizCard).join("")}
      </div>
    `));

    /* ================= HAL 31: KUIS SOAL 4–6 ================= */
    pages.push(wrapPage(31, "I.2.a Penilaian Pengetahuan", "Kuis Interaktif (Soal 4–6)", `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
        <span class="sec-tag gold">Kuis Interaktif • 2/3</span>
        <button type="button" class="btn-emerald" data-open-quiz-modal style="padding:4px 9px;font-size:9.2px;">Buka Mode Kuis Penuh</button>
      </div>
      <div class="quiz-page-list" tabindex="0" aria-label="Soal kuis 4 sampai 6, gulir untuk melihat seluruh soal">
        ${D.quiz.slice(3, 6).map(renderInBookQuizCard).join("")}
      </div>
    `));

    /* ================= HAL 32: KUIS SOAL 7–10 ================= */
    pages.push(wrapPage(32, "I.2.a Penilaian Pengetahuan", "Kuis Interaktif (Soal 7–10)", `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:-2px;">
        <span class="sec-tag gold">Kuis Interaktif • 3/3</span>
        <button type="button" class="btn-emerald" data-open-quiz-modal style="padding:3px 9px;font-size:8.8px;">Buka Mode Kuis Penuh</button>
      </div>
      <div class="quiz-page-list" tabindex="0" aria-label="Soal kuis 7 sampai 10, gulir untuk melihat seluruh soal">
        ${D.quiz.slice(6, 10).map(q => {
          const optCls = q.options.every(o => o.text.length <= 3) ? "grid-opts" : "grid-2";
          return `
            <div class="q-card" data-q-card="${q.id}" style="padding:5.5px 7.5px;gap:2.5px;">
              <div class="q-head" style="font-size:8.5px;line-height:1.25;">
                <span class="q-badge" style="min-width:16px;height:16px;font-size:8.5px;">${q.id}</span>
                <span>${q.prompt}</span>
              </div>
              ${q.arabicHtml ? `<div class="q-arab" style="font-size:13.5px;line-height:1.65;padding:2px 6px;">${q.arabicHtml}</div>` : ""}
              ${q.tableHtml ? `
                <div class="q-mini-grid">
                  ${q.tableHtml.map((r, i) => `
                    <div class="q-mini-chip ${i === 4 ? "span-2" : ""}">
                      <span class="c-no">${r.no}</span>
                      <span class="c-ar">${r.lafal}</span>
                      <span class="c-tx">${r.arti}</span>
                    </div>
                  `).join("")}
                </div>
              ` : ""}
              <div class="q-question" style="font-size:8.4px;">${q.question}</div>
              <div class="q-options ${optCls}" style="gap:2.5px 4px;">
                ${q.options.map(o => `
                  <button type="button" class="q-opt" data-quiz-id="${q.id}" data-quiz-opt="${o.key}" style="padding:2.5px 5.5px;font-size:8.2px;line-height:1.18;">
                    <span class="opt-key">${o.key}.</span>
                    <span>${o.text}</span>
                  </button>
                `).join("")}
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `));

    /* ================= HAL 33: HASIL SKOR OTOMATIS ================= */
    pages.push(wrapPage(33, "Evaluasi Interaktif", "Skor Otomatis Kuis", `
      <span class="sec-tag gold">Hasil Evaluasi Otomatis</span>
      <h2 class="sec-title sm">Rekap Nilai Kuis Bab 1</h2>
      <div class="score-hero" id="book-score-hero">
        <div style="font-size:9.5px;letter-spacing:0.15em;text-transform:uppercase;color:var(--gold-400);font-weight:600;">Nilai Akhir Anda</div>
        <div class="score-big" id="book-score-val">0</div>
        <div class="score-sub" id="book-score-msg">Silakan jawab 10 soal kuis pada halaman 30–32 atau melalui tombol Mode Kuis Penuh.</div>
        <div class="score-stats">
          <div class="stat-box"><strong id="stat-answered">0/10</strong>Terjawab</div>
          <div class="stat-box"><strong id="stat-correct">0</strong>Benar</div>
          <div class="stat-box"><strong id="stat-wrong">0</strong>Salah</div>
        </div>
      </div>

      <div class="btn-row" style="justify-content:center;">
        <button type="button" class="btn-emerald" data-open-wheel-modal data-interactive>🎡 Main Kuis Roda</button>
        <button type="button" class="btn-outline" data-open-quiz-modal data-interactive>Mode Kuis Daftar</button>
        <button type="button" class="btn-outline" id="btn-book-reset-quiz">Ulangi</button>
      </div>

      <div class="subhead" style="font-size:13.5px;margin-top:2px;">Ringkasan Jawaban &amp; Kunci (1–10)</div>
      <div class="review-grid" id="book-review-grid"></div>
    `));

    /* ================= HAL 34: I.2.b URAIAN & I.3 PORTOFOLIO ================= */
    pages.push(wrapPage(34, "Bagian I.2.b & I.3", "Uraian & Portofolio", `
      <span class="sec-tag">I.2.b Soal Uraian</span>
      <h2 class="sec-title sm">Latihan Uraian &amp; Portofolio</h2>
      <div class="card" style="padding:9px 12px;display:flex;flex-direction:column;gap:6px;">
        ${D.essays.map(e => `
          <div style="font-size:9.6px;line-height:1.4;border-bottom:1px dashed #e7e0ce;padding-bottom:5px;">
            <strong style="color:var(--emerald-900);">${e.no}.</strong> ${e.text}
            ${e.arabic ? `<div class="hadith-ar" style="text-align:center;font-size:15.5px;line-height:1.88;margin-top:3px;padding:4px 8px;">${e.arabic}</div>` : ""}
          </div>
        `).join("")}
      </div>

      <span class="sec-tag gold" style="margin-top:4px;">I.3 Penilaian Keterampilan • Lembar Portofolio</span>
      <div class="card-emerald" style="padding:9px 12px;">
        <ol style="padding-left:16px;font-size:9.4px;line-height:1.42;display:flex;flex-direction:column;gap:4px;">
          ${D.portfolios.map(p => `<li>${p}</li>`).join("")}
        </ol>
      </div>
    `));

    /* ================= HAL 35: PENGAYAAN & SUMBER RUJUKAN ================= */
    pages.push(wrapPage(35, "Penutup Materi", "Pengayaan & Sumber", `
      <span class="sec-tag">F. Pengayaan</span>
      <h2 class="sec-title sm">Rujukan Pendalaman Materi</h2>
      <p class="sec-lead">Setelah menguasai materi Bab 1 ini, disarankan memperdalam wawasan melalui buku-buku rujukan berikut (sesuai PDF hal. 38):</p>

      <div style="display:flex;flex-direction:column;gap:8px;margin-top:2px;">
        ${D.enrichment.map((b, i) => `
          <div class="obj-card" style="padding:10px 12px;">
            <div class="obj-num" style="width:24px;height:24px;font-size:12px;">${i + 1}</div>
            <div>
              <strong style="font-size:11px;color:var(--emerald-900);display:block;">${b.title}</strong>
              <span style="font-size:9.8px;color:var(--ink-500);">${b.author}</span>
            </div>
          </div>
        `).join("")}
      </div>

      <div class="card-gold" style="margin-top:auto;padding:12px 14px;">
        <div style="font-size:9.4px;font-weight:700;color:var(--gold-600);text-transform:uppercase;letter-spacing:0.12em;margin-bottom:4px;">Sumber Utama E-Book</div>
        <p style="font-size:10.3px;line-height:1.5;color:var(--ink-700);">
          Chozin, Rohmat &amp; Untoro. (2022). <em>${D.meta.sourceTitle}</em>. Jakarta: ${D.meta.sourcePublisher}. ISBN: ${D.meta.sourceIsbn}.<br/>
          <strong>Cakupan Eksklusif:</strong> ${D.meta.sourceChapter}.
        </p>
      </div>
    `));

    /* ================= HAL 36: COVER BELAKANG ================= */
    pages.push(`
      <div class="page page-back-cover" data-page="36" data-density="hard">
        <div class="back-cover-inner">
          <div class="cover-top-badge">◆ Penutup E-Book ◆</div>

          <div class="back-lantern-frame">
            <img src="assets/lantern_art.jpg" alt="Ilustrasi lentera emas dalam kubah islami" />
          </div>

          <div>
            <div class="back-arabic">إِنَّا لِلّٰهِ وَإِنَّآ إِلَيْهِ رَاجِعُوْنَ</div>
            <p class="back-translation">“Sesungguhnya kami milik Allah dan kepada-Nya-lah kami kembali.”</p>
            <div class="back-ref">QS. Al-Baqarah/2: 156</div>
          </div>

          <div style="display:flex;flex-direction:column;align-items:center;gap:12px;width:100%;">
            <button type="button" class="back-btn" id="btn-back-to-cover">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
              Kembali ke Sampul Depan
            </button>
            <div class="cover-identity" style="background:rgba(6,43,34,0.55);padding:10px 14px;">
              <div class="id-label">Disusun Oleh</div>
              <div class="id-name" style="font-size:17px;">${D.meta.author}</div>
              <div class="id-meta">NIM: ${D.meta.nim} &nbsp;|&nbsp; Kelas: ${D.meta.className}</div>
            </div>
          </div>
        </div>
      </div>
    `);

    return pages.join("");
  };
})();
