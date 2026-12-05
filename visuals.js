/* ==========================================================================
   水産学アトラス（Fisheries Science Atlas）— 7つの動く科学シミュレーター
   HTML5 Canvas によるリアルタイム物理・生態・食品化学・生物経済演算
   ========================================================================== */

(function () {
  "use strict";

  const C = {
    ink: "#122536",
    inkSec: "#3F5364",
    inkMuted: "#687A8A",
    grid: "rgba(18, 37, 54, 0.09)",
    axis: "rgba(18, 37, 54, 0.32)",
    primary: "#0D5B78",
    primaryLight: "rgba(13, 91, 120, 0.16)",
    secondary: "#19705E",
    secondaryLight: "rgba(25, 112, 94, 0.16)",
    coral: "#CF4820",
    coralLight: "rgba(207, 72, 32, 0.15)",
    amber: "#C38214",
    amberLight: "rgba(195, 130, 20, 0.16)",
    paper: "#FDFCF9"
  };

  function setupCanvas(canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(280, Math.floor(rect.width));
    const h = Math.max(220, Math.floor(rect.height));
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function setStatusClass(el, cls) {
    if (!el) return;
    el.classList.remove("is-good", "is-warn", "is-danger");
    if (cls) el.classList.add(cls);
  }

  function setInsight(el, html, tone) {
    if (!el) return;
    el.innerHTML = html;
    el.classList.remove("is-warn", "is-danger");
    if (tone === "warn") el.classList.add("is-warn");
    if (tone === "danger") el.classList.add("is-danger");
  }

  /* ========================================================================
     LAB 1: 水産資源ダイナミクス（Schaefer モデル）＆ 神戸プロット
     ======================================================================== */
  function initMsyKobeLab() {
    const canvas = document.getElementById("canvas-msy");
    if (!canvas) return null;

    const rInput = document.getElementById("msy-r");
    const kInput = document.getElementById("msy-k");
    const fInput = document.getElementById("msy-f");
    const b0Input = document.getElementById("msy-b0");

    const rVal = document.getElementById("msy-r-val");
    const kVal = document.getElementById("msy-k-val");
    const fVal = document.getElementById("msy-f-val");
    const b0Val = document.getElementById("msy-b0-val");

    const outMsy = document.getElementById("msy-out-msy");
    const outBRatio = document.getElementById("msy-out-b-ratio");
    const outFRatio = document.getElementById("msy-out-f-ratio");
    const outStatus = document.getElementById("msy-out-status");
    const insight = document.getElementById("msy-insight");
    const presetBtns = document.querySelectorAll("[data-msy-preset]");

    const PRESETS = {
      msy: { r: 0.48, k: 100, f: 0.22, b0: 0.65 },
      overfish: { r: 0.42, k: 100, f: 0.36, b0: 0.72 },
      recover: { r: 0.50, k: 100, f: 0.10, b0: 0.20 },
      regime: { r: 0.30, k: 70, f: 0.24, b0: 0.55 }
    };

    function draw() {
      const r = parseFloat(rInput.value);
      const K = parseFloat(kInput.value); // 万トン
      const F = parseFloat(fInput.value);
      const b0Frac = parseFloat(b0Input.value);

      rVal.textContent = r.toFixed(2) + " /年";
      kVal.textContent = K.toFixed(0) + " 万t";
      fVal.textContent = F.toFixed(2) + " /年";
      b0Val.textContent = Math.round(b0Frac * 100) + " %K";

      const Bmsy = K / 2;
      const Fmsy = r / 2;
      const MSY = (r * K) / 4;

      // Simulate 30 years with fine substeps (dt = 0.25 yr)
      const years = 30;
      const Bseries = [];
      const Cseries = [];
      let B = K * b0Frac;
      Bseries.push(B);
      Cseries.push(F * B);

      for (let y = 1; y <= years; y++) {
        let yearlyCatch = 0;
        const steps = 4;
        const dt = 1 / steps;
        for (let s = 0; s < steps; s++) {
          const growth = r * B * (1 - B / K);
          const harvest = F * B;
          yearlyCatch += harvest * dt;
          B = Math.max(0.05, B + (growth - harvest) * dt);
        }
        Bseries.push(B);
        Cseries.push(yearlyCatch);
      }

      const finalB = Bseries[years];
      const bRatio = finalB / Bmsy;
      const fRatio = F / Fmsy;

      outMsy.textContent = MSY.toFixed(1) + " 万t/年";
      outBRatio.textContent = bRatio.toFixed(2);
      outFRatio.textContent = fRatio.toFixed(2);

      let statusLabel = "";
      let statusCls = "";
      let insightHtml = "";
      let tone = "";

      if (bRatio >= 1.0 && fRatio <= 1.0) {
        statusLabel = "健全（緑）";
        statusCls = "is-good";
        insightHtml = `<strong>持続的MSY管理圏内（神戸プロット右下・緑）：</strong> 漁獲圧 F/F_MSY = ${fRatio.toFixed(2)} が適正上限以下に抑えられ、30年後も資源量は B_MSY（${Bmsy.toFixed(0)}万t）を上回る ${finalB.toFixed(1)}万t を維持。安定漁獲量は年 ${Cseries[years].toFixed(1)}万t です。`;
      } else if (bRatio < 1.0 && fRatio <= 1.0) {
        statusLabel = "回復途上（黄）";
        statusCls = "is-warn";
        tone = "warn";
        insightHtml = `<strong>資源回復フェーズ（左下・黄）：</strong> 資源水準はまだ B_MSY を下回っていますが（B/B_MSY = ${bRatio.toFixed(2)}）、漁獲圧を F_MSY 以下に抑制できているため、資源は着実に回復軌道に乗っています。`;
      } else if (bRatio >= 1.0 && fRatio > 1.0) {
        statusLabel = "乱獲進行（橙）";
        statusCls = "is-warn";
        tone = "warn";
        insightHtml = `<strong>過剰漁獲の兆候（右上・橙）：</strong> 現時点ではまだ資源が残っていますが、漁獲死亡係数 F = ${F.toFixed(2)} が F_MSY（${Fmsy.toFixed(2)}）を超過中。このまま放置すると数年以内に B_MSY を割り込み赤象限へ転落します。`;
      } else {
        statusLabel = "枯渇危機（赤）";
        statusCls = "is-danger";
        tone = "danger";
        insightHtml = `<strong>乱獲・資源崩壊ゾーン（左上・赤）：</strong> F/F_MSY = ${fRatio.toFixed(2)} の過剰漁獲により、資源量は B_MSY の ${(bRatio * 100).toFixed(0)}%（${finalB.toFixed(1)}万t）まで激減。TAC削減や禁漁による緊急の F 引き下げが必要です。`;
      }

      outStatus.textContent = statusLabel;
      setStatusClass(outStatus, statusCls);
      setStatusClass(outBRatio, bRatio >= 1 ? "is-good" : bRatio >= 0.5 ? "is-warn" : "is-danger");
      setStatusClass(outFRatio, fRatio <= 1 ? "is-good" : "is-danger");
      setInsight(insight, insightHtml, tone);

      // Draw dual panel on canvas
      const { ctx, w, h } = setupCanvas(canvas);
      ctx.fillStyle = C.paper;
      ctx.fillRect(0, 0, w, h);

      const isNarrow = w < 540;
      const gap = isNarrow ? 18 : 28;
      const leftW = isNarrow ? w - 24 : Math.floor((w - gap - 32) * 0.56);
      const rightW = isNarrow ? w - 24 : w - 32 - gap - leftW;

      // Panel 1: Time Series B(t) and Catch C(t)
      const p1 = {
        x: 46,
        y: 34,
        w: leftW - 38,
        h: isNarrow ? Math.floor(h * 0.4) : h - 74
      };

      ctx.fillStyle = C.ink;
      ctx.font = "700 12px 'Noto Sans JP', sans-serif";
      ctx.fillText("① 30年間の資源量 B(t) と年間漁獲量 C(t)", p1.x, 20);

      // Grid
      ctx.strokeStyle = C.grid;
      ctx.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        const yy = p1.y + (p1.h * i) / 4;
        ctx.beginPath();
        ctx.moveTo(p1.x, yy);
        ctx.lineTo(p1.x + p1.w, yy);
        ctx.stroke();

        const val = K * (1 - i / 4);
        ctx.fillStyle = C.inkMuted;
        ctx.font = "500 10px 'IBM Plex Mono', monospace";
        ctx.textAlign = "right";
        ctx.fillText(val.toFixed(0), p1.x - 6, yy + 3);
      }
      ctx.textAlign = "left";

      // B_MSY horizontal dashed reference
      const yBmsy = p1.y + p1.h * (1 - Bmsy / K);
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = C.secondary;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(p1.x, yBmsy);
      ctx.lineTo(p1.x + p1.w, yBmsy);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = C.secondary;
      ctx.font = "600 10px 'IBM Plex Mono', monospace";
      ctx.fillText("B_MSY = K/2", p1.x + 6, yBmsy - 5);

      // Draw Biomass area + curve
      ctx.beginPath();
      Bseries.forEach((b, idx) => {
        const px = p1.x + (idx / years) * p1.w;
        const py = p1.y + p1.h * (1 - Math.min(b, K) / K);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.strokeStyle = C.primary;
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // Fill under B
      ctx.lineTo(p1.x + p1.w, p1.y + p1.h);
      ctx.lineTo(p1.x, p1.y + p1.h);
      ctx.closePath();
      ctx.fillStyle = "rgba(13, 91, 120, 0.11)";
      ctx.fill();

      // Draw Catch curve (scaled to K so visually clear, annotated)
      ctx.beginPath();
      Cseries.forEach((cVal, idx) => {
        const px = p1.x + (idx / years) * p1.w;
        const py = p1.y + p1.h * (1 - Math.min(cVal, K) / K);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.strokeStyle = C.coral;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Axes border
      ctx.strokeStyle = C.axis;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(p1.x, p1.y, p1.w, p1.h);

      // X axis labels
      ctx.fillStyle = C.inkMuted;
      ctx.font = "500 10px 'IBM Plex Mono', monospace";
      ctx.textAlign = "center";
      [0, 10, 20, 30].forEach((yr) => {
        const px = p1.x + (yr / years) * p1.w;
        ctx.fillText(yr + "年", px, p1.y + p1.h + 15);
      });
      ctx.textAlign = "left";

      // Legend for Panel 1
      ctx.fillStyle = C.primary;
      ctx.fillRect(p1.x, p1.y + p1.h + 25, 12, 3);
      ctx.fillStyle = C.inkSec;
      ctx.font = "500 10.5px 'Noto Sans JP', sans-serif";
      ctx.fillText("資源量 B(t) [万t]", p1.x + 17, p1.y + p1.h + 30);

      ctx.fillStyle = C.coral;
      ctx.fillRect(p1.x + 125, p1.y + p1.h + 25, 12, 3);
      ctx.fillStyle = C.inkSec;
      ctx.fillText("漁獲量 C(t) [万t/年]", p1.x + 142, p1.y + p1.h + 30);

      // Panel 2: Kobe Plot
      const p2 = isNarrow
        ? { x: 46, y: p1.y + p1.h + 52, w: w - 64, h: h - (p1.y + p1.h + 74) }
        : { x: p1.x + p1.w + gap + 32, y: 34, w: rightW - 22, h: h - 74 };

      if (p2.h < 70 || p2.w < 90) return;

      ctx.fillStyle = C.ink;
      ctx.font = "700 12px 'Noto Sans JP', sans-serif";
      ctx.fillText("② 神戸プロット（位相空間軌跡）", p2.x, p2.y - 14);

      const maxX = 2.0; // B/B_MSY
      const maxY = 2.2; // F/F_MSY
      const xOne = p2.x + (1.0 / maxX) * p2.w;
      const yOne = p2.y + p2.h * (1 - 1.0 / maxY);

      // 4 Kobe Quadrants
      // Top-left: Red (Overfished & Overfishing)
      ctx.fillStyle = "rgba(207, 72, 32, 0.20)";
      ctx.fillRect(p2.x, p2.y, xOne - p2.x, yOne - p2.y);
      // Top-right: Orange (Overfishing)
      ctx.fillStyle = "rgba(225, 136, 36, 0.19)";
      ctx.fillRect(xOne, p2.y, p2.x + p2.w - xOne, yOne - p2.y);
      // Bottom-left: Yellow (Recovering)
      ctx.fillStyle = "rgba(232, 189, 54, 0.20)";
      ctx.fillRect(p2.x, yOne, xOne - p2.x, p2.y + p2.h - yOne);
      // Bottom-right: Green (Healthy)
      ctx.fillStyle = "rgba(25, 112, 94, 0.20)";
      ctx.fillRect(xOne, yOne, p2.x + p2.w - xOne, p2.y + p2.h - yOne);

      // Crosshairs at (1, 1)
      ctx.strokeStyle = "rgba(18, 37, 54, 0.45)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(xOne, p2.y);
      ctx.lineTo(xOne, p2.y + p2.h);
      ctx.moveTo(p2.x, yOne);
      ctx.lineTo(p2.x + p2.w, yOne);
      ctx.stroke();

      // Quadrant short labels
      ctx.font = "700 10px 'Noto Sans JP', sans-serif";
      ctx.fillStyle = "rgba(150, 38, 12, 0.85)";
      ctx.fillText("枯渇・乱獲", p2.x + 6, p2.y + 15);
      ctx.fillStyle = "rgba(148, 82, 8, 0.85)";
      ctx.fillText("乱獲進行", xOne + 6, p2.y + 15);
      ctx.fillStyle = "rgba(128, 96, 8, 0.9)";
      ctx.fillText("回復途上", p2.x + 6, p2.y + p2.h - 7);
      ctx.fillStyle = "rgba(15, 86, 70, 0.9)";
      ctx.fillText("健全", xOne + 6, p2.y + p2.h - 7);

      // Trajectory line from year 0 to year 30
      ctx.beginPath();
      const clampedF = Math.min(fRatio, maxY - 0.04);
      const yPos = p2.y + p2.h * (1 - clampedF / maxY);
      Bseries.forEach((b, idx) => {
        const bx = Math.min(b / Bmsy, maxX - 0.03);
        const px = p2.x + (bx / maxX) * p2.w;
        if (idx === 0) ctx.moveTo(px, yPos);
        else ctx.lineTo(px, yPos);
      });
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Start dot (t=0)
      const startX = p2.x + (Math.min(Bseries[0] / Bmsy, maxX - 0.03) / maxX) * p2.w;
      ctx.beginPath();
      ctx.arc(startX, yPos, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 2;
      ctx.stroke();

      // End dot (t=30)
      const endX = p2.x + (Math.min(finalB / Bmsy, maxX - 0.03) / maxX) * p2.w;
      ctx.beginPath();
      ctx.arc(endX, yPos, 6.2, 0, Math.PI * 2);
      ctx.fillStyle = bRatio >= 1 && fRatio <= 1 ? C.secondary : fRatio > 1 && bRatio < 1 ? C.coral : C.amber;
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.strokeStyle = C.axis;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(p2.x, p2.y, p2.w, p2.h);

      // Axis titles
      ctx.fillStyle = C.inkMuted;
      ctx.font = "500 10px 'IBM Plex Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText("B / B_MSY (1.0 = MSY水準)", p2.x + p2.w / 2, p2.y + p2.h + 15);
      ctx.textAlign = "right";
      ctx.fillText("1.0", p2.x - 5, yOne + 3);
      ctx.fillText("2.0", p2.x - 5, p2.y + 12);
      ctx.textAlign = "left";
    }

    [rInput, kInput, fInput, b0Input].forEach((el) => el.addEventListener("input", () => {
      presetBtns.forEach((b) => b.classList.remove("is-active"));
      draw();
    }));

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-msy-preset");
        const p = PRESETS[key];
        if (!p) return;
        presetBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        rInput.value = p.r;
        kInput.value = p.k;
        fInput.value = p.f;
        b0Input.value = p.b0;
        draw();
      });
    });

    draw();
    return { redraw: draw };
  }

  /* ========================================================================
     LAB 2: 海洋前線（黒潮・親潮フロント）・沿岸湧昇・水温適応シミュレーター
     ======================================================================== */
  function initOceanFrontLab() {
    const canvas = document.getElementById("canvas-ocean");
    if (!canvas) return null;

    const dtInput = document.getElementById("ocean-dt");
    const upwellInput = document.getElementById("ocean-upwell");
    const nutrInput = document.getElementById("ocean-nutrients");
    const dtVal = document.getElementById("ocean-dt-val");
    const upwellVal = document.getElementById("ocean-upwell-val");
    const nutrVal = document.getElementById("ocean-nutrients-val");

    const outShift = document.getElementById("ocean-out-shift");
    const outPp = document.getElementById("ocean-out-pp");
    const outHsi = document.getElementById("ocean-out-hsi");
    const outThermo = document.getElementById("ocean-out-thermo");
    const insight = document.getElementById("ocean-insight");
    const speciesBtns = document.querySelectorAll("[data-ocean-species]");

    const SPECIES = {
      saury: { name: "サンマ", optTemp: 15.0, sigma: 2.6, depthPref: 28, color: "#E6F4F9", bodyLen: 15 },
      sardine: { name: "マイワシ", optTemp: 16.5, sigma: 3.0, depthPref: 35, color: "#D5F0E8", bodyLen: 12 },
      skipjack: { name: "カツオ", optTemp: 21.5, sigma: 2.8, depthPref: 42, color: "#FCE3C4", bodyLen: 17 },
      tuna: { name: "クロマグロ", optTemp: 19.5, sigma: 4.0, depthPref: 68, color: "#F7D4C6", bodyLen: 23 }
    };

    let activeSpecies = "saury";
    let phase = 0;

    function computeState() {
      const sp = SPECIES[activeSpecies];
      const dT = parseFloat(dtInput.value);
      const upwell = parseFloat(upwellInput.value); // 0 to 100
      const nutr = parseFloat(nutrInput.value); // 0.3 to 3.0

      dtVal.textContent = (dT >= 0 ? "+" : "") + dT.toFixed(1) + " ℃";
      upwellVal.textContent = upwell.toFixed(0) + " %";
      nutrVal.textContent = nutr.toFixed(1) + " mg/m³";

      // Latitudinal transect 32°N (Kuroshio warm south) -> 44°N (Oyashio cold north)
      // Base SST at 32°N = 24.5°C, at 44°N = 9.5°C => gradient -1.25°C / deg lat
      // Upwelling cools front/north slightly & lifts thermocline
      const thermoclineDepth = Math.max(18, Math.round(78 - upwell * 0.42 + dT * 5.5));
      const baseLat = 32 + (24.5 - sp.optTemp) / 1.25;
      const shiftedLat = Math.max(32.5, Math.min(43.8, baseLat + (dT / 1.25) - (upwell * 0.008)));
      const shiftKm = Math.round((shiftedLat - baseLat) * 111);

      const primaryProd = Math.round(280 * nutr * (0.65 + (upwell / 100) * 1.45) * (1 - Math.max(0, dT - 1.5) * 0.08));
      const thermalPenalty = shiftedLat > 43.2 ? 0.62 : 1.0;
      const hsi = Math.max(0.12, Math.min(0.99, (0.38 + (upwell / 100) * 0.35 + (nutr / 3) * 0.28) * thermalPenalty));

      outShift.textContent = (shiftKm >= 0 ? "北へ +" : "南へ ") + Math.abs(shiftKm) + " km";
      outPp.textContent = primaryProd.toLocaleString("ja-JP") + " mgC/m²/d";
      outHsi.textContent = hsi.toFixed(2);
      outThermo.textContent = thermoclineDepth + " m";

      setStatusClass(outShift, Math.abs(shiftKm) > 160 ? "is-danger" : Math.abs(shiftKm) > 70 ? "is-warn" : "is-good");
      setStatusClass(outHsi, hsi >= 0.72 ? "is-good" : hsi >= 0.48 ? "is-warn" : "is-danger");

      let tone = "";
      let msg = "";
      if (dT >= 2.0) {
        tone = "danger";
        msg = `<strong>海洋熱波・温暖化シフト警告：</strong> 表層水温が +${dT.toFixed(1)}℃ 上昇し、${sp.name}の適水温帯（約 ${sp.optTemp}℃）が約 <strong>${Math.abs(shiftKm)} km 北上</strong>（北緯 ${shiftedLat.toFixed(1)}° 付近）しました。三陸〜道東の伝統的沿岸漁場から魚群が遠ざかり、水温躍層強化により栄養塩湧昇も阻害されやすくなります。`;
      } else if (upwell >= 65) {
        msg = `<strong>好漁場形成（強湧昇・潮目濃縮）：</strong> 強い湧昇流と黒潮・親潮フロントが深層の栄養塩を光合成層（水深 ${thermoclineDepth}m 以浅）へ供給。基礎生産量 ${primaryProd} mgC/m²/day の豊かな餌場に${sp.name}が高密度集積しています（HSI = ${hsi.toFixed(2)}）。`;
      } else {
        tone = hsi < 0.5 ? "warn" : "";
        msg = `<strong>${sp.name}（適水温 ${sp.optTemp}℃ 前後）：</strong> 現在の好適中心は北緯 ${shiftedLat.toFixed(1)}°・水深 ${sp.depthPref}m 付近。湧昇強度を上げると水温躍層が浅くなり、植物プランクトンと好漁場指数（HSI）が大きく上昇します。`;
      }
      setInsight(insight, msg, tone);

      return { sp, dT, upwell, nutr, thermoclineDepth, shiftedLat, hsi };
    }

    function drawFrame() {
      const st = computeState();
      const { ctx, w, h } = setupCanvas(canvas);

      const padL = 48;
      const padR = 16;
      const padT = 30;
      const padB = 34;
      const pw = w - padL - padR;
      const ph = h - padT - padB;

      // Background ocean water column gradient (left=South warm Kuroshio, right=North cold Oyashio)
      const horizGrad = ctx.createLinearGradient(padL, 0, padL + pw, 0);
      horizGrad.addColorStop(0, "#124E78");     // Kuroshio warm indigo
      horizGrad.addColorStop(0.52, "#0E6974");  // Front mixing zone
      horizGrad.addColorStop(1, "#104F55");     // Oyashio cold viridian
      ctx.fillStyle = "#FAF8F3";
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.beginPath();
      ctx.rect(padL, padT, pw, ph);
      ctx.clip();

      ctx.fillStyle = horizGrad;
      ctx.fillRect(padL, padT, pw, ph);

      // Deep ocean darkening
      const depthGrad = ctx.createLinearGradient(0, padT, 0, padT + ph);
      depthGrad.addColorStop(0, "rgba(255,255,255,0.08)");
      depthGrad.addColorStop(0.32, "rgba(10,25,38,0.08)");
      depthGrad.addColorStop(1, "rgba(6,17,28,0.78)");
      ctx.fillStyle = depthGrad;
      ctx.fillRect(padL, padT, pw, ph);

      // Phytoplankton / Chlorophyll bloom cloud near front & upwelling zone
      const frontFrac = Math.max(0.25, Math.min(0.82, 0.50 + st.dT * 0.065));
      const bloomX = padL + pw * (frontFrac + 0.08);
      const bloomY = padT + ph * 0.18;
      const bloomAlpha = Math.min(0.55, 0.14 + (st.upwell / 100) * 0.25 + (st.nutr / 3) * 0.22);
      const bloomGrad = ctx.createRadialGradient(bloomX, bloomY, 10, bloomX, bloomY, pw * 0.32);
      bloomGrad.addColorStop(0, `rgba(116, 227, 178, ${bloomAlpha})`);
      bloomGrad.addColorStop(0.6, `rgba(60, 184, 148, ${bloomAlpha * 0.4})`);
      bloomGrad.addColorStop(1, "rgba(60, 184, 148, 0)");
      ctx.fillStyle = bloomGrad;
      ctx.fillRect(padL, padT, pw, ph * 0.65);

      // Draw Thermocline curve (shallower toward north / with strong upwelling)
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        const x = padL + u * pw;
        const slope = (1 - u) * 32 - u * 16;
        const wave = Math.sin(u * 9 + phase * 0.03) * 3;
        const depthM = Math.max(12, Math.min(220, st.thermoclineDepth + slope + wave));
        const y = padT + (depthM / 250) * ph;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = "rgba(255, 224, 148, 0.85)";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Upwelling rising arrows in northern/front side
      const arrowCount = Math.max(2, Math.round(st.upwell / 20));
      for (let i = 0; i < arrowCount; i++) {
        const ax = padL + pw * (frontFrac + 0.04 + i * 0.075);
        if (ax > padL + pw - 14) continue;
        const animOffset = ((phase * 0.8 + i * 19) % 44);
        const ayBottom = padT + ph * 0.86 - animOffset;
        const ayTop = ayBottom - 36;
        ctx.strokeStyle = "rgba(155, 240, 212, 0.72)";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(ax, ayBottom);
        ctx.lineTo(ax, ayTop);
        ctx.lineTo(ax - 4.5, ayTop + 6);
        ctx.moveTo(ax, ayTop);
        ctx.lineTo(ax + 4.5, ayTop + 6);
        ctx.stroke();
      }

      // Draw Front vertical indicator ("潮目 / フロント")
      const fx = padL + pw * frontFrac;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.42)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(fx, padT);
      ctx.lineTo(fx, padT + ph * 0.75);
      ctx.stroke();

      ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
      ctx.font = "700 10.5px 'Noto Sans JP', sans-serif";
      ctx.fillText("潮目（海洋前線）", Math.min(padL + pw - 96, fx + 6), padT + 18);

      // Draw schooling target fish at their optimal shifted latitude
      const fishLatFrac = Math.max(0.08, Math.min(0.92, (st.shiftedLat - 32) / 12));
      const schoolX = padL + pw * fishLatFrac;
      const schoolY = padT + (st.sp.depthPref / 250) * ph + 16;
      const count = Math.round(6 + st.hsi * 12);

      // Subtle optimal habitat halo
      const halo = ctx.createRadialGradient(schoolX, schoolY, 4, schoolX, schoolY, 54);
      halo.addColorStop(0, "rgba(255, 245, 214, 0.25)");
      halo.addColorStop(1, "rgba(255, 245, 214, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(schoolX, schoolY, 54, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < count; i++) {
        const ang = (i * 2.39996) + phase * 0.015;
        const rad = 8 + (i % 5) * 9;
        const fxPos = schoolX + Math.cos(ang) * rad * 1.45;
        const fyPos = schoolY + Math.sin(ang) * rad * 0.62;
        const len = st.sp.bodyLen;
        ctx.save();
        ctx.translate(fxPos, fyPos);
        ctx.fillStyle = st.sp.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, len * 0.5, len * 0.18, 0, 0, Math.PI * 2);
        ctx.fill();
        // Tail fin
        ctx.beginPath();
        ctx.moveTo(len * 0.42, 0);
        ctx.lineTo(len * 0.72, -len * 0.2);
        ctx.lineTo(len * 0.72, len * 0.2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Current labels inside ocean
      ctx.fillStyle = "rgba(255, 232, 200, 0.9)";
      ctx.font = "700 11px 'Noto Sans JP', sans-serif";
      ctx.fillText("◀ 黒潮（暖流・高温）", padL + 10, padT + ph - 14);
      ctx.textAlign = "right";
      ctx.fillStyle = "rgba(182, 245, 224, 0.92)";
      ctx.fillText("親潮（寒流・富栄養）▶", padL + pw - 10, padT + ph - 14);
      ctx.textAlign = "left";

      // Thermocline label
      ctx.fillStyle = "rgba(255, 230, 165, 0.95)";
      ctx.font = "600 10px 'Noto Sans JP', sans-serif";
      ctx.fillText(`水温躍層 (~${st.thermoclineDepth}m)`, padL + 10, padT + (st.thermoclineDepth / 250) * ph + 26);

      ctx.restore();

      // Frame & Axes
      ctx.strokeStyle = C.axis;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(padL, padT, pw, ph);

      // Depth Y ticks
      ctx.fillStyle = C.inkMuted;
      ctx.font = "500 10px 'IBM Plex Mono', monospace";
      ctx.textAlign = "right";
      [0, 50, 100, 150, 200, 250].forEach((d) => {
        const y = padT + (d / 250) * ph;
        ctx.fillText(d + "m", padL - 6, y + 3);
      });

      // Latitude X ticks
      ctx.textAlign = "center";
      [32, 35, 38, 41, 44].forEach((lat) => {
        const x = padL + ((lat - 32) / 12) * pw;
        ctx.fillText(lat + "°N", x, padT + ph + 16);
      });
      ctx.textAlign = "left";

      // Header title inside canvas
      ctx.fillStyle = C.ink;
      ctx.font = "700 11.5px 'Noto Sans JP', sans-serif";
      ctx.fillText(`日本東方海域 断面模式図（対象：${st.sp.name}｜好適中心 北緯 ${st.shiftedLat.toFixed(1)}°）`, padL, 19);
    }

    let rafId = null;
    function tick() {
      phase += 1;
      drawFrame();
      rafId = window.requestAnimationFrame(tick);
    }

    // Animate gently only when near viewport to save battery
    const observer = typeof IntersectionObserver === "function"
      ? new IntersectionObserver((entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              if (!rafId) rafId = window.requestAnimationFrame(tick);
            } else if (rafId) {
              window.cancelAnimationFrame(rafId);
              rafId = null;
            }
          });
        }, { threshold: 0.05 })
      : null;

    if (observer) observer.observe(canvas);
    else drawFrame();

    [dtInput, upwellInput, nutrInput].forEach((el) => el.addEventListener("input", drawFrame));

    speciesBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeSpecies = btn.getAttribute("data-ocean-species");
        speciesBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        drawFrame();
      });
    });

    drawFrame();
    return { redraw: drawFrame };
  }

  /* ========================================================================
     LAB 3: von Bertalanffy 成長曲線（VBGF）＆ 海洋栄養段階ピラミッド
     ======================================================================== */
  function initGrowthTrophicLab() {
    const canvas = document.getElementById("canvas-growth");
    if (!canvas) return null;

    const btnVbgf = document.getElementById("mode-vbgf-btn");
    const btnTrophic = document.getElementById("mode-trophic-btn");
    const panelVbgf = document.getElementById("controls-vbgf");
    const panelTrophic = document.getElementById("controls-trophic");

    const spSelect = document.getElementById("vbgf-species");
    const linfInput = document.getElementById("vbgf-linf");
    const kInput = document.getElementById("vbgf-k");
    const minSizeInput = document.getElementById("vbgf-minsize");
    const linfVal = document.getElementById("vbgf-linf-val");
    const kVal = document.getElementById("vbgf-k-val");
    const minSizeVal = document.getElementById("vbgf-minsize-val");

    const effInput = document.getElementById("trophic-eff");
    const targetInput = document.getElementById("trophic-target");
    const effVal = document.getElementById("trophic-eff-val");
    const targetVal = document.getElementById("trophic-target-val");

    const m1L = document.getElementById("growth-m1-label");
    const m1V = document.getElementById("growth-m1-val");
    const m2L = document.getElementById("growth-m2-label");
    const m2V = document.getElementById("growth-m2-val");
    const m3L = document.getElementById("growth-m3-label");
    const m3V = document.getElementById("growth-m3-val");
    const m4L = document.getElementById("growth-m4-label");
    const m4V = document.getElementById("growth-m4-val");
    const insight = document.getElementById("growth-insight");

    const SPECIES_VBGF = {
      tuna: { name: "太平洋クロマグロ", Linf: 250, K: 0.17, t0: -0.3, a: 0.000018, b: 3.0, maxAge: 15, Lmat: 115 },
      madai: { name: "マダイ", Linf: 72, K: 0.24, t0: -0.2, a: 0.000022, b: 2.98, maxAge: 15, Lmat: 32 },
      sardine: { name: "マイワシ", Linf: 24, K: 0.65, t0: -0.15, a: 0.000011, b: 3.05, maxAge: 7, Lmat: 15 },
      salmon: { name: "シロザケ", Linf: 82, K: 0.42, t0: -0.1, a: 0.000013, b: 3.02, maxAge: 8, Lmat: 56 }
    };

    let mode = "vbgf";

    function applySpeciesPreset() {
      const sp = SPECIES_VBGF[spSelect.value] || SPECIES_VBGF.tuna;
      linfInput.max = sp.Linf > 120 ? 300 : 120;
      linfInput.min = 18;
      linfInput.value = sp.Linf;
      kInput.value = sp.K;
      minSizeInput.max = Math.round(sp.Linf * 0.85);
      minSizeInput.min = Math.round(sp.Linf * 0.15);
      minSizeInput.value = Math.round(sp.Lmat);
    }

    function drawVbgf() {
      const sp = SPECIES_VBGF[spSelect.value] || SPECIES_VBGF.tuna;
      const Linf = parseFloat(linfInput.value);
      const K = parseFloat(kInput.value);
      const minSize = parseFloat(minSizeInput.value);
      const t0 = sp.t0;
      const maxAge = sp.maxAge;
      const Lmat = Math.round(Linf * (sp.Lmat / sp.Linf));

      linfVal.textContent = Linf.toFixed(0) + " cm";
      kVal.textContent = K.toFixed(2) + " /年";
      minSizeVal.textContent = minSize.toFixed(0) + " cm";

      // Age at which fish reaches minSize and Lmat
      const ageAtMin = minSize < Linf ? t0 - Math.log(1 - minSize / Linf) / K : maxAge;
      const ageAtMat = Lmat < Linf ? t0 - Math.log(1 - Lmat / Linf) / K : maxAge;
      const wMax = sp.a * Math.pow(Linf, sp.b); // kg
      const wAtMin = sp.a * Math.pow(minSize, sp.b); // kg

      m1L.textContent = "理論最大体重 W∞";
      m1V.textContent = wMax >= 10 ? wMax.toFixed(1) + " kg" : (wMax * 1000).toFixed(0) + " g";
      m2L.textContent = "成熟体長 L_m（目安）";
      m2V.textContent = `${Lmat} cm (${Math.max(0.5, ageAtMat).toFixed(1)}歳)`;
      m3L.textContent = "規制体長時の体重";
      m3V.textContent = wAtMin >= 1 ? wAtMin.toFixed(2) + " kg" : (wAtMin * 1000).toFixed(0) + " g";
      m4L.textContent = "未成熟魚保護判定";

      if (minSize >= Lmat) {
        m4V.textContent = "良好（産卵後漁獲）";
        setStatusClass(m4V, "is-good");
        setInsight(insight, `<strong>成長乱獲・加入乱獲を防止：</strong> 漁獲規制サイズ（${minSize} cm・約${Math.max(0.2, ageAtMin).toFixed(1)}歳）が成熟体長（${Lmat} cm）以上にあるため、多くの個体が少なくとも1回は産卵を経験してから漁獲されます。体重は体長の約3乗（W = aL³）で急増するため、少し待って獲るだけで水揚げ重量も飛躍的に増えます。`, "");
      } else {
        m4V.textContent = "要注意（未成魚漁獲）";
        setStatusClass(m4V, "is-danger");
        setInsight(insight, `<strong>未成魚漁獲のリスク：</strong> 規制サイズ ${minSize} cm は成熟体長 ${Lmat} cm を下回っています。体長が半分のうちに獲ると体重は約 1/8 にしかならず（成長乱獲）、さらに産卵前の親魚候補が減る（加入乱獲）二重の損失が発生します。`, "danger");
      }

      const { ctx, w, h } = setupCanvas(canvas);
      ctx.fillStyle = C.paper;
      ctx.fillRect(0, 0, w, h);

      const padL = 54, padR = 56, padT = 36, padB = 44;
      const pw = w - padL - padR;
      const ph = h - padT - padB;

      ctx.fillStyle = C.ink;
      ctx.font = "700 12px 'Noto Sans JP', sans-serif";
      ctx.fillText(`von Bertalanffy 体長 L(t) と体重 W(t) 成長曲線（${sp.name}）`, padL, 21);

      // Grid
      ctx.strokeStyle = C.grid;
      ctx.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        const y = padT + (ph * i) / 4;
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(padL + pw, y);
        ctx.stroke();

        ctx.fillStyle = C.primary;
        ctx.font = "500 10px 'IBM Plex Mono', monospace";
        ctx.textAlign = "right";
        ctx.fillText(((Linf * 1.05) * (1 - i / 4)).toFixed(0) + "cm", padL - 6, y + 3);

        ctx.fillStyle = C.secondary;
        ctx.textAlign = "left";
        const wTick = (wMax * 1.05) * (1 - i / 4);
        ctx.fillText(wMax >= 10 ? wTick.toFixed(0) + "kg" : (wTick * 1000).toFixed(0) + "g", padL + pw + 6, y + 3);
      }

      // Highlight protected juvenile zone below minSize
      const yMin = padT + ph * (1 - minSize / (Linf * 1.05));
      ctx.fillStyle = "rgba(13, 91, 120, 0.07)";
      ctx.fillRect(padL, yMin, pw, padT + ph - yMin);

      // Mature line Lmat
      const yMat = padT + ph * (1 - Lmat / (Linf * 1.05));
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = C.amber;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(padL, yMat);
      ctx.lineTo(padL + pw, yMat);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = C.amber;
      ctx.font = "600 10px 'Noto Sans JP', sans-serif";
      ctx.fillText(`成熟体長 L_m (${Lmat}cm)`, padL + 8, yMat - 5);

      // Min landing size line
      ctx.strokeStyle = C.coral;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(padL, yMin);
      ctx.lineTo(padL + pw, yMin);
      ctx.stroke();
      ctx.fillStyle = C.coral;
      ctx.textAlign = "right";
      ctx.fillText(`漁獲規制 ${minSize}cm`, padL + pw - 8, yMin - 5);
      ctx.textAlign = "left";

      // Plot L(t) curve
      ctx.beginPath();
      for (let i = 0; i <= 100; i++) {
        const age = (i / 100) * maxAge;
        const L = Math.max(0, Linf * (1 - Math.exp(-K * (age - t0))));
        const x = padL + (age / maxAge) * pw;
        const y = padT + ph * (1 - L / (Linf * 1.05));
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = C.primary;
      ctx.lineWidth = 2.8;
      ctx.stroke();

      // Plot W(t) S-shaped curve
      ctx.beginPath();
      for (let i = 0; i <= 100; i++) {
        const age = (i / 100) * maxAge;
        const L = Math.max(0, Linf * (1 - Math.exp(-K * (age - t0))));
        const W = sp.a * Math.pow(L, sp.b);
        const x = padL + (age / maxAge) * pw;
        const y = padT + ph * (1 - W / (wMax * 1.05));
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = C.secondary;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Frame + X ticks
      ctx.strokeStyle = C.axis;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(padL, padT, pw, ph);

      ctx.fillStyle = C.inkMuted;
      ctx.font = "500 10px 'IBM Plex Mono', monospace";
      ctx.textAlign = "center";
      const step = maxAge <= 8 ? 2 : 3;
      for (let a = 0; a <= maxAge; a += step) {
        const x = padL + (a / maxAge) * pw;
        ctx.fillText(a + "歳", x, padT + ph + 16);
      }
      ctx.textAlign = "left";

      // Legend
      ctx.fillStyle = C.primary;
      ctx.fillRect(padL, padT + ph + 26, 14, 3);
      ctx.fillStyle = C.inkSec;
      ctx.font = "500 10.5px 'Noto Sans JP', sans-serif";
      ctx.fillText("体長 L(t) [左軸]", padL + 19, padT + ph + 31);

      ctx.fillStyle = C.secondary;
      ctx.fillRect(padL + 132, padT + ph + 26, 14, 3);
      ctx.fillStyle = C.inkSec;
      ctx.fillText("体重 W(t) = aL³ [右軸・S字成長]", padL + 151, padT + ph + 31);
    }

    function drawTrophic() {
      const effPct = parseFloat(effInput.value); // 5 to 20 %
      const targetKg = parseFloat(targetInput.value); // 1 to 10 kg
      const E = effPct / 100;

      effVal.textContent = effPct.toFixed(0) + " %";
      targetVal.textContent = targetKg.toFixed(0) + " kg";

      // Required phytoplankton for 1 kg of Sardine (TL 3.0) vs Tuna (TL 4.5)
      const reqSardine = targetKg / Math.pow(E, 2.0);
      const reqTuna = targetKg / Math.pow(E, 3.5);
      const ratioTunaVsSardine = reqTuna / reqSardine;

      m1L.textContent = "イワシ (TL 3.0) 必要基礎生産";
      m1V.textContent = Math.round(reqSardine).toLocaleString("ja-JP") + " kg";
      m2L.textContent = "クロマグロ (TL 4.5) 必要基礎生産";
      m2V.textContent = reqTuna >= 1000 ? (reqTuna / 1000).toFixed(1) + " t" : Math.round(reqTuna) + " kg";
      m3L.textContent = "マグロ / イワシ 負荷倍率";
      m3V.textContent = ratioTunaVsSardine.toFixed(1) + " 倍";
      m4L.textContent = "生態効率 (転送率)";
      m4V.textContent = effPct.toFixed(0) + " % / 段階";

      setStatusClass(m4V, effPct >= 12 ? "is-good" : effPct >= 8 ? "is-warn" : "is-danger");
      setInsight(insight, `<strong>栄養段階（Trophic Level）と海の生産力：</strong> 生態効率 ${effPct}% の海では、クロマグロ（TL 4.5）${targetKg} kg を育てるのに植物プランクトンが <strong>${reqTuna >= 1000 ? (reqTuna / 1000).toFixed(1) + " トン" : Math.round(reqTuna) + " kg"}</strong> 必要です。これはマイワシ（TL 3.0）の約 <strong>${ratioTunaVsSardine.toFixed(1)} 倍</strong> にあたり、「小さな浮魚や貝・海藻を食卓に取り入れること」が地球の海洋資源を持続させる上でいかに合理的かを示しています。`, "");

      const { ctx, w, h } = setupCanvas(canvas);
      ctx.fillStyle = C.paper;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = C.ink;
      ctx.font = "700 12px 'Noto Sans JP', sans-serif";
      ctx.fillText(`海洋生態ピラミッド（クロマグロ ${targetKg} kg を支える各栄養段階のバイオマス）`, 24, 24);

      const levels = [
        { tl: "TL 4.5", name: "頂点捕食者（クロマグロ等）", kg: targetKg, color: "#CF4820", widthFrac: 0.14 },
        { tl: "TL 4.0", name: "肉食魚（サバ・イカ・カツオ等）", kg: targetKg / Math.pow(E, 0.5), color: "#D47A20", widthFrac: 0.28 },
        { tl: "TL 3.0", name: "小型浮魚（マイワシ・サンマ等）", kg: targetKg / Math.pow(E, 1.5), color: "#0D5B78", widthFrac: 0.48 },
        { tl: "TL 2.0", name: "動物プランクトン（カイアシ類・オキアミ）", kg: targetKg / Math.pow(E, 2.5), color: "#1A7678", widthFrac: 0.70 },
        { tl: "TL 1.0", name: "植物プランクトン（一次生産者）", kg: targetKg / Math.pow(E, 3.5), color: "#19705E", widthFrac: 0.92 }
      ];

      const topY = 46;
      const availH = h - 68;
      const rowH = availH / levels.length;
      const maxBarW = w - 60;
      const cx = w / 2;

      levels.forEach((lv, idx) => {
        const y = topY + idx * rowH;
        const barW = maxBarW * lv.widthFrac;
        const nextW = idx < levels.length - 1 ? maxBarW * levels[idx + 1].widthFrac : Math.min(maxBarW, barW * 1.04);
        const topW = idx === 0 ? barW * 0.65 : barW;
        const botW = idx === levels.length - 1 ? maxBarW * 0.96 : nextW * 0.96;

        ctx.beginPath();
        ctx.moveTo(cx - topW / 2, y + 3);
        ctx.lineTo(cx + topW / 2, y + 3);
        ctx.lineTo(cx + botW / 2, y + rowH - 5);
        ctx.lineTo(cx - botW / 2, y + rowH - 5);
        ctx.closePath();
        ctx.fillStyle = lv.color;
        ctx.fill();

        const kgText = lv.kg >= 1000 ? (lv.kg / 1000).toFixed(1) + " t" : lv.kg >= 10 ? Math.round(lv.kg).toLocaleString("ja-JP") + " kg" : lv.kg.toFixed(1) + " kg";

        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.font = "700 11.5px 'Noto Sans JP', sans-serif";
        if (idx === 0) {
          ctx.fillStyle = C.ink;
          ctx.fillText(`${lv.tl} ${lv.name}：${kgText}`, cx, y - 3);
        } else {
          ctx.fillText(`${lv.tl} ${lv.name}`, cx, y + rowH * 0.44);
          ctx.font = "700 12px 'IBM Plex Mono', monospace";
          ctx.fillText(kgText, cx, y + rowH * 0.76);
        }
      });
      ctx.textAlign = "left";
    }

    function draw() {
      if (mode === "vbgf") drawVbgf();
      else drawTrophic();
    }

    btnVbgf.addEventListener("click", () => {
      mode = "vbgf";
      btnVbgf.classList.add("is-active");
      btnTrophic.classList.remove("is-active");
      panelVbgf.hidden = false;
      panelTrophic.hidden = true;
      draw();
    });

    btnTrophic.addEventListener("click", () => {
      mode = "trophic";
      btnTrophic.classList.add("is-active");
      btnVbgf.classList.remove("is-active");
      panelTrophic.hidden = false;
      panelVbgf.hidden = true;
      draw();
    });

    spSelect.addEventListener("change", () => {
      applySpeciesPreset();
      draw();
    });

    [linfInput, kInput, minSizeInput, effInput, targetInput].forEach((el) => el.addEventListener("input", draw));

    applySpeciesPreset();
    draw();
    return { redraw: draw };
  }

  /* ========================================================================
     LAB 4: 閉鎖循環式陸上養殖（RAS）水質・硝化バランス＆NH₃毒性シミュレーター
     ======================================================================== */
  function initRasAquacultureLab() {
    const canvas = document.getElementById("canvas-ras");
    if (!canvas) return null;

    const densInput = document.getElementById("ras-density");
    const tempInput = document.getElementById("ras-temp");
    const phInput = document.getElementById("ras-ph");
    const bioInput = document.getElementById("ras-biofilter");
    const exchInput = document.getElementById("ras-exchange");

    const densVal = document.getElementById("ras-density-val");
    const tempVal = document.getElementById("ras-temp-val");
    const phVal = document.getElementById("ras-ph-val");
    const bioVal = document.getElementById("ras-biofilter-val");
    const exchVal = document.getElementById("ras-exchange-val");

    const outNh3 = document.getElementById("ras-out-nh3");
    const outDo = document.getElementById("ras-out-do");
    const outFcr = document.getElementById("ras-out-fcr");
    const outStatus = document.getElementById("ras-out-status");
    const insight = document.getElementById("ras-insight");
    const presetBtns = document.querySelectorAll("[data-ras-preset]");

    const PRESETS = {
      optimal: { density: 45, temp: 16, ph: 7.3, bio: 85, exch: 6 },
      "high-ph": { density: 50, temp: 24, ph: 8.4, bio: 75, exch: 5 },
      overstock: { density: 95, temp: 22, ph: 7.7, bio: 55, exch: 4 },
      "low-bio": { density: 55, temp: 18, ph: 7.5, bio: 25, exch: 8 }
    };

    // Emerson et al. (1975) fraction of unionized NH3
    function unionizedFraction(tempC, pH) {
      const Tk = tempC + 273.15;
      const pKa = 0.09018 + 2729.92 / Tk;
      return 1 / (1 + Math.pow(10, pKa - pH));
    }

    function draw() {
      const density = parseFloat(densInput.value); // kg/m^3
      const temp = parseFloat(tempInput.value); // C
      const pH = parseFloat(phInput.value);
      const bioCap = parseFloat(bioInput.value); // % capacity
      const exchPct = parseFloat(exchInput.value); // %/day

      densVal.textContent = density.toFixed(0) + " kg/m³";
      tempVal.textContent = temp.toFixed(1) + " ℃";
      phVal.textContent = "pH " + pH.toFixed(2);
      bioVal.textContent = bioCap.toFixed(0) + " %";
      exchVal.textContent = exchPct.toFixed(0) + " %/日";

      // Coupled 14-day nitrogen model (mg-N / L) with realistic RAS hydraulic turnover (~24-36x/day)
      // Feed ~ 1.5% BW/day, TAN excretion ~ 0.032 kg TAN / kg feed -> ~0.48 g TAN / kg fish / day
      const tempFactor = Math.pow(1.045, temp - 16);
      const tanLoad = density * 0.015 * 0.032 * 1000 * tempFactor; // mg/L/day
      const bioFrac = bioCap / 100;
      const kNit1 = bioFrac * 26.0 * Math.pow(1.035, temp - 16); // NH4 -> NO2 (/day, high RAS turnover)
      // Nitrobacter lags more strongly when biofilter is immature (low bioCap)
      const kNit2 = (bioFrac * bioFrac * 34.0 + bioFrac * 18.0) * Math.pow(1.035, temp - 16); // NO2 -> NO3 (/day)
      const flush = exchPct / 100;

      const days = 14;
      const tanArr = [0.45], nh3Arr = [], no2Arr = [0.12], no3Arr = [12.0];
      const fNh3 = unionizedFraction(temp, pH);
      nh3Arr.push(tanArr[0] * fNh3);

      let tan = tanArr[0], no2 = no2Arr[0], no3 = no3Arr[0];
      for (let d = 1; d <= days; d++) {
        // Use 64 substeps/day for smooth unconditionally stable ODE integration
        const steps = 64;
        const dt = 1 / steps;
        for (let s = 0; s < steps; s++) {
          const ox1 = kNit1 * tan;
          const ox2 = kNit2 * no2;
          // Ramp load smoothly over first 4 days to visualize startup transient
          const ramp = Math.min(1, (d - 1 + s / steps + 0.5) / 4.5);
          tan = Math.max(0.02, tan + (tanLoad * (0.45 + 0.55 * ramp) - ox1 - flush * tan) * dt);
          no2 = Math.max(0.01, no2 + (ox1 - ox2 - flush * no2) * dt);
          no3 = Math.max(1.0, no3 + (ox2 * 0.14 - flush * no3) * dt);
        }
        tanArr.push(tan);
        nh3Arr.push(tan * fNh3);
        no2Arr.push(no2);
        no3Arr.push(no3);
      }

      const finalNh3 = nh3Arr[days]; // mg/L (safe < 0.025, warn < 0.05, danger >= 0.05)
      const finalNo2 = no2Arr[days];
      const finalNo3 = no3Arr[days];

      // Dissolved Oxygen (DO) equilibrium estimate (mg/L)
      const doSat = 14.62 - 0.3898 * temp + 0.006969 * temp * temp - 0.00005897 * temp * temp * temp;
      const doDemand = (density / 100) * 3.1 * tempFactor;
      const doLevel = Math.max(2.2, Math.min(doSat * 1.15, doSat * 0.95 - doDemand + 1.4));

      // Estimated FCR (worsens under NH3/DO stress)
      const stressPenalty = (finalNh3 > 0.025 ? (finalNh3 - 0.025) * 6.5 : 0) + (doLevel < 6.0 ? (6.0 - doLevel) * 0.22 : 0);
      const fcr = Math.min(2.8, 1.18 + stressPenalty);

      outNh3.textContent = finalNh3.toFixed(3) + " mg/L";
      outDo.textContent = doLevel.toFixed(1) + " mg/L";
      outFcr.textContent = fcr.toFixed(2);

      let statusText = "安全運転";
      let statusCls = "is-good";
      let tone = "";
      let msg = "";

      if (finalNh3 >= 0.05 || doLevel < 5.0 || finalNo2 > 1.2) {
        statusText = "危険（水質悪化）";
        statusCls = "is-danger";
        tone = "danger";
        msg = `<strong>急性毒性リスク発生：</strong> 現在の条件（${temp.toFixed(1)}℃・pH ${pH.toFixed(2)}）では全アンモニアのうち <strong>${(fNh3 * 100).toFixed(1)}%</strong> が猛毒の非イオン化 NH₃（${finalNh3.toFixed(3)} mg/L、安全基準 &lt;0.025）へ変換されています。pH を 7.2〜7.5 付近に抑え、生物濾過能力や換水率を増強してください。`;
      } else if (finalNh3 >= 0.025 || doLevel < 6.5 || finalNo3 > 120) {
        statusText = "注意（ストレス域）";
        statusCls = "is-warn";
        tone = "warn";
        msg = `<strong>慢性ストレス警戒：</strong> NH₃ = ${finalNh3.toFixed(3)} mg/L、硝酸 NO₃⁻ = ${finalNo3.toFixed(0)} mg/L。魚の摂餌効率が低下し推定 FCR が ${fcr.toFixed(2)} まで悪化しています。生物濾過の強化または換水率アップで改善します。`;
      } else {
        msg = `<strong>理想的な硝化バランス：</strong> 生物濾過槽が排泄アンモニアを速やかに低毒性の NO₃⁻（${finalNo3.toFixed(0)} mg/L）へ酸化。NH₃ 比率は ${(fNh3 * 100).toFixed(2)}%（${finalNh3.toFixed(3)} mg/L）に抑えられ、溶存酸素 DO = ${doLevel.toFixed(1)} mg/L・推定 FCR = <strong>${fcr.toFixed(2)}</strong> の高効率循環養殖が維持されています。`;
      }

      outStatus.textContent = statusText;
      setStatusClass(outStatus, statusCls);
      setStatusClass(outNh3, finalNh3 < 0.025 ? "is-good" : finalNh3 < 0.05 ? "is-warn" : "is-danger");
      setStatusClass(outDo, doLevel >= 6.5 ? "is-good" : doLevel >= 5.0 ? "is-warn" : "is-danger");
      setInsight(insight, msg, tone);

      // Draw Canvas: Top schematic RAS flow + Bottom 14-day NH3 & TAN & NO2 curves
      const { ctx, w, h } = setupCanvas(canvas);
      ctx.fillStyle = C.paper;
      ctx.fillRect(0, 0, w, h);

      // Top Flow Strip (y: 12..88)
      const stages = [
        { title: "養殖水槽", sub: `${density} kg/m³`, warn: doLevel < 5.5 },
        { title: "ドラム物理濾過", sub: "残餌・糞除去", warn: false },
        { title: "生物濾過(硝化)", sub: `能力 ${bioCap}%`, warn: bioCap < 45 },
        { title: "脱気・UV・酸素", sub: `DO ${doLevel.toFixed(1)} mg/L`, warn: doLevel < 5.5 }
      ];
      const boxGap = 14;
      const marginX = 20;
      const boxW = (w - marginX * 2 - boxGap * 3) / 4;
      const boxY = 14;
      const boxH = 54;

      stages.forEach((st, i) => {
        const bx = marginX + i * (boxW + boxGap);
        ctx.fillStyle = st.warn ? "rgba(207, 72, 32, 0.12)" : "rgba(13, 91, 120, 0.08)";
        ctx.strokeStyle = st.warn ? C.coral : "rgba(13, 91, 120, 0.35)";
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.roundRect(bx, boxY, boxW, boxH, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = C.ink;
        ctx.font = "700 10.5px 'Noto Sans JP', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(st.title, bx + boxW / 2, boxY + 23);
        ctx.fillStyle = st.warn ? C.coral : C.primary;
        ctx.font = "600 10px 'IBM Plex Mono', monospace";
        ctx.fillText(st.sub, bx + boxW / 2, boxY + 41);

        if (i < stages.length - 1) {
          const ax1 = bx + boxW + 2;
          const ax2 = bx + boxW + boxGap - 2;
          const ay = boxY + boxH / 2;
          ctx.strokeStyle = C.primary;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(ax1, ay);
          ctx.lineTo(ax2, ay);
          ctx.lineTo(ax2 - 4, ay - 3.5);
          ctx.moveTo(ax2, ay);
          ctx.lineTo(ax2 - 4, ay + 3.5);
          ctx.stroke();
        }
      });
      ctx.textAlign = "left";

      // Bottom Chart: 14-day Toxic NH3 (left axis) & TAN / NO2 (scaled)
      const padL = 56, padR = 24, padT = 96, padB = 42;
      const pw = w - padL - padR;
      const ph = h - padT - padB;

      ctx.fillStyle = C.ink;
      ctx.font = "700 11.5px 'Noto Sans JP', sans-serif";
      ctx.fillText(`14日間の有害アンモニア NH₃・亜硝酸 NO₂⁻ 濃度推移（NH₃解離率 ${(fNh3 * 100).toFixed(1)}%）`, padL, padT - 10);

      const maxNh3 = Math.max(0.10, Math.ceil(Math.max(...nh3Arr) * 1.25 * 20) / 20);

      // Safe / Warning / Danger zones for NH3
      const ySafe = padT + ph * (1 - Math.min(0.025, maxNh3) / maxNh3);
      const yWarn = padT + ph * (1 - Math.min(0.05, maxNh3) / maxNh3);

      ctx.fillStyle = "rgba(25, 112, 94, 0.08)";
      ctx.fillRect(padL, ySafe, pw, padT + ph - ySafe);
      ctx.fillStyle = "rgba(195, 130, 20, 0.09)";
      ctx.fillRect(padL, yWarn, pw, ySafe - yWarn);
      ctx.fillStyle = "rgba(207, 72, 32, 0.08)";
      ctx.fillRect(padL, padT, pw, yWarn - padT);

      // Grid lines
      ctx.strokeStyle = C.grid;
      ctx.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        const y = padT + (ph * i) / 4;
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(padL + pw, y);
        ctx.stroke();

        ctx.fillStyle = C.inkMuted;
        ctx.font = "500 10px 'IBM Plex Mono', monospace";
        ctx.textAlign = "right";
        ctx.fillText((maxNh3 * (1 - i / 4)).toFixed(3), padL - 6, y + 3);
      }
      ctx.textAlign = "left";

      // Threshold dashed lines
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = C.coral;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(padL, yWarn);
      ctx.lineTo(padL + pw, yWarn);
      ctx.stroke();
      ctx.strokeStyle = C.secondary;
      ctx.beginPath();
      ctx.moveTo(padL, ySafe);
      ctx.lineTo(padL + pw, ySafe);
      ctx.stroke();
      ctx.restore();

      // Plot NH3 curve
      ctx.beginPath();
      nh3Arr.forEach((v, idx) => {
        const x = padL + (idx / days) * pw;
        const y = padT + ph * (1 - Math.min(v, maxNh3) / maxNh3);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = C.coral;
      ctx.lineWidth = 2.8;
      ctx.stroke();

      // Plot NO2 scaled (0..2.0 mg/L mapped to chart height)
      const maxNo2 = 2.0;
      ctx.beginPath();
      no2Arr.forEach((v, idx) => {
        const x = padL + (idx / days) * pw;
        const y = padT + ph * (1 - Math.min(v, maxNo2) / maxNo2);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = C.primary;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Crisp pill labels above curves so lines never obscure text
      function drawBadge(text, yLine, color) {
        ctx.font = "600 9.5px 'IBM Plex Mono', monospace";
        const tw = ctx.measureText(text).width;
        const bx = padL + pw - tw - 14;
        const by = Math.max(padT + 3, yLine - 15);
        ctx.fillStyle = "rgba(253, 252, 249, 0.92)";
        ctx.fillRect(bx - 4, by - 1, tw + 8, 13);
        ctx.fillStyle = color;
        ctx.fillText(text, bx, by + 9);
      }
      drawBadge("危険域 0.050 mg/L", yWarn, C.coral);
      drawBadge("安全基準 0.025 mg/L", ySafe, C.secondary);

      // Frame & X labels
      ctx.strokeStyle = C.axis;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(padL, padT, pw, ph);

      ctx.fillStyle = C.inkMuted;
      ctx.font = "500 10px 'IBM Plex Mono', monospace";
      ctx.textAlign = "center";
      [0, 3, 7, 10, 14].forEach((d) => {
        const x = padL + (d / days) * pw;
        ctx.fillText(d + "日目", x, padT + ph + 15);
      });
      ctx.textAlign = "left";

      // Legend
      ctx.fillStyle = C.coral;
      ctx.fillRect(padL, padT + ph + 24, 14, 3);
      ctx.fillStyle = C.inkSec;
      ctx.font = "500 10.5px 'Noto Sans JP', sans-serif";
      ctx.fillText("有毒 NH₃ [mg/L]", padL + 19, padT + ph + 29);

      ctx.fillStyle = C.primary;
      ctx.fillRect(padL + 130, padT + ph + 24, 14, 3);
      ctx.fillStyle = C.inkSec;
      ctx.fillText(`亜硝酸 NO₂⁻（現在 ${finalNo2.toFixed(2)} mg/L）`, padL + 149, padT + ph + 29);
    }

    [densInput, tempInput, phInput, bioInput, exchInput].forEach((el) => el.addEventListener("input", () => {
      presetBtns.forEach((b) => b.classList.remove("is-active"));
      draw();
    }));

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = PRESETS[btn.getAttribute("data-ras-preset")];
        if (!p) return;
        presetBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        densInput.value = p.density;
        tempInput.value = p.temp;
        phInput.value = p.ph;
        bioInput.value = p.bio;
        exchInput.value = p.exch;
        draw();
      });
    });

    draw();
    return { redraw: draw };
  }

  /* ========================================================================
     LAB 5: 魚群探知機エコーグラム（水中音響）＆ 網目選択性 S(L) シミュレーター
     ======================================================================== */
  function initSonarGearLab() {
    const canvas = document.getElementById("canvas-sonar");
    if (!canvas) return null;

    const freqBtns = document.querySelectorAll("[data-sonar-freq]");
    const pulseInput = document.getElementById("sonar-pulse");
    const depthInput = document.getElementById("sonar-depth");
    const meshInput = document.getElementById("sonar-mesh");

    const pulseVal = document.getElementById("sonar-pulse-val");
    const depthVal = document.getElementById("sonar-depth-val");
    const meshVal = document.getElementById("sonar-mesh-val");

    const outAlpha = document.getElementById("sonar-out-alpha");
    const outRes = document.getElementById("sonar-out-res");
    const outL50 = document.getElementById("sonar-out-l50");
    const outEscape = document.getElementById("sonar-out-escape");
    const insight = document.getElementById("sonar-insight");

    // Seawater acoustic absorption approx (dB/km) at 15C, 35 PSU
    const ALPHA_TABLE = { 38: 9.8, 70: 23.5, 120: 41.2, 200: 58.6 };
    let freqKHz = 70;

    function draw() {
      const pulseMs = parseFloat(pulseInput.value); // 0.2 to 2.0 ms
      const schoolDepth = parseFloat(depthInput.value); // 20 to 240 m
      const meshMm = parseFloat(meshInput.value); // 30 to 130 mm

      pulseVal.textContent = pulseMs.toFixed(1) + " ms";
      depthVal.textContent = schoolDepth.toFixed(0) + " m";
      meshVal.textContent = meshMm.toFixed(0) + " mm";

      const alpha = ALPHA_TABLE[freqKHz] || 23.5; // dB/km
      const cSound = 1505; // m/s
      const rangeResCm = (cSound * (pulseMs / 1000) / 2) * 100; // cm
      const twoWayLossDb = 2 * alpha * (schoolDepth / 1000);

      // Logistic selectivity: L50 = SF * meshSize (typical Selection Factor SF ~ 3.2 -> cm = 0.32 * mm)
      const L50 = meshMm * 0.32; // cm
      const slopeA = 0.36;
      // Juvenile escape rate for fish of length 22 cm (reference juvenile size)
      const juvenileLen = 22;
      const retainJuv = 1 / (1 + Math.exp(-slopeA * (juvenileLen - L50)));
      const escapePct = (1 - retainJuv) * 100;

      outAlpha.textContent = alpha.toFixed(1) + " dB/km";
      outRes.textContent = rangeResCm.toFixed(0) + " cm";
      outL50.textContent = L50.toFixed(1) + " cm";
      outEscape.textContent = escapePct.toFixed(0) + " %";

      setStatusClass(outEscape, escapePct >= 70 ? "is-good" : escapePct >= 35 ? "is-warn" : "is-danger");

      let tone = "";
      let msg = "";
      if (twoWayLossDb > 18) {
        tone = "warn";
        msg = `<strong>高周波の深海減衰に注意：</strong> ${freqKHz} kHz は距離分解能（${rangeResCm.toFixed(0)} cm）やプランクトン検知に優れますが、水深 ${schoolDepth}m での往復吸収減衰が <strong>${twoWayLossDb.toFixed(1)} dB</strong> に達し深層エコーが弱まります。深海の魚群探査には 38 kHz などの低周波が有利です。また目合 ${meshMm}mm（L₅₀ = ${L50.toFixed(1)}cm）で 22cm 稚魚の約 <strong>${escapePct.toFixed(0)}%</strong> が網目を抜けて保護されます。`;
      } else {
        msg = `<strong>音響探査 ＆ 選択漁獲バランス：</strong> ${freqKHz} kHz・パルス幅 ${pulseMs.toFixed(1)}ms により、水深 ${schoolDepth}m の魚群を往復吸収損失 ${twoWayLossDb.toFixed(1)} dB・分解能 ${rangeResCm.toFixed(0)} cm で明瞭に捉えています。目合 ${meshMm}mm の選択体長 L₅₀ は ${L50.toFixed(1)} cm（22cm 稚魚放流率 ${escapePct.toFixed(0)}%）です。`;
      }
      setInsight(insight, msg, tone);

      const { ctx, w, h } = setupCanvas(canvas);
      ctx.fillStyle = "#0B1B29";
      ctx.fillRect(0, 0, w, h);

      const isNarrow = w < 560;
      const leftW = isNarrow ? w - 20 : Math.floor(w * 0.57);
      const rightX = isNarrow ? 16 : leftW + 20;
      const rightW = isNarrow ? w - 32 : w - rightX - 16;

      // LEFT: Echogram (dark marine sonar display)
      const eBox = { x: 44, y: 30, w: leftW - 52, h: isNarrow ? Math.floor(h * 0.45) : h - 54 };
      ctx.fillStyle = "#07131E";
      ctx.fillRect(eBox.x, eBox.y, eBox.w, eBox.h);

      ctx.fillStyle = "#D6ECF5";
      ctx.font = "700 11.5px 'Noto Sans JP', sans-serif";
      ctx.fillText(`① 魚群探知機エコーグラム（${freqKHz} kHz）`, eBox.x, 19);

      // Depth grid lines (0..300m)
      const maxDepth = 300;
      ctx.strokeStyle = "rgba(130, 195, 220, 0.16)";
      ctx.lineWidth = 1;
      for (let d = 0; d <= maxDepth; d += 50) {
        const y = eBox.y + (d / maxDepth) * eBox.h;
        ctx.beginPath();
        ctx.moveTo(eBox.x, y);
        ctx.lineTo(eBox.x + eBox.w, y);
        ctx.stroke();

        ctx.fillStyle = "#7BA5B8";
        ctx.font = "500 9.5px 'IBM Plex Mono', monospace";
        ctx.textAlign = "right";
        ctx.fillText(d + "m", eBox.x - 5, y + 3);
      }
      ctx.textAlign = "left";

      // Surface ringdown noise
      const surfGrad = ctx.createLinearGradient(0, eBox.y, 0, eBox.y + 14);
      surfGrad.addColorStop(0, "rgba(255, 110, 72, 0.85)");
      surfGrad.addColorStop(1, "rgba(255, 110, 72, 0)");
      ctx.fillStyle = surfGrad;
      ctx.fillRect(eBox.x, eBox.y, eBox.w, 14);

      // Plankton Deep Scattering Layer (stronger & clearer at high freq 120/200 kHz)
      const planktonAlpha = freqKHz >= 120 ? 0.52 : freqKHz === 70 ? 0.25 : 0.10;
      const dslY = eBox.y + (65 / maxDepth) * eBox.h;
      const dslGrad = ctx.createLinearGradient(0, dslY - 14, 0, dslY + 18);
      dslGrad.addColorStop(0, "rgba(44, 180, 195, 0)");
      dslGrad.addColorStop(0.5, `rgba(74, 212, 190, ${planktonAlpha})`);
      dslGrad.addColorStop(1, "rgba(44, 180, 195, 0)");
      ctx.fillStyle = dslGrad;
      ctx.fillRect(eBox.x, dslY - 14, eBox.w, 32);

      // Target Fish Schools at schoolDepth
      const snrScale = Math.max(0.18, Math.min(1.0, 1.0 - (twoWayLossDb - 4) / 28));
      const verticalBlur = 0.7 + pulseMs * 0.9; // longer pulse blurs vertical thickness
      const schoolCenters = [
        { fx: 0.26, dy: -6, rx: 28, ry: 11 * verticalBlur },
        { fx: 0.54, dy: 4, rx: 38, ry: 14 * verticalBlur },
        { fx: 0.78, dy: -2, rx: 24, ry: 10 * verticalBlur }
      ];
      schoolCenters.forEach((sc) => {
        const cx = eBox.x + sc.fx * eBox.w;
        const cy = eBox.y + (schoolDepth / maxDepth) * eBox.h + sc.dy;
        // Outer weak blue-green echo
        const g1 = ctx.createRadialGradient(cx, cy, 2, cx, cy, sc.rx);
        g1.addColorStop(0, `rgba(255, 78, 42, ${0.95 * snrScale})`);
        g1.addColorStop(0.45, `rgba(248, 196, 54, ${0.85 * snrScale})`);
        g1.addColorStop(0.75, `rgba(54, 198, 152, ${0.55 * snrScale})`);
        g1.addColorStop(1, "rgba(22, 118, 168, 0)");
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(1, sc.ry / sc.rx);
        ctx.beginPath();
        ctx.arc(0, 0, sc.rx, 0, Math.PI * 2);
        ctx.fillStyle = g1;
        ctx.fill();
        ctx.restore();
      });

      // Seabed echo (~265m wavy contour)
      ctx.beginPath();
      ctx.moveTo(eBox.x, eBox.y + eBox.h);
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        const x = eBox.x + u * eBox.w;
        const bedDepth = 266 + Math.sin(u * 7.5) * 9 + Math.cos(u * 15) * 3;
        const y = eBox.y + (bedDepth / maxDepth) * eBox.h;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(eBox.x + eBox.w, eBox.y + eBox.h);
      ctx.closePath();
      ctx.fillStyle = `rgba(218, 92, 46, ${0.35 + 0.55 * snrScale})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(255, 192, 102, ${0.4 + 0.55 * snrScale})`;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = "#9AC8D9";
      ctx.font = "500 9.5px 'Noto Sans JP', sans-serif";
      ctx.fillText("プランクトン層", eBox.x + 6, dslY + 3);
      ctx.fillStyle = "#FFD199";
      ctx.fillText("海底エコー", eBox.x + 6, eBox.y + eBox.h - 6);

      ctx.strokeStyle = "rgba(130, 195, 220, 0.35)";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(eBox.x, eBox.y, eBox.w, eBox.h);

      // RIGHT: Mesh Selectivity Logistic Curve S(L)
      const sBox = isNarrow
        ? { x: 44, y: eBox.y + eBox.h + 36, w: w - 62, h: h - (eBox.y + eBox.h + 64) }
        : { x: rightX + 32, y: 30, w: rightW - 38, h: h - 54 };

      if (sBox.h < 60 || sBox.w < 90) return;

      ctx.fillStyle = "#D6ECF5";
      ctx.font = "700 11.5px 'Noto Sans JP', sans-serif";
      ctx.fillText(`② 網目選択性 S(L)（目合 ${meshMm}mm）`, sBox.x, sBox.y - 11);

      ctx.fillStyle = "#0F2435";
      ctx.fillRect(sBox.x, sBox.y, sBox.w, sBox.h);

      const maxLen = 55; // cm
      ctx.strokeStyle = "rgba(130, 195, 220, 0.14)";
      ctx.lineWidth = 1;
      [0, 0.25, 0.5, 0.75, 1.0].forEach((p) => {
        const y = sBox.y + sBox.h * (1 - p);
        ctx.beginPath();
        ctx.moveTo(sBox.x, y);
        ctx.lineTo(sBox.x + sBox.w, y);
        ctx.stroke();

        ctx.fillStyle = "#7BA5B8";
        ctx.font = "500 9.5px 'IBM Plex Mono', monospace";
        ctx.textAlign = "right";
        ctx.fillText(Math.round(p * 100) + "%", sBox.x - 5, y + 3);
      });
      ctx.textAlign = "left";

      // Juvenile marker at 22 cm
      const xJuv = sBox.x + (juvenileLen / maxLen) * sBox.w;
      ctx.fillStyle = "rgba(74, 212, 190, 0.12)";
      ctx.fillRect(sBox.x, sBox.y, xJuv - sBox.x, sBox.h);

      // L50 crosshair
      const xL50 = sBox.x + (Math.min(L50, maxLen) / maxLen) * sBox.w;
      const y50 = sBox.y + sBox.h * 0.5;
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "#F4C259";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(xL50, sBox.y + sBox.h);
      ctx.lineTo(xL50, y50);
      ctx.lineTo(sBox.x, y50);
      ctx.stroke();
      ctx.restore();

      // Logistic curve S(L)
      ctx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const L = (i / 80) * maxLen;
        const prob = 1 / (1 + Math.exp(-slopeA * (L - L50)));
        const x = sBox.x + (L / maxLen) * sBox.w;
        const y = sBox.y + sBox.h * (1 - prob);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = "#69DFC4";
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // Point on L50
      ctx.beginPath();
      ctx.arc(xL50, y50, 5, 0, Math.PI * 2);
      ctx.fillStyle = "#F4C259";
      ctx.fill();

      ctx.fillStyle = "#F4C259";
      ctx.font = "600 9.5px 'IBM Plex Mono', monospace";
      ctx.fillText(`L50=${L50.toFixed(1)}cm`, Math.min(sBox.x + sBox.w - 66, xL50 + 6), y50 - 6);

      ctx.fillStyle = "#8BE3D0";
      ctx.font = "500 9.5px 'Noto Sans JP', sans-serif";
      ctx.fillText("稚魚帯(≤22cm)", sBox.x + 5, sBox.y + 14);

      ctx.strokeStyle = "rgba(130, 195, 220, 0.35)";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(sBox.x, sBox.y, sBox.w, sBox.h);

      ctx.fillStyle = "#7BA5B8";
      ctx.font = "500 9.5px 'IBM Plex Mono', monospace";
      ctx.textAlign = "center";
      [0, 15, 30, 45].forEach((l) => {
        const x = sBox.x + (l / maxLen) * sBox.w;
        ctx.fillText(l + "cm", x, sBox.y + sBox.h + 14);
      });
      ctx.textAlign = "left";
    }

    freqBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        freqKHz = parseInt(btn.getAttribute("data-sonar-freq"), 10);
        freqBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        draw();
      });
    });

    [pulseInput, depthInput, meshInput].forEach((el) => el.addEventListener("input", draw));
    draw();
    return { redraw: draw };
  }

  /* ========================================================================
     LAB 6: 鮮度K値・ATP分解（旨味IMP）＆ 活け締め・温度管理シミュレーター
     ======================================================================== */
  function initFreshnessKValueLab() {
    const canvas = document.getElementById("canvas-kvalue");
    if (!canvas) return null;

    const methodSel = document.getElementById("kval-method");
    const speciesSel = document.getElementById("kval-species");
    const tempInput = document.getElementById("kval-temp");
    const hoursInput = document.getElementById("kval-hours");

    const tempVal = document.getElementById("kval-temp-val");
    const hoursVal = document.getElementById("kval-hours-val");

    const outK = document.getElementById("kval-out-k");
    const outImp = document.getElementById("kval-out-imp");
    const outSashimi = document.getElementById("kval-out-sashimi");
    const outHist = document.getElementById("kval-out-histamine");
    const insight = document.getElementById("kval-insight");

    function draw() {
      const method = methodSel.value;   // ikejime, ice, struggle
      const species = speciesSel.value; // white, red, tuna
      const tempC = parseFloat(tempInput.value); // -1 to 22 C
      const checkHr = parseFloat(hoursInput.value); // 0 to 72 h

      tempVal.textContent = tempC.toFixed(1) + " ℃";
      hoursVal.textContent = checkHr.toFixed(0) + " 時間後";

      // Initial ATP fraction & IMP retention depending on slaughter method
      // Ikejime keeps ~94% ATP intact; Struggle burns ATP rapidly into IMP & lactic acid!
      const initATP = method === "ikejime" ? 0.94 : method === "ice" ? 0.65 : 0.22;
      const initIMP = method === "ikejime" ? 0.04 : method === "ice" ? 0.30 : 0.66;
      const initHx = 1.0 - initATP - initIMP;

      // Species-specific enzymatic rates at 0°C (/hour)
      // k1: ATP -> IMP, k2: IMP -> HxR+Hx (white fish has slow k2 = ideal for aging!)
      const spRates = {
        white: { k1: 0.095, k2: 0.0048, histFactor: 0.08, label: "白身魚（マダイ・ヒラメ）" },
        red: { k1: 0.18, k2: 0.022, histFactor: 1.0, label: "赤身回遊魚（サバ・カツオ）" },
        tuna: { k1: 0.13, k2: 0.0095, histFactor: 0.72, label: "マグロ類（クロマグロ等）" }
      }[species];

      // Q10-like Arrhenius thermal acceleration (approx 2.6x per +10°C)
      const qTemp = Math.pow(2.65, tempC / 10);
      const methodAccel = method === "struggle" ? 1.32 : method === "ice" ? 1.08 : 0.88;
      const k1 = spRates.k1 * qTemp * methodAccel;
      const k2 = spRates.k2 * qTemp * methodAccel;

      const maxH = 72;
      const atpArr = [], impArr = [], kArr = [];
      let sashimiLimit = maxH;
      let sashimiFound = false;

      for (let h = 0; h <= maxH; h++) {
        // Exact analytical 2-step consecutive first-order kinetics
        const atp = initATP * Math.exp(-k1 * h);
        let imp;
        if (Math.abs(k1 - k2) < 1e-6) {
          imp = (initIMP + initATP * k1 * h) * Math.exp(-k1 * h);
        } else {
          imp = initIMP * Math.exp(-k2 * h) + (initATP * k1 / (k1 - k2)) * (Math.exp(-k2 * h) - Math.exp(-k1 * h));
        }
        const hx = Math.max(0, 1 - atp - imp);
        const kPercent = Math.min(100, hx * 100);

        atpArr.push(atp * 100);
        impArr.push(imp * 100);
        kArr.push(kPercent);

        if (!sashimiFound && kPercent > 20) {
          sashimiLimit = h;
          sashimiFound = true;
        }
      }

      const idx = Math.min(maxH, Math.round(checkHr));
      const curK = kArr[idx];
      const curImp = impArr[idx];

      // Histamine risk index (bacteria grow rapidly > 10°C in high-histidine red fish)
      const histGrowth = tempC <= 4 ? 0.02 : Math.pow((tempC - 3) / 12, 2.3) * (checkHr / 24);
      const histRisk = histGrowth * spRates.histFactor;

      outK.textContent = curK.toFixed(1) + " %";
      outImp.textContent = curImp.toFixed(1) + " %";
      outSashimi.textContent = sashimiFound ? `約 ${sashimiLimit} 時間` : "72時間以上";

      let histLabel = "極めて低い";
      let histCls = "is-good";
      if (histRisk >= 0.65) {
        histLabel = "危険（生成リスク高）";
        histCls = "is-danger";
      } else if (histRisk >= 0.22) {
        histLabel = "注意（低温徹底）";
        histCls = "is-warn";
      }
      outHist.textContent = histLabel;
      setStatusClass(outHist, histCls);
      setStatusClass(outK, curK <= 20 ? "is-good" : curK <= 55 ? "is-warn" : "is-danger");

      let tone = "";
      let msg = "";
      if (histRisk >= 0.65) {
        tone = "danger";
        msg = `<strong>ヒスタミン食中毒警戒：</strong> ${spRates.label}を ${tempC.toFixed(1)}℃ で ${checkHr}時間保管すると、遊離ヒスチジンからヒスタミンが生成される危険域に入ります。ヒスタミンは<strong>加熱しても分解されない</strong>ため、直ちに 0〜4℃ 以下での保冷が必須です。`;
      } else if (curK <= 20) {
        msg = `<strong>刺身適性（K値 ${curK.toFixed(1)}% ≤ 20%）：</strong> ${checkHr}時間後の旨味成分 IMP（イノシン酸）割合は <strong>${curImp.toFixed(1)}%</strong>。${method === "ikejime" ? "活け締め・神経締めにより初期ATPが保たれ、死後硬直を遅らせつつ旨味がゆっくり最大化されています。" : "氷蔵・低温管理により鮮度低下が抑えられています。"}`;
      } else if (curK <= 60) {
        tone = "warn";
        msg = `<strong>加熱調理推奨域（K値 ${curK.toFixed(1)}%）：</strong> 生食の目安（20%）を超えています。煮魚・焼き魚・フライ等の加熱調理に適した鮮度帯です。活け締めや氷温（-1〜0℃）管理へ切り替えると刺身可能時間が劇的に延びます。`;
      } else {
        tone = "danger";
        msg = `<strong>初期腐敗域（K値 ${curK.toFixed(1)}% &gt; 60%）：</strong> ATP分解が終末生成物（HxR・Hx）へ進行し、生臭み（TMA等）や微生物増殖が懸念される状態です。食用には適しません。`;
      }
      setInsight(insight, msg, tone);

      // Draw Canvas
      const { ctx, w, h } = setupCanvas(canvas);
      ctx.fillStyle = C.paper;
      ctx.fillRect(0, 0, w, h);

      const padL = 50, padR = 20, padT = 36, padB = 46;
      const pw = w - padL - padR;
      const ph = h - padT - padB;

      ctx.fillStyle = C.ink;
      ctx.font = "700 12px 'Noto Sans JP', sans-serif";
      ctx.fillText(`死後72時間の ATP → 旨味(IMP) → K値(%) 動態（${spRates.label}・${tempC.toFixed(1)}℃）`, padL, 21);

      // Sashimi zone (K <= 20%) background tint
      const y20 = padT + ph * 0.8;
      const y60 = padT + ph * 0.4;
      ctx.fillStyle = "rgba(25, 112, 94, 0.08)";
      ctx.fillRect(padL, y20, pw, padT + ph - y20);
      ctx.fillStyle = "rgba(207, 72, 32, 0.06)";
      ctx.fillRect(padL, padT, pw, y60 - padT);

      // Grid
      ctx.strokeStyle = C.grid;
      ctx.lineWidth = 1;
      for (let p = 0; p <= 100; p += 20) {
        const y = padT + ph * (1 - p / 100);
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(padL + pw, y);
        ctx.stroke();

        ctx.fillStyle = C.inkMuted;
        ctx.font = "500 10px 'IBM Plex Mono', monospace";
        ctx.textAlign = "right";
        ctx.fillText(p + "%", padL - 6, y + 3);
      }
      ctx.textAlign = "left";

      // Threshold lines
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = C.secondary;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(padL, y20);
      ctx.lineTo(padL + pw, y20);
      ctx.stroke();
      ctx.strokeStyle = C.coral;
      ctx.beginPath();
      ctx.moveTo(padL, y60);
      ctx.lineTo(padL + pw, y60);
      ctx.stroke();
      ctx.restore();

      function plotArr(arr, color, width) {
        ctx.beginPath();
        arr.forEach((v, i) => {
          const x = padL + (i / maxH) * pw;
          const y = padT + ph * (1 - v / 100);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.stroke();
      }

      plotArr(atpArr, C.primary, 2.2);
      plotArr(impArr, C.amber, 2.6);
      plotArr(kArr, C.coral, 2.8);

      // Crisp pill labels drawn above curves on the right
      function drawKBadge(text, yLine, color) {
        ctx.font = "600 9.5px 'Noto Sans JP', sans-serif";
        const tw = ctx.measureText(text).width;
        const bx = padL + pw - tw - 12;
        const by = yLine - 15;
        ctx.fillStyle = "rgba(253, 252, 249, 0.92)";
        ctx.fillRect(bx - 4, by - 1, tw + 8, 13);
        ctx.fillStyle = color;
        ctx.fillText(text, bx, by + 9.5);
      }
      drawKBadge("刺身鮮度目安 (K ≤ 20%)", y20, C.secondary);
      drawKBadge("初期腐敗目安 (K = 60%)", y60, C.coral);

      // Selected hour vertical marker
      const xCheck = padL + (checkHr / maxH) * pw;
      ctx.strokeStyle = "rgba(18, 37, 54, 0.55)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(xCheck, padT);
      ctx.lineTo(xCheck, padT + ph);
      ctx.stroke();

      // Highlight dots at checkHr
      const dotY_K = padT + ph * (1 - curK / 100);
      const dotY_IMP = padT + ph * (1 - curImp / 100);
      [
        { y: dotY_K, color: C.coral },
        { y: dotY_IMP, color: C.amber }
      ].forEach((d) => {
        ctx.beginPath();
        ctx.arc(xCheck, d.y, 5, 0, Math.PI * 2);
        ctx.fillStyle = d.color;
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.8;
        ctx.stroke();
      });

      ctx.strokeStyle = C.axis;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(padL, padT, pw, ph);

      ctx.fillStyle = C.inkMuted;
      ctx.font = "500 10px 'IBM Plex Mono', monospace";
      ctx.textAlign = "center";
      [0, 12, 24, 36, 48, 60, 72].forEach((hr) => {
        const x = padL + (hr / maxH) * pw;
        ctx.fillText(hr + "h", x, padT + ph + 15);
      });
      ctx.textAlign = "left";

      // Legend
      const legends = [
        { label: "ATP（活き・硬直前）", color: C.primary },
        { label: "IMP（旨味・イノシン酸）", color: C.amber },
        { label: "K値（HxR+Hx 鮮度低下）", color: C.coral }
      ];
      let lx = padL;
      legends.forEach((lg) => {
        ctx.fillStyle = lg.color;
        ctx.fillRect(lx, padT + ph + 27, 12, 3);
        ctx.fillStyle = C.inkSec;
        ctx.font = "500 10.5px 'Noto Sans JP', sans-serif";
        ctx.fillText(lg.label, lx + 16, padT + ph + 32);
        lx += w < 540 ? 115 : 155;
      });
    }

    [methodSel, speciesSel, tempInput, hoursInput].forEach((el) => el.addEventListener("input", draw));
    methodSel.addEventListener("change", draw);
    speciesSel.addEventListener("change", draw);
    draw();
    return { redraw: draw };
  }

  /* ========================================================================
     LAB 7: ゴードン＝シェーファー生物経済モデル（MEY vs MSY vs オープンアクセス）
     ======================================================================== */
  function initBioeconomicLab() {
    const canvas = document.getElementById("canvas-bioecon");
    if (!canvas) return null;

    const effInput = document.getElementById("econ-effort");
    const priceInput = document.getElementById("econ-price");
    const costInput = document.getElementById("econ-cost");
    const subInput = document.getElementById("econ-subsidy");

    const effVal = document.getElementById("econ-effort-val");
    const priceVal = document.getElementById("econ-price-val");
    const costVal = document.getElementById("econ-cost-val");
    const subVal = document.getElementById("econ-subsidy-val");

    const outProfit = document.getElementById("econ-out-profit");
    const outCatch = document.getElementById("econ-out-catch");
    const outStock = document.getElementById("econ-out-stock");
    const outRegime = document.getElementById("econ-out-regime");
    const insight = document.getElementById("econ-insight");
    const presetBtns = document.querySelectorAll("[data-econ-preset]");

    // Fixed biological params: r=0.6, K=100 (千t), q=0.006 -> E_max = r/q = 100 隻
    const r = 0.6;
    const K = 100;
    const q = 0.006;
    const Emsy = r / (2 * q); // 50 隻

    const PRESETS = {
      mey: { effort: 34, price: 600, cost: 110, sub: 0 },
      msy: { effort: 50, price: 600, cost: 110, sub: 0 },
      oa: { effort: 69, price: 600, cost: 110, sub: 0 },
      subsidy: { effort: 82, price: 600, cost: 110, sub: 40 }
    };

    function draw() {
      const E = parseFloat(effInput.value);       // 漁獲努力量（隻相当 0..95）
      const price = parseFloat(priceInput.value); // 円/kg (= 万円/t -> 百万円/千t)
      const baseCost = parseFloat(costInput.value); // 百万円/隻
      const subPct = parseFloat(subInput.value);  // 悪性補助金率 0..50%

      effVal.textContent = E.toFixed(0) + " 隻";
      priceVal.textContent = price.toFixed(0) + " 円/kg";
      costVal.textContent = baseCost.toFixed(0) + " 百万円/隻";
      subVal.textContent = subPct.toFixed(0) + " %";

      const effectiveCost = baseCost * (1 - subPct / 100);

      // Sustainable yield Y(E) = q K E (1 - qE/r) [千t]
      const yieldAt = (e) => Math.max(0, q * K * e * (1 - (q * e) / r));
      // TR(E) in 億円: Y [千t] * price [円/kg = 百万円/千t] / 100 -> 億円
      const trAt = (e) => (yieldAt(e) * price) / 100;
      // TC(E) in 億円 (actual social cost vs subsidized private cost)
      const tcPrivateAt = (e) => (effectiveCost * e) / 100;
      const tcSocialAt = (e) => (baseCost * e) / 100;

      // Analytical key effort levels (using private cost that fishers face)
      // dTR/dE = p*q*K*(1 - 2qE/r) = c_eff => E_MEY = (r/(2q)) * (1 - c_eff/(p*q*K))
      const aRev = (price * q * K) / 100; // initial slope of TR (億円/隻)
      const cEffOku = effectiveCost / 100;
      const cSocOku = baseCost / 100;

      const EmeySocial = Math.max(0, Emsy * (1 - cSocOku / aRev));
      const Eoa = Math.max(0, Math.min(98, 2 * Emsy * (1 - cEffOku / aRev)));

      const curYield = yieldAt(E);
      const curTR = trAt(E);
      const curPrivateProfit = curTR - tcPrivateAt(E);
      const curSocialProfit = curTR - tcSocialAt(E);
      const stockRatio = Math.max(0, (1 - (q * E) / r) * 100);

      outProfit.textContent = (curSocialProfit >= 0 ? "+" : "") + curSocialProfit.toFixed(1) + " 億円";
      outCatch.textContent = curYield.toFixed(1) + " 千t";
      outStock.textContent = stockRatio.toFixed(0) + " %K";

      let regime = "";
      let regCls = "";
      let tone = "";
      let msg = "";

      if (Math.abs(E - EmeySocial) <= 6 && subPct === 0) {
        regime = "MEY最適管理";
        regCls = "is-good";
        msg = `<strong>最大経済生産量（MEY）付近：</strong> 努力量 ${E} 隻（E_MEY ≈ ${EmeySocial.toFixed(0)}隻）は MSY（${Emsy}隻）より少なく、海の資源を <strong>${stockRatio.toFixed(0)}%K</strong> も温存しながら社会純利益 <strong>+${curSocialProfit.toFixed(1)}億円</strong> を最大化しています。`;
      } else if (subPct >= 15 && E > Emsy) {
        regime = "補助金誘発乱獲";
        regCls = "is-danger";
        tone = "danger";
        msg = `<strong>悪性補助金（燃油・造船補助 ${subPct}%）の罠：</strong> 見かけの民間費用が下がるため、本来赤字で撤退すべき過剰な漁船（オープンアクセス均衡 E_OA ≈ ${Eoa.toFixed(0)}隻）まで操業が続き、資源は ${stockRatio.toFixed(0)}%K まで枯渇・税金を含む社会純利益は <strong>${curSocialProfit.toFixed(1)}億円</strong> へ悪化します（WTO漁業補助金協定で禁止対象）。`;
      } else if (E > Emsy + 4) {
        regime = "乱獲・レント消失";
        regCls = "is-danger";
        tone = "danger";
        msg = `<strong>共有地の悲劇（過剰努力）：</strong> 努力量 ${E} 隻は E_MSY（${Emsy}隻）を超過。漁船を増やしているのに漁獲量は減り続け、資源残存率は ${stockRatio.toFixed(0)}%K に低下。オープンアクセス均衡（E_OA ≈ ${Eoa.toFixed(0)}隻）では経済利益が完全に消滅します。`;
      } else if (Math.abs(E - Emsy) <= 4) {
        regime = "MSY（最大漁獲）";
        regCls = "is-warn";
        tone = "warn";
        msg = `<strong>最大持続生産量（MSY）点：</strong> 漁獲量は最大（${curYield.toFixed(1)}千t）ですが、漁業コストを加味すると E_MEY（${EmeySocial.toFixed(0)}隻）へ少し努力量を絞るほうが資源も純利益も向上します。`;
      } else {
        regime = "低漁獲・高資源";
        regCls = "is-good";
        msg = `<strong>資源温存ゾーン：</strong> 現在の努力量 ${E} 隻では資源が ${stockRatio.toFixed(0)}%K と極めて潤沢です。最適経済点 E_MEY は約 ${EmeySocial.toFixed(0)} 隻です。`;
      }

      outRegime.textContent = regime;
      setStatusClass(outRegime, regCls);
      setStatusClass(outProfit, curSocialProfit > 15 ? "is-good" : curSocialProfit >= 0 ? "is-warn" : "is-danger");
      setInsight(insight, msg, tone);

      // Draw Canvas
      const { ctx, w, h } = setupCanvas(canvas);
      ctx.fillStyle = C.paper;
      ctx.fillRect(0, 0, w, h);

      const padL = 56, padR = 22, padT = 36, padB = 46;
      const pw = w - padL - padR;
      const ph = h - padT - padB;
      const maxE = 100;
      const maxY = Math.max(120, Math.ceil((trAt(Emsy) * 1.25) / 20) * 20);

      ctx.fillStyle = C.ink;
      ctx.font = "700 12px 'Noto Sans JP', sans-serif";
      ctx.fillText("ゴードン＝シェーファー生物経済曲線（総売上 TR と総費用 TC）", padL, 21);

      // Grid
      ctx.strokeStyle = C.grid;
      ctx.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        const y = padT + (ph * i) / 4;
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(padL + pw, y);
        ctx.stroke();

        ctx.fillStyle = C.inkMuted;
        ctx.font = "500 10px 'IBM Plex Mono', monospace";
        ctx.textAlign = "right";
        ctx.fillText((maxY * (1 - i / 4)).toFixed(0) + "億", padL - 6, y + 3);
      }
      ctx.textAlign = "left";

      // Shade positive economic rent area between TR and TC_social
      ctx.beginPath();
      let started = false;
      for (let e = 0; e <= maxE; e++) {
        const tr = trAt(e);
        const tc = tcSocialAt(e);
        if (tr >= tc) {
          const x = padL + (e / maxE) * pw;
          const y = padT + ph * (1 - Math.min(tr, maxY) / maxY);
          if (!started) { ctx.moveTo(x, y); started = true; }
          else ctx.lineTo(x, y);
        }
      }
      for (let e = maxE; e >= 0; e--) {
        const tr = trAt(e);
        const tc = tcSocialAt(e);
        if (tr >= tc) {
          const x = padL + (e / maxE) * pw;
          const y = padT + ph * (1 - Math.min(tc, maxY) / maxY);
          ctx.lineTo(x, y);
        }
      }
      ctx.closePath();
      ctx.fillStyle = "rgba(25, 112, 94, 0.13)";
      ctx.fill();

      // Plot TR(E) parabola
      ctx.beginPath();
      for (let e = 0; e <= maxE; e++) {
        const x = padL + (e / maxE) * pw;
        const y = padT + ph * (1 - Math.min(trAt(e), maxY) / maxY);
        if (e === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = C.primary;
      ctx.lineWidth = 2.8;
      ctx.stroke();

      // Plot Social TC(E) line
      ctx.beginPath();
      ctx.moveTo(padL, padT + ph);
      const tcEndY = padT + ph * (1 - Math.min(tcSocialAt(maxE), maxY) / maxY);
      const tcEndX = tcSocialAt(maxE) <= maxY ? padL + pw : padL + (maxY / tcSocialAt(maxE)) * pw;
      ctx.lineTo(tcEndX, tcEndY);
      ctx.strokeStyle = C.coral;
      ctx.lineWidth = 2.3;
      ctx.stroke();

      // If subsidy > 0, plot subsidized Private TC line dashed
      if (subPct > 0) {
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(padL, padT + ph);
        const pEndY = padT + ph * (1 - Math.min(tcPrivateAt(maxE), maxY) / maxY);
        const pEndX = tcPrivateAt(maxE) <= maxY ? padL + pw : padL + (maxY / tcPrivateAt(maxE)) * pw;
        ctx.lineTo(pEndX, pEndY);
        ctx.strokeStyle = C.amber;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }

      // Vertical reference markers for MEY, MSY, OA
      function drawMarker(eVal, label, color) {
        if (eVal <= 1 || eVal >= maxE) return;
        const x = padL + (eVal / maxE) * pw;
        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x, padT + 14);
        ctx.lineTo(x, padT + ph);
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = color;
        ctx.font = "700 9.5px 'IBM Plex Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillText(label, x, padT + 11);
        ctx.textAlign = "left";
      }

      drawMarker(EmeySocial, "MEY", C.secondary);
      drawMarker(Emsy, "MSY", C.primary);
      drawMarker(Eoa, "OA", C.coral);

      // Current effort vertical rent segment
      const xCur = padL + (E / maxE) * pw;
      const yCurTR = padT + ph * (1 - Math.min(curTR, maxY) / maxY);
      const yCurTC = padT + ph * (1 - Math.min(tcSocialAt(E), maxY) / maxY);
      ctx.strokeStyle = curSocialProfit >= 0 ? C.secondary : C.coral;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(xCur, yCurTR);
      ctx.lineTo(xCur, yCurTC);
      ctx.stroke();

      // Dot on TR
      ctx.beginPath();
      ctx.arc(xCur, yCurTR, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = C.ink;
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.strokeStyle = C.axis;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(padL, padT, pw, ph);

      ctx.fillStyle = C.inkMuted;
      ctx.font = "500 10px 'IBM Plex Mono', monospace";
      ctx.textAlign = "center";
      [0, 25, 50, 75, 100].forEach((e) => {
        const x = padL + (e / maxE) * pw;
        ctx.fillText(e + "隻", x, padT + ph + 15);
      });
      ctx.textAlign = "left";

      // Legend
      ctx.fillStyle = C.primary;
      ctx.fillRect(padL, padT + ph + 27, 12, 3);
      ctx.fillStyle = C.inkSec;
      ctx.font = "500 10.5px 'Noto Sans JP', sans-serif";
      ctx.fillText("総売上 TR(E)", padL + 16, padT + ph + 32);

      ctx.fillStyle = C.coral;
      ctx.fillRect(padL + 110, padT + ph + 27, 12, 3);
      ctx.fillStyle = C.inkSec;
      ctx.fillText("総費用 TC(E)", padL + 126, padT + ph + 32);

      if (subPct > 0) {
        ctx.fillStyle = C.amber;
        ctx.fillRect(padL + 220, padT + ph + 27, 12, 3);
        ctx.fillStyle = C.inkSec;
        ctx.fillText("補助金後の民間費用", padL + 236, padT + ph + 32);
      }
    }

    [effInput, priceInput, costInput, subInput].forEach((el) => el.addEventListener("input", () => {
      presetBtns.forEach((b) => b.classList.remove("is-active"));
      draw();
    }));

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = PRESETS[btn.getAttribute("data-econ-preset")];
        if (!p) return;
        presetBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        effInput.value = p.effort;
        priceInput.value = p.price;
        costInput.value = p.cost;
        subInput.value = p.sub;
        draw();
      });
    });

    draw();
    return { redraw: draw };
  }

  window.initAllFisheriesLabs = function () {
    const labs = [
      initMsyKobeLab(),
      initOceanFrontLab(),
      initGrowthTrophicLab(),
      initRasAquacultureLab(),
      initSonarGearLab(),
      initFreshnessKValueLab(),
      initBioeconomicLab()
    ].filter(Boolean);

    let resizeTimer = null;
    window.addEventListener("resize", () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        labs.forEach((l) => {
          if (l && typeof l.redraw === "function") l.redraw();
        });
      }, 120);
    });
  };
})();
