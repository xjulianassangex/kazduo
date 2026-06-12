/* ===== kazDUO — Main Application Script ===== */
'use strict';

// ==================== DATA STORE ====================
const DB = {
  get(key, fallback = null) {
    try {
      const v = localStorage.getItem('kazDUO_' + key);
      return v !== null ? JSON.parse(v) : fallback;
    } catch { return fallback; }
  },
  set(key, val) {
    try { localStorage.setItem('kazDUO_' + key, JSON.stringify(val)); } catch {}
  },
  remove(key) { localStorage.removeItem('kazDUO_' + key); }
};

// ==================== DEFAULT USER DATA ====================
function getDefaultUser() {
  return {
    name: 'Learner',
    avatar: '🦅',
    joinedDate: new Date().toISOString(),
    xp: 0,
    level: 1,
    streak: 0,
    longestStreak: 0,
    hearts: 5,
    maxHearts: 5,
    gems: 100,
    dailyGoal: 50,
    dailyXpToday: 0,
    lastActiveDate: null,
    lessonsCompleted: 0,
    totalExercises: 0,
    correctExercises: 0,
    mistakes: 0,
    completedLessonIds: [],
    unlockedAchievements: [],
    settings: { sound: true, notifications: true, dailyReminder: true },
    streakDates: [],
    lessonStars: {}
  };
}

let USER = DB.get('user', null);
if (!USER) {
  USER = getDefaultUser();
  DB.set('user', USER);
}

// ==================== KAZAKH VOCABULARY DATABASE ====================
const VOCAB_DB = [
  // Greetings
  { id: 'v1', kz: 'Сәлем', ru: 'Привет', en: 'Hello', transliteration: 'Sálem', category: 'greetings', difficulty: 1 },
  { id: 'v2', kz: 'Сау болыңыз', ru: 'До свидания', en: 'Goodbye', transliteration: 'Saw bolıñız', category: 'greetings', difficulty: 1 },
  { id: 'v3', kz: 'Рахмет', ru: 'Спасибо', en: 'Thank you', transliteration: 'Raxmet', category: 'greetings', difficulty: 1 },
  { id: 'v4', kz: 'Иә', ru: 'Да', en: 'Yes', transliteration: 'Iyá', category: 'greetings', difficulty: 1 },
  { id: 'v5', kz: 'Жоқ', ru: 'Нет', en: 'No', transliteration: 'Joq', category: 'greetings', difficulty: 1 },
  { id: 'v6', kz: 'Кешіріңіз', ru: 'Извините', en: 'Excuse me', transliteration: 'Keşiríñiz', category: 'greetings', difficulty: 1 },
  { id: 'v7', kz: 'Қайырлы таң', ru: 'Доброе утро', en: 'Good morning', transliteration: 'Qayırlı tañ', category: 'greetings', difficulty: 1 },
  { id: 'v8', kz: 'Қайырлы кеш', ru: 'Добрый вечер', en: 'Good evening', transliteration: 'Qayırlı keş', category: 'greetings', difficulty: 1 },
  // Numbers
  { id: 'v9', kz: 'Бір', ru: 'Один', en: 'One', transliteration: 'Bir', category: 'numbers', difficulty: 1 },
  { id: 'v10', kz: 'Екі', ru: 'Два', en: 'Two', transliteration: 'Eki', category: 'numbers', difficulty: 1 },
  { id: 'v11', kz: 'Үш', ru: 'Три', en: 'Three', transliteration: 'Üş', category: 'numbers', difficulty: 1 },
  { id: 'v12', kz: 'Төрт', ru: 'Четыре', en: 'Four', transliteration: 'Tört', category: 'numbers', difficulty: 1 },
  { id: 'v13', kz: 'Бес', ru: 'Пять', en: 'Five', transliteration: 'Bes', category: 'numbers', difficulty: 1 },
  { id: 'v14', kz: 'Алты', ru: 'Шесть', en: 'Six', transliteration: 'Altı', category: 'numbers', difficulty: 1 },
  { id: 'v15', kz: 'Жеті', ru: 'Семь', en: 'Seven', transliteration: 'Jeti', category: 'numbers', difficulty: 1 },
  { id: 'v16', kz: 'Сегіз', ru: 'Восемь', en: 'Eight', transliteration: 'Segiz', category: 'numbers', difficulty: 1 },
  { id: 'v17', kz: 'Тоғыз', ru: 'Девять', en: 'Nine', transliteration: 'Toğız', category: 'numbers', difficulty: 1 },
  { id: 'v18', kz: 'Он', ru: 'Десять', en: 'Ten', transliteration: 'On', category: 'numbers', difficulty: 1 },
  // Colors
  { id: 'v19', kz: 'Қызыл', ru: 'Красный', en: 'Red', transliteration: 'Qızıl', category: 'colors', difficulty: 1 },
  { id: 'v20', kz: 'Жасыл', ru: 'Зелёный', en: 'Green', transliteration: 'Jasıl', category: 'colors', difficulty: 1 },
  { id: 'v21', kz: 'Көк', ru: 'Синий', en: 'Blue', transliteration: 'Kök', category: 'colors', difficulty: 1 },
  { id: 'v22', kz: 'Сары', ru: 'Жёлтый', en: 'Yellow', transliteration: 'Sarı', category: 'colors', difficulty: 1 },
  { id: 'v23', kz: 'Ақ', ru: 'Белый', en: 'White', transliteration: 'Aq', category: 'colors', difficulty: 1 },
  { id: 'v24', kz: 'Қара', ru: 'Чёрный', en: 'Black', transliteration: 'Qara', category: 'colors', difficulty: 1 },
  // Family
  { id: 'v25', kz: 'Ана', ru: 'Мама', en: 'Mother', transliteration: 'Ana', category: 'family', difficulty: 1 },
  { id: 'v26', kz: 'Әке', ru: 'Папа', en: 'Father', transliteration: 'Áke', category: 'family', difficulty: 1 },
  { id: 'v27', kz: 'Аға', ru: 'Старший брат', en: 'Elder brother', transliteration: 'Aǵa', category: 'family', difficulty: 1 },
  { id: 'v28', kz: 'Апа', ru: 'Старшая сестра', en: 'Elder sister', transliteration: 'Apa', category: 'family', difficulty: 1 },
  { id: 'v29', kz: 'Іні', ru: 'Младший брат', en: 'Younger brother', transliteration: 'Ini', category: 'family', difficulty: 2 },
  { id: 'v30', kz: 'Сіңлі', ru: 'Младшая сестра', en: 'Younger sister', transliteration: 'Siñli', category: 'family', difficulty: 2 },
  // Food
  { id: 'v31', kz: 'Нан', ru: 'Хлеб', en: 'Bread', transliteration: 'Nan', category: 'food', difficulty: 1 },
  { id: 'v32', kz: 'Су', ru: 'Вода', en: 'Water', transliteration: 'Su', category: 'food', difficulty: 1 },
  { id: 'v33', kz: 'Ет', ru: 'Мясо', en: 'Meat', transliteration: 'Et', category: 'food', difficulty: 1 },
  { id: 'v34', kz: 'Бешбармақ', ru: 'Бешбармак', en: 'Beshbarmak', transliteration: 'Beşbarmaq', category: 'food', difficulty: 2 },
  { id: 'v35', kz: 'Шай', ru: 'Чай', en: 'Tea', transliteration: 'Şay', category: 'food', difficulty: 1 },
  { id: 'v36', kz: 'Алма', ru: 'Яблоко', en: 'Apple', transliteration: 'Alma', category: 'food', difficulty: 1 },
  { id: 'v37', kz: 'Сүт', ru: 'Молоко', en: 'Milk', transliteration: 'Süt', category: 'food', difficulty: 1 },
  { id: 'v38', kz: 'Жұмыртқа', ru: 'Яйцо', en: 'Egg', transliteration: 'Jumırtqa', category: 'food', difficulty: 2 },
  // Animals
  { id: 'v39', kz: 'Ит', ru: 'Собака', en: 'Dog', transliteration: 'It', category: 'animals', difficulty: 1 },
  { id: 'v40', kz: 'Мысық', ru: 'Кошка', en: 'Cat', transliteration: 'Mısıq', category: 'animals', difficulty: 1 },
  { id: 'v41', kz: 'Ат', ru: 'Лошадь', en: 'Horse', transliteration: 'At', category: 'animals', difficulty: 1 },
  { id: 'v42', kz: 'Арыстан', ru: 'Лев', en: 'Lion', transliteration: 'Arıstan', category: 'animals', difficulty: 2 },
  { id: 'v43', kz: 'Қаз', ru: 'Гусь', en: 'Goose', transliteration: 'Qaz', category: 'animals', difficulty: 1 },
  { id: 'v44', kz: 'Бүркіт', ru: 'Орёл', en: 'Eagle', transliteration: 'Bürkít', category: 'animals', difficulty: 2 },
  // Places
  { id: 'v45', kz: 'Үй', ru: 'Дом', en: 'House', transliteration: 'Üy', category: 'places', difficulty: 1 },
  { id: 'v46', kz: 'Мектеп', ru: 'Школа', en: 'School', transliteration: 'Mektep', category: 'places', difficulty: 1 },
  { id: 'v47', kz: 'Дүкен', ru: 'Магазин', en: 'Shop', transliteration: 'Düken', category: 'places', difficulty: 1 },
  { id: 'v48', kz: 'Ауруxана', ru: 'Больница', en: 'Hospital', transliteration: 'Auruxana', category: 'places', difficulty: 2 },
  { id: 'v49', kz: 'Кітапхана', ru: 'Библиотека', en: 'Library', transliteration: 'Kitapxana', category: 'places', difficulty: 2 },
  { id: 'v50', kz: 'Базар', ru: 'Рынок', en: 'Market', transliteration: 'Bazar', category: 'places', difficulty: 1 },
  // Body
  { id: 'v51', kz: 'Бас', ru: 'Голова', en: 'Head', transliteration: 'Bas', category: 'body', difficulty: 1 },
  { id: 'v52', kz: 'Қол', ru: 'Рука', en: 'Hand/Arm', transliteration: 'Qol', category: 'body', difficulty: 1 },
  { id: 'v53', kz: 'Аяқ', ru: 'Нога', en: 'Foot/Leg', transliteration: 'Ayaq', category: 'body', difficulty: 1 },
  { id: 'v54', kz: 'Көз', ru: 'Глаз', en: 'Eye', transliteration: 'Köz', category: 'body', difficulty: 1 },
  { id: 'v55', kz: 'Ауыз', ru: 'Рот', en: 'Mouth', transliteration: 'Awız', category: 'body', difficulty: 1 },
  // Nature
  { id: 'v56', kz: 'Күн', ru: 'Солнце / День', en: 'Sun / Day', transliteration: 'Kün', category: 'nature', difficulty: 1 },
  { id: 'v57', kz: 'Ай', ru: 'Луна / Месяц', en: 'Moon / Month', transliteration: 'Ay', category: 'nature', difficulty: 1 },
  { id: 'v58', kz: 'Су', ru: 'Вода / Река', en: 'Water / River', transliteration: 'Su', category: 'nature', difficulty: 1 },
  { id: 'v59', kz: 'Тау', ru: 'Гора', en: 'Mountain', transliteration: 'Taw', category: 'nature', difficulty: 1 },
  { id: 'v60', kz: 'Дала', ru: 'Степь', en: 'Steppe', transliteration: 'Dala', category: 'nature', difficulty: 1 },
  // Verbs
  { id: 'v61', kz: 'Бару', ru: 'Идти / Ехать', en: 'To go', transliteration: 'Baru', category: 'verbs', difficulty: 2 },
  { id: 'v62', kz: 'Жеу', ru: 'Есть / Кушать', en: 'To eat', transliteration: 'Jew', category: 'verbs', difficulty: 2 },
  { id: 'v63', kz: 'Ішу', ru: 'Пить', en: 'To drink', transliteration: 'Işu', category: 'verbs', difficulty: 2 },
  { id: 'v64', kz: 'Оқу', ru: 'Читать / Учиться', en: 'To read / study', transliteration: 'Oqu', category: 'verbs', difficulty: 2 },
  { id: 'v65', kz: 'Ұйықтау', ru: 'Спать', en: 'To sleep', transliteration: 'Uyıqtaw', category: 'verbs', difficulty: 2 },
  { id: 'v66', kz: 'Сөйлеу', ru: 'Говорить', en: 'To speak', transliteration: 'Söylew', category: 'verbs', difficulty: 2 },
  // Time
  { id: 'v67', kz: 'Бүгін', ru: 'Сегодня', en: 'Today', transliteration: 'Bügin', category: 'time', difficulty: 1 },
  { id: 'v68', kz: 'Ертең', ru: 'Завтра', en: 'Tomorrow', transliteration: 'Erteñ', category: 'time', difficulty: 1 },
  { id: 'v69', kz: 'Кеше', ru: 'Вчера', en: 'Yesterday', transliteration: 'Keşe', category: 'time', difficulty: 1 },
  { id: 'v70', kz: 'Қазір', ru: 'Сейчас', en: 'Now', transliteration: 'Qazir', category: 'time', difficulty: 1 },
  // Pronouns
  { id: 'v71', kz: 'Мен', ru: 'Я', en: 'I / Me', transliteration: 'Men', category: 'pronouns', difficulty: 1 },
  { id: 'v72', kz: 'Сен', ru: 'Ты', en: 'You (informal)', transliteration: 'Sen', category: 'pronouns', difficulty: 1 },
  { id: 'v73', kz: 'Ол', ru: 'Он / Она', en: 'He / She', transliteration: 'Ol', category: 'pronouns', difficulty: 1 },
  { id: 'v74', kz: 'Біз', ru: 'Мы', en: 'We', transliteration: 'Biz', category: 'pronouns', difficulty: 1 },
  { id: 'v75', kz: 'Сіз', ru: 'Вы (вежливо)', en: 'You (formal)', transliteration: 'Siz', category: 'pronouns', difficulty: 1 }
];

// ==================== LESSON DEFINITIONS ====================
const LESSON_UNITS = [
  {
    id: 'unit1',
    title: 'Основы / Негіздер',
    subtitle: 'Базовые фразы и приветствия',
    icon: '👋',
    color: 'green',
    lessons: [
      { id: 'l1_1', title: 'Приветствия', icon: '🙏', type: 'vocab', vocabIds: ['v1','v2','v3','v4','v5','v6','v7','v8'], xp: 15, exercises: 8 },
      { id: 'l1_2', title: 'Числа 1-5', icon: '🔢', type: 'vocab', vocabIds: ['v9','v10','v11','v12','v13'], xp: 15, exercises: 8 },
      { id: 'l1_3', title: 'Числа 6-10', icon: '🔟', type: 'vocab', vocabIds: ['v14','v15','v16','v17','v18'], xp: 15, exercises: 8 },
      { id: 'l1_4', title: 'Местоимения', icon: '👤', type: 'vocab', vocabIds: ['v71','v72','v73','v74','v75'], xp: 20, exercises: 10 },
    ]
  },
  {
    id: 'unit2',
    title: 'Семья / Отбасы',
    subtitle: 'Родственники и близкие',
    icon: '👨‍👩‍👧',
    color: 'blue',
    lessons: [
      { id: 'l2_1', title: 'Семья', icon: '👪', type: 'vocab', vocabIds: ['v25','v26','v27','v28','v29','v30'], xp: 20, exercises: 10 },
      { id: 'l2_2', title: 'Цвета', icon: '🎨', type: 'vocab', vocabIds: ['v19','v20','v21','v22','v23','v24'], xp: 20, exercises: 10 },
      { id: 'l2_3', title: 'Части тела', icon: '🫀', type: 'vocab', vocabIds: ['v51','v52','v53','v54','v55'], xp: 20, exercises: 10 },
    ]
  },
  {
    id: 'unit3',
    title: 'Еда / Тамақ',
    subtitle: 'Еда, напитки и блюда',
    icon: '🍽️',
    color: 'orange',
    lessons: [
      { id: 'l3_1', title: 'Основная еда', icon: '🥘', type: 'vocab', vocabIds: ['v31','v32','v33','v34','v35','v36'], xp: 25, exercises: 10 },
      { id: 'l3_2', title: 'Напитки', icon: '🍵', type: 'vocab', vocabIds: ['v35','v32','v37'], xp: 20, exercises: 8 },
      { id: 'l3_3', title: 'Глаголы еды', icon: '🍴', type: 'vocab', vocabIds: ['v62','v63','v64'], xp: 25, exercises: 8 },
    ]
  },
  {
    id: 'unit4',
    title: 'Животные / Жануарлар',
    subtitle: 'Казахская фауна и питомцы',
    icon: '🦅',
    color: 'purple',
    lessons: [
      { id: 'l4_1', title: 'Домашние', icon: '🐾', type: 'vocab', vocabIds: ['v39','v40','v41','v43'], xp: 20, exercises: 8 },
      { id: 'l4_2', title: 'Дикие', icon: '🦁', type: 'vocab', vocabIds: ['v42','v44'], xp: 20, exercises: 8 },
    ]
  },
  {
    id: 'unit5',
    title: 'Город / Қала',
    subtitle: 'Места и ориентация',
    icon: '🏙️',
    color: 'gold',
    lessons: [
      { id: 'l5_1', title: 'Места города', icon: '🏫', type: 'vocab', vocabIds: ['v45','v46','v47','v48','v49','v50'], xp: 25, exercises: 10 },
      { id: 'l5_2', title: 'Время', icon: '⏰', type: 'vocab', vocabIds: ['v67','v68','v69','v70'], xp: 20, exercises: 8 },
    ]
  },
  {
    id: 'unit6',
    title: 'Природа / Табиғат',
    subtitle: 'Казахская природа и степи',
    icon: '🌿',
    color: 'green',
    lessons: [
      { id: 'l6_1', title: 'Природа', icon: '🌄', type: 'vocab', vocabIds: ['v56','v57','v58','v59','v60'], xp: 25, exercises: 10 },
      { id: 'l6_2', title: 'Глаголы движения', icon: '🏃', type: 'vocab', vocabIds: ['v61','v64','v65','v66'], xp: 25, exercises: 10 },
    ]
  }
];

// ==================== ACHIEVEMENTS ====================
const ACHIEVEMENTS_DEF = [
  { id: 'first_lesson', icon: '🎯', name: 'Первый урок', desc: 'Завершите первый урок', condition: u => u.lessonsCompleted >= 1 },
  { id: 'streak_3', icon: '🔥', name: '3 дня подряд', desc: '3-дневная серия', condition: u => u.streak >= 3 },
  { id: 'streak_7', icon: '⚡', name: 'Неделя огня', desc: '7-дневная серия', condition: u => u.streak >= 7 },
  { id: 'streak_30', icon: '💎', name: 'Месяц', desc: '30-дневная серия', condition: u => u.streak >= 30 },
  { id: 'xp_100', icon: '⭐', name: '100 XP', desc: 'Заработайте 100 XP', condition: u => u.xp >= 100 },
  { id: 'xp_500', icon: '🌟', name: '500 XP', desc: 'Заработайте 500 XP', condition: u => u.xp >= 500 },
  { id: 'xp_1000', icon: '💫', name: '1000 XP', desc: 'Заработайте 1000 XP', condition: u => u.xp >= 1000 },
  { id: 'lessons_5', icon: '📚', name: '5 уроков', desc: 'Завершите 5 уроков', condition: u => u.lessonsCompleted >= 5 },
  { id: 'lessons_10', icon: '🎓', name: '10 уроков', desc: 'Завершите 10 уроков', condition: u => u.lessonsCompleted >= 10 },
  { id: 'lessons_25', icon: '🏆', name: 'Мастер', desc: 'Завершите 25 уроков', condition: u => u.lessonsCompleted >= 25 },
  { id: 'perfect', icon: '✨', name: 'Идеально', desc: 'Урок без ошибок', condition: u => u._lastPerfect },
  { id: 'vocab_50', icon: '📖', name: 'Словарь', desc: 'Изучите 50 слов', condition: u => u.totalExercises >= 50 },
];

// ==================== LEVEL SYSTEM ====================
const LEVELS = [
  { level: 1, name: 'Жаңадан бастаушы', nameRu: 'Новичок', xpRequired: 0 },
  { level: 2, name: 'Бастаушы', nameRu: 'Начинающий', xpRequired: 100 },
  { level: 3, name: 'Үйренуші', nameRu: 'Ученик', xpRequired: 250 },
  { level: 4, name: 'Орта деңгей', nameRu: 'Средний', xpRequired: 500 },
  { level: 5, name: 'Жетілдіруші', nameRu: 'Развивающийся', xpRequired: 1000 },
  { level: 6, name: 'Білімді', nameRu: 'Знающий', xpRequired: 1750 },
  { level: 7, name: 'Шебер', nameRu: 'Умелый', xpRequired: 2750 },
  { level: 8, name: 'Тәжірибелі', nameRu: 'Опытный', xpRequired: 4000 },
  { level: 9, name: 'Маман', nameRu: 'Специалист', xpRequired: 5500 },
  { level: 10, name: 'Ұстаз', nameRu: 'Мастер', xpRequired: 7500 }
];

function getCurrentLevel() {
  let lvl = LEVELS[0];
  for (const l of LEVELS) {
    if (USER.xp >= l.xpRequired) lvl = l;
  }
  return lvl;
}

function getNextLevel() {
  const cur = getCurrentLevel();
  return LEVELS.find(l => l.level === cur.level + 1) || null;
}

function getXPToNextLevel() {
  const next = getNextLevel();
  const cur = getCurrentLevel();
  if (!next) return 0;
  return next.xpRequired - cur.xpRequired;
}

function getXPInCurrentLevel() {
  const cur = getCurrentLevel();
  return USER.xp - cur.xpRequired;
}

// ==================== LEADERBOARD DATA ====================
const LEADERBOARD_DATA = [
  { name: 'Айгерім', avatar: '👩', xp: 4250, country: '🇰🇿' },
  { name: 'Нұрлан', avatar: '👨', xp: 3890, country: '🇰🇿' },
  { name: 'Зарина', avatar: '👩‍💼', xp: 3540, country: '🇰🇿' },
  { name: 'Берік', avatar: '🧑', xp: 2980, country: '🇰🇿' },
  { name: 'Алия', avatar: '👧', xp: 2640, country: '🇷🇺' },
  { name: 'Серік', avatar: '👦', xp: 2210, country: '🇰🇿' },
  { name: 'Мадина', avatar: '👩‍🎓', xp: 1890, country: '🇺🇿' },
  { name: 'Ержан', avatar: '🧔', xp: 1650, country: '🇰🇿' },
  { name: 'Дина', avatar: '👩‍🦰', xp: 1340, country: '🇷🇺' },
];

// ==================== LESSON STATE ====================
let lessonState = {
  lessonDef: null,
  exercises: [],
  currentIndex: 0,
  hearts: 5,
  xpEarned: 0,
  mistakes: 0,
  correctCount: 0,
  answered: false,
  matchState: { selected: null, matched: [] },
  wordBankUsed: [],
  answerWords: []
};

// ==================== CUSTOM LESSONS ====================
function getCustomLessons() { return DB.get('customLessons', []); }
function saveCustomLessons(lessons) { DB.set('customLessons', lessons); }

// ==================== UTILITY FUNCTIONS ====================
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function randomFromArray(arr, count) {
  return shuffle(arr).slice(0, count);
}

function getWrongOptions(correctItem, pool, count = 3) {
  const wrongs = pool.filter(v => v.id !== correctItem.id);
  return randomFromArray(wrongs, count);
}

function showToast(message, type = 'info', icon = null) {
  const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span class="toast-icon">${icon || icons[type]}</span><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3200);
}

function showXPPopup(amount, x, y) {
  const popup = document.createElement('div');
  popup.className = 'xp-popup';
  popup.textContent = `+${amount} XP`;
  popup.style.left = (x || window.innerWidth / 2 - 30) + 'px';
  popup.style.top = (y || 200) + 'px';
  document.body.appendChild(popup);
  setTimeout(() => popup.remove(), 1600);
}

function saveUser() {
  // Update level
  const lvl = getCurrentLevel();
  USER.level = lvl.level;
  DB.set('user', USER);
}

function updateStreak() {
  const today = new Date().toDateString();
  const last = USER.lastActiveDate;
  if (last === today) return;

  const yesterday = new Date(Date.now() - 86400000).toDateString();
  if (last === yesterday) {
    USER.streak += 1;
  } else if (last !== today) {
    USER.streak = 1;
  }

  USER.longestStreak = Math.max(USER.longestStreak, USER.streak);
  USER.lastActiveDate = today;

  if (!USER.streakDates.includes(today)) {
    USER.streakDates.push(today);
  }
  saveUser();
}

function addXP(amount) {
  USER.xp += amount;
  USER.dailyXpToday += amount;
  updateStreak();
  checkAchievements();
  saveUser();
  updateNavStats();
}

function checkAchievements() {
  const newly = [];
  for (const ach of ACHIEVEMENTS_DEF) {
    if (!USER.unlockedAchievements.includes(ach.id) && ach.condition(USER)) {
      USER.unlockedAchievements.push(ach.id);
      newly.push(ach);
    }
  }
  newly.forEach(a => {
    setTimeout(() => showToast(`🏆 Достижение: ${a.name}!`, 'success'), 500);
  });
}

// ==================== EXERCISE GENERATORS ====================
function generateExercises(lessonDef) {
  const vocab = lessonDef.vocabIds
    ? lessonDef.vocabIds.map(id => VOCAB_DB.find(v => v.id === id)).filter(Boolean)
    : VOCAB_DB.filter(v => lessonDef.categories && lessonDef.categories.includes(v.category));

  if (vocab.length === 0) return [];

  const exercises = [];
  const pool = VOCAB_DB; // for wrong options

  // Ensure we have enough exercises
  const targetCount = Math.max(6, Math.min(lessonDef.exercises || 8, 12));
  const types = ['translate_kz_ru', 'translate_ru_kz', 'multiple_choice', 'match_pairs', 'fill_blank'];

  for (let i = 0; i < targetCount; i++) {
    const vocab_item = vocab[i % vocab.length];
    const type = types[i % types.length];

    if (type === 'translate_kz_ru') {
      exercises.push({
        type: 'multiple_choice',
        direction: 'kz_to_ru',
        word: vocab_item,
        question: `Переведите: "${vocab_item.kz}"`,
        subtext: `[${vocab_item.transliteration}]`,
        correct: vocab_item.ru,
        options: shuffle([vocab_item.ru, ...getWrongOptions(vocab_item, pool, 3).map(v => v.ru)])
      });
    } else if (type === 'translate_ru_kz') {
      exercises.push({
        type: 'multiple_choice',
        direction: 'ru_to_kz',
        word: vocab_item,
        question: `Как по-казахски: "${vocab_item.ru}"?`,
        subtext: null,
        correct: vocab_item.kz,
        options: shuffle([vocab_item.kz, ...getWrongOptions(vocab_item, pool, 3).map(v => v.kz)])
      });
    } else if (type === 'multiple_choice') {
      exercises.push({
        type: 'multiple_choice',
        direction: 'kz_to_en',
        word: vocab_item,
        question: `What does "${vocab_item.kz}" mean?`,
        subtext: `[${vocab_item.transliteration}]`,
        correct: vocab_item.en,
        options: shuffle([vocab_item.en, ...getWrongOptions(vocab_item, pool, 3).map(v => v.en)])
      });
    } else if (type === 'match_pairs') {
      // Pick 4 words for matching
      const matchWords = shuffle(vocab).slice(0, Math.min(4, vocab.length));
      if (matchWords.length < 2) {
        // fallback to multiple choice
        exercises.push({
          type: 'multiple_choice',
          direction: 'kz_to_ru',
          word: vocab_item,
          question: `Переведите: "${vocab_item.kz}"`,
          subtext: `[${vocab_item.transliteration}]`,
          correct: vocab_item.ru,
          options: shuffle([vocab_item.ru, ...getWrongOptions(vocab_item, pool, 3).map(v => v.ru)])
        });
      } else {
        exercises.push({
          type: 'match_pairs',
          question: 'Сопоставьте слова',
          subtext: 'Соедините казахские слова с переводами',
          pairs: matchWords.map(w => ({ kz: w.kz, ru: w.ru, id: w.id }))
        });
      }
    } else if (type === 'fill_blank') {
      exercises.push({
        type: 'fill_blank',
        word: vocab_item,
        sentence: `${vocab_item.kz} — это «___»`,
        blank: vocab_item.ru,
        options: shuffle([vocab_item.ru, ...getWrongOptions(vocab_item, pool, 3).map(v => v.ru)])
      });
    }
  }

  return exercises;
}

function generateCustomExercises(customLesson) {
  return customLesson.questions.map(q => {
    if (q.type === 'multiple_choice') {
      return {
        type: 'multiple_choice',
        direction: 'custom',
        question: q.question,
        subtext: null,
        correct: q.correctAnswer,
        options: shuffle([q.correctAnswer, ...q.wrongAnswers.filter(Boolean)])
      };
    } else if (q.type === 'fill_blank') {
      return {
        type: 'fill_blank',
        sentence: q.question,
        blank: q.correctAnswer,
        options: shuffle([q.correctAnswer, ...q.wrongAnswers.filter(Boolean)])
      };
    }
    return {
      type: 'multiple_choice',
      direction: 'custom',
      question: q.question,
      subtext: null,
      correct: q.correctAnswer,
      options: shuffle([q.correctAnswer, ...q.wrongAnswers.filter(Boolean)])
    };
  });
}

// ==================== NAVIGATION ====================
let currentScreen = 'welcome';

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const screen = document.getElementById('screen-' + id);
  if (screen) {
    screen.classList.add('active');
    currentScreen = id;
  }

  // Update bottom nav
  document.querySelectorAll('.bottom-nav-item').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.screen === id);
  });

  // Show/hide nav bars
  const mainScreens = ['home', 'learn', 'vocabulary', 'profile', 'leaderboard', 'statistics'];
  const showNav = mainScreens.includes(id);
  const topNav = document.getElementById('top-nav');
  const bottomNav = document.getElementById('bottom-nav');
  if (topNav) topNav.style.display = showNav ? 'flex' : 'none';
  if (bottomNav) bottomNav.style.display = showNav ? 'flex' : 'none';

  // Render screens
  if (id === 'home') renderHome();
  if (id === 'learn') renderLearn();
  if (id === 'vocabulary') renderVocabulary();
  if (id === 'profile') renderProfile();
  if (id === 'leaderboard') renderLeaderboard();
  if (id === 'statistics') renderStatistics();
  if (id === 'creator') renderCreator();
}

function updateNavStats() {
  const el = (id) => document.getElementById(id);
  if (el('nav-streak')) el('nav-streak').textContent = USER.streak;
  if (el('nav-hearts')) el('nav-hearts').textContent = USER.hearts;
  if (el('nav-xp')) el('nav-xp').textContent = USER.xp;
  if (el('nav-gems')) el('nav-gems').textContent = USER.gems;
}

// ==================== HOME SCREEN ====================
function renderHome() {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Қайырлы таң!' : hour < 17 ? 'Сәлем!' : 'Қайырлы кеш!';
  const greetingRu = hour < 12 ? 'Доброе утро!' : hour < 17 ? 'Привет!' : 'Добрый вечер!';

  const dailyPct = Math.min(100, Math.round((USER.dailyXpToday / USER.dailyGoal) * 100));
  const lvl = getCurrentLevel();
  const next = getNextLevel();
  const xpInLevel = getXPInCurrentLevel();
  const xpNeeded = getXPToNextLevel();
  const levelPct = xpNeeded > 0 ? Math.min(100, Math.round((xpInLevel / xpNeeded) * 100)) : 100;

  document.getElementById('home-content').innerHTML = `
    <div class="hero fade-in">
      <div class="hero-greeting">${greeting}</div>
      <div class="hero-sub">${greetingRu}, ${USER.name}! Продолжай учить казахский.</div>
      ${USER.streak > 0 ? `
      <div class="hero-streak">
        <span style="font-size:1.5rem">🔥</span>
        <div>
          <div style="font-size:1rem;color:#ff9600">${USER.streak}-дневная серия!</div>
          <div style="font-size:0.8rem;color:var(--text3)">Не прерывай свою серию сегодня</div>
        </div>
      </div>` : ''}
      <div class="daily-goal">
        <div class="daily-goal-label">
          <span>Ежедневная цель</span>
          <span style="color:var(--xp-color)">${USER.dailyXpToday} / ${USER.dailyGoal} XP</span>
        </div>
        <div class="progress-bar"><div class="progress-fill xp-fill" style="width:${dailyPct}%"></div></div>
      </div>
    </div>

    <div class="stats-row fade-in">
      <div class="stat-card">
        <div class="stat-icon">🔥</div>
        <div class="stat-value" style="color:var(--streak-color)">${USER.streak}</div>
        <div class="stat-label">Серия</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">⭐</div>
        <div class="stat-value" style="color:var(--xp-color)">${USER.xp}</div>
        <div class="stat-label">XP</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">📚</div>
        <div class="stat-value" style="color:var(--secondary)">${USER.lessonsCompleted}</div>
        <div class="stat-label">Уроков</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">💎</div>
        <div class="stat-value" style="color:var(--gem-color)">${USER.gems}</div>
        <div class="stat-label">Самоцветы</div>
      </div>
    </div>

    <div class="daily-challenge fade-in" onclick="showScreen('learn')">
      <div class="daily-challenge-icon">🎯</div>
      <div class="daily-challenge-content">
        <div class="daily-challenge-title">Ежедневный урок</div>
        <div class="daily-challenge-sub">Продолжи своё обучение казахскому языку</div>
        <div class="daily-challenge-reward">⭐ +25 XP за завершение</div>
      </div>
      <span style="font-size:1.5rem;color:var(--text3)">→</span>
    </div>

    <div class="level-display fade-in">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
        <div>
          <div style="font-weight:800">Уровень ${lvl.level}: ${lvl.nameRu}</div>
          <div style="font-size:0.8rem;color:var(--text3)">${lvl.name}</div>
        </div>
        <div class="xp-badge">⭐ ${USER.xp} XP</div>
      </div>
      ${next ? `
      <div class="progress-bar" style="height:12px">
        <div class="progress-fill xp-fill" style="width:${levelPct}%"></div>
      </div>
      <div style="font-size:0.75rem;color:var(--text3);margin-top:6px;text-align:right">${xpInLevel} / ${xpNeeded} XP до уровня ${next.level}</div>
      ` : '<div style="color:var(--primary);font-weight:700;text-align:center;padding:8px">🏆 Максимальный уровень достигнут!</div>'}
    </div>

    <div class="path-section">
      ${renderPathUnits()}
    </div>
  `;
}

function renderPathUnits() {
  return LESSON_UNITS.map(unit => {
    const isUnitUnlocked = isUnitUnlocked_fn(unit);
    return `
    <div class="path-unit fade-in">
      <div class="path-unit-header" style="background:${getUnitGradient(unit.color)}">
        <div class="path-unit-icon">${unit.icon}</div>
        <div>
          <div class="path-unit-title">${unit.title}</div>
          <div class="path-unit-sub">${unit.subtitle}</div>
        </div>
        ${!isUnitUnlocked ? '<span style="margin-left:auto;font-size:1.2rem">🔒</span>' : ''}
      </div>
      <div class="path-unit-body">
        <div class="path-lessons">
          ${unit.lessons.map((lesson, idx) => {
            const status = getLessonStatus(lesson.id, unit, idx, isUnitUnlocked);
            const stars = USER.lessonStars[lesson.id] || 0;
            return `
            <div class="path-lesson-btn" onclick="${status !== 'locked' ? `startLesson('${lesson.id}')` : ''}">
              <div class="lesson-circle ${status}">
                ${lesson.icon}
                ${stars > 0 ? `<div class="stars">${'⭐'.repeat(stars)}</div>` : ''}
              </div>
              <div class="path-lesson-label">${lesson.title}</div>
            </div>`;
          }).join('')}
        </div>
      </div>
    </div>`;
  }).join('');
}

function isUnitUnlocked_fn(unit) {
  const unitIndex = LESSON_UNITS.indexOf(unit);
  if (unitIndex === 0) return true;
  const prevUnit = LESSON_UNITS[unitIndex - 1];
  // Unlock if at least first lesson of prev unit is completed
  return USER.completedLessonIds.includes(prevUnit.lessons[0].id);
}

function getLessonStatus(lessonId, unit, idx, unitUnlocked) {
  if (!unitUnlocked) return 'locked';
  if (USER.completedLessonIds.includes(lessonId)) return 'completed';
  if (idx === 0) return 'active';
  const prevLesson = unit.lessons[idx - 1];
  if (USER.completedLessonIds.includes(prevLesson.id)) return 'active';
  return 'locked';
}

function getUnitGradient(color) {
  const map = {
    green: 'linear-gradient(135deg, #2d6e00, #46A302)',
    blue: 'linear-gradient(135deg, #0A4D6E, #0A91D1)',
    orange: 'linear-gradient(135deg, #7A3A00, #E57200)',
    purple: 'linear-gradient(135deg, #5A2A7A, #A560D8)',
    gold: 'linear-gradient(135deg, #7A5A00, #C9A000)',
    red: 'linear-gradient(135deg, #7A0000, #CC0000)',
  };
  return map[color] || map.green;
}

// ==================== LEARN SCREEN ====================
function renderLearn() {
  const customLessons = getCustomLessons();
  document.getElementById('learn-content').innerHTML = `
    <div class="section-header">
      <div>
        <div class="section-title">Курсы / Курстар</div>
        <div class="section-subtitle">Выберите тему для изучения</div>
      </div>
      <button class="btn btn-primary btn-sm" onclick="showScreen('creator')">+ Создать</button>
    </div>

    <div class="tab-bar">
      <button class="tab-item active" onclick="switchLearnTab(this,'main')">Основные</button>
      <button class="tab-item" onclick="switchLearnTab(this,'custom')">Мои уроки</button>
      <button class="tab-item" onclick="switchLearnTab(this,'practice')">Практика</button>
    </div>

    <div id="learn-tab-main">
      <div class="course-grid">
        ${LESSON_UNITS.map(unit => {
          const completed = unit.lessons.filter(l => USER.completedLessonIds.includes(l.id)).length;
          const pct = Math.round((completed / unit.lessons.length) * 100);
          const unlocked = isUnitUnlocked_fn(unit);
          return `
          <div class="course-card" data-color="${unit.color}" onclick="${unlocked ? `startLesson('${unit.lessons[0].id}')` : 'showToast(\"Сначала завершите предыдущий раздел!\",\"warning\")'}">
            ${!unlocked ? '<div style="position:absolute;top:12px;right:12px;font-size:1rem">🔒</div>' : ''}
            <div class="course-icon">${unit.icon}</div>
            <div class="course-title">${unit.title}</div>
            <div class="course-desc">${unit.subtitle}</div>
            <div class="course-progress-label">${completed} / ${unit.lessons.length} уроков</div>
            <div class="progress-bar" style="height:8px">
              <div class="progress-fill" style="width:${pct}%;background:${unlocked ? 'var(--primary)' : 'var(--border)'}"></div>
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>

    <div id="learn-tab-custom" style="display:none">
      ${customLessons.length === 0 ? `
      <div class="empty-state">
        <div class="empty-state-icon">📝</div>
        <div class="empty-state-title">Нет созданных уроков</div>
        <div class="empty-state-desc">Создайте свой первый урок!</div>
        <button class="btn btn-primary" style="margin-top:20px" onclick="showScreen('creator')">Создать урок</button>
      </div>` : customLessons.map(cl => `
      <div class="created-lesson-card" onclick="startCustomLesson('${cl.id}')">
        <div class="created-lesson-icon">📚</div>
        <div class="created-lesson-info">
          <div class="created-lesson-title">${cl.title}</div>
          <div class="created-lesson-meta">${cl.questions.length} упражнений · ${cl.category || 'Пользовательский'}</div>
        </div>
        <div class="created-lesson-actions">
          <button class="btn btn-ghost btn-sm" onclick="event.stopPropagation();deleteCustomLesson('${cl.id}')">🗑️</button>
          <button class="btn btn-primary btn-sm" onclick="event.stopPropagation();startCustomLesson('${cl.id}')">▶️</button>
        </div>
      </div>`).join('')}
    </div>

    <div id="learn-tab-practice" style="display:none">
      <div class="tip-box">
        <span class="tip-icon">💡</span>
        <span>Практика помогает закрепить изученное. Повторяй слова, которые вызвали трудности.</span>
      </div>
      <div style="display:flex;flex-direction:column;gap:12px">
        <button class="btn btn-primary btn-full" onclick="startPracticeSession('mistakes')">
          🔴 Практика ошибок (${USER.mistakes} ошибок)
        </button>
        <button class="btn btn-secondary btn-full" onclick="startPracticeSession('vocab')">
          📖 Словарная практика
        </button>
        <button class="btn btn-purple btn-full" onclick="startPracticeSession('random')">
          🎲 Случайные упражнения
        </button>
      </div>
    </div>
  `;
}

function switchLearnTab(btn, tab) {
  document.querySelectorAll('#screen-learn .tab-item').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('learn-tab-main').style.display = tab === 'main' ? 'block' : 'none';
  document.getElementById('learn-tab-custom').style.display = tab === 'custom' ? 'block' : 'none';
  document.getElementById('learn-tab-practice').style.display = tab === 'practice' ? 'block' : 'none';
}

// ==================== VOCABULARY SCREEN ====================
let vocabFilter = 'all';
let vocabSearch = '';

function renderVocabulary() {
  const categories = ['all', ...new Set(VOCAB_DB.map(v => v.category))];
  const filtered = VOCAB_DB.filter(v => {
    const matchCat = vocabFilter === 'all' || v.category === vocabFilter;
    const matchSearch = vocabSearch === '' ||
      v.kz.toLowerCase().includes(vocabSearch.toLowerCase()) ||
      v.ru.toLowerCase().includes(vocabSearch.toLowerCase()) ||
      v.en.toLowerCase().includes(vocabSearch.toLowerCase());
    return matchCat && matchSearch;
  });

  const catLabels = {
    all: 'Все', greetings: 'Приветствия', numbers: 'Числа', colors: 'Цвета',
    family: 'Семья', food: 'Еда', animals: 'Животные', places: 'Места',
    body: 'Тело', nature: 'Природа', verbs: 'Глаголы', time: 'Время', pronouns: 'Местоимения'
  };

  document.getElementById('vocabulary-content').innerHTML = `
    <div class="section-header">
      <div>
        <div class="section-title">Словарь / Сөздік</div>
        <div class="section-subtitle">${VOCAB_DB.length} слов в базе</div>
      </div>
      <span class="badge badge-primary">${filtered.length} слов</span>
    </div>

    <div class="vocab-search">
      <span class="vocab-search-icon">🔍</span>
      <input type="text" class="form-input" placeholder="Поиск слов..." value="${vocabSearch}"
        oninput="vocabSearch=this.value;renderVocabulary()" id="vocab-search-input">
    </div>

    <div class="vocab-tabs">
      ${categories.map(cat => `
      <button class="vocab-tab ${vocabFilter === cat ? 'active' : ''}" onclick="vocabFilter='${cat}';renderVocabulary()">
        ${catLabels[cat] || cat}
      </button>`).join('')}
    </div>

    <div class="vocab-grid">
      ${filtered.length === 0 ? '<div style="grid-column:1/-1"><div class="empty-state"><div class="empty-state-icon">🔍</div><div class="empty-state-title">Ничего не найдено</div></div></div>' :
      filtered.map(v => `
      <div class="vocab-card ${USER.completedLessonIds.length > 0 ? 'known' : ''}" onclick="showVocabDetail('${v.id}')">
        <div class="vocab-category"><span class="badge badge-primary" style="font-size:0.6rem">${catLabels[v.category] || v.category}</span></div>
        <div class="vocab-kz">${v.kz}</div>
        <div class="vocab-ru">${v.ru}</div>
        <div class="vocab-en" style="color:var(--text3)">${v.en}</div>
        <div style="font-size:0.75rem;color:var(--text3);margin-top:4px;font-style:italic">[${v.transliteration}]</div>
      </div>`).join('')}
    </div>
  `;
}

function showVocabDetail(id) {
  const v = VOCAB_DB.find(w => w.id === id);
  if (!v) return;
  const modal = document.getElementById('modal-vocab');
  document.getElementById('modal-vocab-content').innerHTML = `
    <div style="text-align:center">
      <div style="font-size:3rem;margin-bottom:20px">📖</div>
      <div style="font-size:2.5rem;font-weight:900;color:var(--primary);margin-bottom:8px">${v.kz}</div>
      <div style="font-size:1rem;color:var(--text3);margin-bottom:20px;font-style:italic">[${v.transliteration}]</div>
      <div style="font-size:1.3rem;font-weight:700;margin-bottom:6px">${v.ru}</div>
      <div style="color:var(--text3);margin-bottom:20px">${v.en}</div>
      <span class="badge badge-primary">${v.category}</span>
      <span class="badge badge-warning" style="margin-left:8px">Уровень ${v.difficulty}</span>
      <div style="margin-top:20px">
        <button class="btn btn-primary btn-sm" onclick="quickPracticeWord('${v.id}');closeModal('modal-vocab')">
          ✏️ Практиковать слово
        </button>
      </div>
    </div>
  `;
  modal.classList.add('active');
}

function quickPracticeWord(id) {
  const v = VOCAB_DB.find(w => w.id === id);
  if (!v) return;
  const fakeDef = {
    id: 'quick_' + id,
    title: 'Практика: ' + v.kz,
    icon: '📝',
    vocabIds: [id],
    exercises: 5,
    xp: 10
  };
  startLessonFromDef(fakeDef);
}

// ==================== LESSON FLOW ====================
function startLesson(lessonId) {
  let lessonDef = null;
  for (const unit of LESSON_UNITS) {
    const found = unit.lessons.find(l => l.id === lessonId);
    if (found) { lessonDef = found; break; }
  }
  if (!lessonDef) return;
  startLessonFromDef(lessonDef);
}

function startCustomLesson(id) {
  const customs = getCustomLessons();
  const cl = customs.find(c => c.id === id);
  if (!cl) return;

  const exercises = generateCustomExercises(cl);
  lessonState = {
    lessonDef: { ...cl, isCustom: true },
    exercises,
    currentIndex: 0,
    hearts: USER.hearts,
    xpEarned: 0,
    mistakes: 0,
    correctCount: 0,
    answered: false,
    matchState: { selected: null, matched: [] },
    wordBankUsed: [],
    answerWords: []
  };

  showLessonIntro(cl, exercises.length);
}

function startPracticeSession(mode) {
  let vocab = [];
  if (mode === 'vocab') vocab = randomFromArray(VOCAB_DB, 10);
  else if (mode === 'random') vocab = randomFromArray(VOCAB_DB, 8);
  else vocab = randomFromArray(VOCAB_DB, 8); // mistakes practice - random for now

  const fakeDef = {
    id: 'practice_' + mode,
    title: mode === 'mistakes' ? 'Практика ошибок' : mode === 'vocab' ? 'Словарная практика' : 'Случайные упражнения',
    icon: mode === 'mistakes' ? '🔴' : mode === 'vocab' ? '📖' : '🎲',
    vocabIds: vocab.map(v => v.id),
    exercises: 8,
    xp: 20
  };
  startLessonFromDef(fakeDef);
}

function startLessonFromDef(lessonDef) {
  const exercises = generateExercises(lessonDef);
  if (exercises.length === 0) {
    showToast('Нет упражнений для этого урока', 'warning');
    return;
  }

  lessonState = {
    lessonDef,
    exercises,
    currentIndex: 0,
    hearts: USER.hearts,
    xpEarned: 0,
    mistakes: 0,
    correctCount: 0,
    answered: false,
    matchState: { selected: null, matched: [] },
    wordBankUsed: [],
    answerWords: []
  };

  showLessonIntro(lessonDef, exercises.length);
}

function showLessonIntro(lessonDef, exerciseCount) {
  showScreen('lesson');
  const lessonScreen = document.getElementById('screen-lesson');
  lessonScreen.innerHTML = `
    <div class="lesson-header">
      <button class="lesson-close" onclick="confirmExitLesson()">✕</button>
      <div style="flex:1;text-align:center;font-weight:700;font-size:1.1rem">${lessonDef.title || lessonDef.name}</div>
      <div class="lesson-hearts">
        ${Array.from({length: 5}, (_, i) => `<span class="lesson-heart ${i >= lessonState.hearts ? 'lost' : ''}">❤️</span>`).join('')}
      </div>
    </div>
    <div class="lesson-intro">
      <div class="lesson-intro-icon">${lessonDef.icon || '📚'}</div>
      <div class="lesson-intro-title">${lessonDef.title || lessonDef.name}</div>
      <div class="lesson-intro-desc">${lessonDef.subtitle || 'Выполните все упражнения, чтобы завершить урок'}</div>
      <div class="lesson-intro-info">
        <div class="lesson-intro-stat"><span>📝</span> ${exerciseCount} упражнений</div>
        <div class="lesson-intro-stat"><span>⭐</span> До ${lessonDef.xp || 20} XP</div>
        <div class="lesson-intro-stat"><span>❤️</span> ${lessonState.hearts} жизней</div>
      </div>
      <button class="btn btn-primary btn-lg" onclick="startExercises()">Начать урок</button>
      <button class="btn btn-ghost" onclick="confirmExitLesson()">Назад</button>
    </div>
  `;
}

function startExercises() {
  lessonState.currentIndex = 0;
  renderCurrentExercise();
}

function renderCurrentExercise() {
  const { exercises, currentIndex, hearts } = lessonState;
  if (currentIndex >= exercises.length) {
    showLessonComplete();
    return;
  }

  const ex = exercises[currentIndex];
  const progress = Math.round((currentIndex / exercises.length) * 100);
  lessonState.answered = false;
  lessonState.matchState = { selected: null, matched: [] };
  lessonState.answerWords = [];
  lessonState.wordBankUsed = [];

  const lessonScreen = document.getElementById('screen-lesson');
  lessonScreen.innerHTML = `
    <div class="lesson-header">
      <button class="lesson-close" onclick="confirmExitLesson()">✕</button>
      <div class="lesson-progress-wrap">
        <div class="lesson-progress-label">
          <span>${currentIndex + 1} / ${exercises.length}</span>
          <span style="color:var(--xp-color)">⭐ ${lessonState.xpEarned} XP</span>
        </div>
        <div class="progress-bar"><div class="progress-fill" style="width:${progress}%"></div></div>
      </div>
      <div class="lesson-hearts">
        ${Array.from({length: 5}, (_, i) => `<span class="lesson-heart ${i >= hearts ? 'lost' : ''}">❤️</span>`).join('')}
      </div>
    </div>
    <div class="exercise-area" id="exercise-area">
      ${renderExercise(ex)}
    </div>
    <div class="lesson-footer">
      <div class="result-feedback" id="result-feedback"></div>
      ${ex.type === 'multiple_choice' || ex.type === 'fill_blank' ?
        '<button class="btn btn-primary btn-full" id="check-btn" onclick="checkAnswer()" disabled>Проверить</button>' :
        ex.type === 'match_pairs' ?
        '<button class="btn btn-primary btn-full" id="check-btn" onclick="checkMatchAnswer()" disabled>Проверить</button>' :
        '<button class="btn btn-primary btn-full" id="check-btn" onclick="checkAnswer()" disabled>Проверить</button>'
      }
    </div>
  `;
}

function renderExercise(ex) {
  if (ex.type === 'multiple_choice') {
    return `
      <div class="exercise-type-badge"><span class="badge badge-secondary">🎯 Выбор ответа</span></div>
      <div class="exercise-prompt">${ex.question}</div>
      ${ex.subtext ? `<div class="exercise-sub-prompt">${ex.subtext}</div>` : ''}
      <div class="choices-grid">
        ${ex.options.map((opt, i) => `
        <button class="choice-btn" onclick="selectChoice(this, '${opt.replace(/'/g,"\\'")}', '${ex.correct.replace(/'/g,"\\'")}')">${opt}</button>
        `).join('')}
      </div>
    `;
  }

  if (ex.type === 'fill_blank') {
    return `
      <div class="exercise-type-badge"><span class="badge badge-purple">✏️ Заполни пропуск</span></div>
      <div class="exercise-prompt">${ex.sentence.replace('___', '<span style="border-bottom:3px solid var(--secondary);padding:0 20px;color:var(--secondary)" id="blank-display">___</span>')}</div>
      <div class="word-bank" id="word-bank">
        ${ex.options.map((opt, i) => `
        <button class="word-chip" onclick="selectFillWord(this, '${opt.replace(/'/g,"\\'")}', '${ex.blank.replace(/'/g,"\\'")}', ${i})" data-index="${i}">${opt}</button>
        `).join('')}
      </div>
    `;
  }

  if (ex.type === 'match_pairs') {
    const kzWords = shuffle(ex.pairs.map(p => ({ text: p.kz, id: p.id, side: 'kz' })));
    const ruWords = shuffle(ex.pairs.map(p => ({ text: p.ru, id: p.id, side: 'ru' })));
    const allItems = [];
    kzWords.forEach(w => allItems.push(w));
    ruWords.forEach(w => allItems.push(w));
    const shuffled = shuffle(allItems);

    return `
      <div class="exercise-type-badge"><span class="badge badge-warning">🔗 Сопоставление</span></div>
      <div class="exercise-prompt">${ex.question}</div>
      <div class="exercise-sub-prompt">${ex.subtext}</div>
      <div class="matching-grid" id="matching-grid">
        ${shuffled.map((item, i) => `
        <button class="match-btn" data-id="${item.id}" data-side="${item.side}" data-index="${i}"
          onclick="selectMatchItem(this)">${item.text}</button>
        `).join('')}
      </div>
    `;
  }

  return `<div>Неизвестный тип упражнения</div>`;
}

// ==================== EXERCISE INTERACTIONS ====================
let selectedChoice = null;

function selectChoice(btn, value, correct) {
  if (lessonState.answered) return;
  selectedChoice = value;
  document.querySelectorAll('.choice-btn').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
  document.getElementById('check-btn').disabled = false;
}

function selectFillWord(btn, value, correct, index) {
  if (lessonState.answered) return;
  if (btn.classList.contains('used')) return;

  // Remove previously selected
  document.querySelectorAll('.word-chip.used').forEach(c => {
    c.classList.remove('used');
    c.disabled = false;
    c.style.opacity = '1';
  });

  btn.classList.add('used');
  selectedChoice = value;
  const display = document.getElementById('blank-display');
  if (display) {
    display.textContent = value;
    display.style.color = 'var(--text)';
    display.style.borderColor = 'var(--primary)';
  }
  document.getElementById('check-btn').disabled = false;
}

let matchFirst = null;

function selectMatchItem(btn) {
  if (lessonState.answered) return;
  const id = btn.dataset.id;
  const side = btn.dataset.side;

  if (btn.classList.contains('matched')) return;

  if (!matchFirst) {
    matchFirst = btn;
    btn.classList.add('selected');
    return;
  }

  if (matchFirst === btn) {
    btn.classList.remove('selected');
    matchFirst = null;
    return;
  }

  const firstId = matchFirst.dataset.id;
  const firstSide = matchFirst.dataset.side;

  // Can only match kz with ru
  if (firstSide === side) {
    matchFirst.classList.remove('selected');
    matchFirst = btn;
    btn.classList.add('selected');
    return;
  }

  if (firstId === id) {
    // Correct match!
    matchFirst.classList.remove('selected');
    matchFirst.classList.add('matched');
    btn.classList.add('matched');
    matchFirst.disabled = true;
    btn.disabled = true;
    lessonState.matchState.matched.push(id);
    matchFirst = null;

    // Check if all matched
    const totalPairs = document.querySelectorAll('.match-btn[data-side="kz"]').length;
    if (lessonState.matchState.matched.length >= totalPairs) {
      document.getElementById('check-btn').disabled = false;
    }
  } else {
    // Wrong match
    matchFirst.classList.remove('selected');
    btn.classList.add('wrong');
    matchFirst.classList.add('wrong');
    const firstRef = matchFirst;
    setTimeout(() => {
      btn.classList.remove('wrong');
      firstRef.classList.remove('wrong');
    }, 600);
    matchFirst = null;
  }
}

function checkAnswer() {
  if (lessonState.answered) {
    nextExercise();
    return;
  }

  const ex = lessonState.exercises[lessonState.currentIndex];
  let isCorrect = false;

  if (ex.type === 'multiple_choice') {
    isCorrect = selectedChoice === ex.correct;
  } else if (ex.type === 'fill_blank') {
    isCorrect = selectedChoice === ex.blank;
  }

  lessonState.answered = true;
  selectedChoice = null;

  // Highlight answers
  document.querySelectorAll('.choice-btn, .word-chip').forEach(btn => {
    btn.disabled = true;
  });

  if (ex.type === 'multiple_choice') {
    document.querySelectorAll('.choice-btn').forEach(btn => {
      if (btn.textContent.trim() === ex.correct) btn.classList.add('correct');
      else if (btn.classList.contains('selected')) btn.classList.add('incorrect');
    });
  }

  applyResult(isCorrect, ex.correct || ex.blank);
}

function checkMatchAnswer() {
  if (lessonState.answered) {
    nextExercise();
    return;
  }

  lessonState.answered = true;
  const ex = lessonState.exercises[lessonState.currentIndex];
  const totalPairs = ex.pairs.length;
  const matched = lessonState.matchState.matched.length;
  const isCorrect = matched === totalPairs;

  applyResult(isCorrect, null, matched + '/' + totalPairs + ' пар');
}

function applyResult(isCorrect, correctAnswer, extra = null) {
  const feedbackEl = document.getElementById('result-feedback');
  const checkBtn = document.getElementById('check-btn');

  if (isCorrect) {
    const xpGain = 10;
    lessonState.xpEarned += xpGain;
    lessonState.correctCount++;

    feedbackEl.className = 'result-feedback correct-fb show';
    feedbackEl.innerHTML = `
      <span class="fb-icon">✅</span>
      <div>
        <div class="fb-title" style="color:var(--primary)">Правильно! +${xpGain} XP</div>
        ${extra ? `<div class="fb-correct">${extra}</div>` : ''}
      </div>
    `;

    if (USER.settings.sound) playSound('correct');
    showXPPopup(xpGain);
  } else {
    lessonState.mistakes++;
    lessonState.hearts--;

    feedbackEl.className = 'result-feedback incorrect-fb show';
    feedbackEl.innerHTML = `
      <span class="fb-icon">❌</span>
      <div>
        <div class="fb-title" style="color:var(--danger)">Неправильно!</div>
        ${correctAnswer ? `<div class="fb-correct">Правильный ответ: <strong>${correctAnswer}</strong></div>` : ''}
        ${extra ? `<div class="fb-correct">${extra}</div>` : ''}
      </div>
    `;

    if (USER.settings.sound) playSound('incorrect');

    // Update hearts display
    const heartsEl = document.querySelector('.lesson-hearts');
    if (heartsEl) {
      heartsEl.innerHTML = Array.from({length: 5}, (_, i) =>
        `<span class="lesson-heart ${i >= lessonState.hearts ? 'lost' : ''}">❤️</span>`
      ).join('');
    }

    if (lessonState.hearts <= 0) {
      setTimeout(() => showLessonFailed(), 1500);
      return;
    }
  }

  checkBtn.textContent = 'Далее →';
  checkBtn.disabled = false;
  checkBtn.onclick = nextExercise;
}

function nextExercise() {
  lessonState.currentIndex++;
  renderCurrentExercise();
}

function showLessonFailed() {
  const screen = document.getElementById('screen-lesson');
  screen.innerHTML = `
    <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;text-align:center;padding:40px">
      <div style="font-size:5rem;margin-bottom:20px">💔</div>
      <div style="font-size:1.8rem;font-weight:900;color:var(--danger);margin-bottom:8px">Жизни закончились</div>
      <div style="color:var(--text3);margin-bottom:32px">Не сдавайся! Попробуй снова.</div>
      <div style="display:flex;flex-direction:column;gap:12px;width:100%;max-width:300px">
        <button class="btn btn-primary" onclick="startLessonFromDef(lessonState.lessonDef)">🔄 Попробовать снова</button>
        <button class="btn btn-ghost" onclick="showScreen('home')">🏠 На главную</button>
      </div>
    </div>
  `;
}

function showLessonComplete() {
  const { lessonDef, xpEarned, mistakes, correctCount, exercises } = lessonState;
  const accuracy = exercises.length > 0 ? Math.round((correctCount / exercises.length) * 100) : 0;
  const isPerfect = mistakes === 0;
  const stars = isPerfect ? 3 : mistakes <= 2 ? 2 : 1;

  // Award XP
  addXP(xpEarned);
  USER.lessonsCompleted++;
  USER.totalExercises += exercises.length;
  USER.correctExercises += correctCount;
  USER.mistakes += mistakes;

  // Mark as completed
  if (lessonDef && lessonDef.id && !USER.completedLessonIds.includes(lessonDef.id)) {
    USER.completedLessonIds.push(lessonDef.id);
  }

  // Save stars
  if (lessonDef && lessonDef.id) {
    USER.lessonStars[lessonDef.id] = Math.max(USER.lessonStars[lessonDef.id] || 0, stars);
  }

  if (isPerfect) {
    USER._lastPerfect = true;
  }

  saveUser();
  checkAchievements();

  const screen = document.getElementById('screen-lesson');
  screen.innerHTML = `
    <div class="lesson-complete fade-in">
      <div class="complete-icon">${isPerfect ? '🏆' : '🎉'}</div>
      <div class="complete-title">${isPerfect ? 'Идеально!' : 'Урок завершён!'}</div>
      <div class="complete-subtitle">
        ${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}
        ${isPerfect ? ' · Без ошибок!' : ''}
      </div>

      <div class="complete-stats">
        <div class="complete-stat">
          <div class="c-stat-icon">⭐</div>
          <div class="c-stat-val" style="color:var(--xp-color)">+${xpEarned}</div>
          <div class="c-stat-lbl">XP</div>
        </div>
        <div class="complete-stat">
          <div class="c-stat-icon">✅</div>
          <div class="c-stat-val" style="color:var(--primary)">${correctCount}</div>
          <div class="c-stat-lbl">Верно</div>
        </div>
        <div class="complete-stat">
          <div class="c-stat-icon">🎯</div>
          <div class="c-stat-val" style="color:var(--secondary)">${accuracy}%</div>
          <div class="c-stat-lbl">Точность</div>
        </div>
      </div>

      <div style="width:100%;max-width:400px;background:var(--card);border:2px solid var(--border);border-radius:var(--radius);padding:16px;margin-bottom:24px">
        <div style="display:flex;justify-content:space-between;font-size:0.85rem;color:var(--text3);margin-bottom:8px;font-weight:700">
          <span>Прогресс XP</span>
          <span style="color:var(--xp-color)">${USER.xp} XP</span>
        </div>
        <div class="progress-bar"><div class="progress-fill xp-fill" style="width:${Math.min(100, Math.round((getXPInCurrentLevel()/getXPToNextLevel())*100))}%"></div></div>
        <div style="font-size:0.75rem;color:var(--text3);margin-top:6px">Уровень ${USER.level} · ${getCurrentLevel().nameRu}</div>
      </div>

      <div style="display:flex;flex-direction:column;gap:12px;width:100%;max-width:400px">
        ${lessonDef && !lessonDef.isCustom ? `<button class="btn btn-primary btn-full" onclick="showScreen('home')">🏠 На главную</button>` : ''}
        <button class="btn btn-secondary btn-full" onclick="startLessonFromDef(lessonState.lessonDef)">🔄 Повторить урок</button>
        <button class="btn btn-ghost btn-full" onclick="showScreen('learn')">📚 Все курсы</button>
      </div>
    </div>
  `;

  if (USER.settings.sound) playSound('complete');
}

function confirmExitLesson() {
  if (window.confirm('Выйти из урока? Прогресс будет потерян.')) {
    showScreen('home');
  }
}

// ==================== PROFILE SCREEN ====================
function renderProfile() {
  const lvl = getCurrentLevel();
  const next = getNextLevel();
  const xpInLevel = getXPInCurrentLevel();
  const xpNeeded = getXPToNextLevel();
  const levelPct = xpNeeded > 0 ? Math.min(100, Math.round((xpInLevel / xpNeeded) * 100)) : 100;
  const accuracy = USER.totalExercises > 0 ? Math.round((USER.correctExercises / USER.totalExercises) * 100) : 0;
  const joinDate = new Date(USER.joinedDate).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });

  document.getElementById('profile-content').innerHTML = `
    <div class="profile-header-card fade-in">
      <div class="profile-avatar-large">${USER.avatar}</div>
      <div style="flex:1">
        <div class="profile-name">${USER.name}</div>
        <div class="profile-level">Уровень ${lvl.level} · ${lvl.nameRu}</div>
        <div class="profile-joined">📅 С нами с ${joinDate}</div>
      </div>
      <button class="btn btn-ghost btn-sm" onclick="openEditProfile()">✏️</button>
    </div>

    <div class="level-display fade-in">
      <div class="level-row">
        <div class="xp-ring-container">
          <svg class="xp-ring-svg" width="90" height="90" viewBox="0 0 90 90">
            <circle class="xp-ring-bg" cx="45" cy="45" r="38"/>
            <circle class="xp-ring-fill" cx="45" cy="45" r="38"
              stroke-dasharray="${2 * Math.PI * 38}"
              stroke-dashoffset="${2 * Math.PI * 38 * (1 - levelPct/100)}"/>
          </svg>
          <div class="xp-ring-text">
            <span class="xp-ring-level">${lvl.level}</span>
            <span class="xp-ring-label">LEVEL</span>
          </div>
        </div>
        <div>
          <div class="level-name">${lvl.name}</div>
          <div class="level-xp">${lvl.nameRu}</div>
          <div class="xp-badge" style="margin-top:8px">⭐ ${USER.xp} XP</div>
        </div>
      </div>
      ${next ? `
      <div class="progress-bar"><div class="progress-fill xp-fill" style="width:${levelPct}%"></div></div>
      <div style="font-size:0.75rem;color:var(--text3);margin-top:6px">${xpInLevel} / ${xpNeeded} XP до уровня ${next.level}: ${next.nameRu}</div>
      ` : '<div style="color:var(--primary);text-align:center;font-weight:700;padding:8px">🏆 Максимальный уровень!</div>'}
    </div>

    <div class="stats-overview fade-in">
      <div class="stat-overview-card">
        <div class="stat-overview-val" style="color:var(--streak-color)">${USER.streak}</div>
        <div class="stat-overview-lbl">🔥 Текущая серия</div>
      </div>
      <div class="stat-overview-card">
        <div class="stat-overview-val" style="color:var(--streak-color)">${USER.longestStreak}</div>
        <div class="stat-overview-lbl">⚡ Лучшая серия</div>
      </div>
      <div class="stat-overview-card">
        <div class="stat-overview-val" style="color:var(--secondary)">${USER.lessonsCompleted}</div>
        <div class="stat-overview-lbl">📚 Уроков завершено</div>
      </div>
      <div class="stat-overview-card">
        <div class="stat-overview-val" style="color:var(--primary)">${accuracy}%</div>
        <div class="stat-overview-lbl">🎯 Точность</div>
      </div>
    </div>

    <div class="section-header fade-in">
      <div class="section-title">🏆 Достижения</div>
      <span class="badge badge-gold">${USER.unlockedAchievements.length} / ${ACHIEVEMENTS_DEF.length}</span>
    </div>
    <div class="achievements-grid fade-in" style="margin-bottom:24px">
      ${ACHIEVEMENTS_DEF.map(ach => {
        const unlocked = USER.unlockedAchievements.includes(ach.id);
        return `
        <div class="achievement-card ${unlocked ? 'unlocked' : 'locked'}" title="${ach.desc}">
          <div class="achievement-icon">${ach.icon}</div>
          <div class="achievement-name">${ach.name}</div>
          <div class="achievement-desc">${ach.desc}</div>
          ${unlocked ? '<div style="color:var(--gold);font-size:0.7rem;margin-top:4px">✅ Получено</div>' : ''}
        </div>`;
      }).join('')}
    </div>

    <div class="divider"></div>
    <button class="btn btn-ghost btn-full" onclick="openSettings()" style="margin-bottom:12px">⚙️ Настройки</button>
    <button class="btn btn-danger btn-full" onclick="resetProgress()">🗑️ Сбросить прогресс</button>
  `;
}

function openEditProfile() {
  document.getElementById('modal-edit-name').value = USER.name;
  document.getElementById('modal-avatar-display').textContent = USER.avatar;
  document.getElementById('modal-edit-profile').classList.add('active');
}

function saveProfile() {
  const name = document.getElementById('modal-edit-name').value.trim();
  if (name) USER.name = name;
  USER.avatar = document.getElementById('modal-avatar-display').textContent;
  saveUser();
  closeModal('modal-edit-profile');
  renderProfile();
  updateNavStats();
  showToast('Профиль обновлён!', 'success');
}

const AVATARS = ['🦅', '🐺', '🦁', '🐯', '🦊', '🐻', '🦝', '🦄', '🐉', '🦋', '🌟', '⚡', '🔥', '🌊', '🏔️', '🎯'];

function selectAvatar(avatar) {
  document.getElementById('modal-avatar-display').textContent = avatar;
  document.querySelectorAll('.avatar-option').forEach(b => b.classList.remove('selected'));
  event.target.classList.add('selected');
}

function openSettings() {
  document.getElementById('modal-settings').classList.add('active');
  renderSettings();
}

function renderSettings() {
  const s = USER.settings;
  document.getElementById('settings-content').innerHTML = `
    <div class="settings-item" onclick="toggleSetting('sound')">
      <div>
        <div class="settings-item-label">🔊 Звуки</div>
        <div class="settings-item-desc">Звуковые эффекты в уроках</div>
      </div>
      <button class="toggle ${s.sound ? 'on' : ''}" id="toggle-sound"></button>
    </div>
    <div class="settings-item" onclick="toggleSetting('notifications')">
      <div>
        <div class="settings-item-label">🔔 Уведомления</div>
        <div class="settings-item-desc">Напоминания об уроках</div>
      </div>
      <button class="toggle ${s.notifications ? 'on' : ''}" id="toggle-notifications"></button>
    </div>
    <div class="form-group" style="margin-top:16px">
      <label class="form-label">Ежедневная цель XP</label>
      <select class="form-select" onchange="USER.dailyGoal=parseInt(this.value);saveUser()">
        ${[25, 50, 100, 150, 200].map(g => `<option value="${g}" ${USER.dailyGoal===g?'selected':''}>${g} XP</option>`).join('')}
      </select>
    </div>
  `;
}

function toggleSetting(key) {
  USER.settings[key] = !USER.settings[key];
  saveUser();
  renderSettings();
}

function resetProgress() {
  if (window.confirm('Вы уверены? Весь прогресс будет удалён!')) {
    USER = getDefaultUser();
    DB.set('user', USER);
    showToast('Прогресс сброшен', 'info');
    showScreen('home');
  }
}

// ==================== LEADERBOARD SCREEN ====================
function renderLeaderboard() {
  // Build list with user
  const list = [...LEADERBOARD_DATA];
  // Find user position
  const userEntry = { name: USER.name, avatar: USER.avatar, xp: USER.xp, country: '🇰🇿', isMe: true };
  list.push(userEntry);
  list.sort((a, b) => b.xp - a.xp);

  const rankIcons = { 1: '🥇', 2: '🥈', 3: '🥉' };
  const rankClasses = { 1: 'gold', 2: 'silver', 3: 'bronze' };

  document.getElementById('leaderboard-content').innerHTML = `
    <div class="section-header">
      <div>
        <div class="section-title">Таблица лидеров</div>
        <div class="section-subtitle">Еженедельный рейтинг обучающихся</div>
      </div>
      <span class="badge badge-warning">📅 Неделя</span>
    </div>

    <div class="tip-box fade-in">
      <span class="tip-icon">💡</span>
      <span>Зарабатывай больше XP, выполняя уроки каждый день, чтобы подняться в рейтинге!</span>
    </div>

    <div class="leaderboard-list fade-in">
      ${list.slice(0, 10).map((item, idx) => {
        const rank = idx + 1;
        return `
        <div class="leaderboard-item ${item.isMe ? 'me' : ''}">
          <div class="lb-rank ${rankClasses[rank] || ''}">${rankIcons[rank] || rank}</div>
          <div class="lb-avatar">${item.avatar}</div>
          <div style="flex:1">
            <div class="lb-name">${item.name} ${item.isMe ? '<span class="badge badge-primary" style="font-size:0.65rem">Вы</span>' : ''}</div>
            <div class="lb-country">${item.country}</div>
          </div>
          <div class="lb-xp">⭐ ${item.xp.toLocaleString()}</div>
        </div>`;
      }).join('')}
    </div>
  `;
}

// ==================== STATISTICS SCREEN ====================
function renderStatistics() {
  const accuracy = USER.totalExercises > 0 ? Math.round((USER.correctExercises / USER.totalExercises) * 100) : 0;

  // Build calendar
  const today = new Date();
  const calDays = [];
  for (let i = 27; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 86400000);
    const ds = d.toDateString();
    const active = USER.streakDates.includes(ds);
    const isToday = ds === today.toDateString();
    calDays.push({ ds, active, isToday, num: d.getDate() });
  }

  document.getElementById('statistics-content').innerHTML = `
    <div class="section-header fade-in">
      <div>
        <div class="section-title">Статистика обучения</div>
        <div class="section-subtitle">Твой прогресс в изучении казахского</div>
      </div>
    </div>

    <div class="stats-overview fade-in">
      <div class="stat-overview-card">
        <div class="stat-overview-val" style="color:var(--xp-color)">${USER.xp}</div>
        <div class="stat-overview-lbl">⭐ Всего XP</div>
      </div>
      <div class="stat-overview-card">
        <div class="stat-overview-val" style="color:var(--secondary)">${USER.lessonsCompleted}</div>
        <div class="stat-overview-lbl">📚 Уроков завершено</div>
      </div>
      <div class="stat-overview-card">
        <div class="stat-overview-val" style="color:var(--primary)">${accuracy}%</div>
        <div class="stat-overview-lbl">🎯 Точность</div>
      </div>
      <div class="stat-overview-card">
        <div class="stat-overview-val" style="color:var(--streak-color)">${USER.longestStreak}</div>
        <div class="stat-overview-lbl">🔥 Лучшая серия</div>
      </div>
    </div>

    <div class="streak-calendar fade-in">
      <div class="section-header" style="margin-bottom:8px">
        <div class="section-title">🔥 Серия активности</div>
        <span class="badge badge-warning">${USER.streak} дней</span>
      </div>
      <div style="font-size:0.8rem;color:var(--text3);margin-bottom:8px">Последние 28 дней</div>
      <div class="calendar-grid">
        ${calDays.map(d => `
        <div class="cal-day ${d.isToday ? 'today' : d.active ? 'active' : 'empty'}" title="${d.ds}">
          ${d.num}
        </div>`).join('')}
      </div>
    </div>

    <div class="card fade-in" style="margin-bottom:20px">
      <div class="section-title" style="margin-bottom:16px">📊 Детальная статистика</div>
      ${[
        ['Всего упражнений', USER.totalExercises, '📝'],
        ['Правильных ответов', USER.correctExercises, '✅'],
        ['Ошибок', USER.mistakes, '❌'],
        ['Уроков завершено', USER.lessonsCompleted, '📚'],
        ['Текущая серия', USER.streak + ' дней', '🔥'],
        ['Лучшая серия', USER.longestStreak + ' дней', '⚡'],
        ['Уровень', USER.level, '🏅'],
        ['Достижений', USER.unlockedAchievements.length + ' / ' + ACHIEVEMENTS_DEF.length, '🏆'],
      ].map(([label, val, icon]) => `
      <div style="display:flex;justify-content:space-between;align-items:center;padding:12px 0;border-bottom:1px solid var(--border)">
        <span style="color:var(--text3)">${icon} ${label}</span>
        <span style="font-weight:800">${val}</span>
      </div>`).join('')}
    </div>

    <div class="card fade-in">
      <div class="section-title" style="margin-bottom:16px">🌐 Прогресс по темам</div>
      ${LESSON_UNITS.map(unit => {
        const completed = unit.lessons.filter(l => USER.completedLessonIds.includes(l.id)).length;
        const pct = unit.lessons.length > 0 ? Math.round((completed / unit.lessons.length) * 100) : 0;
        return `
        <div style="margin-bottom:12px">
          <div style="display:flex;justify-content:space-between;font-size:0.85rem;margin-bottom:4px">
            <span>${unit.icon} ${unit.title}</span>
            <span style="color:var(--text3)">${completed}/${unit.lessons.length}</span>
          </div>
          <div class="progress-bar" style="height:8px">
            <div class="progress-fill" style="width:${pct}%;background:${pct===100?'var(--primary)':'var(--secondary)'}"></div>
          </div>
        </div>`;
      }).join('')}
    </div>
  `;
}

// ==================== LESSON CREATOR SCREEN ====================
let creatorQuestions = [];

function renderCreator() {
  creatorQuestions = [];
  document.getElementById('creator-content').innerHTML = `
    <div class="section-header">
      <div>
        <div class="section-title">Создать урок</div>
        <div class="section-subtitle">Создайте свой собственный урок</div>
      </div>
    </div>

    <div class="creator-form fade-in">
      <div class="form-group">
        <label class="form-label">Название урока</label>
        <input type="text" class="form-input" id="creator-title" placeholder="Например: Мои любимые слова">
      </div>
      <div class="form-group">
        <label class="form-label">Категория</label>
        <select class="form-select" id="creator-category">
          <option value="custom">Пользовательский</option>
          <option value="greetings">Приветствия</option>
          <option value="numbers">Числа</option>
          <option value="food">Еда</option>
          <option value="family">Семья</option>
          <option value="animals">Животные</option>
        </select>
      </div>
    </div>

    <div class="section-header">
      <div class="section-title">Упражнения</div>
      <button class="btn btn-secondary btn-sm" onclick="addCreatorQuestion()">+ Добавить</button>
    </div>

    <div id="creator-questions-list"></div>

    <div id="creator-empty" style="text-align:center;padding:40px;color:var(--text3)">
      <div style="font-size:3rem;margin-bottom:12px">📝</div>
      <div style="font-weight:700">Добавьте упражнения</div>
      <div style="font-size:0.85rem">Нажмите "+ Добавить" для создания вопроса</div>
    </div>

    <div style="margin-top:20px;display:flex;gap:12px">
      <button class="btn btn-ghost" style="flex:1" onclick="showScreen('learn')">Отмена</button>
      <button class="btn btn-primary" style="flex:2" onclick="saveCreatedLesson()">💾 Сохранить урок</button>
    </div>
  `;
}

function addCreatorQuestion() {
  const id = 'q_' + Date.now();
  creatorQuestions.push({
    id, type: 'multiple_choice', question: '', correctAnswer: '', wrongAnswers: ['', '', '']
  });

  const emptyEl = document.getElementById('creator-empty');
  if (emptyEl) emptyEl.style.display = 'none';

  const list = document.getElementById('creator-questions-list');
  const idx = creatorQuestions.length - 1;
  const div = document.createElement('div');
  div.className = 'exercise-builder fade-in';
  div.id = 'q-builder-' + id;
  div.innerHTML = `
    <div class="exercise-builder-header">
      <div style="display:flex;align-items:center;gap:8px">
        <div class="exercise-num">${idx + 1}</div>
        <select class="form-select" style="width:auto;padding:6px 12px;font-size:0.85rem"
          onchange="updateQuestionType('${id}', this.value)">
          <option value="multiple_choice">Выбор ответа</option>
          <option value="fill_blank">Заполнить пропуск</option>
        </select>
      </div>
      <button class="btn btn-danger btn-sm" onclick="removeCreatorQuestion('${id}')">✕</button>
    </div>
    <div class="form-group">
      <label class="form-label">Вопрос / Казахское слово</label>
      <input type="text" class="form-input" placeholder="Например: Переведите: Сәлем" 
        oninput="updateQuestionField('${id}','question',this.value)">
    </div>
    <div class="form-group">
      <label class="form-label">Правильный ответ</label>
      <input type="text" class="form-input" placeholder="Правильный перевод" 
        oninput="updateQuestionField('${id}','correctAnswer',this.value)">
    </div>
    <div class="form-group">
      <label class="form-label">Неправильные варианты (3 штуки)</label>
      ${[0,1,2].map(i => `
      <input type="text" class="form-input" style="margin-bottom:6px" placeholder="Неверный вариант ${i+1}"
        oninput="updateWrongAnswer('${id}',${i},this.value)">`).join('')}
    </div>
  `;
  list.appendChild(div);
}

function updateQuestionType(id, type) {
  const q = creatorQuestions.find(q => q.id === id);
  if (q) q.type = type;
}

function updateQuestionField(id, field, value) {
  const q = creatorQuestions.find(q => q.id === id);
  if (q) q[field] = value;
}

function updateWrongAnswer(id, idx, value) {
  const q = creatorQuestions.find(q => q.id === id);
  if (q) q.wrongAnswers[idx] = value;
}

function removeCreatorQuestion(id) {
  const idx = creatorQuestions.findIndex(q => q.id === id);
  if (idx > -1) creatorQuestions.splice(idx, 1);
  const el = document.getElementById('q-builder-' + id);
  if (el) el.remove();
  if (creatorQuestions.length === 0) {
    const emptyEl = document.getElementById('creator-empty');
    if (emptyEl) emptyEl.style.display = 'block';
  }
}

function saveCreatedLesson() {
  const title = document.getElementById('creator-title').value.trim();
  const category = document.getElementById('creator-category').value;

  if (!title) { showToast('Введите название урока', 'warning'); return; }
  if (creatorQuestions.length === 0) { showToast('Добавьте хотя бы одно упражнение', 'warning'); return; }

  const valid = creatorQuestions.filter(q => q.question && q.correctAnswer && q.wrongAnswers.filter(Boolean).length >= 1);
  if (valid.length === 0) { showToast('Заполните вопросы и ответы', 'warning'); return; }

  const lesson = {
    id: 'cl_' + Date.now(),
    title, category,
    icon: '📝',
    questions: valid,
    createdAt: new Date().toISOString()
  };

  const customs = getCustomLessons();
  customs.push(lesson);
  saveCustomLessons(customs);

  showToast('Урок сохранён!', 'success', '📚');
  showScreen('learn');
}

function deleteCustomLesson(id) {
  if (!window.confirm('Удалить этот урок?')) return;
  const customs = getCustomLessons().filter(c => c.id !== id);
  saveCustomLessons(customs);
  renderLearn();
  showToast('Урок удалён', 'info');
}

// ==================== ONBOARDING ====================
function renderWelcome() {
  document.getElementById('screen-welcome').innerHTML = `
    <div style="max-width:420px;width:100%;display:flex;flex-direction:column;align-items:center">
      <div class="welcome-logo">kaz<span>DUO</span></div>
      <div class="welcome-tagline">Учи казахский каждый день</div>

      <div class="welcome-illustration">🦅</div>

      <div class="welcome-features">
        <div class="welcome-feature">
          <div class="welcome-feature-icon">📚</div>
          <span>Интерактивные уроки казахского</span>
        </div>
        <div class="welcome-feature">
          <div class="welcome-feature-icon">🔥</div>
          <span>Серии и ежедневные цели</span>
        </div>
        <div class="welcome-feature">
          <div class="welcome-feature-icon">🏆</div>
          <span>Достижения и таблица лидеров</span>
        </div>
        <div class="welcome-feature">
          <div class="welcome-feature-icon">🎯</div>
          <span>Игровые упражнения</span>
        </div>
      </div>

      <button class="btn btn-primary btn-lg btn-full" onclick="showOnboarding()">Начать учиться</button>
      <button class="btn btn-ghost" style="margin-top:12px;width:100%" onclick="skipOnboarding()">У меня уже есть аккаунт</button>
    </div>
  `;
}

function showOnboarding() {
  document.getElementById('modal-onboarding').classList.add('active');
}

function skipOnboarding() {
  showScreen('home');
}

function completeOnboarding() {
  const nameEl = document.getElementById('onboarding-name');
  const goalEl = document.getElementById('onboarding-goal');
  const name = nameEl ? nameEl.value.trim() : '';
  const goal = goalEl ? parseInt(goalEl.value) : 50;

  if (name) USER.name = name;
  USER.dailyGoal = goal || 50;
  USER.joinedDate = new Date().toISOString();
  saveUser();

  closeModal('modal-onboarding');
  updateNavStats();
  showScreen('home');
  showToast(`Добро пожаловать, ${USER.name}! Сәлем! 🎉`, 'success');
}

// ==================== SOUND EFFECTS (via Web Audio API) ====================
let audioCtx = null;

function getAudioCtx() {
  if (!audioCtx) {
    try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch {}
  }
  return audioCtx;
}

function playSound(type) {
  if (!USER.settings.sound) return;
  const ctx = getAudioCtx();
  if (!ctx) return;

  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'correct') {
      osc.frequency.setValueAtTime(520, ctx.currentTime);
      osc.frequency.setValueAtTime(660, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.3);
    } else if (type === 'incorrect') {
      osc.frequency.setValueAtTime(300, ctx.currentTime);
      osc.frequency.setValueAtTime(220, ctx.currentTime + 0.1);
      osc.type = 'sawtooth';
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.3);
    } else if (type === 'complete') {
      [440, 550, 660, 880].forEach((freq, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.connect(g);
        g.connect(ctx.destination);
        o.frequency.value = freq;
        g.gain.setValueAtTime(0.12, ctx.currentTime + i * 0.1);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.1 + 0.4);
        o.start(ctx.currentTime + i * 0.1);
        o.stop(ctx.currentTime + i * 0.1 + 0.4);
      });
    }
  } catch {}
}

// ==================== MODAL HELPERS ====================
function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('active');
}

// ==================== DAILY RESET ====================
function checkDailyReset() {
  const today = new Date().toDateString();
  if (USER.lastActiveDate !== today) {
    USER.dailyXpToday = 0;
    saveUser();
  }
}

// ==================== APP INIT ====================
function initApp() {
  checkDailyReset();
  updateNavStats();

  // Bottom nav events
  document.querySelectorAll('.bottom-nav-item').forEach(btn => {
    btn.addEventListener('click', () => {
      const screen = btn.dataset.screen;
      if (screen) showScreen(screen);
    });
  });

  // Nav logo click
  document.getElementById('nav-logo')?.addEventListener('click', () => showScreen('home'));

  // Close modals on overlay click
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.classList.remove('active');
    });
  });

  // Check if first time
  const isFirstTime = !DB.get('hasVisited', false);
  if (isFirstTime) {
    DB.set('hasVisited', true);
    renderWelcome();
    showScreen('welcome');
  } else {
    showScreen('home');
  }
}

// Start the app
window.addEventListener('DOMContentLoaded', initApp);
