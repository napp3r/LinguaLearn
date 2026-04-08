import { Injectable } from '@angular/core';

export interface Word {
  english: string;
  russian: string;
  example: string;
}

export interface Exercise {
  type: 'multiple_choice' | 'fill_blank' | 'translate';
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
}

export interface Lesson {
  id: string;
  title: string;
  titleRu: string;
  level: string;
  topic: string;
  description: string;
  words: Word[];
  exercises: Exercise[];
  xpReward: number;
}

@Injectable({ providedIn: 'root' })
export class DataService {
  private lessons: Lesson[] = [
    {
      id: '1',
      title: 'Greetings & Introductions',
      titleRu: 'Приветствия и знакомство',
      level: 'A1',
      topic: 'Social',
      description: 'Learn basic greetings and how to introduce yourself',
      xpReward: 20,
      words: [
        { english: 'Hello', russian: 'Привет', example: 'Hello! How are you?' },
        { english: 'Goodbye', russian: 'До свидания', example: 'Goodbye, see you tomorrow!' },
        { english: 'Please', russian: 'Пожалуйста', example: 'Please sit down.' },
        { english: 'Thank you', russian: 'Спасибо', example: 'Thank you for your help.' },
        { english: 'My name is', russian: 'Меня зовут', example: 'My name is Alex.' },
      ],
      exercises: [
        {
          type: 'multiple_choice',
          question: 'How do you say "Привет" in English?',
          options: ['Goodbye', 'Hello', 'Please', 'Sorry'],
          correctAnswer: 'Hello',
          explanation: '"Hello" means "Привет" — a common greeting.',
        },
        {
          type: 'multiple_choice',
          question: 'What does "Thank you" mean?',
          options: ['Пожалуйста', 'Извините', 'Спасибо', 'Привет'],
          correctAnswer: 'Спасибо',
          explanation: '"Thank you" translates to "Спасибо".',
        },
        {
          type: 'fill_blank',
          question: 'My ___ is Alex. (name/game/fame)',
          correctAnswer: 'name',
          explanation: '"My name is..." — стандартная фраза для представления.',
        },
        {
          type: 'translate',
          question: 'Translate: "Пожалуйста, садитесь."',
          correctAnswer: 'Please sit down',
          explanation: '"Please" = "Пожалуйста", "sit down" = "садитесь".',
        },
        {
          type: 'multiple_choice',
          question: 'Which phrase is used to say goodbye?',
          options: ['Hello', 'Thank you', 'Goodbye', 'Please'],
          correctAnswer: 'Goodbye',
          explanation: '"Goodbye" means "До свидания".',
        },
      ],
    },
    {
      id: '2',
      title: 'At the Restaurant',
      titleRu: 'В ресторане',
      level: 'A1',
      topic: 'Food',
      description: 'Order food and drinks at a restaurant',
      xpReward: 25,
      words: [
        { english: 'Menu', russian: 'Меню', example: 'Can I see the menu, please?' },
        { english: 'Water', russian: 'Вода', example: 'A glass of water, please.' },
        { english: 'Bill', russian: 'Счёт', example: 'Can I have the bill?' },
        { english: 'Delicious', russian: 'Вкусный', example: 'This food is delicious!' },
        { english: 'Order', russian: 'Заказ', example: 'I would like to order.' },
      ],
      exercises: [
        {
          type: 'multiple_choice',
          question: 'How do you ask for the menu?',
          options: ['Give me food', 'Can I see the menu?', 'I want eat', 'Where is food?'],
          correctAnswer: 'Can I see the menu?',
          explanation: 'Polite way to ask for the menu is "Can I see the menu, please?"',
        },
        {
          type: 'fill_blank',
          question: 'Can I have the ___, please? (bill/ball/bell)',
          correctAnswer: 'bill',
          explanation: '"Bill" (счёт) — то, что вы просите в конце обеда.',
        },
        {
          type: 'translate',
          question: 'Translate: "Стакан воды, пожалуйста."',
          correctAnswer: 'A glass of water, please',
          explanation: '"A glass of water" = "Стакан воды".',
        },
        {
          type: 'multiple_choice',
          question: 'What does "delicious" mean?',
          options: ['Дорогой', 'Вкусный', 'Большой', 'Горячий'],
          correctAnswer: 'Вкусный',
          explanation: '"Delicious" = "Вкусный".',
        },
        {
          type: 'multiple_choice',
          question: '"I would like to ___" — how do you complete this phrase to place an order?',
          options: ['order', 'menu', 'bill', 'eat food now'],
          correctAnswer: 'order',
          explanation: '"I would like to order" is the polite way to start ordering.',
        },
      ],
    },
    {
      id: '3',
      title: 'Present Simple Tense',
      titleRu: 'Настоящее простое время',
      level: 'A2',
      topic: 'Grammar',
      description: 'Learn to talk about habits and routines',
      xpReward: 30,
      words: [
        { english: 'Always', russian: 'Всегда', example: 'I always wake up early.' },
        { english: 'Usually', russian: 'Обычно', example: 'She usually takes the bus.' },
        { english: 'Sometimes', russian: 'Иногда', example: 'We sometimes eat out.' },
        { english: 'Never', russian: 'Никогда', example: 'He never drinks coffee.' },
        { english: 'Often', russian: 'Часто', example: 'They often play football.' },
      ],
      exercises: [
        {
          type: 'multiple_choice',
          question: 'She ___ to school every day.',
          options: ['go', 'goes', 'going', 'gone'],
          correctAnswer: 'goes',
          explanation: 'В Present Simple для he/she/it добавляется -s/-es к глаголу.',
        },
        {
          type: 'fill_blank',
          question: 'I ___ wake up at 7 AM. (always/tomorrow/yesterday)',
          correctAnswer: 'always',
          explanation: '"Always" (всегда) — наречие частотности для Present Simple.',
        },
        {
          type: 'multiple_choice',
          question: 'Which sentence is correct?',
          options: ['He don\'t like coffee', 'He doesn\'t likes coffee', 'He doesn\'t like coffee', 'He not like coffee'],
          correctAnswer: 'He doesn\'t like coffee',
          explanation: 'Отрицание: does + not (doesn\'t) + base form глагола.',
        },
        {
          type: 'translate',
          question: 'Translate: "Мы иногда едим в ресторане."',
          correctAnswer: 'We sometimes eat out',
          explanation: '"Sometimes" = "иногда", "eat out" = "есть вне дома".',
        },
        {
          type: 'fill_blank',
          question: 'They ___ play football on Sundays. (often/tomorrow/yesterday)',
          correctAnswer: 'often',
          explanation: '"Often" (часто) описывает регулярное действие.',
        },
      ],
    },
    {
      id: '4',
      title: 'Job Interview',
      titleRu: 'Собеседование',
      level: 'B1',
      topic: 'Career',
      description: 'Prepare for a job interview in English',
      xpReward: 35,
      words: [
        { english: 'Experience', russian: 'Опыт', example: 'I have 3 years of experience.' },
        { english: 'Salary', russian: 'Зарплата', example: 'What is the salary for this position?' },
        { english: 'Strengths', russian: 'Сильные стороны', example: 'My strengths include teamwork.' },
        { english: 'Deadline', russian: 'Крайний срок', example: 'I always meet deadlines.' },
        { english: 'Responsible', russian: 'Ответственный', example: 'I am a responsible person.' },
      ],
      exercises: [
        {
          type: 'multiple_choice',
          question: 'How do you answer "Tell me about yourself"?',
          options: [
            'I like pizza',
            'I am a software developer with 3 years of experience',
            'I was born in 1995',
            'My name is John'
          ],
          correctAnswer: 'I am a software developer with 3 years of experience',
          explanation: 'Focus on professional background, not personal details.',
        },
        {
          type: 'fill_blank',
          question: 'I always meet ___. (deadlines/friends/problems)',
          correctAnswer: 'deadlines',
          explanation: '"Meet deadlines" = "соблюдать сроки" — важный навык.',
        },
        {
          type: 'translate',
          question: 'Translate: "Какая зарплата на этой позиции?"',
          correctAnswer: 'What is the salary for this position',
          explanation: '"Salary" = "зарплата", "position" = "должность".',
        },
        {
          type: 'multiple_choice',
          question: 'What does "strengths" mean in an interview context?',
          options: ['Слабости', 'Сильные стороны', 'Зарплата', 'Расписание'],
          correctAnswer: 'Сильные стороны',
          explanation: '"Strengths" = "сильные стороны" — ваши лучшие качества.',
        },
        {
          type: 'multiple_choice',
          question: 'Which is the most professional response?',
          options: [
            'Yeah, I guess I can do it',
            'I am confident I can contribute to the team',
            'I need this job badly',
            'Whatever you say'
          ],
          correctAnswer: 'I am confident I can contribute to the team',
          explanation: 'Professional and positive tone is key in interviews.',
        },
      ],
    },
    {
      id: '5',
      title: 'Articles: A, An, The',
      titleRu: 'Артикли: A, An, The',
      level: 'A2',
      topic: 'Grammar',
      description: 'Master English articles — a challenge for Russian speakers',
      xpReward: 30,
      words: [
        { english: 'A / An', russian: 'Неопределённый артикль', example: 'I have a cat. She is an artist.' },
        { english: 'The', russian: 'Определённый артикль', example: 'The book on the table is mine.' },
        { english: 'Unique', russian: 'Уникальный', example: 'The sun is unique.' },
        { english: 'General', russian: 'Общий', example: 'Dogs are loyal. (general, no article)' },
        { english: 'Specific', russian: 'Конкретный', example: 'The dog next door is loud.' },
      ],
      exercises: [
        {
          type: 'multiple_choice',
          question: 'I saw ___ cat in the garden.',
          options: ['a', 'an', 'the', '—'],
          correctAnswer: 'a',
          explanation: '"A" используется перед согласными звуками для неизвестного предмета.',
        },
        {
          type: 'multiple_choice',
          question: '___ sun rises in the east.',
          options: ['A', 'An', 'The', '—'],
          correctAnswer: 'The',
          explanation: '"The" используется для единственных в своём роде объектов.',
        },
        {
          type: 'fill_blank',
          question: 'She is ___ honest person. (a/an/the)',
          correctAnswer: 'an',
          explanation: '"An" перед гласным ЗВУКОМ (honest начинается с [ɒ]).',
        },
        {
          type: 'multiple_choice',
          question: 'Which sentence is correct?',
          options: ['I like the music', 'I like music', 'I like a music', 'I like an music'],
          correctAnswer: 'I like music',
          explanation: 'Для общих понятий артикль не используется.',
        },
        {
          type: 'translate',
          question: 'Translate: "Книга на столе — моя."',
          correctAnswer: 'The book on the table is mine',
          explanation: '"The" = конкретная книга, конкретный стол.',
        },
      ],
    },
    {
      id: '6',
      title: 'Present Perfect',
      titleRu: 'Настоящее совершённое время',
      level: 'B1',
      topic: 'Grammar',
      description: 'Learn the present perfect — one of the hardest tenses for Russian speakers',
      xpReward: 35,
      words: [
        { english: 'Already', russian: 'Уже', example: 'I have already finished.' },
        { english: 'Yet', russian: 'Ещё (в вопросах/отрицаниях)', example: 'Have you eaten yet?' },
        { english: 'Ever', russian: 'Когда-либо', example: 'Have you ever been to London?' },
        { english: 'Never', russian: 'Никогда', example: 'I have never seen snow.' },
        { english: 'Just', russian: 'Только что', example: 'She has just arrived.' },
      ],
      exercises: [
        {
          type: 'multiple_choice',
          question: 'I ___ already finished my homework.',
          options: ['has', 'have', 'had', 'having'],
          correctAnswer: 'have',
          explanation: 'I/you/we/they + have + V3. He/she/it + has + V3.',
        },
        {
          type: 'multiple_choice',
          question: '___ you ever been to Paris?',
          options: ['Has', 'Have', 'Did', 'Do'],
          correctAnswer: 'Have',
          explanation: 'Present Perfect вопрос: Have/Has + subject + V3.',
        },
        {
          type: 'fill_blank',
          question: 'She has ___ arrived. (just/yesterday/tomorrow)',
          correctAnswer: 'just',
          explanation: '"Just" (только что) — маркер Present Perfect.',
        },
        {
          type: 'translate',
          question: 'Translate: "Я никогда не видел снег."',
          correctAnswer: 'I have never seen snow',
          explanation: '"Have never + V3" — отрицание в Present Perfect.',
        },
        {
          type: 'multiple_choice',
          question: 'Which sentence uses Present Perfect correctly?',
          options: [
            'I have went to school',
            'I have gone to school',
            'I have go to school',
            'I has gone to school'
          ],
          correctAnswer: 'I have gone to school',
          explanation: '"Gone" — это V3 (past participle) от "go".',
        },
      ],
    },
  ];

  getLessons(): Lesson[] {
    return this.lessons;
  }

  getLessonsByLevel(level: string): Lesson[] {
    return this.lessons.filter(l => l.level === level);
  }

  getLessonById(id: string): Lesson | undefined {
    return this.lessons.find(l => l.id === id);
  }

  getFlashcards(level: string): Word[] {
    return this.lessons
      .filter(l => l.level === level)
      .reduce((acc: Word[], l) => [...acc, ...l.words], []);
  }

  getAllFlashcards(): Word[] {
    return this.lessons.reduce((acc: Word[], l) => [...acc, ...l.words], []);
  }

  getCompletedLessons(): string[] {
    const saved = localStorage.getItem('ll_completed');
    return saved ? JSON.parse(saved) : [];
  }

  markLessonCompleted(lessonId: string) {
    const completed = this.getCompletedLessons();
    if (!completed.includes(lessonId)) {
      completed.push(lessonId);
      localStorage.setItem('ll_completed', JSON.stringify(completed));
    }
  }
}
