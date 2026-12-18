export function assetUrl(path: string): string {
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`
}

export const PERSON = {
  fullName: 'Hemankumar C',
  firstHalf: 'HEMAN',
  secondHalf: 'KUMAR',
  heroSentence:
    'AI and data science engineer in Chennai. I build tools that read messy text and find what matters.',
  email: 'hemankumar.chandrasekar@gmail.com',
  github: 'https://github.com/Hemankumar2501',
  linkedin: 'https://www.linkedin.com/in/hemankumarc/',
  resumePath: 'Hemankumar_C_Resume.pdf',
} as const

export const NAV_LINKS = [
  { id: 'work', label: 'Work', href: '#work' },
  { id: 'how-i-work', label: 'How I work', href: '#how-i-work' },
  { id: 'record', label: 'Record', href: '#record' },
  { id: 'contact', label: 'Contact', href: '#contact' },
] as const

export const INTRO_TEXT =
  "I'm Hemankumar, an AI and data science graduate from Tagore Engineering College. Most data looks like noise until someone looks at it properly. That's the part I do: reviews, support tickets, travel records, job posts. I clean them up, find the pattern, and build something people can use."

export const RAW_FEED_CAPTION =
  "Reviews from my tourism project's sample data. Outside the lens they're text. Inside, they're data."

export interface StageItem {
  number: number
  title: string
  text: string
  tools: string
  where: string
}

export const STAGES: StageItem[] = [
  {
    number: 1,
    title: 'Collect',
    text: 'Get the data out of wherever it lives.',
    tools: 'Python, Selenium, SQL',
    where: 'TruthLens AI, Arjun Vision Tech Solutions',
  },
  {
    number: 2,
    title: 'Clean',
    text: "Fix it, line it up, throw out what's broken.",
    tools: 'Pandas, NumPy',
    where: 'NSIC, Arjun Vision Tech Solutions',
  },
  {
    number: 3,
    title: 'Explore',
    text: 'Look for groups before guessing at answers. These dots are sorted by colour alone.',
    tools: 'Matplotlib, Power BI, EDA',
    where: 'Smart Tourism',
  },
  {
    number: 4,
    title: 'Model',
    text: 'Make a guess, measure how wrong it is, try again.',
    tools: 'Machine learning, generative AI, RAG',
    where: 'OpsMind AI, NSIC',
  },
  {
    number: 5,
    title: 'Ship',
    text: 'Turn it into something a person can use. It was me the whole time.',
    tools: 'React, TypeScript, FastAPI, Express, Streamlit',
    where: 'All of my projects',
  },
]

export interface ProjectMeta {
  id: 'truthlens' | 'opsmind' | 'tourism' | 'alloynext'
  name: string
  summary: string
  stack: string
  codeUrl: string
  liveUrl?: string
}

export const PROJECTS: ProjectMeta[] = [
  {
    id: 'truthlens',
    name: 'TruthLens AI',
    summary:
      'Paste an Amazon product link and it tells you which reviews to trust.',
    stack: 'Python, Streamlit, spaCy and TextBlob',
    codeUrl: 'https://github.com/Hemankumar2501/TruthLens-Ai',
    liveUrl: 'https://truthlens-ai-w6dxkxmgawgxkusb8m2kcd.streamlit.app/',
  },
  {
    id: 'opsmind',
    name: 'OpsMind AI',
    summary:
      'A support desk where five AI agents sort, look up and draft, and a person approves every reply.',
    stack: 'React 19, TypeScript, Three.js, Express and Gemini',
    codeUrl: 'https://github.com/Hemankumar2501/OpsMind-AI',
  },
  {
    id: 'tourism',
    name: 'Smart Tourism',
    summary:
      'Where should you go in India, and what will it cost? A chat guide and a dashboard answer together.',
    stack: 'Python, FastAPI, Gemini, Streamlit and Power BI',
    codeUrl: 'https://github.com/Hemankumar2501/Smart-Tourism-AI-Platform',
  },
  {
    id: 'alloynext',
    name: 'AlloyNext',
    summary:
      'Track job applications, build a resume, and see how well it fits a job post.',
    stack: 'JavaScript, Node.js, Express and SQLite',
    codeUrl: 'https://github.com/Hemankumar2501/Alloynext-',
    liveUrl: 'https://hemankumar2501.github.io/Alloynext-/',
  },
]

export const ALSO_BUILT = {
  smartCity: {
    name: 'SmartCity Tourism',
    url: 'https://smart-city-tourism.vercel.app/',
  },
  wanderWise: {
    name: 'WanderWise AI',
    url: 'https://github.com/Hemankumar2501/WANDI-AI',
  },
} as const

export const CANDIDATE_SKILLS: string[] = [
  'Python',
  'SQL',
  'JavaScript',
  'TypeScript',
  'Pandas',
  'NumPy',
  'Matplotlib',
  'Power BI',
  'EDA',
  'data visualization',
  'machine learning',
  'generative AI',
  'RAG',
  'React',
  'Node.js',
  'Express',
  'FastAPI',
  'MySQL',
  'SQLite',
  'Git',
]

export const TRUTHLENS_SAMPLES = [
  {
    label: 'Genuine sample',
    text: 'I bought this for my father in March. We charge it every 3 days, and in 4 months I have dropped it 2 times. The strap wore out first.',
  },
  {
    label: 'Generic sample',
    text: 'Awesome! Best purchase ever. Great product, good quality, value for money. Must buy, highly recommend to everyone!',
  },
  {
    label: 'Mixed sample',
    text: 'Sound is decent for the price. Battery lasts about 5 hours. The case feels cheap.',
  },
] as const

export const OPSMIND_SAMPLES = [
  'What does our refund policy say about opened boxes?',
  'Draft a reply to David about his billing credit',
  'Classify this ticket: parcel arrived broken',
  'What trends are we seeing this month?',
] as const

export const ALLOYNEXT_SAMPLE_POST = `Junior AI and Data Analyst
Requirements:
- Strong proficiency in Python, SQL, Pandas, NumPy and EDA
- Experience building dashboards with Power BI or Tableau
- Familiarity with FastAPI, React, TypeScript and Git
- Knowledge of machine learning, generative AI and RAG pipelines
- Plus: Docker, AWS, PostgreSQL and Spark`

export const EXPERIENCE = [
  {
    dates: 'Sep to Oct 2024',
    role: 'Data Science Intern',
    org: 'Arjun Vision Tech Solutions, Chennai',
    detail:
      'Collected and cleaned data, explored it in Python, and charted the patterns with Pandas, NumPy and Matplotlib.',
  },
  {
    dates: 'Aug to Sep 2024',
    role: 'AI and ML Intern',
    org: 'NSIC Technical Services Centre, Chennai',
    detail:
      'Prepared data and features, then trained and evaluated supervised and unsupervised models.',
  },
] as const

export const EDUCATION = [
  {
    dates: '2022 to 2026',
    degree: 'B.Tech, Artificial Intelligence and Data Science',
    org: 'Tagore Engineering College, Chennai',
  },
  {
    dates: '2020 to 2022',
    degree: 'Class XII, Computer Science and Mathematics',
    org: 'Sri S. Badalchand Sugankavur Chordia Vivekananda Vidyalaya',
  },
] as const

export const AWARD =
  'Second place, UI/UX Design Symposium, Gojan School of Business and Technology'

export const COURSES = [
  'AWS Certified Cloud Practitioner (CLF-C02) exam prep, LinkedIn Learning',
  'Cloud Infrastructure and Data Engineering, Google Cloud Skills Boost',
  'Introduction to Data Engineering and Big Data, GUVI and HCL',
  'Data Science and Analytics, HP LIFE',
  'Python Programming Mastery, Udemy',
] as const

export const PRACTICE_LINKS = [
  {
    label: 'LeetCode, 133 solved',
    url: 'https://leetcode.com/u/zSuvLmdODv/',
  },
  {
    label: 'CodeChef, 3 stars',
    url: 'https://www.codechef.com/users/hemankumar',
  },
  {
    label: 'Codeforces, Pupil',
    url: 'https://codeforces.com/profile/hemankumar.chandrasekar',
  },
] as const

export const EYE_PATHS = {
  l: 'M458.7 784.0 C458.2 779.6 458.8 776.5 460.7 771.7 C462.6 766.8 465.9 760.3 470.0 755.0 C474.1 749.7 479.7 744.2 485.0 740.0 C490.3 735.8 495.3 732.7 501.7 730.0 C508.1 727.3 515.8 725.2 523.3 724.0 C530.8 722.8 539.4 722.8 546.7 722.7 C553.9 722.5 560.0 722.2 566.7 723.0 C573.3 723.8 580.7 725.3 586.7 727.7 C592.7 730.1 597.8 733.5 602.7 737.3 C607.6 741.2 612.4 746.2 616.0 750.7 C619.6 755.1 621.6 759.1 624.0 764.0 C626.4 768.9 628.9 774.8 630.7 780.0 C632.4 785.2 634.1 791.0 634.7 795.0 C635.3 799.0 635.0 801.2 634.3 804.0 C633.7 806.8 632.7 809.4 630.7 812.0 C628.6 814.6 625.7 817.0 622.0 819.3 C618.3 821.7 613.7 823.8 608.3 826.0 C603.0 828.2 596.9 830.8 590.0 832.7 C583.1 834.6 574.4 836.7 566.7 837.3 C558.9 838.0 551.1 837.6 543.3 836.7 C535.6 835.8 527.8 834.1 520.0 832.0 C512.2 829.9 503.9 827.4 496.7 824.0 C489.4 820.6 482.2 815.9 476.7 811.7 C471.1 807.4 466.3 802.9 463.3 798.3 C460.3 793.7 459.1 788.4 458.7 784.0 Z',
  r: 'M830.7 796.7 C830.6 791.9 831.9 788.2 833.3 783.3 C834.8 778.4 836.8 772.6 839.3 767.3 C841.8 762.1 844.6 756.8 848.3 751.7 C852.1 746.6 856.7 740.7 861.7 736.7 C866.7 732.6 872.5 729.6 878.3 727.3 C884.2 725.1 890.3 724.1 896.7 723.3 C903.1 722.6 909.4 722.6 916.7 723.0 C923.9 723.4 932.2 724.3 940.0 726.0 C947.8 727.7 956.1 730.3 963.3 733.3 C970.6 736.3 977.5 740.0 983.3 744.0 C989.2 748.0 994.3 752.4 998.3 757.3 C1002.3 762.2 1005.6 768.4 1007.3 773.3 C1009.1 778.2 1009.2 781.9 1008.7 786.7 C1008.1 791.4 1006.4 797.1 1004.0 801.7 C1001.6 806.2 998.4 810.3 994.0 814.0 C989.6 817.7 983.6 821.1 977.3 824.0 C971.1 826.9 964.0 829.6 956.7 831.7 C949.3 833.7 941.7 835.3 933.3 836.3 C925.0 837.3 915.0 837.8 906.7 837.7 C898.3 837.5 890.6 836.5 883.3 835.3 C876.1 834.2 869.7 832.8 863.3 830.7 C856.9 828.6 849.9 825.8 845.0 822.7 C840.1 819.5 836.4 816.0 834.0 811.7 C831.6 807.3 830.8 801.4 830.7 796.7 Z',
} as const

export const CONTACT_COPY = {
  heading: "Let's talk",
  body: "I'm looking for my first full-time role in AI or data. If you have one, or just a messy dataset, write to me.",
} as const
