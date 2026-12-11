const $ = (id) => document.getElementById(id);

const STOP = new Set([
  "the", "and", "for", "that", "with", "this", "from", "your", "have", "will",
  "are", "was", "were", "been", "into", "about", "more", "when", "they", "their",
  "what", "which", "there", "would", "could", "should", "just", "like", "some",
  "than", "then", "them", "only", "also", "very", "over", "such", "each", "your",
  "here", "where", "while", "these", "those", "being", "through", "between"
]);

const DEF_CFG = { pillEnabled: true, wpm: 225 };
let currentCfg = { ...DEF_CFG };
let lastAnalyzedText = "";

const seg = typeof Intl !== "undefined" && Intl.Segmenter
  ? new Intl.Segmenter(undefined, { granularity: "word" })
  : null;

function toast(m) {
  const t = $("toast");
  if (!t) return;
  t.textContent = m;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 1600);
}

function segmentWords(clean) {
  if (!clean) return [];
  if (seg) return [...seg.segment(clean)].filter((p) => p.isWordLike).map((p) => p.segment);
  return clean.split(/\s+/).filter(Boolean);
}

function estimateSyllables(word) {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return 1;
  if (w.length <= 3) return 1;
  const cleaned = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  const matches = cleaned.match(/[aeiouy]{1,2}/g);
  return matches ? Math.max(1, matches.length) : 1;
}

function computeReadability(wordsArr, sentenceCount) {
  if (!wordsArr.length) return "—";
  const sentences = Math.max(1, sentenceCount);
  const latinWords = wordsArr.filter((w) => /[a-zA-Z]/.test(w));
  if (latinWords.length < wordsArr.length * 0.4) {
    const avg = (wordsArr.length / sentences).toFixed(1);
    return `${avg} words/sentence`;
  }
  const syllables = latinWords.reduce((sum, w) => sum + estimateSyllables(w), 0);
  const grade = 0.39 * (wordsArr.length / sentences) + 11.8 * (syllables / Math.max(1, latinWords.length)) - 15.59;
  const clamped = Math.max(1, Math.min(18, Math.round(grade * 10) / 10));
  const level = clamped <= 6 ? "Easy" : clamped <= 10 ? "Standard" : clamped <= 13 ? "College" : "Academic";
  return `Grade ${clamped} · ${level}`;
}

function formatDuration(words, speedWpm) {
  if (!words) return "0s";
  const sec = Math.max(1, Math.round((words / speedWpm) * 60));
  if (sec < 60) return `${sec}s`;
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return rem && mins < 5 ? `${mins}m ${rem}s` : `${Math.round(sec / 60)}m`;
}

function analyze(text) {
  lastAnalyzedText = text || "";
  const clean = lastAnalyzedText.trim();
  const wordsArr = segmentWords(clean);
  const words = wordsArr.length;
  const chars = clean.length;
  const charsNoSpace = clean.replace(/\s+/g, "").length;
  const sentences = clean ? clean.split(/[.!?。！？]+(?=\s|$)/).map((s) => s.trim()).filter(Boolean).length || 1 : 0;
  const paragraphs = clean ? clean.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean).length || 1 : 0;

  const freq = {};
  const uniqSet = new Set();
  wordsArr.forEach((raw) => {
    const w = raw.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
    if (!w) return;
    uniqSet.add(w);
    const hasNonAscii = /[^\x00-\x7F]/.test(w);
    if ((w.length >= 4 || (hasNonAscii && w.length >= 2)) && !STOP.has(w)) {
      freq[w] = (freq[w] || 0) + 1;
    }
  });

  $("wCnt").textContent = words.toLocaleString();
  $("cCnt").textContent = chars.toLocaleString();
  $("rTime").textContent = formatDuration(words, currentCfg.wpm);
  $("rLbl").textContent = `Read (${currentCfg.wpm} wpm)`;
  $("sTime").textContent = formatDuration(words, 135);
  $("sentCnt").textContent = sentences.toLocaleString();
  $("paraCnt").textContent = paragraphs.toLocaleString();
  $("cNoSpCnt").textContent = charsNoSpace.toLocaleString();
  $("uniqCnt").textContent = uniqSet.size.toLocaleString();
  $("readGrade").textContent = computeReadability(wordsArr, sentences);

  const top = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const kc = $("kwChips");
  kc.textContent = "";
  if (!top.length) {
    const p = document.createElement("span");
    p.className = "pill muted";
    p.textContent = "No repeated keywords yet";
    kc.appendChild(p);
  } else {
    top.forEach(([w, n]) => {
      const p = document.createElement("span");
      p.className = "pill muted";
      p.textContent = `${w} (${n})`;
      kc.appendChild(p);
    });
  }

  const lims = [
    ["X", 280],
    ["LinkedIn Hook", 210],
    ["Bluesky", 300],
    ["Threads", 500]
  ];
  const lr = $("limRow");
  lr.textContent = "";
  lims.forEach(([lbl, max]) => {
    const wrap = document.createElement("div");
    wrap.style.cssText = "display:flex;flex-direction:column;gap:3px;";
    const topRow = document.createElement("div");
    topRow.style.cssText = "display:flex;justify-content:space-between;font-size:11px;";
    const nameEl = document.createElement("span");
    nameEl.textContent = lbl;
    const cntEl = document.createElement("span");
    const over = chars > max;
    cntEl.style.color = over ? "#EF4444" : "var(--muted)";
    cntEl.style.fontWeight = "600";
    cntEl.textContent = `${chars}/${max}`;
    topRow.append(nameEl, cntEl);

    const track = document.createElement("div");
    track.style.cssText = "height:5px;border-radius:9999px;background:var(--border);overflow:hidden;";
    const fill = document.createElement("div");
    const pct = Math.min(100, Math.round((chars / max) * 100));
    fill.style.cssText = `height:100%;width:${pct}%;border-radius:9999px;background:${over ? "#EF4444" : pct > 85 ? "#F59E0B" : "#10B981"};transition:width 0.15s ease;`;
    track.appendChild(fill);
    wrap.append(topRow, track);
    lr.appendChild(wrap);
  });
}

async function analyzeActivePage() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) throw new Error("No tab");
    const [{ result }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        const ae = document.activeElement;
        if (ae && (ae.tagName === "TEXTAREA" || ae.tagName === "INPUT")) {
          const s = ae.selectionStart ?? 0;
          const e = ae.selectionEnd ?? 0;
          if (e > s) return { mode: "Input Selection", text: (ae.value || "").slice(s, e).trim() };
        }
        const sel = (window.getSelection()?.toString() || "").trim();
        if (sel.length > 3) return { mode: "Highlighted Selection", text: sel };
        const main = document.querySelector("article, main") || document.body;
        return { mode: "Page Article", text: main?.innerText || "" };
      }
    });
    if (result) {
      $("srcLbl").textContent = result.mode;
      analyze(result.text);
      return;
    }
  } catch {
    const fallback = $("scratch").value;
    $("srcLbl").textContent = "Scratchpad Mode";
    analyze(fallback);
  }
}

async function init() {
  const { wpCfg, wpScratch = "" } = await chrome.storage.local.get(["wpCfg", "wpScratch"]);
  currentCfg = { ...DEF_CFG, ...(wpCfg || {}) };
  $("pillToggle").checked = currentCfg.pillEnabled;
  $("wpmRange").value = String(currentCfg.wpm);
  $("wpmVal").textContent = `${currentCfg.wpm} wpm`;
  $("scratch").value = wpScratch;

  await analyzeActivePage();
}

$("reanalyzeBtn").addEventListener("click", analyzeActivePage);

$("scratch").addEventListener("input", (e) => {
  const val = e.target.value;
  chrome.storage.local.set({ wpScratch: val });
  $("srcLbl").textContent = "Live Scratchpad";
  analyze(val);
});

$("clearScratchBtn").addEventListener("click", () => {
  $("scratch").value = "";
  chrome.storage.local.set({ wpScratch: "" });
  $("srcLbl").textContent = "Live Scratchpad";
  analyze("");
});

$("pillToggle").addEventListener("change", (e) => {
  currentCfg.pillEnabled = e.target.checked;
  chrome.storage.local.set({ wpCfg: currentCfg });
});

$("wpmRange").addEventListener("input", (e) => {
  currentCfg.wpm = Number(e.target.value);
  $("wpmVal").textContent = `${currentCfg.wpm} wpm`;
  chrome.storage.local.set({ wpCfg: currentCfg });
  analyze(lastAnalyzedText);
});

$("resetAllBtn").addEventListener("click", async () => {
  currentCfg = { ...DEF_CFG };
  $("pillToggle").checked = currentCfg.pillEnabled;
  $("wpmRange").value = String(currentCfg.wpm);
  $("wpmVal").textContent = `${currentCfg.wpm} wpm`;
  $("scratch").value = "";
  await chrome.storage.local.set({ wpCfg: currentCfg, wpScratch: "" });
  await analyzeActivePage();
  toast("Reset settings & cleared scratchpad");
});

init();
