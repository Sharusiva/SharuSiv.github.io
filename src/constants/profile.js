// Personal details, skills and leadership. Sourced from the resume and LinkedIn;
// nothing here is invented. Edit freely.

export const profile = {
  name: 'Sharujan Sivanandam',
  title: 'Lead Systems Analyst, MPBDSP',
  hometown: 'Toronto, Ontario',
  intro:
    'I\'m a Lead Systems Analyst at the Ministry of Public and Business Service Delivery and Procurement (MPBDSP), where I lead production support for the Ontario government\'s financial systems. My background is in Software Engineering at Ontario Tech University.',
  about: [
    'I grew up in Toronto. Most of my working hours go into keeping production systems healthy: triaging incidents, coordinating testing with downstream teams, and turning legacy behaviour into clear requirements for the platforms that replace it.',
    'Outside of that I build across the stack: a donor management platform in .NET and Azure, AI voice and chat agents for Shopify retailers, and IoT fault detection for refrigeration equipment.',
  ],
  email: 'sharujan.sivanandam@ontariotechu.net',
  linkedin: 'https://www.linkedin.com/in/sharujan-sivanandam/',
  github: 'https://github.com/Sharusiva',
  // Set VITE_RESUME_URL (e.g. a shared Drive link) to show resume buttons.
  resume: import.meta.env.VITE_RESUME_URL || '',
};

// Grouped by what each tool is for. No ratings: the experience section shows
// where each one was used.
export const skillGroups = [
  {
    name: 'Languages',
    items: ['C#', 'Java', 'Python', 'JavaScript', 'C', 'C++', 'SQL', 'PL/SQL', 'PHP', 'HTML and CSS', 'XML Schema'],
  },
  {
    name: 'Frameworks and libraries',
    items: ['ASP.NET', 'Blazor WebAssembly', 'React', 'React Native', 'Node.js', 'Express.js', 'Three.js', 'Tailwind CSS', 'TensorFlow'],
  },
  {
    name: 'Cloud and DevOps',
    items: ['Microsoft Azure', 'Azure Functions', 'Azure DevOps', 'Google Cloud Platform', 'CI/CD pipelines', 'Git and GitHub'],
  },
  {
    name: 'Databases',
    items: ['Microsoft SQL Server', 'MySQL', 'MongoDB', 'Stored procedures and migrations'],
  },
  {
    name: 'Testing and quality',
    items: ['xUnit', 'JUnit', 'Selenium', 'SonarQube', 'QA, UAT, regression and E2E testing'],
  },
  {
    name: 'Data, AI and IoT',
    items: ['Power BI', 'Gemini API', 'Langflow', 'Prompt engineering', 'SkySpark Axon', 'Project Haystack'],
  },
  {
    name: 'Practice',
    items: ['Production support', 'Incident triage', 'Agile delivery', 'SDLC', 'Technical documentation'],
  },
];

// Leadership drawn from the roles and competitions above.
export const leadership = [
  {
    title: 'Production support lead',
    org: 'Ministry of Public and Business Service Delivery and Procurement',
    date: '2025 - Present',
    text: 'Moved from co-op analyst to leading production support for the ministry\'s financial systems. I run incident triage, communicate issues and risks directly to clients, allocate regression testing across internal and downstream teams, and work with management on support processes and controls.',
  },
  {
    title: 'QA lead, RIDE-TI',
    org: 'Ministry of Public and Business Service Delivery and Procurement',
    date: '2024 - 2025',
    text: 'Led QA for a machine-learning document processing system for cheques, vouchers and forms: wrote and ran the test scripts, analysed discrepancies and verified vendor fixes.',
  },
  {
    title: 'Prompt engineering lead',
    org: 'Natural Experts',
    date: '2025',
    text: 'Led prompt engineering for AI voice and chat agents used by Shopify store owners, shaping agent behaviour for clarity, intent and tone.',
  },
];

export const competitions = [
  {
    title: 'AI in Education Award',
    event: 'GDSC Hacks 2024',
    text: 'NoteEase, an AI note-taking system built with the Gemini API, TensorFlow and speech-to-text.',
  },
  {
    title: 'Top 7 finalist',
    event: 'Digital Innovation Case Competition',
    text: 'Ascend Together, a LinkedIn network graph that finds the strongest referral paths into a target field.',
  },
];
