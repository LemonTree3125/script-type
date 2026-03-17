const STORAGE_KEY = "script-type.settings";
const MODE_OPTIONS = Object.freeze({
  time: [15, 30, 60],
  words: [10, 25, 50],
});
const MODE_DEFAULTS = Object.freeze({
  time: 30,
  words: 25,
});
const THEMES = Object.freeze(["serika-dark", "paper-light"]);
const WORD_BANK = [
  "able",
  "about",
  "above",
  "account",
  "across",
  "action",
  "adapt",
  "after",
  "again",
  "against",
  "agent",
  "agree",
  "ahead",
  "almost",
  "along",
  "already",
  "also",
  "always",
  "amount",
  "anchor",
  "animal",
  "answer",
  "anyone",
  "apart",
  "apple",
  "apply",
  "around",
  "arrive",
  "artist",
  "aspect",
  "attack",
  "author",
  "autumn",
  "away",
  "balance",
  "basic",
  "beach",
  "beauty",
  "become",
  "before",
  "begin",
  "behind",
  "believe",
  "below",
  "benefit",
  "beyond",
  "bicycle",
  "border",
  "bottle",
  "brain",
  "branch",
  "break",
  "bridge",
  "bright",
  "build",
  "button",
  "camera",
  "canvas",
  "career",
  "carry",
  "center",
  "chance",
  "change",
  "chapter",
  "choice",
  "circle",
  "citizen",
  "client",
  "climate",
  "close",
  "coffee",
  "collect",
  "color",
  "comfort",
  "common",
  "complete",
  "compose",
  "concept",
  "connect",
  "consider",
  "constant",
  "control",
  "corner",
  "create",
  "credit",
  "culture",
  "current",
  "custom",
  "danger",
  "decide",
  "deep",
  "design",
  "detail",
  "device",
  "differ",
  "dinner",
  "direct",
  "discover",
  "display",
  "distance",
  "dream",
  "drift",
  "driven",
  "early",
  "earth",
  "easily",
  "effect",
  "effort",
  "either",
  "element",
  "enough",
  "escape",
  "evening",
  "event",
  "exact",
  "example",
  "expand",
  "expect",
  "expert",
  "explore",
  "express",
  "fabric",
  "factor",
  "family",
  "feature",
  "fellow",
  "figure",
  "finish",
  "flight",
  "flower",
  "follow",
  "forest",
  "forget",
  "forward",
  "frame",
  "future",
  "gallery",
  "garden",
  "gather",
  "gentle",
  "global",
  "golden",
  "ground",
  "growth",
  "handle",
  "happen",
  "harbor",
  "health",
  "height",
  "hidden",
  "honest",
  "impact",
  "improve",
  "include",
  "indeed",
  "inside",
  "inspire",
  "invite",
  "island",
  "journey",
  "junior",
  "kernel",
  "kind",
  "knowledge",
  "language",
  "launch",
  "layout",
  "leader",
  "learn",
  "letter",
  "light",
  "listen",
  "little",
  "living",
  "manage",
  "market",
  "matter",
  "meaning",
  "memory",
  "method",
  "middle",
  "minute",
  "modern",
  "moment",
  "motion",
  "mountain",
  "nature",
  "nearly",
  "network",
  "notice",
  "number",
  "object",
  "offer",
  "office",
  "orange",
  "origin",
  "output",
  "oxygen",
  "people",
  "perfect",
  "planet",
  "player",
  "poetry",
  "polish",
  "popular",
  "position",
  "prefer",
  "present",
  "pretty",
  "project",
  "prompt",
  "protect",
  "public",
  "purpose",
  "quality",
  "quick",
  "quiet",
  "random",
  "reader",
  "reason",
  "record",
  "refine",
  "region",
  "remain",
  "remove",
  "render",
  "repeat",
  "result",
  "rhythm",
  "rocket",
  "sample",
  "school",
  "search",
  "season",
  "secure",
  "select",
  "shadow",
  "signal",
  "simple",
  "single",
  "smooth",
  "social",
  "solid",
  "source",
  "space",
  "spirit",
  "spring",
  "stable",
  "station",
  "story",
  "stream",
  "strong",
  "studio",
  "subject",
  "summer",
  "system",
  "talent",
  "target",
  "tender",
  "thanks",
  "theory",
  "thrive",
  "today",
  "toward",
  "travel",
  "treat",
  "tune",
  "under",
  "unique",
  "update",
  "useful",
  "valley",
  "version",
  "visual",
  "volume",
  "wander",
  "window",
  "wonder",
  "world",
  "writer",
  "yellow",
];
const DEFAULT_SETTINGS = Object.freeze({
  mode: "time",
  value: MODE_DEFAULTS.time,
  punctuation: false,
  theme: "serika-dark",
});
const PUNCTUATION_MARKS = [",", ".", "?", "!", ":", ";"];

const elements = {
  focusButton: document.querySelector("#focus-button"),
  typingSurface: document.querySelector("#typing-surface"),
  typingInput: document.querySelector("#typing-input"),
  typingCaret: document.querySelector("#typing-caret"),
  wordStream: document.querySelector("#word-stream"),
  statsStrip: document.querySelector("#stats-strip"),
  valueButtons: document.querySelector("#value-buttons"),
  punctuationToggle: document.querySelector("#punctuation-toggle"),
  modeButtons: Array.from(document.querySelectorAll("[data-mode]")),
  themeButtons: Array.from(document.querySelectorAll("[data-theme-option]")),
  statusMessage: document.querySelector("#status-message"),
  surfaceHint: document.querySelector("#surface-hint"),
  testTypeLabel: document.querySelector("#test-type-label"),
  stats: {
    wpm: document.querySelector("#wpm-stat"),
    raw: document.querySelector("#raw-stat"),
    accuracy: document.querySelector("#accuracy-stat"),
    timer: document.querySelector("#timer-stat"),
  },
  resultsPanel: document.querySelector("#results-panel"),
  results: {
    wpm: document.querySelector("#result-wpm"),
    raw: document.querySelector("#result-raw"),
    accuracy: document.querySelector("#result-accuracy"),
    characters: document.querySelector("#result-characters"),
    errors: document.querySelector("#result-errors"),
    type: document.querySelector("#result-type"),
  },
};

let state = createInitialState(loadSettings());

bindEvents();
renderApp();

function bindEvents() {
  window.addEventListener("keydown", handleGlobalKeydown);
  elements.typingInput.addEventListener("keydown", handleInputKeydown);
  elements.typingInput.addEventListener("input", handleInputFallback);
  elements.typingSurface.addEventListener("click", focusTypingInput);
  elements.typingSurface.addEventListener("scroll", renderCaret);
  elements.focusButton.addEventListener("click", focusTypingInput);
  window.addEventListener("resize", renderCaret);

  elements.modeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const nextMode = button.dataset.mode;
      if (!nextMode || nextMode === state.settings.mode) {
        focusTypingInput();
        return;
      }

      updateSettings({
        mode: nextMode,
        value: MODE_DEFAULTS[nextMode],
      });
    });
  });

  elements.themeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const nextTheme = button.dataset.themeOption;
      if (!nextTheme || nextTheme === state.settings.theme) {
        focusTypingInput();
        return;
      }

      updateSettings({ theme: nextTheme });
    });
  });

  elements.punctuationToggle.addEventListener("click", () => {
    updateSettings({ punctuation: !state.settings.punctuation });
  });
}

function createInitialState(settings) {
  return {
    settings,
    phase: "idle",
    words: buildPrompt(settings.mode === "words" ? settings.value : 120, settings.punctuation),
    committedWords: [],
    currentWordIndex: 0,
    currentInput: "",
    startTime: 0,
    elapsedMs: 0,
    ticker: null,
    finalizedMetrics: null,
  };
}

function loadSettings() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_SETTINGS };
    }

    return sanitizeSettings(JSON.parse(raw));
  } catch (error) {
    return { ...DEFAULT_SETTINGS };
  }
}

function sanitizeSettings(candidate) {
  const safe = { ...DEFAULT_SETTINGS };

  if (candidate && typeof candidate === "object") {
    if (candidate.mode === "time" || candidate.mode === "words") {
      safe.mode = candidate.mode;
    }

    if (typeof candidate.punctuation === "boolean") {
      safe.punctuation = candidate.punctuation;
    }

    if (THEMES.includes(candidate.theme)) {
      safe.theme = candidate.theme;
    }

    const allowedValues = MODE_OPTIONS[safe.mode];
    if (allowedValues.includes(candidate.value)) {
      safe.value = candidate.value;
    } else {
      safe.value = MODE_DEFAULTS[safe.mode];
    }
  }

  return safe;
}

function updateSettings(partialSettings) {
  state.settings = sanitizeSettings({ ...state.settings, ...partialSettings });
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.settings));
  resetSession({ focus: true });
}

function resetSession({ focus = false } = {}) {
  clearTicker();
  state.phase = "idle";
  state.words = buildPrompt(
    state.settings.mode === "words" ? state.settings.value : 120,
    state.settings.punctuation,
  );
  state.committedWords = [];
  state.currentWordIndex = 0;
  state.currentInput = "";
  state.startTime = 0;
  state.elapsedMs = 0;
  state.finalizedMetrics = null;
  renderApp();

  if (focus) {
    focusTypingInput();
  }
}

function startSession() {
  if (state.phase !== "idle") {
    return;
  }

  state.phase = "running";
  state.startTime = performance.now();
  state.ticker = window.setInterval(() => {
    state.elapsedMs = performance.now() - state.startTime;
    if (state.settings.mode === "time" && getRemainingSeconds() <= 0) {
      finishSession();
      return;
    }

    renderLiveStats();
  }, 100);
}

function finishSession() {
  if (state.phase === "finished") {
    return;
  }

  if (state.phase === "running") {
    state.elapsedMs = performance.now() - state.startTime;
  }

  clearTicker();
  state.phase = "finished";
  state.finalizedMetrics = computeMetrics({ includeCurrentMissed: true });
  renderApp();
}

function clearTicker() {
  if (state.ticker) {
    window.clearInterval(state.ticker);
    state.ticker = null;
  }
}

function handleGlobalKeydown(event) {
  if (event.key === "Tab" && !event.altKey && !event.ctrlKey && !event.metaKey) {
    event.preventDefault();
    resetSession({ focus: true });
  }
}

function handleInputKeydown(event) {
  if (event.altKey || event.ctrlKey || event.metaKey) {
    return;
  }

  if (state.phase === "finished") {
    if (event.key === "Backspace" || event.key === " " || isPrintableCharacter(event.key)) {
      event.preventDefault();
    }
    return;
  }

  if (event.key === "Backspace") {
    event.preventDefault();
    handleBackspace();
    return;
  }

  if (event.key === " ") {
    event.preventDefault();
    handleSpace();
    return;
  }

  if (event.key.length === 1 && isPrintableCharacter(event.key)) {
    event.preventDefault();
    handleCharacter(event.key);
  }
}

function handleInputFallback(event) {
  if (event.isComposing) {
    return;
  }

  if (state.phase === "finished") {
    elements.typingInput.value = "";
    return;
  }

  if (event.inputType === "deleteContentBackward") {
    handleBackspace();
  } else if (event.inputType === "insertParagraph") {
    handleSpace();
  } else if (event.inputType === "insertText" && event.data) {
    for (const character of event.data) {
      if (character === " ") {
        handleSpace();
      } else if (isPrintableCharacter(character)) {
        handleCharacter(character);
      }
    }
  }

  elements.typingInput.value = "";
}

function isPrintableCharacter(character) {
  return /^[\x20-\x7E]$/.test(character) && character !== " ";
}

function isOnFinalWord() {
  return state.settings.mode === "words" && state.currentWordIndex === state.words.length - 1;
}

function handleCharacter(character) {
  const currentWord = state.words[state.currentWordIndex];
  if (!currentWord) {
    return;
  }

  if (state.phase === "idle") {
    startSession();
  }

  if (state.phase === "finished") {
    return;
  }

  state.currentInput += character;
  if (state.settings.mode === "time") {
    ensureWordBuffer();
  }

  if (isOnFinalWord() && state.currentInput === currentWord) {
    finishSession();
    return;
  }

  renderPrompt();
  renderLiveStats();
}

function handleBackspace() {
  if (state.phase === "finished" || state.currentInput.length === 0) {
    renderPrompt();
    renderLiveStats();
    return;
  }

  state.currentInput = state.currentInput.slice(0, -1);
  renderPrompt();
  renderLiveStats();
}

function handleSpace() {
  const currentWord = state.words[state.currentWordIndex];
  if (!currentWord) {
    return;
  }

  if (state.phase === "idle" && state.currentInput.length === 0) {
    return;
  }

  if (state.phase === "finished") {
    return;
  }

  state.committedWords.push(state.currentInput);
  state.currentWordIndex += 1;
  state.currentInput = "";

  if (state.settings.mode === "time") {
    ensureWordBuffer();
  }

  if (state.settings.mode === "words" && state.currentWordIndex >= state.words.length) {
    finishSession();
    return;
  }

  renderPrompt();
  renderLiveStats();
}

function ensureWordBuffer() {
  if (state.settings.mode !== "time") {
    return;
  }

  if (state.words.length - state.currentWordIndex <= 40) {
    state.words.push(...buildPrompt(80, state.settings.punctuation));
  }
}

function buildPrompt(count, usePunctuation) {
  const words = [];
  for (let index = 0; index < count; index += 1) {
    words.push(WORD_BANK[Math.floor(Math.random() * WORD_BANK.length)]);
  }

  return usePunctuation ? applyPunctuation(words) : words;
}

function applyPunctuation(words) {
  let shouldCapitalize = true;

  return words.map((word, index) => {
    let nextWord = word;

    if (shouldCapitalize) {
      nextWord = capitalize(nextWord);
      shouldCapitalize = false;
    }

    const randomValue = Math.random();
    if (randomValue < 0.08) {
      nextWord += ".";
      shouldCapitalize = true;
    } else if (randomValue < 0.13) {
      nextWord += ",";
    } else if (randomValue < 0.16) {
      nextWord += "?";
      shouldCapitalize = true;
    } else if (randomValue < 0.19) {
      nextWord += "!";
      shouldCapitalize = true;
    } else if (randomValue < 0.21 && index !== words.length - 1) {
      nextWord += PUNCTUATION_MARKS[Math.floor(Math.random() * PUNCTUATION_MARKS.length)];
    }

    return nextWord;
  });
}

function capitalize(word) {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

function computeMetrics({ includeCurrentMissed = false } = {}) {
  const totals = {
    correct: 0,
    incorrect: 0,
    extra: 0,
    missed: 0,
  };

  state.committedWords.forEach((typedWord, index) => {
    addBreakdown(totals, compareWord(state.words[index], typedWord, true));
  });

  const activeWord = state.words[state.currentWordIndex];
  if (activeWord && state.currentInput.length > 0) {
    addBreakdown(totals, compareWord(activeWord, state.currentInput, includeCurrentMissed));
  }

  if (state.phase === "idle" && totals.correct === 0 && totals.incorrect === 0 && totals.extra === 0) {
    return {
      ...totals,
      wpm: 0,
      raw: 0,
      accuracy: 100,
      errors: 0,
    };
  }

  const totalTyped = totals.correct + totals.incorrect + totals.extra;
  const elapsedMinutes = Math.max(state.elapsedMs / 60000, 1 / 600);
  const accuracy = totalTyped === 0 ? 100 : (totals.correct / totalTyped) * 100;

  return {
    ...totals,
    wpm: totals.correct / 5 / elapsedMinutes,
    raw: totalTyped / 5 / elapsedMinutes,
    accuracy,
    errors: totals.incorrect + totals.extra + totals.missed,
  };
}

function addBreakdown(target, source) {
  target.correct += source.correct;
  target.incorrect += source.incorrect;
  target.extra += source.extra;
  target.missed += source.missed;
}

function compareWord(targetWord, typedWord, includeMissed) {
  let correct = 0;
  let incorrect = 0;

  const sharedLength = Math.min(targetWord.length, typedWord.length);
  for (let index = 0; index < sharedLength; index += 1) {
    if (targetWord[index] === typedWord[index]) {
      correct += 1;
    } else {
      incorrect += 1;
    }
  }

  return {
    correct,
    incorrect,
    extra: Math.max(typedWord.length - targetWord.length, 0),
    missed: includeMissed ? Math.max(targetWord.length - typedWord.length, 0) : 0,
  };
}

function getRemainingSeconds() {
  return Math.max(state.settings.value - state.elapsedMs / 1000, 0);
}

function getDisplayedTimer() {
  if (state.phase === "finished") {
    return formatTimer(state.elapsedMs / 1000, false);
  }

  if (state.settings.mode === "time") {
    return formatTimer(getRemainingSeconds(), true);
  }

  return formatTimer(state.elapsedMs / 1000, false);
}

function formatTimer(seconds, countdown) {
  if (countdown) {
    return seconds <= 10 ? seconds.toFixed(1) : Math.ceil(seconds).toString();
  }

  return seconds < 10 ? seconds.toFixed(1) : Math.floor(seconds).toString();
}

function renderApp() {
  applyTheme();
  renderControls();
  renderPrompt();
  renderLiveStats();
  renderStatus();
  renderResults();
}

function applyTheme() {
  document.documentElement.dataset.theme = state.settings.theme;
}

function renderControls() {
  elements.modeButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.mode === state.settings.mode);
  });

  elements.themeButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.themeOption === state.settings.theme);
  });

  elements.punctuationToggle.setAttribute(
    "aria-pressed",
    state.settings.punctuation ? "true" : "false",
  );

  elements.valueButtons.innerHTML = "";
  MODE_OPTIONS[state.settings.mode].forEach((value) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "control-button";
    button.dataset.value = String(value);
    button.textContent = String(value);
    button.classList.toggle("is-active", value === state.settings.value);
    button.addEventListener("click", () => {
      if (value === state.settings.value) {
        focusTypingInput();
        return;
      }

      updateSettings({ value });
    });
    elements.valueButtons.append(button);
  });

  elements.testTypeLabel.textContent = describeTestType();
}

function renderPrompt() {
  elements.wordStream.textContent = "";

  state.words.forEach((word, index) => {
    const fragment = document.createDocumentFragment();
    const wordElement = document.createElement("span");
    wordElement.className = "word";

    if (index === state.currentWordIndex && state.phase !== "finished") {
      wordElement.classList.add("is-current");
    }

    const typedWord =
      index < state.currentWordIndex
        ? state.committedWords[index] ?? ""
        : index === state.currentWordIndex
          ? state.currentInput
          : "";

    const isCommitted = index < state.currentWordIndex;
    const showCurrentMissed =
      state.phase === "finished" && index === state.currentWordIndex && state.currentInput.length > 0;

    appendWordCharacters(fragment, word, typedWord, isCommitted || showCurrentMissed);

    wordElement.append(fragment);
    if (index === state.currentWordIndex) {
      wordElement.dataset.current = "true";
    }
    elements.wordStream.append(wordElement);
  });

  elements.typingSurface.classList.toggle("is-finished", state.phase === "finished");

  const currentWordElement = elements.wordStream.querySelector("[data-current='true']");
  if (currentWordElement) {
    currentWordElement.scrollIntoView({
      block: "center",
      inline: "nearest",
      behavior: "auto",
    });
  }

  renderCaret();
}

function appendWordCharacters(fragment, targetWord, typedWord, includeMissed) {
  for (let index = 0; index < targetWord.length; index += 1) {
    const letter = document.createElement("span");
    letter.className = "letter";
    letter.textContent = targetWord[index];

    if (index < typedWord.length) {
      letter.classList.add(typedWord[index] === targetWord[index] ? "is-correct" : "is-incorrect");
    } else if (includeMissed) {
      letter.classList.add("is-missed");
    }

    fragment.append(letter);
  }

  if (typedWord.length > targetWord.length) {
    for (let index = targetWord.length; index < typedWord.length; index += 1) {
      const extraLetter = document.createElement("span");
      extraLetter.className = "letter is-extra";
      extraLetter.textContent = typedWord[index];
      fragment.append(extraLetter);
    }
  }
}

function renderCaret() {
  if (state.phase === "finished") {
    elements.typingCaret.hidden = true;
    return;
  }

  const currentWordElement = elements.wordStream.querySelector("[data-current='true']");
  if (!currentWordElement) {
    elements.typingCaret.hidden = true;
    return;
  }

  const letterNodes = Array.from(currentWordElement.querySelectorAll(".letter"));
  const surfaceRect = elements.typingSurface.getBoundingClientRect();
  const surfaceScrollLeft = elements.typingSurface.scrollLeft;
  const surfaceScrollTop = elements.typingSurface.scrollTop;
  const borderLeft = elements.typingSurface.clientLeft;
  const borderTop = elements.typingSurface.clientTop;

  let left = 0;
  let top = 0;
  let height = 0;

  if (letterNodes.length === 0) {
    const wordRect = currentWordElement.getBoundingClientRect();
    left = wordRect.left - surfaceRect.left + surfaceScrollLeft - borderLeft;
    top = wordRect.top - surfaceRect.top + surfaceScrollTop - borderTop;
    height = wordRect.height;
  } else if (state.currentInput.length < letterNodes.length) {
    const targetRect = letterNodes[state.currentInput.length].getBoundingClientRect();
    left = targetRect.left - surfaceRect.left + surfaceScrollLeft - borderLeft;
    top = targetRect.top - surfaceRect.top + surfaceScrollTop - borderTop;
    height = targetRect.height;
  } else {
    const lastLetterRect = letterNodes[letterNodes.length - 1].getBoundingClientRect();
    left = lastLetterRect.right - surfaceRect.left + surfaceScrollLeft - borderLeft;
    top = lastLetterRect.top - surfaceRect.top + surfaceScrollTop - borderTop;
    height = lastLetterRect.height;
  }

  elements.typingCaret.hidden = false;
  elements.typingCaret.style.transform = `translate(${left}px, ${top}px)`;
  elements.typingCaret.style.height = `${Math.max(height, 16)}px`;
}

function renderLiveStats() {
  const metrics = state.phase === "finished" && state.finalizedMetrics
    ? state.finalizedMetrics
    : computeMetrics();

  elements.statsStrip.hidden = state.phase !== "finished";
  elements.stats.wpm.textContent = Math.round(metrics.wpm).toString();
  elements.stats.raw.textContent = Math.round(metrics.raw).toString();
  elements.stats.accuracy.textContent = `${Math.round(metrics.accuracy)}%`;
  elements.stats.timer.textContent = getDisplayedTimer();
  renderStatus();
}

function renderStatus() {
  if (state.phase === "idle") {
    elements.statusMessage.textContent = "click here or start typing to begin";
    elements.surfaceHint.textContent = "click here or start typing • results appear after the run";
    return;
  }

  if (state.phase === "running") {
    elements.statusMessage.textContent =
      state.settings.mode === "time"
        ? "keep your rhythm steady and clean"
        : "commit each word with space when you are ready";
    elements.surfaceHint.textContent = "finish the test to reveal the run stats";
    return;
  }

  elements.statusMessage.textContent = "nice run, press tab to reset for the next round";
  elements.surfaceHint.textContent = "tab is the only way to start the next round";
}

function renderResults() {
  if (state.phase !== "finished" || !state.finalizedMetrics) {
    elements.resultsPanel.hidden = true;
    return;
  }

  const metrics = state.finalizedMetrics;
  elements.resultsPanel.hidden = false;
  elements.results.wpm.textContent = Math.round(metrics.wpm).toString();
  elements.results.raw.textContent = Math.round(metrics.raw).toString();
  elements.results.accuracy.textContent = `${Math.round(metrics.accuracy)}%`;
  elements.results.characters.textContent = `${metrics.correct} / ${metrics.incorrect} / ${metrics.extra} / ${metrics.missed}`;
  elements.results.errors.textContent = metrics.errors.toString();
  elements.results.type.textContent = describeTestType();
}

function describeTestType() {
  return `${state.settings.mode} ${state.settings.value} / punctuation ${
    state.settings.punctuation ? "on" : "off"
  }`;
}

function focusTypingInput() {
  elements.typingInput.focus({ preventScroll: true });
}
