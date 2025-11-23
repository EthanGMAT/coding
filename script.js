const wordDisplay = document.getElementById('wordDisplay');
const meaningDisplay = document.getElementById('meaning');
const answerInput = document.getElementById('answerInput');
const feedback = document.getElementById('feedback');
const checkBtn = document.getElementById('checkBtn');
const nextBtn = document.getElementById('nextBtn');
const attemptCount = document.getElementById('attemptCount');
const correctCount = document.getElementById('correctCount');
const accuracy = document.getElementById('accuracy');

let words = [];
let currentWord = null;
let lastIndex = null;
const stats = { attempts: 0, correct: 0 };

async function loadWords() {
  try {
    const response = await fetch('words.json');
    if (!response.ok) {
      throw new Error('加载单词库失败');
    }
    words = await response.json();
    if (!Array.isArray(words) || words.length === 0) {
      throw new Error('单词库为空或格式错误');
    }
    pickNextWord();
  } catch (error) {
    feedback.textContent = error.message;
    feedback.className = 'feedback error';
  }
}

function maskWord(word) {
  if (word.length <= 2) return '_'.repeat(word.length);

  const charArray = word.split('');
  const maskCount = Math.max(2, Math.floor(word.length / 2));
  const positions = new Set();

  while (positions.size < maskCount) {
    const idx = Math.floor(Math.random() * word.length);
    positions.add(idx);
  }

  const masked = charArray
    .map((char, idx) => (positions.has(idx) ? '_' : char))
    .join('');

  return masked;
}

function pickNextWord() {
  feedback.textContent = '';
  feedback.className = 'feedback';
  answerInput.value = '';
  answerInput.focus();

  if (words.length === 0) return;

  let idx = Math.floor(Math.random() * words.length);
  if (words.length > 1 && idx === lastIndex) {
    idx = (idx + 1) % words.length;
  }

  currentWord = words[idx];
  lastIndex = idx;
  const masked = maskWord(currentWord.word);

  wordDisplay.textContent = masked;
  meaningDisplay.textContent = currentWord.meaning;
}

function checkAnswer() {
  if (!currentWord) return;

  const userAnswer = answerInput.value.trim().toLowerCase();
  const correct = currentWord.word.toLowerCase();

  if (!userAnswer) {
    feedback.textContent = '请输入你的答案再提交。';
    feedback.className = 'feedback error';
    return;
  }

  stats.attempts += 1;

  if (userAnswer === correct) {
    feedback.textContent = '✅ 正确！';
    feedback.className = 'feedback success';
    stats.correct += 1;
  } else {
    feedback.textContent = `❌ 不正确，正确答案是：${currentWord.word}`;
    feedback.className = 'feedback error';
  }

  updateStats();
}

function updateStats() {
  attemptCount.textContent = stats.attempts;
  correctCount.textContent = stats.correct;
  const ratio = stats.attempts === 0 ? 0 : Math.round((stats.correct / stats.attempts) * 100);
  accuracy.textContent = `${ratio}%`;
}

checkBtn.addEventListener('click', checkAnswer);
nextBtn.addEventListener('click', pickNextWord);
answerInput.addEventListener('keyup', (e) => {
  if (e.key === 'Enter') {
    checkAnswer();
  }
});

loadWords();
