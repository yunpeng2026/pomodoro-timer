const MODES = {
  work: { minutes: 25, label: '专注时间结束' },
  shortBreak: { minutes: 5, label: '短休结束' },
  longBreak: { minutes: 15, label: '长休结束' },
};

let currentMode = 'work';
let timeLeft = MODES.work.minutes * 60;
let totalTime = timeLeft;
let isRunning = false;
let timerId = null;
let completedToday = parseInt(localStorage.getItem('completedToday') || '0', 10);
let lastDate = localStorage.getItem('lastDate') || '';

const minutesEl = document.getElementById('minutes');
const secondsEl = document.getElementById('seconds');
const toggleBtn = document.getElementById('toggleBtn');
const resetBtn = document.getElementById('resetBtn');
const modeBtns = document.querySelectorAll('.mode-btn');
const completedCountEl = document.getElementById('completedCount');
const progressRingFill = document.querySelector('.progress-ring-fill');
const circumference = 2 * Math.PI * 90;

progressRingFill.style.strokeDasharray = `${circumference} ${circumference}`;
progressRingFill.style.strokeDashoffset = 0;

function checkNewDay() {
  const today = new Date().toDateString();
  if (lastDate !== today) {
    completedToday = 0;
    lastDate = today;
    localStorage.setItem('lastDate', today);
    localStorage.setItem('completedToday', '0');
  }
}

function updateDisplay() {
  const m = Math.floor(timeLeft / 60);
  const s = timeLeft % 60;
  minutesEl.textContent = String(m).padStart(2, '0');
  secondsEl.textContent = String(s).padStart(2, '0');

  const offset = circumference - (timeLeft / totalTime) * circumference;
  progressRingFill.style.strokeDashoffset = offset;

  document.title = `(${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}) 番茄钟`;
}

function onComplete() {
  pause();
  if (currentMode === 'work') {
    completedToday++;
    localStorage.setItem('completedToday', String(completedToday));
    completedCountEl.textContent = completedToday;
  }
  if (window.electronAPI) {
    window.electronAPI.showNotification('番茄钟', MODES[currentMode].label);
  }
}

function tick() {
  if (timeLeft > 0) {
    timeLeft--;
    updateDisplay();
  } else {
    onComplete();
  }
}

function start() {
  if (isRunning) return;
  isRunning = true;
  timerId = setInterval(tick, 1000);
  toggleBtn.textContent = '暂停';
  toggleBtn.classList.add('active');
}

function pause() {
  if (!isRunning) return;
  isRunning = false;
  clearInterval(timerId);
  toggleBtn.textContent = '继续';
  toggleBtn.classList.remove('active');
}

function reset() {
  pause();
  timeLeft = MODES[currentMode].minutes * 60;
  totalTime = timeLeft;
  toggleBtn.textContent = '开始';
  updateDisplay();
}

function setMode(mode) {
  currentMode = mode;
  modeBtns.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mode === mode);
  });
  reset();
}

toggleBtn.addEventListener('click', () => {
  isRunning ? pause() : start();
});

resetBtn.addEventListener('click', reset);

modeBtns.forEach((btn) => {
  btn.addEventListener('click', () => setMode(btn.dataset.mode));
});

checkNewDay();
completedCountEl.textContent = completedToday;
updateDisplay();
