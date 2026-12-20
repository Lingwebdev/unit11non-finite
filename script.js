const labels = {
  Infinitives: "不定式",
  Gerunds: "动名词",
  Participles: "分词"
};

const buttons = [
  { key: "Infinitives", text: "不定式" },
  { key: "Gerunds", text: "动名词" },
  { key: "Participles", text: "分词" }
];

let questions = [];
let answers = new Map();

const list = document.getElementById("sentenceList");
const scoreEl = document.getElementById("score");
const summaryEl = document.getElementById("summary");

async function loadQuestions() {
  try {
    const response = await fetch("data.json");
    if (!response.ok) throw new Error("无法读取 data.json");
    const data = await response.json();
    questions = data.sentences;
    renderQuestions();
  } catch (error) {
    list.innerHTML = `<p class="load-error">数据加载失败。请确认 index.html、style.css、script.js 和 data.json 在同一个文件夹中，并通过网站服务器打开页面。</p>`;
    console.error(error);
  }
}

function renderQuestions() {
  list.innerHTML = "";
  questions.forEach((item, index) => {
    const card = document.createElement("article");
    card.className = "question-card";

    const sentence = document.createElement("div");
    sentence.className = "sentence";
    const number = document.createElement("span");
    number.className = "number";
    number.textContent = `${index + 1}.`;
    const text = document.createElement("span");
    text.textContent = item.sentence;
    sentence.append(number, text);

    const options = document.createElement("div");
    options.className = "options";
    options.setAttribute("role", "group");
    options.setAttribute("aria-label", `第 ${index + 1} 题`);

    buttons.forEach(option => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "option-btn";
      button.textContent = option.text;
      button.addEventListener("click", () => chooseAnswer(index, option.key));
      options.appendChild(button);
    });

    const feedback = document.createElement("p");
    feedback.className = "feedback";
    feedback.id = `feedback-${index}`;

    card.append(sentence, options, feedback);
    list.appendChild(card);
  });
  updateScore();
}

function chooseAnswer(index, choice) {
  answers.set(index, choice);
  const question = questions[index];
  const card = list.children[index];
  const optionButtons = card.querySelectorAll(".option-btn");
  const feedback = card.querySelector(".feedback");
  const correct = choice === question.attribute;

  optionButtons.forEach((button, buttonIndex) => {
    const option = buttons[buttonIndex];
    button.disabled = true;
    if (option.key === question.attribute) button.classList.add("correct");
    if (option.key === choice && !correct) button.classList.add("wrong");
  });

  feedback.textContent = correct
    ? "回答正确！"
    : `回答错误。正确答案：${labels[question.attribute]}`;
  feedback.className = `feedback ${correct ? "correct-text" : "wrong-text"}`;
  updateScore();
}

function updateScore() {
  let correct = 0;
  answers.forEach((answer, index) => {
    if (answer === questions[index].attribute) correct++;
  });
  scoreEl.textContent = `${correct} / ${questions.length}`;
  const completed = answers.size;
  if (completed === questions.length && questions.length > 0) {
    summaryEl.textContent = `练习完成！你答对了 ${correct} 题，共 ${questions.length} 题。`;
  } else {
    summaryEl.textContent = `已完成 ${completed} / ${questions.length} 题。继续加油！`;
  }
}

document.getElementById("resetBtn").addEventListener("click", () => {
  answers.clear();
  renderQuestions();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

loadQuestions();
