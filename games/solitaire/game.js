const SUITS = ["H", "D", "C", "S"];
const RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
const SCORE_KEY = "corgi-solitaire-top-scores";

const state = {
  back: "sun",
  deck: [],
  stock: [],
  waste: [],
  foundations: { H: [], D: [], C: [], S: [] },
  tableau: [[], [], [], [], [], [], []],
  selected: null,
  startedAt: 0,
  elapsed: 0,
  timerId: null,
  moves: 0,
  result: null
};

const els = {
  startScreen: document.querySelector("#startScreen"),
  gameScreen: document.querySelector("#gameScreen"),
  playButton: document.querySelector("#playButton"),
  backOptions: document.querySelectorAll(".back-option"),
  startScores: document.querySelector("#startScores"),
  stock: document.querySelector("#stock"),
  waste: document.querySelector("#waste"),
  foundations: document.querySelector("#foundations"),
  tableau: document.querySelector("#tableau"),
  timer: document.querySelector("#timer"),
  moveCount: document.querySelector("#moveCount"),
  message: document.querySelector("#message"),
  newGameButton: document.querySelector("#newGameButton"),
  giveUpButton: document.querySelector("#giveUpButton"),
  resultDialog: document.querySelector("#resultDialog"),
  resultForm: document.querySelector("#resultForm"),
  resultTitle: document.querySelector("#resultTitle"),
  resultText: document.querySelector("#resultText"),
  scoreNameLabel: document.querySelector("#scoreNameLabel"),
  scoreName: document.querySelector("#scoreName"),
  saveScoreButton: document.querySelector("#saveScoreButton")
};

function createDeck() {
  return SUITS.flatMap((suit) =>
    RANKS.map((rank, index) => ({
      id: `${rank}${suit}`,
      rank,
      suit,
      value: index + 1,
      color: suit === "H" || suit === "D" ? "red" : "black",
      faceUp: false
    }))
  );
}

function shuffle(cards) {
  const copy = cards.map((card) => ({ ...card }));
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function startGame() {
  Object.assign(state, {
    deck: shuffle(createDeck()),
    stock: [],
    waste: [],
    foundations: { H: [], D: [], C: [], S: [] },
    tableau: [[], [], [], [], [], [], []],
    selected: null,
    startedAt: Date.now(),
    elapsed: 0,
    moves: 0,
    result: null
  });

  for (let pile = 0; pile < 7; pile += 1) {
    for (let depth = 0; depth <= pile; depth += 1) {
      const card = state.deck.pop();
      card.faceUp = depth === pile;
      state.tableau[pile].push(card);
    }
  }

  state.stock = state.deck;
  state.deck = [];
  els.startScreen.classList.add("hidden");
  els.gameScreen.classList.remove("hidden");
  startTimer();
  setMessage("Click the stock pile to deal.");
  render();
}

function startTimer() {
  if (state.timerId) {
    clearInterval(state.timerId);
  }
  state.timerId = setInterval(() => {
    state.elapsed = Math.floor((Date.now() - state.startedAt) / 1000);
    els.timer.textContent = formatTime(state.elapsed);
  }, 1000);
  els.timer.textContent = "00:00";
}

function stopTimer() {
  if (state.timerId) {
    clearInterval(state.timerId);
    state.timerId = null;
  }
  state.elapsed = Math.floor((Date.now() - state.startedAt) / 1000);
}

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function setMessage(text) {
  els.message.textContent = text;
}

function cardLabel(card) {
  return `${card.rank}${card.suit}`;
}

function backImage() {
  return `url("assets/corgi-${state.back}.svg")`;
}

function createCardButton(card, source, index, offset = 0) {
  const button = document.createElement("button");
  button.className = `card ${card.faceUp ? card.color : "face-down"}`;
  button.type = "button";
  button.style.top = `${offset}px`;
  button.dataset.source = source;
  button.dataset.index = index;
  button.dataset.cardId = card.id;
  button.setAttribute("aria-label", card.faceUp ? cardLabel(card) : "Face-down card");

  if (!card.faceUp) {
    button.style.backgroundImage = backImage();
  } else {
    button.innerHTML = `
      <span class="rank">${card.rank}</span>
      <span class="pip">${card.suit}</span>
      <span class="suit">${card.suit}</span>
    `;
  }

  if (state.selected && state.selected.source === source && state.selected.index === index) {
    button.classList.add("selected");
  }

  button.addEventListener("click", (event) => {
    event.stopPropagation();
    handleCardClick(source, index);
  });
  return button;
}

function render() {
  els.stock.innerHTML = "";
  els.waste.innerHTML = "";
  els.foundations.innerHTML = "";
  els.tableau.innerHTML = "";
  els.stock.classList.toggle("empty", state.stock.length === 0);
  els.moveCount.textContent = `${state.moves} ${state.moves === 1 ? "move" : "moves"}`;

  if (state.stock.length > 0) {
    const card = { ...state.stock[state.stock.length - 1], faceUp: false };
    els.stock.append(createCardButton(card, "stock", state.stock.length - 1));
  }

  const wasteTop = state.waste[state.waste.length - 1];
  if (wasteTop) {
    els.waste.append(createCardButton(wasteTop, "waste", state.waste.length - 1));
  }

  SUITS.forEach((suit) => {
    const pile = document.createElement("div");
    pile.className = "pile foundation";
    pile.setAttribute("role", "button");
    pile.tabIndex = 0;
    pile.dataset.suit = suit;
    pile.setAttribute("aria-label", `${suit} foundation`);
    pile.addEventListener("click", () => handleFoundationClick(suit));
    pile.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        handleFoundationClick(suit);
      }
    });

    const top = state.foundations[suit].at(-1);
    if (top) {
      pile.append(createCardButton(top, `foundation:${suit}`, state.foundations[suit].length - 1));
    }

    els.foundations.append(pile);
  });

  state.tableau.forEach((cards, pileIndex) => {
    const pile = document.createElement("div");
    pile.className = "pile stack";
    pile.dataset.pile = pileIndex;
    pile.addEventListener("click", (event) => {
      if (event.target === pile) {
        handleTableauDestination(pileIndex);
      }
    });

    cards.forEach((card, cardIndex) => {
      const offset = cardIndex * stackGap();
      pile.append(createCardButton(card, `tableau:${pileIndex}`, cardIndex, offset));
    });

    els.tableau.append(pile);
  });
}

function stackGap() {
  const gap = getComputedStyle(document.documentElement).getPropertyValue("--stack-gap").trim();
  return parseFloat(gap) || 26;
}

function handleCardClick(source, index) {
  if (source === "stock") {
    drawStock();
    return;
  }

  if (source.startsWith("tableau:")) {
    const pileIndex = Number(source.split(":")[1]);
    const pile = state.tableau[pileIndex];
    const card = pile[index];

    if (!card.faceUp && index === pile.length - 1) {
      card.faceUp = true;
      state.moves += 1;
      clearSelection();
      setMessage("Card flipped.");
      render();
      return;
    }

    if (!card.faceUp) {
      setMessage("Only uncovered face-down cards can be flipped.");
      return;
    }

    if (state.selected) {
      handleTableauDestination(pileIndex);
      return;
    }

    select(source, index);
    return;
  }

  if (source === "waste") {
    if (index !== state.waste.length - 1) return;
    select(source, index);
    return;
  }

  if (source.startsWith("foundation:")) {
    const suit = source.split(":")[1];
    if (index !== state.foundations[suit].length - 1) return;
    select(source, index);
  }
}

function drawStock() {
  clearSelection();
  if (state.stock.length > 0) {
    const card = state.stock.pop();
    card.faceUp = true;
    state.waste.push(card);
    state.moves += 1;
    setMessage("Dealt one card.");
  } else if (state.waste.length > 0) {
    while (state.waste.length) {
      const card = state.waste.pop();
      card.faceUp = false;
      state.stock.push(card);
    }
    state.moves += 1;
    setMessage("Stock recycled.");
  } else {
    setMessage("No cards left in stock.");
  }
  render();
}

function select(source, index) {
  const movingCards = getMovingCards({ source, index });
  if (!movingCards.length) return;
  state.selected = { source, index };
  setMessage(`${cardLabel(movingCards[0])} selected.`);
  render();
}

function clearSelection() {
  state.selected = null;
}

function getMovingCards(selection) {
  if (!selection) return [];
  const { source, index } = selection;

  if (source === "waste") {
    const card = state.waste[index];
    return card ? [card] : [];
  }

  if (source.startsWith("foundation:")) {
    const suit = source.split(":")[1];
    const card = state.foundations[suit][index];
    return card ? [card] : [];
  }

  if (source.startsWith("tableau:")) {
    const pileIndex = Number(source.split(":")[1]);
    return state.tableau[pileIndex].slice(index).filter((card) => card.faceUp);
  }

  return [];
}

function removeMovingCards(selection) {
  const { source, index } = selection;

  if (source === "waste") {
    return state.waste.splice(index);
  }

  if (source.startsWith("foundation:")) {
    const suit = source.split(":")[1];
    return state.foundations[suit].splice(index);
  }

  if (source.startsWith("tableau:")) {
    const pileIndex = Number(source.split(":")[1]);
    return state.tableau[pileIndex].splice(index);
  }

  return [];
}

function handleFoundationClick(suit) {
  if (!state.selected) {
    setMessage("Select a card before choosing a foundation.");
    return;
  }

  const moving = getMovingCards(state.selected);
  if (moving.length !== 1) {
    setMessage("Only one card can move to a foundation.");
    return;
  }

  const card = moving[0];
  const top = state.foundations[suit].at(-1);
  const canMove = card.suit === suit && ((!top && card.value === 1) || (top && card.value === top.value + 1));

  if (!canMove) {
    setMessage("That card does not fit this foundation.");
    return;
  }

  removeMovingCards(state.selected);
  state.foundations[suit].push(card);
  state.moves += 1;
  clearSelection();
  setMessage(`${cardLabel(card)} moved to foundation.`);
  afterMove();
}

function handleTableauDestination(pileIndex) {
  if (!state.selected) {
    setMessage("Select a card or stack first.");
    return;
  }

  const moving = getMovingCards(state.selected);
  if (!moving.length) return;

  const destination = state.tableau[pileIndex];
  const first = moving[0];
  const top = destination.at(-1);
  const selectedSource = state.selected.source;

  if (selectedSource === `tableau:${pileIndex}`) {
    clearSelection();
    render();
    return;
  }

  const canMove = (!top && first.value === 13) ||
    (top && top.faceUp && top.color !== first.color && top.value === first.value + 1);

  if (!canMove) {
    setMessage("That stack does not fit there.");
    return;
  }

  removeMovingCards(state.selected);
  destination.push(...moving);
  state.moves += 1;
  clearSelection();
  setMessage(`${cardLabel(first)} moved.`);
  afterMove();
}

function afterMove() {
  revealTopCards();
  render();
  if (isWon()) {
    finishRound("won");
  }
}

function revealTopCards() {
  state.tableau.forEach((pile) => {
    const top = pile.at(-1);
    if (top && !top.faceUp) {
      top.faceUp = true;
    }
  });
}

function isWon() {
  return SUITS.reduce((total, suit) => total + state.foundations[suit].length, 0) === 52;
}

function finishRound(result) {
  stopTimer();
  clearSelection();
  state.result = result;
  const won = result === "won";
  const qualifies = won && qualifiesForScore(state.elapsed);
  els.resultTitle.textContent = won ? "You won!" : "Round ended";
  els.resultText.textContent = won
    ? `Finished in ${formatTime(state.elapsed)} with ${state.moves} moves.`
    : `This round ended after ${formatTime(state.elapsed)} and ${state.moves} moves.`;
  els.scoreNameLabel.classList.toggle("hidden", !qualifies);
  els.saveScoreButton.classList.toggle("hidden", !qualifies);
  els.scoreName.value = "Player";
  els.resultDialog.showModal();
}

function qualifiesForScore(seconds) {
  const scores = getScores();
  return scores.length < 10 || seconds < scores[scores.length - 1].seconds;
}

function getScores() {
  try {
    return JSON.parse(localStorage.getItem(SCORE_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveScore(name, seconds, moves) {
  const scores = getScores();
  scores.push({
    name: (name || "Player").trim().slice(0, 18) || "Player",
    seconds,
    moves,
    date: new Date().toISOString()
  });
  scores.sort((a, b) => a.seconds - b.seconds || a.moves - b.moves);
  localStorage.setItem(SCORE_KEY, JSON.stringify(scores.slice(0, 10)));
}

function renderScores() {
  const scores = getScores();
  els.startScores.innerHTML = "";
  scores.forEach((score) => {
    const item = document.createElement("li");
    item.textContent = `${score.name} - ${formatTime(score.seconds)} (${score.moves} moves)`;
    els.startScores.append(item);
  });
}

function showStart() {
  stopTimer();
  els.gameScreen.classList.add("hidden");
  els.startScreen.classList.remove("hidden");
  renderScores();
}

els.backOptions.forEach((option) => {
  option.addEventListener("click", () => {
    state.back = option.dataset.back;
    els.backOptions.forEach((candidate) => {
      const selected = candidate === option;
      candidate.classList.toggle("selected", selected);
      candidate.setAttribute("aria-pressed", String(selected));
    });
  });
});

els.playButton.addEventListener("click", startGame);
els.stock.addEventListener("click", drawStock);
els.stock.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    drawStock();
  }
});
els.newGameButton.addEventListener("click", startGame);
els.giveUpButton.addEventListener("click", () => finishRound("lost"));

els.resultForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const action = event.submitter ? event.submitter.value : "restart";
  if (action === "save") {
    saveScore(els.scoreName.value, state.elapsed, state.moves);
  }
  els.resultDialog.close();
  if (action === "menu") {
    showStart();
  } else {
    startGame();
  }
});

renderScores();
