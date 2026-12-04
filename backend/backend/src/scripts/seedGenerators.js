import { CURATED_STATIC } from './seedMixedMcqs.js';

const DIFFICULTIES = ['easy', 'medium', 'hard'];
const YEARS = [2024, 2023, 2022, 2021, 2020];
const LETTERS = ['a', 'b', 'c', 'd'];

const TOPIC_TEMPLATES = {
  upsc: ['Indian Polity', 'Modern History', 'Geography', 'Economics', 'Environment', 'Science & Tech', 'Current Affairs'],
  ssc: ['Quantitative Aptitude', 'Reasoning', 'English', 'General Awareness', 'Computer Knowledge'],
  banking: ['Quantitative Aptitude', 'Reasoning', 'English', 'Banking Awareness', 'Computer Knowledge'],
  railway: ['Mathematics', 'General Intelligence', 'General Awareness', 'General Science'],
  defence: ['Mathematics', 'English', 'General Knowledge', 'Science'],
  teaching: ['Child Development', 'Language I', 'Language II', 'Mathematics', 'Environmental Studies'],
};

/** Static factual MCQs — options are distinct and topic-specific */
const STATIC_MCQS = {
  upsc: {
    'Indian Polity': [
      { q: 'Which part of the Indian Constitution contains Fundamental Rights?', o: ['Part II', 'Part III', 'Part IV', 'Part V'], c: 1 },
      { q: 'Who is the ex-officio Chairman of the Rajya Sabha?', o: ['President', 'Vice-President', 'Prime Minister', 'Speaker'], c: 1 },
      { q: 'The concept of Judicial Review in India is borrowed from which country?', o: ['UK', 'USA', 'Ireland', 'Canada'], c: 1 },
      { q: 'Which schedule of the Constitution deals with Panchayati Raj?', o: ['9th Schedule', '10th Schedule', '11th Schedule', '12th Schedule'], c: 2 },
      { q: 'Article 370 was related to which state/UT?', o: ['Assam', 'Jammu & Kashmir', 'Nagaland', 'Sikkim'], c: 1 },
      { q: 'Minimum age to become President of India is:', o: ['25 years', '30 years', '35 years', '40 years'], c: 2 },
      { q: 'Which body conducts elections to Parliament and State Legislatures?', o: ['Supreme Court', 'Election Commission', 'UPSC', 'Finance Commission'], c: 1 },
      { q: 'Directive Principles of State Policy are contained in:', o: ['Part III', 'Part IV', 'Part V', 'Part VI'], c: 1 },
    ],
    'Modern History': [
      { q: 'Who founded the Indian National Congress in 1885?', o: ['Mahatma Gandhi', 'A.O. Hume', 'Bal Gangadhar Tilak', 'Jawaharlal Nehru'], c: 1 },
      { q: 'The Jallianwala Bagh massacre took place in:', o: ['1917', '1919', '1921', '1930'], c: 1 },
      { q: 'Who was known as the "Father of the Indian Renaissance"?', o: ['Raja Ram Mohan Roy', 'Swami Vivekananda', 'Dayanand Saraswati', 'Tagore'], c: 0 },
      { q: 'The Non-Cooperation Movement was launched in:', o: ['1919', '1920', '1922', '1930'], c: 1 },
      { q: 'Who wrote "Discovery of India"?', o: ['Gandhi', 'Nehru', 'Ambedkar', 'Patel'], c: 1 },
    ],
    Geography: [
      { q: 'Which is the longest river in India (within India)?', o: ['Yamuna', 'Godavari', 'Ganga', 'Narmada'], c: 2 },
      { q: 'Western Ghats are also known as:', o: ['Sahyadri', 'Vindhyas', 'Aravalli', 'Satpura'], c: 0 },
      { q: 'Which state has the longest coastline in India?', o: ['Maharashtra', 'Tamil Nadu', 'Gujarat', 'Andhra Pradesh'], c: 2 },
      { q: 'Tropic of Cancer passes through how many Indian states?', o: ['6', '7', '8', '9'], c: 2 },
      { q: 'Highest peak in India (Kanchenjunga) is in:', o: ['Himachal', 'Uttarakhand', 'Sikkim', 'Arunachal Pradesh'], c: 2 },
    ],
    Economics: [
      { q: 'GST was implemented in India from:', o: ['1 July 2016', '1 July 2017', '1 April 2017', '1 January 2018'], c: 1 },
      { q: 'RBI was established in:', o: ['1935', '1947', '1950', '1969'], c: 0 },
      { q: 'Which is the largest contributor to India\'s GDP?', o: ['Agriculture', 'Industry', 'Services', 'Mining'], c: 2 },
      { q: 'Fiscal Deficit is:', o: ['Revenue - Expenditure', 'Total Expenditure - Total Receipts (excl. borrowings)', 'Imports - Exports', 'Tax - Subsidy'], c: 1 },
    ],
    Environment: [
      { q: 'Kyoto Protocol is related to:', o: ['Ozone depletion', 'Climate change', 'Biodiversity', 'Desertification'], c: 1 },
      { q: 'Project Tiger was launched in:', o: ['1970', '1973', '1980', '1992'], c: 1 },
      { q: 'Which gas is primarily responsible for global warming?', o: ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Hydrogen'], c: 2 },
      { q: 'Chipko Movement started in:', o: ['Rajasthan', 'Uttarakhand', 'Kerala', 'Assam'], c: 1 },
    ],
    'Science & Tech': [
      { q: 'ISRO\'s first satellite was:', o: ['INSAT-1A', 'Aryabhata', 'Bhaskara', 'Rohini'], c: 1 },
      { q: 'Light year is a unit of:', o: ['Time', 'Distance', 'Speed', 'Brightness'], c: 1 },
      { q: 'DNA stands for:', o: ['Deoxyribonucleic Acid', 'Dinitrogen Acid', 'Dynamic Nuclear Assembly', 'Dual Nucleic Agent'], c: 0 },
      { q: 'Chandrayaan-3 landed near the Moon\'s:', o: ['North Pole', 'South Pole', 'Equator', 'Far side only'], c: 1 },
    ],
    'Current Affairs': [
      { q: 'India\'s first dedicated solar mission is:', o: ['Chandrayaan', 'Aditya-L1', 'Gaganyaan', 'Mangalyaan'], c: 1 },
      { q: 'UPI is developed by:', o: ['RBI alone', 'NPCI', 'SEBI', 'NITI Aayog'], c: 1 },
      { q: 'G20 Summit 2023 was hosted by:', o: ['Indonesia', 'India', 'Brazil', 'Japan'], c: 1 },
    ],
  },
  ssc: {
    'Quantitative Aptitude': CURATED_STATIC.math,
    Reasoning: CURATED_STATIC.reasoning,
    English: [
      ...CURATED_STATIC.english,
      { q: 'Choose the synonym of "Abundant":', o: ['Scarce', 'Plentiful', 'Tiny', 'Weak'], c: 1 },
      { q: 'Identify the correctly spelled word:', o: ['Accomodate', 'Accommodate', 'Acommodate', 'Accomadate'], c: 1 },
    ],
    'General Awareness': [
      ...CURATED_STATIC.gk,
      { q: 'Capital of Australia is:', o: ['Sydney', 'Melbourne', 'Canberra', 'Perth'], c: 2 },
      { q: 'National Sports Day is celebrated on:', o: ['15 August', '29 August', '5 September', '14 November'], c: 1 },
    ],
    'Computer Knowledge': CURATED_STATIC.computer,
  },
  banking: {
    'Quantitative Aptitude': CURATED_STATIC.math,
    Reasoning: CURATED_STATIC.reasoning,
    English: [
      { q: 'Choose the correct sentence:', o: ['He don\'t know', 'He doesn\'t know', 'He not know', 'He doesn\'t knows'], c: 1 },
      { q: 'Synonym of "Lucrative":', o: ['Loss-making', 'Profitable', 'Risky', 'Cheap'], c: 1 },
    ],
    'Banking Awareness': [
      { q: 'RBI\'s repo rate is decided by:', o: ['Finance Ministry', 'Monetary Policy Committee', 'SEBI', 'Parliament'], c: 1 },
      { q: 'NPA stands for:', o: ['Net Public Asset', 'Non-Performing Asset', 'National Payment Account', 'New Private Account'], c: 1 },
      { q: 'Which bank is called the banker\'s bank?', o: ['SBI', 'RBI', 'NABARD', 'EXIM Bank'], c: 1 },
      { q: 'IMPS stands for:', o: ['Immediate Payment Service', 'Indian Money Payment System', 'Instant Mobile Pay Service', 'Internal Money Process System'], c: 0 },
      { q: 'Deposit Insurance cover by DICGC is up to:', o: ['₹1 lakh', '₹2 lakh', '₹5 lakh', '₹10 lakh'], c: 2 },
    ],
    'Computer Knowledge': CURATED_STATIC.computer,
  },
  railway: {
    Mathematics: CURATED_STATIC.math,
    'General Intelligence': CURATED_STATIC.reasoning,
    'General Awareness': [
      ...CURATED_STATIC.gk,
      { q: 'Indian Railways was nationalized in:', o: ['1947', '1950', '1951', '1952'], c: 2 },
    ],
    'General Science': [
      { q: 'Speed of light in vacuum is approximately:', o: ['3×10⁶ m/s', '3×10⁸ m/s', '3×10¹⁰ m/s', '3×10⁴ m/s'], c: 1 },
      { q: 'Human heart has how many chambers?', o: ['2', '3', '4', '5'], c: 2 },
      { q: 'Boiling point of water at sea level is:', o: ['90°C', '100°C', '110°C', '120°C'], c: 1 },
    ],
  },
  defence: {
    Mathematics: CURATED_STATIC.math,
    English: CURATED_STATIC.english,
    'General Knowledge': CURATED_STATIC.gk,
    Science: [
      { q: 'Newton\'s first law is also called law of:', o: ['Gravitation', 'Inertia', 'Action-Reaction', 'Momentum'], c: 1 },
      { q: 'Chemical formula of water is:', o: ['CO₂', 'H₂O', 'O₂', 'NaCl'], c: 1 },
    ],
  },
  teaching: {
    'Child Development': [
      { q: 'Piaget\'s theory is related to:', o: ['Moral development', 'Cognitive development', 'Language only', 'Motor skills only'], c: 1 },
      { q: 'Zone of Proximal Development was proposed by:', o: ['Piaget', 'Vygotsky', 'Kohlberg', 'Erikson'], c: 1 },
      { q: 'Inclusive education means:', o: ['Only gifted students', 'Education for all including special needs', 'Private schooling', 'Online only'], c: 1 },
    ],
    'Language I': [
      { q: 'Phonics method helps in teaching:', o: ['Mathematics', 'Reading', 'Drawing', 'Sports'], c: 1 },
      { q: 'A phoneme is a:', o: ['Word', 'Sentence', 'Speech sound unit', 'Paragraph'], c: 2 },
    ],
    'Language II': [
      { q: 'Which is a receptive language skill?', o: ['Speaking', 'Writing', 'Listening', 'Debating'], c: 2 },
    ],
    Mathematics: CURATED_STATIC.math,
    'Environmental Studies': [
      { q: '3 R\'s of environment are:', o: ['Read, Write, Run', 'Reduce, Reuse, Recycle', 'Rain, River, Road', 'Root, Stem, Leaf'], c: 1 },
      { q: 'Compost is made from:', o: ['Plastic', 'Organic waste', 'Metal', 'Glass'], c: 1 },
    ],
  },
};

function pick(arr, i) {
  return arr[i % arr.length];
}

function resolveMcqContent(category, topicName, index) {
  const pool = STATIC_MCQS[category]?.[topicName] || [];
  if (pool.length > 0) {
    return pool[index % pool.length];
  }

  const fallbackPool = Object.values(STATIC_MCQS[category] || {}).flat();
  if (fallbackPool.length > 0) {
    return fallbackPool[index % fallbackPool.length];
  }

  return CURATED_STATIC.gk[index % CURATED_STATIC.gk.length];
}

export function generateMcq({ examId, subjectId, topicId, category, index, topicName }) {
  const diff = pick(DIFFICULTIES, index);
  const year = pick(YEARS, index);
  const content = resolveMcqContent(category, topicName, index);
  const correctLetter = LETTERS[content.c];
  const options = content.o.map((text, i) => ({
    id: LETTERS[i],
    text,
    isCorrect: i === content.c,
  }));

  return {
    examId,
    subjectId,
    topicId,
    year,
    questionText: content.q,
    questionType: 'mcq',
    options,
    correctAnswer: correctLetter,
    difficulty: diff,
    marks: 1,
    negativeMarks: 0.33,
    tags: [category, topicName.toLowerCase().replace(/\s+/g, '-'), diff],
    isPublished: true,
  };
}

export function generateQuestionsForExam({ exam, subjects, topics, category, count }) {
  const questions = [];
  const subject = subjects[0];
  const topicList = topics.length ? topics : [{ _id: null, name: pick(TOPIC_TEMPLATES[category] || TOPIC_TEMPLATES.upsc, 0) }];
  const topicNames = TOPIC_TEMPLATES[category] || TOPIC_TEMPLATES.upsc;
  const topicCounters = {};

  for (let i = 0; i < count; i++) {
    const topicName = pick(topicNames, i);
    topicCounters[topicName] = (topicCounters[topicName] || 0) + 1;
    const topic = topicList[i % topicList.length];
    questions.push(
      generateMcq({
        examId: exam._id,
        subjectId: subject._id,
        topicId: topic?._id || topicList[0]?._id,
        category,
        index: i * 13 + topicCounters[topicName],
        topicName,
      })
    );
  }
  return questions;
}

export const MOCK_TEST_CONFIGS = [
  {
    title: 'Mixed Category Mock Test — 50 MCQs',
    stage: 'full-mock',
    category: 'mixed',
    questionCount: 50,
    duration: 60,
    negativeMarking: 0.25,
    useMixedSeed: true,
    sections: [
      { name: 'General Knowledge', count: 10 },
      { name: 'Reasoning', count: 10 },
      { name: 'Mathematics', count: 10 },
      { name: 'Computer Awareness', count: 10 },
      { name: 'English', count: 10 },
    ],
    description:
      '50 mixed-category MCQs: GK, Reasoning, Mathematics, Computer Awareness, and English.',
  },
  {
    title: 'UPSC CSE Prelims — Full Mock Test 1',
    stage: 'prelims',
    category: 'upsc',
    questionCount: 100,
    duration: 120,
    negativeMarking: 0.33,
    sections: [{ name: 'General Studies Paper I', count: 100 }],
    description: '100 MCQs simulating UPSC Prelims GS Paper I with negative marking.',
  },
  {
    title: 'UPSC Sectional — Indian Polity (50 Q)',
    stage: 'sectional',
    category: 'upsc',
    questionCount: 50,
    duration: 60,
    negativeMarking: 0.33,
    sections: [{ name: 'Indian Polity & Constitution', count: 50 }],
    description: 'Focused sectional test on Polity and Constitution.',
  },
  {
    title: 'SSC CGL Tier-I — Full Mock Test 1',
    stage: 'tier-1',
    category: 'ssc',
    questionCount: 100,
    duration: 60,
    negativeMarking: 0.5,
    sections: [
      { name: 'General Intelligence & Reasoning', count: 25 },
      { name: 'General Awareness', count: 25 },
      { name: 'Quantitative Aptitude', count: 25 },
      { name: 'English Comprehension', count: 25 },
    ],
    description: '100 MCQs across all SSC CGL Tier-I sections.',
  },
  {
    title: 'IBPS PO Prelims — Full Mock Test 1',
    stage: 'prelims',
    category: 'banking',
    questionCount: 100,
    duration: 60,
    negativeMarking: 0.25,
    sections: [
      { name: 'English Language', count: 30 },
      { name: 'Quantitative Aptitude', count: 35 },
      { name: 'Reasoning Ability', count: 35 },
    ],
    description: '100 MCQs for IBPS PO Preliminary examination.',
  },
  {
    title: 'RRB NTPC — Full Mock Test 1',
    stage: 'full-mock',
    category: 'railway',
    questionCount: 100,
    duration: 90,
    negativeMarking: 0.33,
    sections: [
      { name: 'Mathematics', count: 30 },
      { name: 'General Intelligence', count: 30 },
      { name: 'General Awareness', count: 40 },
    ],
    description: '100 MCQs for Railway NTPC CBT pattern.',
  },
  {
    title: 'CDS — Full Mock Test 1',
    stage: 'full-mock',
    category: 'defence',
    questionCount: 50,
    duration: 60,
    negativeMarking: 0.33,
    sections: [
      { name: 'Mathematics', count: 20 },
      { name: 'General Knowledge', count: 20 },
      { name: 'English', count: 10 },
    ],
    description: '50 MCQs for Combined Defence Services examination.',
  },
  {
    title: 'CTET Paper I — Full Mock Test 1',
    stage: 'full-mock',
    category: 'teaching',
    questionCount: 50,
    duration: 90,
    negativeMarking: 0,
    sections: [
      { name: 'Child Development & Pedagogy', count: 15 },
      { name: 'Language I', count: 15 },
      { name: 'Mathematics', count: 10 },
      { name: 'Environmental Studies', count: 10 },
    ],
    description: '50 MCQs for CTET Paper I (Classes I-V).',
  },
  {
    title: 'SSC CGL Tier-II — Quant Sectional (50 Q)',
    stage: 'tier-2',
    category: 'ssc',
    questionCount: 50,
    duration: 60,
    negativeMarking: 0.5,
    sections: [{ name: 'Quantitative Abilities', count: 50 }],
    description: '50 advanced quant questions for SSC CGL Tier-II.',
  },
];

export function buildMockTestDoc(config, examId, questionIds) {
  let offset = 0;
  const sections = config.sections.map((sec) => {
    const ids = questionIds.slice(offset, offset + sec.count);
    offset += sec.count;
    return { name: sec.name, questionIds: ids, marks: sec.count };
  });

  return {
    title: config.title,
    examId,
    description: config.description,
    duration: config.duration,
    totalMarks: questionIds.length,
    negativeMarking: config.negativeMarking,
    category: config.category,
    stage: config.stage,
    questionIds,
    sections,
    isPublished: true,
  };
}
