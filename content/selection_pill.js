// WordPulse — Discreet Floating Selection Pill
(() => {
  if (window.__wordPulseLoaded) return;
  window.__wordPulseLoaded = true;

  let hostEl = null;
  let pillEnabled = true;
  let wpm = 225;
  let dismissedForText = "";
  let selTimer = null;

  chrome.storage.local.get("wpCfg", ({ wpCfg }) => {
    if (wpCfg) {
      if (typeof wpCfg.pillEnabled === "boolean") pillEnabled = wpCfg.pillEnabled;
      if (typeof wpCfg.wpm === "number") wpm = Math.min(400, Math.max(150, wpCfg.wpm));
    }
  });

  chrome.storage.onChanged.addListener((ch) => {
    if (ch.wpCfg?.newValue) {
      const cfg = ch.wpCfg.newValue;
      if (typeof cfg.pillEnabled === "boolean") pillEnabled = cfg.pillEnabled;
      if (typeof cfg.wpm === "number") wpm = Math.min(400, Math.max(150, cfg.wpm));
      if (!pillEnabled) clear();
      else updatePill();
    }
  });

  function clear() {
    hostEl?.remove();
    hostEl = null;
  }

  const seg = typeof Intl !== "undefined" && Intl.Segmenter
    ? new Intl.Segmenter(undefined, { granularity: "word" })
    : null;

  function countWords(txt) {
    if (!txt) return 0;
    if (seg) {
      let c = 0;
      for (const part of seg.segment(txt)) if (part.isWordLike) c++;
      return c;
    }
    return txt.split(/\s+/).filter(Boolean).length;
  }

  function getActiveSelectionText() {
    const ae = document.activeElement;
    if (ae && (ae.tagName === "TEXTAREA" || (ae.tagName === "INPUT" && /^(text|search|url|tel|email)$/i.test(ae.type || "text")))) {
      const s = ae.selectionStart ?? 0;
      const e = ae.selectionEnd ?? 0;
      if (e > s) return (ae.value || "").slice(s, e).trim();
    }
    return (window.getSelection()?.toString() || "").trim();
  }

  function updatePill() {
    if (!pillEnabled) {
      clear();
      return;
    }
    const txt = getActiveSelectionText();
    if (!txt) {
      dismissedForText = "";
      clear();
      return;
    }
    if (txt === dismissedForText) return;

    const words = countWords(txt);
    if (words < 3 && txt.length < 18) {
      clear();
      return;
    }
    const chars = txt.length;
    const sec = Math.max(1, Math.round((words / wpm) * 60));
    const timeStr = sec >= 60 ? `${Math.round(sec / 60)}m read` : `${sec}s read`;

    clear();
    hostEl = document.createElement("div");
    const sh = hostEl.attachShadow({ mode: "open" });
    sh.innerHTML = `<style>
      .p{position:fixed;bottom:16px;right:16px;z-index:2147483647;background:#0F172A;color:#F8FAFC;
        font:600 12px -apple-system,BlinkMacSystemFont,sans-serif;padding:6px 10px 6px 13px;border-radius:9999px;
        box-shadow:0 10px 26px rgba(0,0,0,0.3);font-variant-numeric:tabular-nums;display:flex;align-items:center;gap:8px;}
      button{border:none;background:rgba(255,255,255,0.14);color:#F8FAFC;width:18px;height:18px;border-radius:50%;
        cursor:pointer;font-size:12px;line-height:1;display:grid;place-items:center;padding:0;}
      button:hover{background:rgba(255,255,255,0.28);}
    </style><div class="p"><span id="lbl"></span><button type="button" id="xBtn" title="Dismiss">×</button></div>`;
    sh.getElementById("lbl").textContent = `${words} words · ${chars} chars · ~${timeStr}`;
    sh.getElementById("xBtn").addEventListener("mousedown", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      dismissedForText = txt;
      clear();
    });
    document.documentElement.appendChild(hostEl);
  }

  function scheduleUpdate() {
    clearTimeout(selTimer);
    selTimer = setTimeout(updatePill, 110);
  }

  document.addEventListener("mouseup", (e) => {
    if (hostEl && hostEl.contains(e.target)) return;
    if (e.button === 2) return;
    scheduleUpdate();
  });

  document.addEventListener("keyup", scheduleUpdate);
  document.addEventListener("selectionchange", scheduleUpdate);

  document.addEventListener("mousedown", (e) => {
    if (e.button !== 0) return;
    if (hostEl && hostEl.contains(e.target)) return;
    setTimeout(() => {
      if (!getActiveSelectionText()) clear();
    }, 30);
  });
})();
