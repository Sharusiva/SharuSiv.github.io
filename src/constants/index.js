// Portfolio content. Everything here comes from the resume and LinkedIn profile.

export const experiences = [
  {
    title: 'Lead Systems Analyst',
    company_name: 'Ministry of Public and Business Service Delivery and Procurement',
    date: 'Jun 2026 - Present',
    meta: 'Contract, full-time · Oshawa, ON · On-site',
    points: [
      'Lead production support operations: triaging incidents, assessing resolution options, and recommending fixes and operational workarounds.',
      'Manage testing and regression cycles by allocating work, coordinating resources, and ensuring testing is completed across internal and downstream teams.',
      'Work directly with clients as the production support lead, communicating active issues, risks, resolutions, and operational updates.',
      'Partner with management and senior stakeholders to develop and improve production support processes, controls, and procedures.',
      'Coordinate proactive safeguards, including service and backend health checks and monitoring inbound/outbound processing to catch stuck or failed transactions.',
    ],
  },
  {
    title: 'Software Developer Intern',
    company_name: 'Riipen · FuturePath Program',
    date: 'May 2026 - Aug 2026',
    meta: 'Internship · Remote · EMA Money nonprofit donation platform',
    points: [
      'Built donor and donation management features end to end with Blazor WebAssembly (C#/.NET), Azure Functions, and SQL Server, from schema changes and stored procedures to REST endpoints and UI.',
      'Secured write endpoints against multi-tenant data leakage by deriving organization and user identity from the authenticated session instead of client-supplied values.',
      'Diagnosed and fixed defects that were silently discarding user data, including a dependency-injection fault and a mismatched API response contract.',
      'Wrote xUnit unit and integration tests and authored idempotent SQL migration scripts with documented deployment sequencing.',
      'Redesigned the duplicate-donor workflow and worked through pull requests and code review with a senior engineer.',
    ],
  },
  {
    title: 'Production Support Analyst',
    company_name: 'Ministry of Public and Business Service Delivery and Procurement',
    date: 'Sep 2024 - Jun 2026',
    meta: 'Contract, full-time · Oshawa, ON · On-site',
    points: [
      'Triaged production support tickets from Revenue and Data Processing teams, investigating application and operational issues to find root cause and ownership.',
      'Developed workarounds and operational fixes to keep critical data processing on schedule while longer-term resolutions were investigated.',
      'Escalated application defects to external vendors with investigative findings and supported permanent fixes.',
      'Coordinated testing with downstream partners and supported day-to-day operations, issue prioritization, and resolution.',
    ],
  },
  {
    title: 'AI Intern',
    company_name: 'Natural Experts',
    date: 'Jan 2025 - Apr 2025',
    meta: 'Contract, part-time · Pickering, ON · Remote',
    points: [
      'Engineered and deployed AI voice and chat agents that help Shopify store owners with team training, customer engagement, and business insights.',
      'Contributed to the AI deployment and optimization strategy, improving model performance and engagement by 20%.',
      'Led prompt engineering to shape agent behaviour for clarity, intent alignment, and a domain-specific tone across store operations.',
      'Designed custom prompts and conversation flows from client use cases so agents could answer accurately on specialised business knowledge.',
      'Built edit-logging and version control for agent reliability, contributing to a 10% increase in customer satisfaction.',
      'Worked with the product team to embed business logic into conversations, such as explaining performance trends and guiding setup.',
    ],
  },
  {
    title: 'Junior Developer / Junior Systems Analyst',
    company_name: 'Ministry of Public and Business Service Delivery and Procurement',
    date: 'Sep 2024 - Aug 2025',
    meta: 'Co-op · Hybrid',
    points: [
      'Led end-to-end testing and deployment cycles (QA, UAT, regression, smoke, and E2E) for a financial system that transfers millions of dollars across ministries, contributing to 80% of QA test completion.',
      'Diagnosed production issues by analysing logs, database queries, and system flows across distributed systems, then fixed or escalated them.',
      'Transitioned into a production support lead role, managing daily client communication and triaging live issues through eSMT.',
      'Authored technical documentation and specifications that translated legacy system behaviour into requirements for modernized platforms.',
      'Led QA testing for RIDE-TI, a machine-learning document processing solution for cheques, vouchers, and forms: wrote and ran test scripts, analysed discrepancies, and verified vendor fixes.',
      'Automated defect reporting with Python and Selenium scripts that produce daily ticket summaries and progress statistics.',
      'Used Azure DevOps for continuous integration and testing workflows.',
      'Kept the team and vendors aligned through SharePoint and Microsoft Office for timely issue resolution.',
    ],
  },
  {
    title: 'Software Developer Intern · Fault Detection',
    company_name: 'Brilliant Catalyst',
    date: 'Jan 2024 - Apr 2025',
    meta: 'Internship · Toronto, ON · Remote',
    points: [
      'Built a Fault Detection and Diagnostics (FDD) system that proactively identifies refrigeration inefficiencies across restaurant and grocery chains.',
      'Wrote AXON scripts on existing IoT infrastructure to make use of sensor data from equipment across many store locations.',
      'Translated temperature thresholds, energy usage patterns, and refrigerant safety requirements from stakeholders into fault rules.',
      'Applied Project Haystack standards to label and manage data points for diagnostics.',
      'Plugged fault logic into a real-time equipment monitoring UI used by store managers, enabling instant alerts for food safety and compliance.',
    ],
  },
  {
    title: 'Software Developer Intern · WIL Program',
    company_name: 'Brilliant Catalyst',
    date: 'Dec 2023 - Apr 2024',
    meta: 'Contract, full-time · Oshawa, ON',
    points: [
      'Developed, tested, and shipped PHP quiz code integrated with MathJax and LaTeX for richer math rendering.',
      'Worked across the full development cycle (testing, development, and deployment) with regular updates to supervisors.',
      'Kept code maintainable with templated quiz questions and XAMPP servers for deployment testing.',
    ],
  },
];

export const education = {
  degree: 'Bachelor of Engineering (Honours), Software Engineering',
  school: 'Ontario Tech University',
  coursework: [
    'Data Structures & Algorithms',
    'Design and Analysis of Algorithms',
    'Software Design & System Architecture',
    'Operating Systems',
    'Systems Programming',
    'Computer Networks',
    'Distributed Systems',
    'Cloud Computing',
    'Computer Security',
    'Data Management Systems',
    'Software Quality',
    'UI/UX Design',
    'Software Project Management',
    'Intro to AI Systems',
    'Digital Systems',
    'Embedded Systems',
    'Modelling & Simulation',
  ],
};

export const projects = [
  {
    name: 'Ascend Together',
    award: 'Digital Innovation Case Competition · Top 7 finalist',
    description:
      'Full-stack app that builds a LinkedIn network graph from user-uploaded data, weights each connection to find the best referral paths into a target field, and includes an AI chatbot assistant. Shipped with CI/CD pipelines.',
    tags: ['Full-stack', 'Graph algorithms', 'AI chatbot', 'CI/CD'],
    link: 'https://ascend-together.vercel.app/',
    linkText: 'Open the app',
  },
  {
    name: 'Multiroom Music Hub',
    description:
      'Distributed music player with private listening rooms: every device in a room plays the same song in sync. Three identical Flask servers sit behind an NGINX load balancer and share state through PostgreSQL and Redis, so any server can fail without the music stopping. Uses Cristian\'s algorithm for clock sync, Redis pub/sub between servers, and row locks to order playback commands.',
    tags: ['Python', 'Flask', 'Socket.IO', 'React', 'NGINX', 'PostgreSQL', 'Redis', 'Docker'],
    repo: 'https://github.com/Sharusiva/MultiroomMusicHub',
  },
  {
    name: 'NoteEase',
    award: 'GDSC Hacks 2024 · AI in Education Award',
    description:
      'AI-driven note-taking system built on the MERN stack, using the Google Gemini API, TensorFlow, and speech-to-text. I contributed to the end-to-end AI strategy and model deployment.',
    tags: ['MERN', 'Gemini API', 'TensorFlow', 'Speech-to-text'],
    link: 'https://shorturl.at/ZEsiU',
    linkText: 'Project details',
    repo: 'https://github.com/Sharusiva/GDSC_Hacks2024',
  },
  {
    name: 'Navara AI',
    description:
      'Clinical referral assistant built with two teammates. Handles structured patient intake, predicts a likely condition with a trained model, maps it to the right specialist, and generates a FHIR-compliant referral.',
    tags: ['Python', 'Streamlit', 'Machine learning', 'SQLAlchemy', 'FHIR'],
    repo: 'https://github.com/Sharusiva/NavaraAI',
  },
  {
    name: 'Rental Housing Management System',
    description:
      'LAMP-stack system for managing rental housing. Designed the architecture, ERD schema, normalization strategy, and PHP module specs, then built the backend data flows, SQL views, and reporting dashboards.',
    tags: ['Linux', 'Apache', 'MySQL', 'PHP'],
    repo: 'https://github.com/Sharusiva/rental_management_app',
  },
  {
    name: 'Rental Marketplace (Android)',
    description:
      'Android app for listing and finding rentals. Landlords add and edit properties; renters search listings, see nearby listings on a Google Map using their location, and message landlords in an in-app inbox.',
    tags: ['Kotlin', 'Android', 'Google Maps', 'SQLite'],
    repo: 'https://github.com/Sharusiva/RentalMarketplace',
  },
  {
    name: 'Battery Health Prediction',
    description:
      'Predicts the State of Health of lithium-ion battery packs from the voltages of their 21 cells using linear regression, then flags each pack as healthy or problematic against a threshold. Evaluated with regression metrics and a confusion matrix.',
    tags: ['Python', 'scikit-learn', 'pandas', 'Jupyter'],
    repo: 'https://github.com/Sharusiva/SOHBatteryBot',
  },
  {
    name: '3D Portfolio: Toronto',
    description:
      'This site. A procedurally built Toronto hillside in React Three Fiber: one road curve drives the terrain grading, sidewalks, street furniture and the car, and the page scroll maps to the car\'s position along it. A procedurally modelled Nissan Kicks climbs from the Harbourfront to the CN Tower.',
    tags: ['React', 'Three.js', 'React Three Fiber', 'GLSL', 'Tailwind CSS'],
    repo: 'https://github.com/Sharusiva/SharuSiv.github.io',
  },
  {
    name: 'Python Automated Instagram Bot',
    description:
      'Automated Instagram bot that replies to messages and follows users for a given account and set of messages.',
    tags: ['Python', 'Selenium'],
    repo: 'https://github.com/Sharusiva/SeleniumAutomatedInstaBot',
  },
  {
    name: 'Number Systems Programmer Calculator',
    description:
      'Programmer calculator that converts between binary, hexadecimal, octal and decimal.',
    tags: ['C++'],
    repo: 'https://github.com/Sharusiva/c-programming-calculator',
  },
];
