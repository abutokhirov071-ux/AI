const STORAGE_KEYS = {
  CHATS: "gemini_web_ai_chats_v1",
  ACTIVE_ID: "gemini_web_ai_active_id_v1",
  SETTINGS: "gemini_web_ai_settings_v1"
};

const I18N = {
  uz: {
    brandSubtitle: "Suhbat Assistant",
    newChat: "Yangi suhbat",
    historyTitle: "Suhbatlar",
    clearAll: "Barchasini tozalash",
    welcomeTitle: "Salom! Sizga qanday yordam bera olaman?",
    welcomeSubtitle:
      "Savol bering, kod yozdiring, matn tahrirlang yoki g'oya o'ylab toping. Sozlamalardan Gemini API kalitini ulashingiz mumkin (kiritilmasa, aqlli demo javoblar ishlaydi).",
    placeholder: "Bu yerga xabar yozing... (Enter — yuborish, Shift+Enter — yangi qator)",
    footnote: "HTML, CSS va Vanilla JS asosida qurilgan AI interfeys • LocalStorage xotira",
    stop: "⏹ To'xtatish",
    settingsTitle: "AI Sozlamalari",
    apiKeyLabel: "Gemini API Kaliti (ixtiyoriy)",
    apiKeyHint:
      "Kalit faqat brauzeringizdagi LocalStorage da saqlanadi. Bo'sh qoldirilsa, sayt ichki demo rejimi bilan ishlaydi.",
    personaLabel: "AI Roli (System Instruction)",
    tempLabel: "Ijodkorlik darajasi (Temperature):",
    reset: "Standart holat",
    save: "Saqlash",
    copy: "Nusxalash",
    copied: "Nusxalandi!",
    untitled: "Yangi suhbat",
    defaultPersona: "Siz foydali, aniq va do'stona sun'iy intellekt yordamchisisiz.",
    chips: [
      "HTML, CSS va JS da kalkulyator kodi yozib ber",
      "JavaScriptda async/await qanday ishlaydi?",
      "Kundalik samaradorlikni oshirish uchun 5 ta maslahat ber",
      "Qisqa va qiziqarli ilmiy fakt ayt"
    ]
  },
  en: {
    brandSubtitle: "Chat Assistant",
    newChat: "New chat",
    historyTitle: "Conversations",
    clearAll: "Clear all",
    welcomeTitle: "Hi! How can I help you today?",
    welcomeSubtitle:
      "Ask questions, write code, edit text, or brainstorm ideas. You can add a Gemini API key in Settings (or use the built-in demo assistant).",
    placeholder: "Type a message... (Enter to send, Shift+Enter for new line)",
    footnote: "Built with HTML, CSS & Vanilla JS • Persisted in LocalStorage",
    stop: "⏹ Stop",
    settingsTitle: "AI Settings",
    apiKeyLabel: "Gemini API Key (optional)",
    apiKeyHint:
      "Your key stays in your browser's LocalStorage. If left empty, built-in demo responses are used.",
    personaLabel: "AI Persona (System Instruction)",
    tempLabel: "Creativity (Temperature):",
    reset: "Reset defaults",
    save: "Save",
    copy: "Copy",
    copied: "Copied!",
    untitled: "New chat",
    defaultPersona: "You are a helpful, clear, and friendly AI assistant.",
    chips: [
      "Write a clean calculator in HTML, CSS & JS",
      "Explain how async/await works in JavaScript",
      "Give me 5 practical tips for daily focus",
      "Share a fascinating science fact"
    ]
  },
  ru: {
    brandSubtitle: "Чат-ассистент",
    newChat: "Новый чат",
    historyTitle: "Диалоги",
    clearAll: "Очистить всё",
    welcomeTitle: "Привет! Чем я могу помочь?",
    welcomeSubtitle:
      "Задавайте вопросы, пишите код, редактируйте тексты или придумывайте идеи. Ключ Gemini API можно указать в настройках (без него работает демо-режим).",
    placeholder: "Введите сообщение... (Enter — отправить, Shift+Enter — новая строка)",
    footnote: "Создано на HTML, CSS и Vanilla JS • Хранение в LocalStorage",
    stop: "⏹ Стоп",
    settingsTitle: "Настройки AI",
    apiKeyLabel: "Ключ Gemini API (необязательно)",
    apiKeyHint:
      "Ключ хранится только в LocalStorage браузера. Если поле пустое, используется встроенный демо-режим.",
    personaLabel: "Роль AI (System Instruction)",
    tempLabel: "Креативность (Temperature):",
    reset: "Сбросить",
    save: "Сохранить",
    copy: "Копировать",
    copied: "Скопировано!",
    untitled: "Новый чат",
    defaultPersona: "Вы полезный, точный и дружелюбный AI-ассистент.",
    chips: [
      "Напиши калькулятор на HTML, CSS и JS",
      "Как работает async/await в JavaScript?",
      "Дай 5 советов для высокой продуктивности",
      "Расскажи интересный научный факт"
    ]
  }
};

const DEFAULT_SETTINGS = {
  apiKey: "",
  model: "gemini-2.5-flash",
  lang: "uz",
  temperature: 0.7,
  persona: I18N.uz.defaultPersona
};

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

let settings = { ...DEFAULT_SETTINGS, ...loadJson(STORAGE_KEYS.SETTINGS, {}) };
let chats = loadJson(STORAGE_KEYS.CHATS, []);
let activeChatId = localStorage.getItem(STORAGE_KEYS.ACTIVE_ID) || null;
let abortController = null;
let isGenerating = false;

const els = {
  sidebar: document.getElementById("sidebar"),
  openSidebarBtn: document.getElementById("openSidebarBtn"),
  closeSidebarBtn: document.getElementById("closeSidebarBtn"),
  newChatBtn: document.getElementById("newChatBtn"),
  clearAllBtn: document.getElementById("clearAllBtn"),
  chatHistoryList: document.getElementById("chatHistoryList"),
  modelSelect: document.getElementById("modelSelect"),
  langSelect: document.getElementById("langSelect"),
  openSettingsBtn: document.getElementById("openSettingsBtn"),
  messagesContainer: document.getElementById("messagesContainer"),
  welcomeScreen: document.getElementById("welcomeScreen"),
  promptChips: document.getElementById("promptChips"),
  composerForm: document.getElementById("composerForm"),
  promptInput: document.getElementById("promptInput"),
  sendBtn: document.getElementById("sendBtn"),
  stopBtn: document.getElementById("stopBtn"),
  settingsModal: document.getElementById("settingsModal"),
  closeSettingsBtn: document.getElementById("closeSettingsBtn"),
  apiKeyInput: document.getElementById("apiKeyInput"),
  personaInput: document.getElementById("personaInput"),
  tempInput: document.getElementById("tempInput"),
  tempValue: document.getElementById("tempValue"),
  resetSettingsBtn: document.getElementById("resetSettingsBtn"),
  saveSettingsBtn: document.getElementById("saveSettingsBtn")
};

function t() {
  return I18N[settings.lang] || I18N.uz;
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderFormattedMarkdown(rawText) {
  const dict = t();
  const codeBlocks = [];
  const withPlaceholders = String(rawText).replace(/```([a-zA-Z0-9_-]*)
([\s\S]*?)```/g, (_, lang, code) => {
    const idx = codeBlocks.length;
    const cleanLang = (lang || "code").trim();
    const cleanCode = code.replace(/
$/, "");
    codeBlocks.push(
      `<div class="code-block">` +
        `<div class="code-header"><span>${escapeHtml(cleanLang)}</span><button type="button" class="copy-code-btn" data-copy-idx="${idx}">${escapeHtml(dict.copy)}</button></div>` +
        `<pre><code>${escapeHtml(cleanCode)}</code></pre>` +
      `</div>`
    );
    return `
@@CODEBLOCK_${idx}@@
`;
  });

  const lines = withPlaceholders.split("
");
  let html = "";
  let inList = false;
  let paragraphBuf = [];

  function flushParagraph() {
    if (paragraphBuf.length > 0) {
      const text = formatInline(paragraphBuf.join(" "));
      html += `<p>${text}</p>`;
      paragraphBuf = [];
    }
  }

  function closeList() {
    if (inList) {
      html += "</ul>";
      inList = false;
    }
  }

  function formatInline(s) {
    return escapeHtml(s)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`
]+)`/g, '<code class="inline-code">$1</code>');
  }

  for (const line of lines) {
    const trimmed = line.trim();
    const blockMatch = trimmed.match(/^@@CODEBLOCK_(\d+)@@$/);
    if (blockMatch) {
      flushParagraph();
      closeList();
      html += codeBlocks[Number(blockMatch[1])] || "";
      continue;
    }

    if (!trimmed) {
      flushParagraph();
      closeList();
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      flushParagraph();
      if (!inList) {
        html += "<ul>";
        inList = true;
      }
      const itemText = trimmed.replace(/^[-*]\s+/, "");
      html += `<li>${formatInline(itemText)}</li>`;
      continue;
    }

    closeList();
    paragraphBuf.push(trimmed);
  }

  flushParagraph();
  closeList();

  return { html, codeBlocks };
}

function applyLocale() {
  const dict = t();
  document.documentElement.lang = settings.lang;
  els.modelSelect.value = settings.model;
  els.langSelect.value = settings.lang;

  document.getElementById("brandSubtitle").textContent = dict.brandSubtitle;
  document.getElementById("newChatText").textContent = dict.newChat;
  document.getElementById("historyTitle").textContent = dict.historyTitle;
  document.getElementById("clearAllText").textContent = dict.clearAll;
  document.getElementById("welcomeTitle").textContent = dict.welcomeTitle;
  document.getElementById("welcomeSubtitle").textContent = dict.welcomeSubtitle;
  els.promptInput.placeholder = dict.placeholder;
  document.getElementById("helperFootnote").textContent = dict.footnote;
  els.stopBtn.textContent = dict.stop;
  document.getElementById("settingsTitle").textContent = dict.settingsTitle;
  document.getElementById("apiKeyLabel").textContent = dict.apiKeyLabel;
  document.getElementById("apiKeyHint").textContent = dict.apiKeyHint;
  document.getElementById("personaLabel").textContent = dict.personaLabel;
  document.getElementById("tempLabel").firstChild.textContent = `${dict.tempLabel} `;
  document.getElementById("resetSettingsBtn").textContent = dict.reset;
  document.getElementById("saveSettingsBtn").textContent = dict.save;

  els.promptChips.innerHTML = "";
  dict.chips.forEach((sample) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip-btn";
    btn.textContent = sample;
    btn.addEventListener("click", () => {
      els.promptInput.value = sample;
      autoResizeInput();
      els.composerForm.requestSubmit();
    });
    els.promptChips.appendChild(btn);
  });
}

function createNewChat() {
  const dict = t();
  const newChat = {
    id: `chat_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    title: dict.untitled,
    messages: [],
    updatedAt: Date.now()
  };
  chats.unshift(newChat);
  activeChatId = newChat.id;
  persistChats();
  renderHistory();
  renderActiveChat();
}

function getActiveChat() {
  return chats.find((c) => c.id === activeChatId) || null;
}

function persistChats() {
  saveJson(STORAGE_KEYS.CHATS, chats);
  if (activeChatId) {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_ID, activeChatId);
  }
}

function renderHistory() {
  els.chatHistoryList.innerHTML = "";
  chats.forEach((chat) => {
    const item = document.createElement("div");
    item.className = `history-item${chat.id === activeChatId ? " active" : ""}`;

    const titleBtn = document.createElement("button");
    titleBtn.type = "button";
    titleBtn.className = "history-title";
    titleBtn.textContent = chat.title;
    titleBtn.addEventListener("click", () => {
      if (isGenerating) return;
      activeChatId = chat.id;
      persistChats();
      renderHistory();
      renderActiveChat();
      els.sidebar.classList.remove("open");
    });

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "history-delete";
    delBtn.title = "Delete";
    delBtn.textContent = "✕";
    delBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (isGenerating) return;
      chats = chats.filter((c) => c.id !== chat.id);
      if (activeChatId === chat.id) {
        activeChatId = chats[0] ? chats[0].id : null;
      }
      persistChats();
      if (!activeChatId) {
        createNewChat();
      } else {
        renderHistory();
        renderActiveChat();
      }
    });

    item.appendChild(titleBtn);
    item.appendChild(delBtn);
    els.chatHistoryList.appendChild(item);
  });
}

function buildMessageElement(role, content, isTyping = false) {
  const row = document.createElement("div");
  row.className = `message-row ${role}`;

  const avatar = document.createElement("div");
  avatar.className = `avatar ${role}`;
  avatar.textContent = role === "user" ? "Siz" : "✦";

  const bubble = document.createElement("div");
  bubble.className = "bubble";

  if (isTyping) {
    bubble.innerHTML = `<div class="typing-dots"><span></span><span></span><span></span></div>`;
  } else if (role === "user") {
    bubble.textContent = content;
  } else {
    setAiBubbleContent(bubble, content);
  }

  if (role === "user") {
    row.appendChild(bubble);
    row.appendChild(avatar);
  } else {
    row.appendChild(avatar);
    row.appendChild(bubble);
  }

  return row;
}

function setAiBubbleContent(bubble, rawText) {
  const { html, codeBlocks } = renderFormattedMarkdown(rawText);
  bubble.innerHTML = html;

  const rawCodes = [];
  String(rawText).replace(/```([a-zA-Z0-9_-]*)
([\s\S]*?)```/g, (_, _lang, code) => {
    rawCodes.push(code.replace(/
$/, ""));
    return "";
  });

  bubble.querySelectorAll(".copy-code-btn").forEach((btn) => {
    const idx = Number(btn.getAttribute("data-copy-idx"));
    btn.addEventListener("click", async () => {
      const textToCopy = rawCodes[idx] ?? "";
      try {
        await navigator.clipboard.writeText(textToCopy);
        const orig = btn.textContent;
        btn.textContent = t().copied;
        setTimeout(() => {
          btn.textContent = orig;
        }, 1400);
      } catch {
        // Fallback ignored
      }
    });
  });

  void codeBlocks;
}

function renderActiveChat() {
  const chat = getActiveChat();
  Array.from(els.messagesContainer.children).forEach((child) => {
    if (child.id !== "welcomeScreen") {
      child.remove();
    }
  });

  if (!chat || chat.messages.length === 0) {
    els.welcomeScreen.classList.remove("hidden");
    return;
  }

  els.welcomeScreen.classList.add("hidden");
  chat.messages.forEach((m) => {
    els.messagesContainer.appendChild(buildMessageElement(m.role, m.content, false));
  });
  scrollToBottom();
}

function scrollToBottom() {
  els.messagesContainer.scrollTop = els.messagesContainer.scrollHeight;
}

function autoResizeInput() {
  els.promptInput.style.height = "auto";
  els.promptInput.style.height = `${Math.min(els.promptInput.scrollHeight, 180)}px`;
}

function generateDemoReply(promptText, lang) {
  const q = promptText.toLowerCase();

  if (lang === "en") {
    if (q.includes("calculator")) {
      return `Here is a clean JavaScript helper for calculations:

\`\`\`javascript
function calculate(a, op, b) {
  const left = Number(a);
  const right = Number(b);
  if (Number.isNaN(left) || Number.isNaN(right)) return "Invalid number";
  switch (op) {
    case "+": return left + right;
    case "-": return left - right;
    case "*": return left * right;
    case "/": return right === 0 ? "Cannot divide by zero" : left / right;
    default: return "Unsupported operator";
  }
}
\`\`\`

Add a Gemini API key in **Settings** for live model responses.`;
    }
    return `You asked: **"${promptText}"**

- This interface runs on pure **HTML, CSS, and Vanilla JavaScript**.
- Add your Gemini API key in **Settings** to connect directly to \`${settings.model}\`.
- All conversations are automatically saved in your browser's **LocalStorage**.`;
  }

  if (lang === "ru") {
    if (q.includes("калькулятор")) {
      return `Пример функции калькулятора на JavaScript:

\`\`\`javascript
function calculate(a, op, b) {
  const x = Number(a);
  const y = Number(b);
  if (Number.isNaN(x) || Number.isNaN(y)) return "Ошибка числа";
  if (op === "+") return x + y;
  if (op === "-") return x - y;
  if (op === "*") return x * y;
  if (op === "/") return y === 0 ? "На ноль делить нельзя" : x / y;
  return "Неизвестная операция";
}
\`\`\`

Укажите ключ Gemini API в **Настройках** для полноценных ответов модели.`;
    }
    return `Вы спросили: **"${promptText}"**

- Интерфейс работает на чистом **HTML, CSS и Vanilla JS**.
- В **Настройках** можно подключить ключ Gemini API для модели \`${settings.model}\`.
- История чатов сохраняется в **LocalStorage**.`;
  }

  if (q.includes("kalkulyator")) {
    return `Mana JavaScript'da hisoblash funksiyasiga toza misol:

\`\`\`javascript
function hisobla(a, amal, b) {
  const son1 = Number(a);
  const son2 = Number(b);
  if (Number.isNaN(son1) || Number.isNaN(son2)) return "Noto'g'ri son";
  switch (amal) {
    case "+": return son1 + son2;
    case "-": return son1 - son2;
    case "*": return son1 * son2;
    case "/": return son2 === 0 ? "Nolga bo'lish mumkin emas" : son1 / son2;
    default: return "Noma'lum amal";
  }
}
\`\`\`

Jonli AI javoblari uchun **Sozlamalar** bo'limiga Gemini API kalitini kiritishingiz mumkin.`;
  }

  return `Sizning so'rovingiz: **"${promptText}"**

- Sayt to'liq **HTML, CSS va Vanilla JS** asosida ishlaydi.
- **Sozlamalar** oynasidan Gemini API kalitini kiritsangiz, \`${settings.model}\` modeli bilan to'g'ridan-to'g'ri ulanadi.
- Hozircha ichki demo rejimida ishlamoqda va suhbatlar **LocalStorage**'da saqlanmoqda.`;
}

async function callGeminiApi(chatMessages, signal) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    settings.model
  )}:generateContent?key=${encodeURIComponent(settings.apiKey.trim())}`;

  const contents = chatMessages.map((m) => ({
    role: m.role === "user" ? "user" : "model",
    parts: [{ text: m.content }]
  }));

  const body = {
    contents,
    generationConfig: {
      temperature: Number(settings.temperature) || 0.7
    }
  };

  if (settings.persona && settings.persona.trim()) {
    body.systemInstruction = {
      parts: [{ text: settings.persona.trim() }]
    };
  }

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`API ${res.status}: ${errText.slice(0, 220)}`);
  }

  const data = await res.json();
  const candidateText =
    data?.candidates?.[0]?.content?.parts
      ?.map((p) => p.text || "")
      .join("")
      .trim() || "";

  return candidateText || "Bo'sh javob qaytdi.";
}

async function typeOutText(bubble, fullText, signal) {
  const step = 14;
  let current = "";
  for (let i = 0; i < fullText.length; i += step) {
    if (signal.aborted) break;
    current += fullText.slice(i, i + step);
    setAiBubbleContent(bubble, current);
    scrollToBottom();
    await new Promise((r) => setTimeout(r, 12));
  }
  if (!signal.aborted) {
    setAiBubbleContent(bubble, fullText);
    scrollToBottom();
  }
  return current;
}

function setGeneratingState(state) {
  isGenerating = state;
  els.sendBtn.disabled = state;
  els.promptInput.disabled = state;
  els.stopBtn.classList.toggle("hidden", !state);
}

els.composerForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (isGenerating) return;

  const text = els.promptInput.value.trim();
  if (!text) return;

  const chat = getActiveChat();
  if (!chat) return;

  if (chat.messages.length === 0) {
    chat.title = text.slice(0, 36) + (text.length > 36 ? "..." : "");
  }

  chat.messages.push({ role: "user", content: text });
  chat.updatedAt = Date.now();
  persistChats();
  renderHistory();

  els.welcomeScreen.classList.add("hidden");
  els.messagesContainer.appendChild(buildMessageElement("user", text, false));

  els.promptInput.value = "";
  autoResizeInput();
  scrollToBottom();

  const typingRow = buildMessageElement("ai", "", true);
  els.messagesContainer.appendChild(typingRow);
  scrollToBottom();

  abortController = new AbortController();
  setGeneratingState(true);

  let finalAnswer = "";
  try {
    if (settings.apiKey && settings.apiKey.trim()) {
      finalAnswer = await callGeminiApi(chat.messages, abortController.signal);
    } else {
      await new Promise((resolve, reject) => {
        const timer = setTimeout(resolve, 450);
        abortController.signal.addEventListener("abort", () => {
          clearTimeout(timer);
          reject(new DOMException("Aborted", "AbortError"));
        });
      });
      finalAnswer = generateDemoReply(text, settings.lang);
    }

    const aiBubble = typingRow.querySelector(".bubble");
    finalAnswer = await typeOutText(aiBubble, finalAnswer, abortController.signal);
  } catch (err) {
    if (err?.name === "AbortError") {
      finalAnswer = finalAnswer || "[To'xtatildi]";
    } else {
      finalAnswer = `⚠️ Xatolik yuz berdi: ${err.message || "Noma'lum xato"}`;
    }
    const aiBubble = typingRow.querySelector(".bubble");
    setAiBubbleContent(aiBubble, finalAnswer);
  } finally {
    chat.messages.push({ role: "ai", content: finalAnswer });
    chat.updatedAt = Date.now();
    persistChats();
    setGeneratingState(false);
    abortController = null;
    els.promptInput.focus();
    scrollToBottom();
  }
});

els.stopBtn.addEventListener("click", () => {
  if (abortController) {
    abortController.abort();
  }
});

els.promptInput.addEventListener("input", autoResizeInput);

els.promptInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    els.composerForm.requestSubmit();
  }
});

els.newChatBtn.addEventListener("click", () => {
  if (isGenerating) return;
  createNewChat();
  els.sidebar.classList.remove("open");
});

els.clearAllBtn.addEventListener("click", () => {
  if (isGenerating) return;
  chats = [];
  activeChatId = null;
  localStorage.removeItem(STORAGE_KEYS.CHATS);
  localStorage.removeItem(STORAGE_KEYS.ACTIVE_ID);
  createNewChat();
});

els.modelSelect.addEventListener("change", () => {
  settings.model = els.modelSelect.value;
  saveJson(STORAGE_KEYS.SETTINGS, settings);
});

els.langSelect.addEventListener("change", () => {
  const prevDefault = t().defaultPersona;
  settings.lang = els.langSelect.value;
  if (!settings.persona || settings.persona === prevDefault) {
    settings.persona = t().defaultPersona;
  }
  saveJson(STORAGE_KEYS.SETTINGS, settings);
  applyLocale();
  renderHistory();
  renderActiveChat();
});

els.openSidebarBtn.addEventListener("click", () => {
  els.sidebar.classList.add("open");
});

els.closeSidebarBtn.addEventListener("click", () => {
  els.sidebar.classList.remove("open");
});

function openSettingsModal() {
  els.apiKeyInput.value = settings.apiKey || "";
  els.personaInput.value = settings.persona || t().defaultPersona;
  els.tempInput.value = String(settings.temperature ?? 0.7);
  els.tempValue.textContent = String(settings.temperature ?? 0.7);
  els.settingsModal.classList.remove("hidden");
}

function closeSettingsModal() {
  els.settingsModal.classList.add("hidden");
}

els.openSettingsBtn.addEventListener("click", openSettingsModal);
els.closeSettingsBtn.addEventListener("click", closeSettingsModal);
els.settingsModal.addEventListener("click", (e) => {
  if (e.target === els.settingsModal) closeSettingsModal();
});

els.tempInput.addEventListener("input", () => {
  els.tempValue.textContent = els.tempInput.value;
});

els.resetSettingsBtn.addEventListener("click", () => {
  const currentLang = settings.lang;
  settings = {
    ...DEFAULT_SETTINGS,
    lang: currentLang,
    persona: I18N[currentLang].defaultPersona
  };
  saveJson(STORAGE_KEYS.SETTINGS, settings);
  applyLocale();
  openSettingsModal();
});

els.saveSettingsBtn.addEventListener("click", () => {
  settings.apiKey = els.apiKeyInput.value.trim();
  settings.persona = els.personaInput.value.trim() || t().defaultPersona;
  settings.temperature = Number(els.tempInput.value) || 0.7;
  saveJson(STORAGE_KEYS.SETTINGS, settings);
  closeSettingsModal();
});

// Boot
applyLocale();
if (!activeChatId || !chats.some((c) => c.id === activeChatId)) {
  if (chats.length > 0) {
    activeChatId = chats[0].id;
  } else {
    createNewChat();
  }
}
renderHistory();
renderActiveChat();
