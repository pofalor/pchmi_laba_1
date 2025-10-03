const startBtn = document.getElementById("startBtn");
const stage = document.getElementById("stage");

let results = {};
let currentTest = 1;
let currentDigits = { digits: [], fonts: [] };
let userName = "";

// ===== Шрифты =====
const regularFonts = ["Arial"];
const extremeFonts = [ "Kvitka SP", "Fasol SP", "AlphabetLoreFont-Regular", "Deadline"];

// ===== Вспомогательные функции =====
function shuffle(array) {
  return array.sort(() => Math.random() - 0.5);
}

function startCountdown(seconds, callback) {
  const timerEl = document.getElementById("timer");
  const progressBar = document.getElementById("progress-bar");
  let remaining = seconds;
  timerEl.textContent = `Осталось секунд: ${remaining}`;
  progressBar.style.width = "0%";

  const interval = setInterval(() => {
    remaining -= 0.1;
    const percent = Math.max(0, ((seconds - remaining) / seconds) * 100);
    progressBar.style.width = `${percent}%`;
    timerEl.textContent = `Осталось секунд: ${Math.ceil(remaining)}`;

    if (remaining <= 0) {
      clearInterval(interval);
      timerEl.textContent = "";
      progressBar.style.width = "100%";
      const content = stage.querySelector(".digits");
      if (content) {
        content.style.transition = "opacity 0.5s";
        content.style.opacity = 0;
        setTimeout(callback, 500);
      } else {
        callback();
      }
    }
  }, 100);
}

// ===== Генерация цифр =====
function getDigitsForTest(testNumber) {
  let digits = Array.from({length: 10}, (_, i) => i.toString());
  switch(testNumber) {
    case 1: return { digits, fonts: Array(10).fill(regularFonts[0]) };
    case 2: digits = shuffle([...digits]); return { digits, fonts: Array(10).fill(regularFonts[0]) };
    case 3: digits = shuffle([...digits]); return { digits, fonts: Array(10).fill(regularFonts[0]) };
    case 4: digits = shuffle([...digits]); const fontsPerDigit = digits.map(() => extremeFonts[Math.floor(Math.random()*extremeFonts.length)]); return { digits, fonts: fontsPerDigit };
  }
}

// ===== Показ цифр =====
function showDigitsTest(testNumber) {
  currentDigits = getDigitsForTest(testNumber);
  const { digits, fonts: fontsPerDigit } = currentDigits;

  if (testNumber < 4) {
    stage.innerHTML = `<div class="digits" style="font-family:${fontsPerDigit[0]}, Arial, sans-serif">${digits.join(" ")}</div>
                       <p>Запомните цифры</p>
                       <div id="timer"></div>
                       <div id="progress-container"><div id="progress-bar"></div></div>`;
  } else {
    stage.innerHTML = `<div class="digits">${digits.map((d,i)=>
      `<span style="font-family:'${fontsPerDigit[i]}', Arial, sans-serif; margin:0 3px;">${d}</span>`
    ).join("")}</div>
                       <p>Запомните цифры (экстрим шрифты!)</p>
                       <div id="timer"></div>
                       <div id="progress-container"><div id="progress-bar"></div></div>`;
  }

  startCountdown(5, () => {
    stage.innerHTML = `
      <input id="digitInput" placeholder="Введите цифры">
      <button onclick="checkDigits(${testNumber})">Проверить</button>
      <button onclick="skipTest()">Пропустить этап</button>
    `;
  });
}

// ===== Проверка ввода =====
function checkDigits(testNumber) {
  const val = document.getElementById("digitInput").value.replace(/\s+/g, '');
  const { digits } = currentDigits;
  let correctCount = 0;
  for (let i = 0; i < val.length && i < digits.length; i++) {
    if (val[i] === digits[i]) correctCount++;
  }
  results[`test${testNumber}`] = { correctCount, total: digits.length };

  if (currentTest < 4) {
    currentTest++;
    showDigitsTest(currentTest);
  } else {
    showSummary();
  }
}

// ===== Пропуск этапа =====
function skipTest() {
  results[`test${currentTest}`] = { correctCount: 0, total: currentDigits.digits.length };

  if (currentTest < 4) {
    currentTest++;
    showDigitsTest(currentTest);
  } else {
    showSummary();
  }
}

// ===== Итоги и сохранение на сервер =====
function showSummary() {
  let html = "<h3>Результаты теста:</h3>";
  let txtContent = `Тест памяти\n\nРезультаты теста:\n\n`;

  for (let i = 1; i <= 4; i++) {
    const r = results[`test${i}`];
    const percent = Math.round((r.correctCount / r.total) * 100);
    html += `<p>Тест ${i}: ${r.correctCount} / ${r.total} (${percent}%)</p>`;
    txtContent += `Тест ${i}: ${r.correctCount} / ${r.total} (${percent}%)\n\n`;
  }

  html += `<button onclick="restart()">Пройти снова</button>`;
  stage.innerHTML = html;

  // Отправка результатов на сервер
  fetch("/save_results", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({ userName, txtContent })
  });
}

// ===== Перезапуск теста =====
function restart() {
  location.reload();
}

// ===== Старт теста после ввода имени =====
startBtn.addEventListener("click", () => {
  const input = document.getElementById("userName").value.trim();
  if (!input) {
    alert("Введите имя перед началом теста!");
    return;
  }
  userName = input;

  document.getElementById("nameStage").classList.add("hidden");
  stage.classList.remove("hidden");
  showDigitsTest(currentTest);
});
