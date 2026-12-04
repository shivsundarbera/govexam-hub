const LETTERS = ['a', 'b', 'c', 'd'];

/** Curated 50 MCQs — GK, Reasoning, Math, Computer, English (fixed order, no shuffle) */
export const MIXED_MOCK_QUESTIONS = [
  // General Knowledge (1–10)
  { section: 'General Knowledge', q: 'Who is known as the Father of the Indian Constitution?', o: ['Mahatma Gandhi', 'Jawaharlal Nehru', 'B. R. Ambedkar', 'Sardar Patel'], c: 2 },
  { section: 'General Knowledge', q: 'What is the capital of Rajasthan?', o: ['Jodhpur', 'Jaipur', 'Udaipur', 'Kota'], c: 1 },
  { section: 'General Knowledge', q: 'Which planet is called the Red Planet?', o: ['Venus', 'Mars', 'Jupiter', 'Saturn'], c: 1 },
  { section: 'General Knowledge', q: 'National Anthem of India was written by:', o: ['Bankim Chandra', 'Rabindranath Tagore', 'Sarojini Naidu', 'Vivekananda'], c: 1 },
  { section: 'General Knowledge', q: 'Currency of Japan:', o: ['Won', 'Yuan', 'Yen', 'Dollar'], c: 2 },
  { section: 'General Knowledge', q: 'Largest ocean in the world:', o: ['Atlantic', 'Indian', 'Pacific', 'Arctic'], c: 2 },
  { section: 'General Knowledge', q: 'First Prime Minister of India:', o: ['Gandhi', 'Patel', 'Nehru', 'Rajendra Prasad'], c: 2 },
  { section: 'General Knowledge', q: 'Which gas is most abundant in the atmosphere?', o: ['Oxygen', 'Nitrogen', 'Carbon Dioxide', 'Hydrogen'], c: 1 },
  { section: 'General Knowledge', q: 'Gateway of India is located in:', o: ['Delhi', 'Kolkata', 'Mumbai', 'Chennai'], c: 2 },
  { section: 'General Knowledge', q: 'The Sun rises in the:', o: ['West', 'North', 'East', 'South'], c: 2 },
  // Reasoning (11–20)
  { section: 'Reasoning', q: '2, 4, 8, 16, ?', o: ['24', '30', '32', '36'], c: 2 },
  { section: 'Reasoning', q: 'If CAT = DBU, then DOG = ?', o: ['EPH', 'EOH', 'FPH', 'DPH'], c: 0 },
  { section: 'Reasoning', q: 'Find the odd one out:', o: ['Apple', 'Mango', 'Carrot', 'Banana'], c: 2 },
  { section: 'Reasoning', q: 'Mirror image of 25 is:', o: ['52', 'Reversed 25', '25', 'None'], c: 1 },
  { section: 'Reasoning', q: 'If A=1, B=2, then Z=?', o: ['24', '25', '26', '27'], c: 2 },
  { section: 'Reasoning', q: 'Complete: A, C, E, G, ?', o: ['H', 'I', 'J', 'K'], c: 1 },
  { section: 'Reasoning', q: 'Find odd:', o: ['9', '16', '25', '27'], c: 3 },
  { section: 'Reasoning', q: 'If South becomes North, East becomes West. Then North-East becomes:', o: ['South-West', 'North-West', 'South-East', 'East-West'], c: 0 },
  { section: 'Reasoning', q: 'BOOK : READ :: FOOD : ?', o: ['Drink', 'Eat', 'Cook', 'Buy'], c: 1 },
  { section: 'Reasoning', q: '3, 6, 12, 24, ?', o: ['36', '42', '48', '54'], c: 2 },
  // Mathematics (21–30)
  { section: 'Mathematics', q: '25 × 4 =', o: ['90', '95', '100', '105'], c: 2 },
  { section: 'Mathematics', q: '√144 =', o: ['10', '11', '12', '13'], c: 2 },
  { section: 'Mathematics', q: '15% of 200 =', o: ['25', '30', '35', '40'], c: 1 },
  { section: 'Mathematics', q: '7² =', o: ['42', '45', '49', '56'], c: 2 },
  { section: 'Mathematics', q: 'Average of 10, 20, 30 =', o: ['15', '20', '25', '30'], c: 1 },
  { section: 'Mathematics', q: '3/4 of 80 =', o: ['50', '55', '60', '65'], c: 2 },
  { section: 'Mathematics', q: '120 ÷ 12 =', o: ['8', '10', '12', '14'], c: 1 },
  { section: 'Mathematics', q: 'Area of a square of side 5 cm:', o: ['20', '25', '30', '35'], c: 1 },
  { section: 'Mathematics', q: 'Simple Interest on ₹1000 at 10% for 1 year:', o: ['₹50', '₹100', '₹150', '₹200'], c: 1 },
  { section: 'Mathematics', q: '2 + 3 × 4 =', o: ['20', '14', '24', '10'], c: 1 },
  // Computer Awareness (31–40)
  { section: 'Computer Awareness', q: 'CPU stands for:', o: ['Central Processing Unit', 'Computer Processing Unit', 'Central Program Unit', 'Control Processing Unit'], c: 0 },
  { section: 'Computer Awareness', q: 'Which is an operating system?', o: ['Windows', 'Chrome', 'Google', 'Intel'], c: 0 },
  { section: 'Computer Awareness', q: 'Full form of RAM:', o: ['Read Access Memory', 'Random Access Memory', 'Run Access Memory', 'Rapid Access Memory'], c: 1 },
  { section: 'Computer Awareness', q: 'Brain of computer:', o: ['Monitor', 'Keyboard', 'CPU', 'Mouse'], c: 2 },
  { section: 'Computer Awareness', q: 'Shortcut for Copy:', o: ['Ctrl + V', 'Ctrl + X', 'Ctrl + C', 'Ctrl + Z'], c: 2 },
  { section: 'Computer Awareness', q: 'WWW stands for:', o: ['World Wide Web', 'Web World Wide', 'World Web Window', 'Wide World Web'], c: 0 },
  { section: 'Computer Awareness', q: 'Which is an input device?', o: ['Monitor', 'Printer', 'Keyboard', 'Speaker'], c: 2 },
  { section: 'Computer Awareness', q: '1 KB =', o: ['1000 Bytes', '1024 Bytes', '1200 Bytes', '512 Bytes'], c: 1 },
  { section: 'Computer Awareness', q: 'Which company developed Java?', o: ['Microsoft', 'Sun Microsystems', 'IBM', 'Apple'], c: 1 },
  { section: 'Computer Awareness', q: 'Malware means:', o: ['Good Software', 'Malicious Software', 'Database', 'Hardware'], c: 1 },
  // English (41–50)
  { section: 'English', q: 'Synonym of "Happy":', o: ['Sad', 'Joyful', 'Angry', 'Weak'], c: 1 },
  { section: 'English', q: 'Antonym of "Ancient":', o: ['Old', 'Modern', 'Historic', 'Traditional'], c: 1 },
  { section: 'English', q: 'Choose the correct spelling:', o: ['Recieve', 'Receive', 'Receeve', 'Receve'], c: 1 },
  { section: 'English', q: 'He ___ going to school.', o: ['are', 'am', 'is', 'were'], c: 2 },
  { section: 'English', q: 'Opposite of "Victory":', o: ['Success', 'Defeat', 'Win', 'Achievement'], c: 1 },
  { section: 'English', q: '"Honest" begins with:', o: ['Consonant sound', 'Vowel sound', 'Silent sound', 'None'], c: 1 },
  { section: 'English', q: 'Choose the noun:', o: ['Run', 'Beautiful', 'Happiness', 'Quickly'], c: 2 },
  { section: 'English', q: 'She ___ a book yesterday.', o: ['read', 'reads', 'reading', 'will read'], c: 0 },
  { section: 'English', q: 'Plural of "Child":', o: ['Childs', 'Childes', 'Children', 'Childrens'], c: 2 },
  { section: 'English', q: 'Correct article: ___ apple', o: ['A', 'An', 'The', 'No article'], c: 1 },
];

export const MIXED_MOCK_CONFIG = {
  title: 'Mixed Category Mock Test — 50 MCQs',
  stage: 'full-mock',
  category: 'mixed',
  questionCount: 50,
  duration: 60,
  negativeMarking: 0.25,
  sections: [
    { name: 'General Knowledge', count: 10 },
    { name: 'Reasoning', count: 10 },
    { name: 'Mathematics', count: 10 },
    { name: 'Computer Awareness', count: 10 },
    { name: 'English', count: 10 },
  ],
  description:
    '50 mixed-category MCQs for government exams: GK, Reasoning, Mathematics, Computer Awareness, and English. Score guide: 45–50 Excellent, 35–44 Very Good, 25–34 Good.',
};

const SECTION_SUBJECT = {
  'General Knowledge': 'general-studies',
  Reasoning: 'reasoning',
  Mathematics: 'quantitative-aptitude',
  'Computer Awareness': 'reasoning',
  English: 'reasoning',
};

function buildFixedOptions(texts, correctIdx) {
  const correctAnswer = LETTERS[correctIdx];
  const options = texts.map((text, i) => ({
    id: LETTERS[i],
    text,
    isCorrect: i === correctIdx,
  }));
  return { options, correctAnswer };
}

export function createMixedQuestionDocs({ examId, subjectsBySlug, defaultTopicId }) {
  return MIXED_MOCK_QUESTIONS.map((item, index) => {
    const slug = SECTION_SUBJECT[item.section] || 'general-studies';
    const subject = subjectsBySlug[slug] || Object.values(subjectsBySlug)[0];
    const { options, correctAnswer } = buildFixedOptions(item.o, item.c);

    return {
      examId,
      subjectId: subject._id,
      topicId: defaultTopicId,
      year: 2024,
      questionText: item.q,
      questionType: 'mcq',
      options,
      correctAnswer,
      difficulty: index % 3 === 0 ? 'easy' : index % 3 === 1 ? 'medium' : 'hard',
      marks: 1,
      negativeMarks: 0.25,
      tags: ['mixed', item.section.toLowerCase().replace(/\s+/g, '-')],
      isPublished: true,
    };
  });
}

/** Export curated blocks for static question pools (no auto add/subtract) */
export const CURATED_STATIC = {
  gk: MIXED_MOCK_QUESTIONS.filter((q) => q.section === 'General Knowledge').map(({ q, o, c }) => ({ q, o, c })),
  reasoning: MIXED_MOCK_QUESTIONS.filter((q) => q.section === 'Reasoning').map(({ q, o, c }) => ({ q, o, c })),
  math: MIXED_MOCK_QUESTIONS.filter((q) => q.section === 'Mathematics').map(({ q, o, c }) => ({ q, o, c })),
  computer: MIXED_MOCK_QUESTIONS.filter((q) => q.section === 'Computer Awareness').map(({ q, o, c }) => ({ q, o, c })),
  english: MIXED_MOCK_QUESTIONS.filter((q) => q.section === 'English').map(({ q, o, c }) => ({ q, o, c })),
};
