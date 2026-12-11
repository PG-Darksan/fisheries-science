/* ==========================================================================
   水産学アトラス（Fisheries Science Atlas）— 解説動画ライブラリ（全24本）＆ 連続再生シアター
   ========================================================================== */

(function () {
  "use strict";

  const VIDEOS = [
    {
      id: "00-atlas-overview",
      num: "01",
      chapter: "intro",
      chapterLabel: "全体イントロ",
      chapterHref: "#video-intro",
      title: "水産学アトラス総覧：海流から食卓・国際法まで",
      summary: "水産資源学・海洋学・水圏生物・増養殖・漁業工学・食品化学・国際海洋法の7分野がどう繋がるかを俯瞰する。",
      duration: "0:22",
      tags: ["全体像", "7分野", "イントロ"]
    },
    {
      id: "01-msy-schaefer",
      num: "02",
      chapter: "ch01",
      chapterLabel: "第1章 資源学",
      chapterHref: "#stock-assessment",
      title: "シェーファーモデルと MSY（なぜ B = K/2 で最大か）",
      summary: "ロジスティック成長の余剰生産曲線と海中魚群密度を連動させ、B = K/2・MSY = rK/4 が最大持続生産点になる理由を解説。",
      duration: "0:22",
      tags: ["MSY", "シェーファー", "K/2"]
    },
    {
      id: "02-stock-recruitment",
      num: "03",
      chapter: "ch01",
      chapterLabel: "第1章 資源学",
      chapterHref: "#stock-assessment",
      title: "再生産関係（ベバートン＝ホルト vs リッカー）と2つの乱獲",
      summary: "飽和型とドーム型の再生産曲線の違い、さらに「成長乱獲」と親魚枯渇を招く「加入乱獲」の構造を比較する。",
      duration: "0:22",
      tags: ["再生産", "リッカー", "加入乱獲"]
    },
    {
      id: "03-kobe-tac-iq",
      num: "04",
      chapter: "ch01",
      chapterLabel: "第1章 資源学",
      chapterHref: "#stock-assessment",
      title: "神戸プロット4象限の軌跡と TAC / IQ 資源管理",
      summary: "緑→橙→赤→黄→緑と移る神戸プロットの診断法と、ABC・TAC・個別割当（IQ）で早獲り競争を防ぐ仕組み。",
      duration: "0:22",
      tags: ["神戸プロット", "TAC", "IQ"]
    },
    {
      id: "04-kuroshio-oyashio",
      num: "05",
      chapter: "ch02",
      chapterLabel: "第2章 海洋学",
      chapterHref: "#oceanography",
      title: "黒潮・親潮フロント（潮目）と暖水塊・冷水渦",
      summary: "高温貧栄養の黒潮と低温富栄養の親潮が三陸〜常磐沖で衝突し、プランクトン増殖と好漁場を生むメカニズム。",
      duration: "0:22",
      tags: ["黒潮", "親潮", "潮目"]
    },
    {
      id: "05-ekman-upwelling",
      num: "06",
      chapter: "ch02",
      chapterLabel: "第2章 海洋学",
      chapterHref: "#oceanography",
      title: "コリオリ力・エクマン輸送（右90度）と沿岸湧昇",
      summary: "北半球で風向の右90度へ表層水が運ばれ、深層の栄養塩豊富な冷水が有光層へ湧き上がる物理過程を図解。",
      duration: "0:22",
      tags: ["エクマン輸送", "沿岸湧昇", "コリオリ力"]
    },
    {
      id: "06-regime-shift",
      num: "07",
      chapter: "ch02",
      chapterLabel: "第2章 海洋学",
      chapterHref: "#oceanography",
      title: "レジームシフト（魚種交替）と海洋熱波・黒潮大蛇行",
      summary: "PDO に伴うマイワシとカタクチイワシの数十年周期交替と、海面水温異常 ΔT による魚群北上の実態を可視化。",
      duration: "0:22",
      tags: ["レジームシフト", "PDO", "温暖化"]
    },
    {
      id: "07-osmoregulation",
      num: "08",
      chapter: "ch03",
      chapterLabel: "第3章 水圏生物",
      chapterHref: "#aquatic-biology",
      title: "魚類の浸透圧調節：海産硬骨魚・淡水魚・サメの生存戦略",
      summary: "海水を飲む海産硬骨魚、飲まずに薄い尿を出す淡水魚、尿素＋TMAO を蓄える軟骨魚の水分・塩分制御を比較。",
      duration: "0:22",
      tags: ["浸透圧", "塩類細胞", "TMAO"]
    },
    {
      id: "08-otolith-vbgf",
      num: "09",
      chapter: "ch03",
      chapterLabel: "第3章 水圏生物",
      chapterHref: "#aquatic-biology",
      title: "耳石の年輪・日周輪と von Bertalanffy 成長式",
      summary: "内耳の炭酸カルシウム結晶「耳石」による年齢査定と、体長 L(t) および体長の3乗に比例する体重 W(t) の成長曲線。",
      duration: "0:22",
      tags: ["耳石", "VBGF", "成長曲線"]
    },
    {
      id: "09-critical-period",
      num: "10",
      chapter: "ch03",
      chapterLabel: "第3章 水圏生物",
      chapterHref: "#aquatic-biology",
      title: "多産戦略と Hjort のクリティカルピリオド仮説",
      summary: "卵黄吸収直後の仔魚と餌プランクトンのピークが一致するか（マッチ／ミスマッチ）で豊漁・不漁が決まる機構。",
      duration: "0:22",
      tags: ["クリティカルピリオド", "初期減耗", "マッチ"]
    },
    {
      id: "10-trophic-bluecarbon",
      num: "11",
      chapter: "ch03",
      chapterLabel: "第3章 水圏生物",
      chapterHref: "#aquatic-biology",
      title: "海洋食物網の10%ルールとブルーカーボン生態系",
      summary: "クロマグロ 1 kg を支える約10トンの一次生産ピラミッドと、アマモ場・コンブ藻場による CO₂ 長期隔離を解説。",
      duration: "0:22",
      tags: ["10%ルール", "食物網", "ブルーカーボン"]
    },
    {
      id: "11-fcr-complete-aqua",
      num: "12",
      chapter: "ch04",
      chapterLabel: "第4章 増養殖学",
      chapterHref: "#aquaculture",
      title: "養殖の躍進：FCR（飼料要求率）比較と完全養殖サイクル",
      summary: "魚の FCR（1.1〜1.5）が牛や豚より圧倒的に高効率な理由と、天然種苗に頼らない完全養殖の循環サイクル。",
      duration: "0:22",
      tags: ["FCR", "完全養殖", "飼料効率"]
    },
    {
      id: "12-ras-nitrification",
      num: "13",
      chapter: "ch04",
      chapterLabel: "第4章 増養殖学",
      chapterHref: "#aquaculture",
      title: "閉鎖循環式陸上養殖（RAS）の循環フローと NH₃ 毒性平衡",
      summary: "水の95%を再利用する RAS の2段階硝化と、高 pH・高水温で猛毒の非イオン化 NH₃ が激増する Emerson 平衡。",
      duration: "0:22",
      tags: ["RAS", "硝化サイクル", "NH3"]
    },
    {
      id: "13-imta-smart-aqua",
      num: "14",
      chapter: "ch04",
      chapterLabel: "第4章 増養殖学",
      chapterHref: "#aquaculture",
      title: "IMTA（複合栄養段階養殖）・魚粉代替・AI スマート給餌",
      summary: "魚＋二枚貝＋海藻で栄養を循環させる IMTA、FIFO 比低減の新世代飼料、AI カメラ給餌とワクチン衛生管理。",
      duration: "0:22",
      tags: ["IMTA", "FIFO", "スマート給餌"]
    },
    {
      id: "14-fishing-gears",
      num: "15",
      chapter: "ch05",
      chapterLabel: "第5章 漁業工学",
      chapterHref: "#engineering",
      title: "4大漁法の構造と環境特性（まき網・底びき網・定置網・延縄）",
      summary: "まき網・底びき網・低炭素な定置網・高品質な延縄の仕組みと、混獲低減デバイス（TED・トリライン等）を一覧比較。",
      duration: "0:22",
      tags: ["まき網", "定置網", "底びき網"]
    },
    {
      id: "15-sonar-acoustics",
      num: "16",
      chapter: "ch05",
      chapterLabel: "第5章 漁業工学",
      chapterHref: "#engineering",
      title: "水中音響と魚群探知機：38 kHz vs 200 kHz と鰾エコー",
      summary: "海中音速 1,500 m/s の音波反射（鰾の TS）、距離分解能 ΔR = cτ/2、低周波の深海到達と高周波の高精細性を対比。",
      duration: "0:22",
      tags: ["魚群探知機", "38kHz", "200kHz"]
    },
    {
      id: "16-mesh-selectivity",
      num: "17",
      chapter: "ch05",
      chapterLabel: "第5章 漁業工学",
      chapterHref: "#engineering",
      title: "網目選択性曲線 S(L)・L₅₀ と稚魚・混獲保護技術",
      summary: "ロジスティック選択曲線と 50% 選択体長 L₅₀ の動き、さらに曳網中も目が開く角目網から稚魚が脱出する様子を可視化。",
      duration: "0:22",
      tags: ["L50", "網目選択性", "角目網"]
    },
    {
      id: "17-kvalue-atp",
      num: "18",
      chapter: "ch06",
      chapterLabel: "第6章 利用・鮮度",
      chapterHref: "#seafood-science",
      title: "鮮度 K 値と ATP → IMP（旨味）→ HxR/Hx 分解の化学",
      summary: "死後72時間の ATP 分解と旨味イノシン酸（IMP）の熟成ピーク、刺身適性 K値 20% 以下の科学基準を解説。",
      duration: "0:22",
      tags: ["K値", "IMP", "熟成"]
    },
    {
      id: "18-ikejime-science",
      num: "19",
      chapter: "ch06",
      chapterLabel: "第6章 利用・鮮度",
      chapterHref: "#seafood-science",
      title: "活け締め・神経締め vs 野締め：ATP 温存と死後硬直の科学",
      summary: "延髄破壊＋血抜き＋神経締めで初期 ATP を温存し乳酸・身割れを防ぐ仕組みを、野締め（苦悶死）と同時比較。",
      duration: "0:22",
      tags: ["活け締め", "神経締め", "死後硬直"]
    },
    {
      id: "19-surimi-foodsafety",
      num: "20",
      chapter: "ch06",
      chapterLabel: "第6章 利用・鮮度",
      chapterHref: "#seafood-science",
      title: "かまぼこの「坐り」架橋とヒスタミン・アニサキス対策",
      summary: "アクトミオシン架橋によるかまぼこの弾力形成、加熱で消えないヒスタミン（4℃以下厳守）、アニサキス死滅基準。",
      duration: "0:22",
      tags: ["坐り", "ヒスタミン", "アニサキス"]
    },
    {
      id: "20-bioecon-mey",
      num: "21",
      chapter: "ch07",
      chapterLabel: "第7章 経済・国際法",
      chapterHref: "#economics-law",
      title: "共有地の悲劇・MEY vs MSY と悪性補助金の罠",
      summary: "ゴードン＝シェーファー生物経済モデルで E_MEY < E_MSY < E_OA を図解し、燃油補助が乱獲を加速させる機構を示す。",
      duration: "0:22",
      tags: ["MEY", "共有地の悲劇", "悪性補助金"]
    },
    {
      id: "21-unclos-eez-rfmo",
      num: "22",
      chapter: "ch07",
      chapterLabel: "第7章 経済・国際法",
      chapterHref: "#economics-law",
      title: "国連海洋法条約：領海12海里・EEZ 200海里と RFMO",
      summary: "基線から領海12海里・EEZ 200海里（日本は世界6位・約447万km²）・公海の区分と、WCPFC 等の国際管理体制。",
      duration: "0:22",
      tags: ["EEZ", "UNCLOS", "RFMO"]
    },
    {
      id: "22-ecolabels-iuu",
      num: "23",
      chapter: "ch07",
      chapterLabel: "第7章 経済・国際法",
      chapterHref: "#economics-law",
      title: "水産エコラベル（MSC / ASC / MEL）と IUU 漁業対策",
      summary: "世界と日本の水産生産動向、消費行動で海を守る3大認証、漁獲証明制度・衛星AIS・WTO補助金協定を解説。",
      duration: "0:22",
      tags: ["MSC", "ASC", "MEL", "IUU"]
    },
    {
      id: "23-exam-recap",
      num: "24",
      chapter: "ch08",
      chapterLabel: "第8章 演習前復習",
      chapterHref: "#practice",
      title: "水産学アトラス 重要公式＆要点クイック総復習",
      summary: "全7章の最重要公式・基準値（MSY・エクマン90°・10%ルール・RAS・ΔR・K値20%・MEY・EEZ）を22秒で一挙復習。",
      duration: "0:22",
      tags: ["総復習", "公式集", "クイズ対策"]
    }
  ].map((v) => ({
    ...v,
    src: `./assets/videos/${v.id}.mp4`,
    poster: `./assets/videos/posters/${v.id}.jpg`
  }));

  window.FISHERIES_VIDEO_CATALOG = VIDEOS;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function pauseOtherInlineVideos(exceptEl) {
    document.querySelectorAll(".video-card video").forEach((v) => {
      if (v !== exceptEl && !v.paused) {
        v.pause();
      }
    });
  }

  function createVideoCard(v, idx, isFeatured) {
    const card = document.createElement("article");
    card.className = "video-card" + (isFeatured ? " is-featured" : "");
    card.id = `video-${v.id}`;

    card.innerHTML = `
      <div class="video-media-wrap">
        <video
          class="video-el"
          playsinline
          preload="none"
          poster="${escapeHtml(v.poster)}"
          src="${escapeHtml(v.src)}"
          aria-label="${escapeHtml(v.title)}"
        ></video>
        <button type="button" class="video-play-overlay" aria-label="「${escapeHtml(v.title)}」を再生">
          <span class="video-badge-num mono">VIDEO ${escapeHtml(v.num)}</span>
          <span class="video-play-circle" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="7,5 20,12 7,19"></polygon>
            </svg>
          </span>
          <span class="video-badge-dur mono">${escapeHtml(v.duration)}</span>
        </button>
      </div>
      <div class="video-card-body">
        <div class="video-card-meta">
          <span class="video-chapter-pill">${escapeHtml(v.chapterLabel)}</span>
          <button type="button" class="video-theater-link" data-open-theater="${idx}">拡大シアター ↗</button>
        </div>
        <h4 class="video-card-title">${escapeHtml(v.title)}</h4>
        <p class="video-card-summary">${escapeHtml(v.summary)}</p>
        <div class="video-end-cta" hidden>
          <div class="video-end-ad">
            <img src="./assets/hisator-logo.png" width="28" height="28" alt="HisatorNotebook アイコン" loading="lazy" decoding="async" />
            <div class="video-end-ad-copy">
              <span class="video-end-ad-name">HisatorNotebook <span class="sponsor-pr-badge">PR</span></span>
              <span class="video-end-ad-sub">マインドマップ・ノート・PDF・AI を 1 つのアプリに</span>
            </div>
          </div>
          <div class="video-end-actions">
            <a class="btn btn-primary btn-xs" href="https://hisator-notebook.com/" target="_blank" rel="sponsored noopener noreferrer">公式サイト ↗</a>
            <button type="button" class="btn btn-secondary btn-xs video-replay-btn">もう一度</button>
          </div>
        </div>
      </div>
    `;

    const videoEl = card.querySelector("video");
    const overlayBtn = card.querySelector(".video-play-overlay");
    const endCta = card.querySelector(".video-end-cta");
    const replayBtn = card.querySelector(".video-replay-btn");
    const theaterBtn = card.querySelector(".video-theater-link");

    overlayBtn.addEventListener("click", () => {
      pauseOtherInlineVideos(videoEl);
      videoEl.controls = true;
      overlayBtn.classList.add("is-hidden");
      endCta.hidden = true;
      const playPromise = videoEl.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          overlayBtn.classList.remove("is-hidden");
        });
      }
    });

    videoEl.addEventListener("play", () => {
      pauseOtherInlineVideos(videoEl);
      videoEl.controls = true;
      overlayBtn.classList.add("is-hidden");
      endCta.hidden = true;
    });

    videoEl.addEventListener("ended", () => {
      endCta.hidden = false;
    });

    replayBtn.addEventListener("click", () => {
      endCta.hidden = true;
      videoEl.currentTime = 0;
      videoEl.play();
    });

    theaterBtn.addEventListener("click", () => {
      pauseOtherInlineVideos(null);
      openTheater(idx, true);
    });

    return card;
  }

  /* ------------------------------------------------------------------------
     Cinema Playlist Theater Modal (all 24 videos continuous playback)
     ------------------------------------------------------------------------ */
  let theaterState = {
    open: false,
    currentIdx: 0,
    autoplayNext: true,
    filterChapter: "all"
  };

  let theaterEls = null;

  function buildTheaterModal() {
    if (document.getElementById("video-theater-backdrop")) return;
    const backdrop = document.createElement("div");
    backdrop.id = "video-theater-backdrop";
    backdrop.className = "theater-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-labelledby", "theater-video-title");
    backdrop.hidden = true;

    backdrop.innerHTML = `
      <div class="theater-modal">
        <div class="theater-header">
          <div class="theater-header-title">
            <span class="theater-kicker mono">FISHERIES ATLAS VIDEO THEATER · 全24本</span>
            <h3 id="theater-video-title"></h3>
          </div>
          <div class="theater-header-actions">
            <label class="theater-autoplay-toggle">
              <input type="checkbox" id="theater-autoplay-chk" checked />
              <span>連続再生</span>
            </label>
            <button type="button" class="icon-btn" id="theater-close-btn" aria-label="動画シアターを閉じる">閉じる ✕</button>
          </div>
        </div>

        <div class="theater-body">
          <div class="theater-main">
            <div class="theater-player-wrap">
              <video id="theater-video" controls playsinline preload="metadata"></video>
            </div>
            <div class="theater-now-bar">
              <div class="theater-now-info">
                <span class="video-chapter-pill" id="theater-chapter-pill"></span>
                <p id="theater-video-summary"></p>
              </div>
              <div class="theater-nav-btns">
                <button type="button" class="btn btn-secondary btn-sm" id="theater-prev-btn">← 前の動画</button>
                <button type="button" class="btn btn-primary btn-sm" id="theater-next-btn">次の動画 →</button>
              </div>
            </div>
            <div class="theater-sponsor-strip">
              <div class="video-end-ad">
                <img src="./assets/hisator-logo.png" width="32" height="32" alt="HisatorNotebook アイコン" decoding="async" />
                <div class="video-end-ad-copy">
                  <span class="video-end-ad-name">HisatorNotebook <span class="sponsor-pr-badge">PR · 広告</span></span>
                  <span class="video-end-ad-sub">マインドマップ・ノート・PDF・AI を 1 つのアプリに（動画末尾でもご紹介）</span>
                </div>
              </div>
              <a class="btn btn-secondary btn-sm" href="https://hisator-notebook.com/" target="_blank" rel="sponsored noopener noreferrer">公式サイト ↗</a>
            </div>
          </div>

          <aside class="theater-sidebar" aria-label="全24本 プレイリスト">
            <div class="theater-playlist-head">
              <span class="mono" id="theater-playlist-count">24 本収録</span>
            </div>
            <div class="theater-playlist-list" id="theater-playlist-list"></div>
          </aside>
        </div>
      </div>
    `;

    document.body.appendChild(backdrop);

    theaterEls = {
      backdrop,
      video: backdrop.querySelector("#theater-video"),
      title: backdrop.querySelector("#theater-video-title"),
      chapterPill: backdrop.querySelector("#theater-chapter-pill"),
      summary: backdrop.querySelector("#theater-video-summary"),
      prevBtn: backdrop.querySelector("#theater-prev-btn"),
      nextBtn: backdrop.querySelector("#theater-next-btn"),
      closeBtn: backdrop.querySelector("#theater-close-btn"),
      autoplayChk: backdrop.querySelector("#theater-autoplay-chk"),
      playlist: backdrop.querySelector("#theater-playlist-list")
    };

    theaterEls.closeBtn.addEventListener("click", closeTheater);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeTheater();
    });

    theaterEls.autoplayChk.addEventListener("change", () => {
      theaterState.autoplayNext = theaterEls.autoplayChk.checked;
    });

    theaterEls.prevBtn.addEventListener("click", () => {
      if (theaterState.currentIdx > 0) loadTheaterIndex(theaterState.currentIdx - 1, true);
    });

    theaterEls.nextBtn.addEventListener("click", () => {
      if (theaterState.currentIdx < VIDEOS.length - 1) loadTheaterIndex(theaterState.currentIdx + 1, true);
    });

    theaterEls.video.addEventListener("ended", () => {
      if (theaterState.autoplayNext && theaterState.currentIdx < VIDEOS.length - 1) {
        window.setTimeout(() => {
          if (theaterState.open && theaterEls.video.ended) {
            loadTheaterIndex(theaterState.currentIdx + 1, true);
          }
        }, 1800);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && theaterState.open) {
        closeTheater();
      }
    });

    renderTheaterPlaylist();
  }

  function renderTheaterPlaylist() {
    if (!theaterEls) return;
    theaterEls.playlist.innerHTML = "";
    VIDEOS.forEach((v, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "theater-pl-item" + (idx === theaterState.currentIdx ? " is-active" : "");
      btn.innerHTML = `
        <img class="theater-pl-thumb" src="${escapeHtml(v.poster)}" width="96" height="54" alt="" loading="lazy" />
        <div class="theater-pl-text">
          <span class="theater-pl-meta mono">VIDEO ${escapeHtml(v.num)} · ${escapeHtml(v.chapterLabel)}</span>
          <span class="theater-pl-title">${escapeHtml(v.title)}</span>
        </div>
      `;
      btn.addEventListener("click", () => loadTheaterIndex(idx, true));
      theaterEls.playlist.appendChild(btn);
    });
  }

  function loadTheaterIndex(idx, shouldPlay) {
    theaterState.currentIdx = Math.max(0, Math.min(VIDEOS.length - 1, idx));
    const v = VIDEOS[theaterState.currentIdx];
    theaterEls.title.textContent = `VIDEO ${v.num}：${v.title}`;
    theaterEls.chapterPill.textContent = v.chapterLabel;
    theaterEls.summary.textContent = v.summary;
    theaterEls.video.poster = v.poster;
    theaterEls.video.src = v.src;
    theaterEls.prevBtn.disabled = theaterState.currentIdx === 0;
    theaterEls.nextBtn.disabled = theaterState.currentIdx === VIDEOS.length - 1;

    renderTheaterPlaylist();
    const activeItem = theaterEls.playlist.querySelector(".theater-pl-item.is-active");
    if (activeItem) {
      activeItem.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }

    if (shouldPlay) {
      const p = theaterEls.video.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    }
  }

  function openTheater(idx, shouldPlay) {
    buildTheaterModal();
    pauseOtherInlineVideos(null);
    theaterState.open = true;
    theaterEls.backdrop.hidden = false;
    document.body.style.overflow = "hidden";
    loadTheaterIndex(idx || 0, shouldPlay !== false);
  }

  function closeTheater() {
    if (!theaterEls) return;
    theaterState.open = false;
    theaterEls.video.pause();
    theaterEls.backdrop.hidden = true;
    document.body.style.overflow = "";
  }

  /* ------------------------------------------------------------------------
     Mount all chapter video shelves & wire triggers
     ------------------------------------------------------------------------ */
  function initFisheriesVideos() {
    buildTheaterModal();

    // Mount shelves into every [data-video-shelf]
    document.querySelectorAll("[data-video-shelf]").forEach((container) => {
      const chapterKey = container.getAttribute("data-video-shelf");
      const list = VIDEOS.map((v, idx) => ({ v, idx })).filter((x) => x.v.chapter === chapterKey);
      if (!list.length) return;

      const isSingle = list.length === 1;
      const grid = document.createElement("div");
      grid.className = "video-grid" + (isSingle ? " cols-1" : list.length === 2 ? " cols-2" : list.length === 4 ? " cols-2" : " cols-3");

      list.forEach(({ v, idx }) => {
        grid.appendChild(createVideoCard(v, idx, isSingle));
      });

      container.innerHTML = "";
      container.appendChild(grid);
    });

    // Global open-theater buttons
    document.querySelectorAll("[data-launch-theater]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = parseInt(btn.getAttribute("data-launch-theater") || "0", 10);
        openTheater(Number.isNaN(idx) ? 0 : idx, true);
      });
    });

    // Register all 24 videos into global search index
    if (Array.isArray(window.FISHERIES_SEARCH_SECTIONS)) {
      VIDEOS.forEach((v) => {
        window.FISHERIES_SEARCH_SECTIONS.push({
          title: `動画 ${v.num}：${v.title}`,
          desc: v.summary,
          href: `#video-${v.id}`,
          type: `解説動画 · ${v.chapterLabel}`
        });
      });
    }
  }

  window.openFisheriesVideoTheater = openTheater;
  window.initFisheriesVideos = initFisheriesVideos;
})();
