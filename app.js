/* ==========================================================================
   水産学アトラス（Fisheries Science Atlas）— UI / Quiz / Glossary / Search
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     1. Scroll Progress, Active Nav & Back-to-Top
     ------------------------------------------------------------------------ */
  function initNavigation() {
    const progressEl = document.getElementById("scroll-progress");
    const backTopBtn = document.getElementById("back-to-top-btn");
    const navLinks = Array.from(document.querySelectorAll(".site-nav a"));
    const menuBtn = document.getElementById("menu-toggle-btn");
    const mobileNav = document.getElementById("mobile-nav");

    const sections = navLinks
      .map((a) => {
        const id = a.getAttribute("href");
        return id && id.startsWith("#") ? document.querySelector(id) : null;
      })
      .filter(Boolean);

    function onScroll() {
      const scrollY = window.scrollY || window.pageYOffset;
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docH > 0 ? Math.min(100, Math.max(0, (scrollY / docH) * 100)) : 0;
      if (progressEl) progressEl.style.width = pct.toFixed(1) + "%";
      if (backTopBtn) backTopBtn.classList.toggle("is-visible", scrollY > 420);

      let currentId = "";
      const offset = 130;
      sections.forEach((sec) => {
        if (sec.offsetTop - offset <= scrollY) {
          currentId = "#" + sec.id;
        }
      });
      navLinks.forEach((a) => {
        a.classList.toggle("is-active", a.getAttribute("href") === currentId);
      });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (backTopBtn) {
      backTopBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    if (menuBtn && mobileNav) {
      menuBtn.addEventListener("click", () => {
        const open = mobileNav.classList.toggle("is-open");
        menuBtn.setAttribute("aria-expanded", String(open));
      });

      mobileNav.querySelectorAll("a").forEach((a) => {
        a.addEventListener("click", () => {
          mobileNav.classList.remove("is-open");
          menuBtn.setAttribute("aria-expanded", "false");
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
     2. Interactive Quiz Engine (16 questions)
     ------------------------------------------------------------------------ */
  function initQuiz() {
    const data = window.FISHERIES_QUIZ_DATA || [];
    if (!data.length) return;

    const catEl = document.getElementById("quiz-category");
    const counterEl = document.getElementById("quiz-counter");
    const scoreEl = document.getElementById("quiz-score");
    const questionEl = document.getElementById("quiz-question");
    const optionsEl = document.getElementById("quiz-options");
    const explainEl = document.getElementById("quiz-explanation");
    const prevBtn = document.getElementById("quiz-prev-btn");
    const nextBtn = document.getElementById("quiz-next-btn");
    const resetBtn = document.getElementById("quiz-reset-btn");

    let currentIdx = 0;
    const answers = new Map(); // id -> selected option index
    const KEYS = ["A", "B", "C", "D"];

    function updateScore() {
      let correct = 0;
      data.forEach((q) => {
        if (answers.get(q.id) === q.answer) correct += 1;
      });
      scoreEl.textContent = `正答 ${correct} / ${answers.size} 問解答済（全${data.length}問）`;
    }

    function renderQuestion() {
      const q = data[currentIdx];
      const chosen = answers.has(q.id) ? answers.get(q.id) : null;

      catEl.textContent = q.category;
      counterEl.textContent = `第 ${currentIdx + 1} 問 / ${data.length}`;
      questionEl.textContent = q.question;
      optionsEl.innerHTML = "";

      q.options.forEach((optText, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "quiz-opt";
        btn.innerHTML = `<span class="quiz-opt-key">${KEYS[idx]}</span><span>${escapeHtml(optText)}</span>`;

        if (chosen !== null) {
          btn.disabled = true;
          if (idx === q.answer) btn.classList.add("is-correct");
          else if (idx === chosen && chosen !== q.answer) btn.classList.add("is-wrong");
        } else {
          btn.addEventListener("click", () => {
            answers.set(q.id, idx);
            renderQuestion();
          });
        }
        optionsEl.appendChild(btn);
      });

      if (chosen !== null) {
        const isCorrect = chosen === q.answer;
        explainEl.hidden = false;
        explainEl.innerHTML = `<strong>${isCorrect ? "正解！" : "不正解"}（正答：${KEYS[q.answer]}）</strong><br />${escapeHtml(q.explanation)}`;
      } else {
        explainEl.hidden = true;
        explainEl.innerHTML = "";
      }

      prevBtn.disabled = currentIdx === 0;
      nextBtn.disabled = currentIdx === data.length - 1;
      updateScore();
    }

    prevBtn.addEventListener("click", () => {
      if (currentIdx > 0) {
        currentIdx -= 1;
        renderQuestion();
      }
    });

    nextBtn.addEventListener("click", () => {
      if (currentIdx < data.length - 1) {
        currentIdx += 1;
        renderQuestion();
      }
    });

    resetBtn.addEventListener("click", () => {
      answers.clear();
      currentIdx = 0;
      renderQuestion();
    });

    renderQuestion();
  }

  /* ------------------------------------------------------------------------
     3. Searchable & Category-Filterable Glossary (48 terms)
     ------------------------------------------------------------------------ */
  function initGlossary() {
    const items = window.FISHERIES_GLOSSARY_DATA || [];
    const searchInput = document.getElementById("glossary-search");
    const chipWrap = document.getElementById("glossary-cat-chips");
    const gridEl = document.getElementById("glossary-grid");
    const countEl = document.getElementById("glossary-count");
    if (!gridEl || !items.length) return;

    const categories = ["すべて", ...Array.from(new Set(items.map((x) => x.cat)))];
    let activeCat = "すべて";

    function renderChips() {
      chipWrap.innerHTML = "";
      categories.forEach((cat) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chip-btn" + (cat === activeCat ? " is-active" : "");
        btn.textContent = cat;
        btn.addEventListener("click", () => {
          activeCat = cat;
          renderChips();
          renderGrid();
        });
        chipWrap.appendChild(btn);
      });
    }

    function renderGrid() {
      const q = (searchInput.value || "").trim().toLowerCase();
      const filtered = items.filter((item) => {
        const matchCat = activeCat === "すべて" || item.cat === activeCat;
        if (!matchCat) return false;
        if (!q) return true;
        return (
          item.term.toLowerCase().includes(q) ||
          item.en.toLowerCase().includes(q) ||
          item.desc.toLowerCase().includes(q) ||
          item.cat.toLowerCase().includes(q)
        );
      });

      countEl.textContent = `${filtered.length} / ${items.length} 語表示`;
      gridEl.innerHTML = "";

      if (!filtered.length) {
        gridEl.innerHTML = `<p style="grid-column:1/-1;color:var(--ink-muted);font-size:0.88rem;margin:10px 0;">該当する用語なし。別のキーワードで検索</p>`;
        return;
      }

      const frag = document.createDocumentFragment();
      filtered.forEach((item) => {
        const card = document.createElement("article");
        card.className = "glossary-item";
        card.innerHTML = `
          <div class="glossary-item-top">
            <span class="glossary-term">${escapeHtml(item.term)}</span>
            <span class="glossary-cat">${escapeHtml(item.cat)}</span>
          </div>
          <span class="glossary-en">${escapeHtml(item.en)}</span>
          <p class="glossary-desc">${escapeHtml(item.desc)}</p>
        `;
        frag.appendChild(card);
      });
      gridEl.appendChild(frag);
    }

    searchInput.addEventListener("input", renderGrid);
    renderChips();
    renderGrid();
  }

  /* ------------------------------------------------------------------------
     4. Global Search Modal (`/` shortcut)
     ------------------------------------------------------------------------ */
  function initGlobalSearch() {
    const openBtn = document.getElementById("open-search-btn");
    const closeBtn = document.getElementById("close-search-btn");
    const backdrop = document.getElementById("search-modal-backdrop");
    const input = document.getElementById("global-search-input");
    const resultsEl = document.getElementById("global-search-results");
    if (!backdrop || !input || !resultsEl) return;

    const sections = window.FISHERIES_SEARCH_SECTIONS || [];
    const glossary = (window.FISHERIES_GLOSSARY_DATA || []).map((g) => ({
      title: g.term,
      desc: `${g.en} — ${g.desc}`,
      href: "#glossary-anchor",
      type: `用語 · ${g.cat}`,
      glossaryQuery: g.term.split("（")[0]
    }));
    const allEntries = [...sections, ...glossary];

    function renderResults(query) {
      const q = (query || "").trim().toLowerCase();
      const matched = q
        ? allEntries.filter(
            (e) =>
              e.title.toLowerCase().includes(q) ||
              e.desc.toLowerCase().includes(q) ||
              e.type.toLowerCase().includes(q)
          )
        : sections.slice(0, 12);

      resultsEl.innerHTML = "";
      if (!matched.length) {
        resultsEl.innerHTML = `<div style="padding:20px;text-align:center;font-size:0.86rem;color:var(--ink-muted);">「${escapeHtml(query)}」に一致する項目は見つかりませんでした。</div>`;
        return;
      }

      matched.slice(0, 18).forEach((item) => {
        const a = document.createElement("a");
        a.className = "search-result-item";
        a.href = item.href;
        a.innerHTML = `
          <div>
            <span class="search-result-title">${escapeHtml(item.title)}</span>
            <span class="search-result-desc">${escapeHtml(item.desc)}</span>
          </div>
          <span class="search-result-type">${escapeHtml(item.type)}</span>
        `;
        a.addEventListener("click", () => {
          closeModal();
          if (item.glossaryQuery) {
            const gInput = document.getElementById("glossary-search");
            if (gInput) {
              gInput.value = item.glossaryQuery;
              gInput.dispatchEvent(new Event("input"));
            }
          }
        });
        resultsEl.appendChild(a);
      });
    }

    function openModal() {
      backdrop.hidden = false;
      input.value = "";
      renderResults("");
      window.setTimeout(() => input.focus(), 20);
    }

    function closeModal() {
      backdrop.hidden = true;
    }

    if (openBtn) openBtn.addEventListener("click", openModal);
    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeModal();
    });

    input.addEventListener("input", () => renderResults(input.value));

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !backdrop.hidden) {
        closeModal();
      } else if (
        e.key === "/" &&
        backdrop.hidden &&
        !/INPUT|TEXTAREA|SELECT/.test((document.activeElement && document.activeElement.tagName) || "")
      ) {
        e.preventDefault();
        openModal();
      }
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ------------------------------------------------------------------------
     Bootstrap on DOM Ready
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initNavigation();
    if (typeof window.initFisheriesVideos === "function") {
      window.initFisheriesVideos();
    }
    initQuiz();
    initGlossary();
    initGlobalSearch();

    if (typeof window.initAllFisheriesLabs === "function") {
      window.initAllFisheriesLabs();
    }
    if (typeof window.initFisheriesVisitorCounter === "function") {
      window.initFisheriesVisitorCounter();
    }
  });
})();
