const PRAYERS = [
  {
    id: "sign-of-the-cross",
    title: "Sign of the Cross",
    context: "Opening prayer gesture.",
    lines: [
      "In the name of the Father,",
      "and of the Son,",
      "and of the Holy Spirit. Amen."
    ]
  },
  {
    id: "penitential-act",
    title: "Penitential Act (Confiteor)",
    context: "Prayer of repentance at the beginning of Mass.",
    lines: [
      "I confess to almighty God",
      "and to you, my brothers and sisters,",
      "that I have greatly sinned,",
      "in my thoughts and in my words,",
      "in what I have done and in what I have failed to do,",
      "through my fault, through my fault,",
      "through my most grievous fault;",
      "therefore I ask blessed Mary ever-Virgin,",
      "all the Angels and Saints,",
      "and you, my brothers and sisters,",
      "to pray for me to the Lord our God."
    ]
  },
  {
    id: "nicene-creed",
    title: "Nicene Creed",
    context: "Profession of faith after the homily.",
    lines: [
      "I believe in one God, the Father almighty,",
      "maker of heaven and earth, of all things visible and invisible.",
      "I believe in one Lord Jesus Christ, the Only Begotten Son of God,",
      "born of the Father before all ages.",
      "God from God, Light from Light, true God from true God,",
      "begotten, not made, consubstantial with the Father;",
      "through him all things were made.",
      "For us men and for our salvation he came down from heaven,",
      "and by the Holy Spirit was incarnate of the Virgin Mary, and became man.",
      "For our sake he was crucified under Pontius Pilate,",
      "he suffered death and was buried,",
      "and rose again on the third day in accordance with the Scriptures.",
      "He ascended into heaven and is seated at the right hand of the Father.",
      "He will come again in glory to judge the living and the dead",
      "and his kingdom will have no end.",
      "I believe in the Holy Spirit, the Lord, the giver of life,",
      "who proceeds from the Father and the Son,",
      "who with the Father and the Son is adored and glorified,",
      "who has spoken through the prophets.",
      "I believe in one, holy, catholic and apostolic Church.",
      "I confess one Baptism for the forgiveness of sins",
      "and I look forward to the resurrection of the dead",
      "and the life of the world to come. Amen."
    ]
  },
  {
    id: "prayer-before-communion",
    title: "Prayer Before Communion",
    context: "Response before receiving the Eucharist.",
    lines: [
      "Lord, I am not worthy that you should enter under my roof,",
      "but only say the word and my soul shall be healed."
    ]
  },
  {
    id: "st-michael-prayer",
    title: "Prayer to St. Michael",
    context: "Optional prayer after Mass.",
    lines: [
      "Saint Michael the Archangel, defend us in battle;",
      "be our protection against the wickedness and snares of the devil.",
      "May God rebuke him, we humbly pray;",
      "and do thou, O Prince of the heavenly hosts,",
      "by the power of God, thrust into hell Satan,",
      "and all the evil spirits who prowl about the world",
      "seeking the ruin of souls. Amen."
    ]
  }
];

const state = {
  currentPrayer: PRAYERS[0],
  lastLineIndex: 0,
  quiz: {
    items: [],
    current: 0,
    correct: 0
  }
};

const elements = {
  tabs: document.querySelectorAll(".tab"),
  views: document.querySelectorAll(".view"),
  prayerSelect: document.getElementById("prayer-select"),
  prayerTitle: document.getElementById("prayer-title"),
  prayerContext: document.getElementById("prayer-context"),
  prayerLines: document.getElementById("prayer-lines"),
  playAudio: document.getElementById("play-audio"),
  repeatLine: document.getElementById("repeat-line"),
  quizPrayer: document.getElementById("quiz-prayer"),
  quizCount: document.getElementById("quiz-count"),
  quizQuestion: document.getElementById("quiz-question"),
  quizOptions: document.getElementById("quiz-options"),
  quizFeedback: document.getElementById("quiz-feedback"),
  nextQuestion: document.getElementById("next-question"),
  replayAudio: document.getElementById("replay-audio"),
  statQuizzes: document.getElementById("stat-quizzes"),
  statCorrect: document.getElementById("stat-correct"),
  statAccuracy: document.getElementById("stat-accuracy"),
  statLast: document.getElementById("stat-last"),
  resetProgress: document.getElementById("reset-progress"),
  heroButtons: document.querySelectorAll(".hero-actions button")
};

const progress = {
  totalQuizzes: 0,
  totalCorrect: 0,
  lastSession: null
};

const speech = {
  synth: window.speechSynthesis,
  voice: null
};

function init() {
  populatePrayerSelect();
  setPrayer(PRAYERS[0].id);
  bindEvents();
  loadProgress();
  setupSpeech();
  buildQuiz();
  updateProgressUI();
}

function populatePrayerSelect() {
  elements.prayerSelect.innerHTML = PRAYERS.map(
    (prayer) => `<option value="${prayer.id}">${prayer.title}</option>`
  ).join("");
}

function setPrayer(prayerId) {
  const prayer = PRAYERS.find((item) => item.id === prayerId);
  if (!prayer) return;
  state.currentPrayer = prayer;
  state.lastLineIndex = 0;
  elements.prayerSelect.value = prayer.id;
  elements.prayerTitle.textContent = prayer.title;
  elements.prayerContext.textContent = prayer.context;
  elements.prayerLines.innerHTML = prayer.lines
    .map((line, index) => `<p class="prayer-line" data-index="${index}">${line}</p>`)
    .join("");
}

function bindEvents() {
  elements.tabs.forEach((tab) => {
    tab.addEventListener("click", () => switchView(tab.dataset.view));
  });

  elements.heroButtons.forEach((button) => {
    button.addEventListener("click", () => switchView(button.dataset.view));
  });

  elements.prayerSelect.addEventListener("change", (event) => {
    setPrayer(event.target.value);
  });

  elements.playAudio.addEventListener("click", () => {
    speakPrayer(state.currentPrayer);
  });

  elements.repeatLine.addEventListener("click", () => {
    speakLine(state.currentPrayer.lines[state.lastLineIndex]);
  });

  elements.nextQuestion.addEventListener("click", () => {
    state.quiz.current += 1;
    if (state.quiz.current >= state.quiz.items.length) {
      finalizeQuiz();
    } else {
      renderQuizQuestion();
    }
  });

  elements.replayAudio.addEventListener("click", () => {
    const current = state.quiz.items[state.quiz.current];
    if (current) speakLine(current.correct);
  });

  elements.resetProgress.addEventListener("click", () => {
    progress.totalQuizzes = 0;
    progress.totalCorrect = 0;
    progress.lastSession = null;
    saveProgress();
    updateProgressUI();
  });
}

function switchView(viewId) {
  elements.tabs.forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.view === viewId);
  });
  elements.views.forEach((view) => {
    view.classList.toggle("active", view.id === viewId);
  });
}

function setupSpeech() {
  if (!speech.synth) {
    elements.playAudio.textContent = "Audio unavailable";
    elements.playAudio.disabled = true;
    elements.replayAudio.disabled = true;
    return;
  }

  const selectVoice = () => {
    const voices = speech.synth.getVoices();
    speech.voice = voices.find((voice) => voice.lang.startsWith("en")) || voices[0];
  };

  selectVoice();
  if (speech.synth.onvoiceschanged !== undefined) {
    speech.synth.onvoiceschanged = selectVoice;
  }
}

function speakPrayer(prayer) {
  if (!speech.synth) return;
  speech.synth.cancel();
  prayer.lines.forEach((line, index) => {
    const utterance = new SpeechSynthesisUtterance(line);
    if (speech.voice) utterance.voice = speech.voice;
    utterance.rate = 0.92;
    utterance.onend = () => {
      state.lastLineIndex = index;
      highlightLine(index);
    };
    speech.synth.speak(utterance);
  });
}

function speakLine(line) {
  if (!speech.synth || !line) return;
  speech.synth.cancel();
  const utterance = new SpeechSynthesisUtterance(line);
  if (speech.voice) utterance.voice = speech.voice;
  utterance.rate = 0.92;
  speech.synth.speak(utterance);
}

function highlightLine(index) {
  const nodes = elements.prayerLines.querySelectorAll(".prayer-line");
  nodes.forEach((node) => node.classList.remove("active"));
  const target = nodes[index];
  if (target) {
    target.classList.add("active");
    target.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
}

function buildQuiz() {
  const questions = [];
  PRAYERS.forEach((prayer) => {
    prayer.lines.forEach((line, index) => {
      if (index === 0) return;
      questions.push({
        prayer,
        prompt: `What comes next in “${prayer.title}”?`,
        clue: prayer.lines[index - 1],
        correct: line
      });
    });
  });

  shuffle(questions);
  state.quiz.items = questions.slice(0, 5);
  state.quiz.current = 0;
  state.quiz.correct = 0;
  renderQuizQuestion();
}

function renderQuizQuestion() {
  const current = state.quiz.items[state.quiz.current];
  if (!current) return;

  elements.quizPrayer.textContent = current.prayer.title;
  elements.quizCount.textContent = `${state.quiz.current + 1} / ${state.quiz.items.length}`;
  elements.quizQuestion.textContent = `${current.prompt} (after: “${current.clue}”)`;
  elements.quizFeedback.textContent = "";
  elements.nextQuestion.disabled = true;

  const options = buildOptions(current.correct, current.prayer.lines);
  elements.quizOptions.innerHTML = "";

  options.forEach((option) => {
    const button = document.createElement("button");
    button.className = "quiz-option";
    button.type = "button";
    button.textContent = option;
    button.addEventListener("click", () => handleAnswer(button, option, current.correct));
    elements.quizOptions.appendChild(button);
  });
}

function buildOptions(correct, prayerLines) {
  const options = new Set([correct]);
  const globalLines = PRAYERS.flatMap((prayer) => prayer.lines);
  const pool = prayerLines.length >= 4 ? prayerLines : globalLines;
  while (options.size < Math.min(4, pool.length)) {
    const line = pool[Math.floor(Math.random() * pool.length)];
    options.add(line);
  }
  return shuffle(Array.from(options));
}

function handleAnswer(button, option, correct) {
  const isCorrect = option === correct;
  const buttons = elements.quizOptions.querySelectorAll(".quiz-option");
  buttons.forEach((btn) => {
    btn.disabled = true;
    if (btn.textContent === correct) btn.classList.add("correct");
    if (btn.textContent === option && !isCorrect) btn.classList.add("wrong");
  });

  if (isCorrect) {
    state.quiz.correct += 1;
    elements.quizFeedback.textContent = "Correct!";
  } else {
    elements.quizFeedback.textContent = `Not quite. The next line is “${correct}”`;
  }

  elements.nextQuestion.disabled = false;
}

function finalizeQuiz() {
  progress.totalQuizzes += state.quiz.items.length;
  progress.totalCorrect += state.quiz.correct;
  progress.lastSession = new Date().toLocaleString();
  saveProgress();
  updateProgressUI();
  buildQuiz();
  switchView("progress");
}

function loadProgress() {
  const stored = localStorage.getItem("massPrayerProgress");
  if (stored) {
    const data = JSON.parse(stored);
    progress.totalQuizzes = data.totalQuizzes || 0;
    progress.totalCorrect = data.totalCorrect || 0;
    progress.lastSession = data.lastSession || null;
  }
}

function saveProgress() {
  localStorage.setItem("massPrayerProgress", JSON.stringify(progress));
}

function updateProgressUI() {
  elements.statQuizzes.textContent = progress.totalQuizzes;
  elements.statCorrect.textContent = progress.totalCorrect;
  const accuracy = progress.totalQuizzes
    ? Math.round((progress.totalCorrect / progress.totalQuizzes) * 100)
    : 0;
  elements.statAccuracy.textContent = `${accuracy}%`;
  elements.statLast.textContent = progress.lastSession || "Not started";
}

function shuffle(array) {
  const items = [...array];
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

init();
