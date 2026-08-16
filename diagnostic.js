// ---------- Data ----------
// Categories, in fixed order, indexed 0-3: Scope, Sequence, Ownership, System
const CATEGORIES = ["Scope", "Sequence", "Ownership", "System"];

// Q1-Q8: scored. Each option index (0-3) maps directly to CATEGORIES[index].
const scoredQuestions = [
  {
    text: "Since returning from the event, what best describes what happened?",
    options: [
      "I kept several ideas alive and have not chosen one.",
      "I chose an idea, but I cannot tell what has to happen first.",
      "We discussed several ideas, but nobody clearly owns the next move.",
      "I started placing things in different tools, but there is no reliable home for the plan."
    ]
  },
  {
    text: "How many active ideas or projects are competing for attention right now?",
    options: [
      "Five or more.",
      "Two to four that depend on one another.",
      "One or two, but the decision-maker or owner is unclear.",
      "One main project, but the information is scattered across tools and documents."
    ]
  },
  {
    text: "What usually happens when you discover a promising new AI tool or platform?",
    options: [
      "I add it to the list of possibilities.",
      "I can see several possible uses, but I cannot place it in the right order.",
      "I wait for someone — including me — to decide whether it should be adopted.",
      "I start setting it up before the workflow it is meant to support is defined."
    ]
  },
  {
    text: "What makes the first step difficult?",
    options: [
      "I do not know which goal deserves attention first.",
      "I know the goal, but the dependencies are unclear.",
      "I know the first step, but nobody has explicitly committed to doing it.",
      "I know the first step, but I do not know where or in which system it should happen."
    ]
  },
  {
    text: "Where is the project plan currently living?",
    options: [
      "In several notebooks, notes, and idea lists.",
      "In a rough plan that has not been broken into an executable order.",
      "In conversations, meetings, or people's heads.",
      "Across a mix of AI chats, CRM records, documents, task tools, and browser tabs."
    ]
  },
  {
    text: "What do you spend the most time doing instead of moving the project forward?",
    options: [
      "Comparing ideas, offers, tools, or possible directions.",
      "Reworking the plan because the order keeps changing.",
      "Discussing, delegating, or waiting for clarification.",
      "Moving information between systems or trying to make tools connect."
    ]
  },
  {
    text: "If you had to make visible progress in the next seven days, what would stop you?",
    options: [
      "I would still be deciding which project to prioritize.",
      "I would not know what must be completed before the next action.",
      "I would not know who has authority to make the next decision.",
      "I would not know which workflow or tool should hold the work."
    ]
  },
  {
    text: "Which sentence feels most accurate?",
    options: [
      "Everything feels possible, which makes it hard to commit.",
      "The plan makes sense, but it does not yet have an order.",
      "The plan exists, but responsibility is diffuse.",
      "The plan exists, but the operating system around it is fragmented."
    ]
  }
];

// Q9 and Q10: context only, do not score. Options aligned to categories for personalization.
const contextQuestions = [
  {
    text: "What would make this diagnostic useful to you?",
    options: [
      "Help me choose what to stop.",
      "Help me put the work in the right order.",
      "Help me clarify who does what and by when.",
      "Help me connect the tools and create one place to work."
    ]
  },
  {
    text: "What would you most want to leave a working session with?",
    options: [
      "One priority and a short \u201cnot now\u201d list.",
      "A sequence from desired outcome to first executable step.",
      "A named owner, decision, deadline, and definition of done.",
      "A simple operating map showing what belongs in which tool."
    ]
  }
];

// Optional team question, non-scored.
const teamQuestion = {
  text: "Are you the person who can make this decision, or should the owner be part of the working session?",
  options: [
    "I can make this decision on my own.",
    "The decision-maker should be part of the session."
  ]
};

const RESULTS = {
  Scope: {
    title: "Your current blocker is Scope.",
    description: "You are not short on ideas. You are carrying too many live possibilities at once, which makes every next step feel provisional.",
    nextMove: "Choose one outcome for the next 14 days, write down the two or three ideas you are deliberately parking, and do not add another tool until the chosen outcome has a visible first deliverable."
  },
  Sequence: {
    title: "Your current blocker is Sequence.",
    description: "You may already have the right ingredients. The problem is that the dependencies are not arranged into an order someone can actually follow.",
    nextMove: "Name the desired outcome, the one prerequisite that must come first, and the smallest 45-minute action that moves the prerequisite forward."
  },
  Ownership: {
    title: "Your current blocker is Ownership.",
    description: "The plan may be reasonable, but responsibility is still distributed across conversations, assumptions, and good intentions.",
    nextMove: "Assign one owner, one decision deadline, and one observable definition of done. A group can contribute; one person must own the next move."
  },
  System: {
    title: "Your current blocker is System.",
    description: "You may not need another platform. You need one reliable home for the work and a clear reason for each tool that remains.",
    nextMove: "Choose one source of truth for the project, move the next action there, and postpone integrations until the workflow is clear."
  }
};

// ---------- State ----------
const answers = new Array(scoredQuestions.length).fill(null);
const contextAnswers = new Array(contextQuestions.length).fill(null);
let teamAnswer = null;
let currentIndex = -1; // -1 = intro

// ---------- Build question DOM ----------
const container = document.getElementById("questions-container");
const allQuestions = [...scoredQuestions, ...contextQuestions, teamQuestion];

allQuestions.forEach((q, i) => {
  const isTeam = i === allQuestions.length - 1;
  const section = document.createElement("section");
  section.className = "screen";
  section.id = "screen-q" + i;

  const eyebrow = document.createElement("div");
  eyebrow.className = "eyebrow q-eyebrow";
  eyebrow.textContent = isTeam ? "One Last Thing" : "Question " + (i + 1) + " of " + (scoredQuestions.length + contextQuestions.length);
  section.appendChild(eyebrow);

  const qText = document.createElement("div");
  qText.className = "q-text display";
  qText.textContent = q.text;
  section.appendChild(qText);

  const optWrap = document.createElement("div");
  optWrap.className = "options";
  q.options.forEach((optText, optIdx) => {
    const btn = document.createElement("button");
    btn.className = "option";
    btn.textContent = optText;
    btn.onclick = () => selectAnswer(i, optIdx);
    optWrap.appendChild(btn);
  });
  section.appendChild(optWrap);

  if (isTeam) {
    const skipRow = document.createElement("div");
    skipRow.className = "skip-row";
    const skip = document.createElement("button");
    skip.className = "skip-link";
    skip.textContent = "This doesn't apply — skip";
    skip.onclick = () => { teamAnswer = null; advance(i); };
    skipRow.appendChild(skip);
    section.appendChild(skipRow);
  }

  if (i > 0) {
    const backRow = document.createElement("div");
    backRow.className = "back-row";
    const back = document.createElement("button");
    back.className = "back-link";
    back.textContent = "\u2190 Back";
    back.onclick = () => goTo(i - 1);
    backRow.appendChild(back);
    section.appendChild(backRow);
  }

  container.appendChild(section);
});

function selectAnswer(i, optIdx) {
  if (i < scoredQuestions.length) {
    answers[i] = optIdx;
  } else if (i < scoredQuestions.length + contextQuestions.length) {
    contextAnswers[i - scoredQuestions.length] = optIdx;
  } else {
    teamAnswer = optIdx;
  }
  advance(i);
}

function advance(i) {
  if (i === allQuestions.length - 1) {
    showResult();
  } else {
    goTo(i + 1);
  }
}

function goTo(i) {
  document.querySelectorAll("#diagnostic-view .screen").forEach(s => s.classList.remove("active"));
  if (i < 0) {
    document.getElementById("screen-intro").classList.add("active");
    document.getElementById("progress").textContent = "";
  } else {
    document.getElementById("screen-q" + i).classList.add("active");
    const scoredAndContext = scoredQuestions.length + contextQuestions.length;
    document.getElementById("progress").textContent = i < scoredAndContext
      ? "Question " + (i + 1) + " of " + scoredAndContext
      : "";
  }
  currentIndex = i;
  scrollDiagnosticToTop();
}

function showResult() {
  // Tally scores from the 8 scored questions
  const scores = { Scope: 0, Sequence: 0, Ownership: 0, System: 0 };
  answers.forEach(optIdx => {
    if (optIdx !== null) scores[CATEGORIES[optIdx]]++;
  });

  const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  const primary = sorted[0][0];
  const primaryScore = sorted[0][1];
  const secondary = sorted[1][0];
  const secondaryScore = sorted[1][1];
  const showSecondary = (primaryScore - secondaryScore) <= 1 && secondaryScore > 0;

  const result = RESULTS[primary];
  document.getElementById("result-title").textContent = result.title;
  document.getElementById("result-description").textContent = result.description;
  document.getElementById("result-next-move").textContent = result.nextMove;

  const secNote = document.getElementById("result-secondary");
  if (showSecondary) {
    secNote.style.display = "block";
    secNote.textContent = "Also contributing: " + secondary;
  } else {
    secNote.style.display = "none";
  }

  // Personalize the session CTA note based on the team question, if answered
  const calendarLink = document.getElementById("calendar-link");
  if (teamAnswer === 1) {
    calendarLink.textContent = "Book a Synthesis Session — bring your decision-maker";
  } else {
    calendarLink.textContent = "Book a Synthesis Session";
  }

  document.querySelectorAll("#diagnostic-view .screen").forEach(s => s.classList.remove("active"));
  document.getElementById("screen-result").classList.add("active");
  document.getElementById("progress").textContent = "";
  scrollDiagnosticToTop();
}

function restart() {
  answers.fill(null);
  contextAnswers.fill(null);
  teamAnswer = null;
  goTo(-1);
}

// ---------- Single-page view switching ----------
function openDiagnostic() {
  document.getElementById("marketing-view").style.display = "none";
  document.getElementById("diagnostic-view").style.display = "block";
  restart();
  window.scrollTo(0, 0);
}

function closeDiagnostic() {
  document.getElementById("diagnostic-view").style.display = "none";
  document.getElementById("marketing-view").style.display = "block";
  restart();
  window.scrollTo(0, 0);
}

function scrollDiagnosticToTop() {
  window.scrollTo(0, 0);
}

