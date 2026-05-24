// ═══════════════════════════════════════════════════════════════
//  RESUME DATA (from resume_v2.docx)
// ═══════════════════════════════════════════════════════════════

export const RESUME = {
  name: "MOHAMMED AWAIS HUSSAIN A",
  location: "Bengaluru, Karnataka",
  email: "mdawaisah@gmail.com",
  linkedin: "linkedin.com/in/mohammed-awais-hussain",
  github: "github.com/Awais-17",
  education: {
    degree: "Bachelor of Engineering — Computer Science & Engineering",
    period: "Aug 2024 – Aug 2028 (Expected)",
    university: "Presidency University, Bengaluru, Karnataka | 5th Sem",
    coursework: "Data Structures & Algorithms, Object-Oriented Programming, Web Technologies, Database Management",
  },
  experience: [
    {
      title: "Web Development Intern",
      period: "April 2026 – Present",
      company: "PreserveX (Broker Company) | Remote",
      bullets: [
        "Working on web development projects as part of an ongoing internship.",
        "Gaining hands-on experience in building and maintaining web-based applications.",
      ],
    },
    {
      title: "Freelance Web Developer",
      period: "2025 – Present",
      company: "Self-Employed | Bengaluru, Karnataka",
      bullets: [
        "Designed and developed a fully functional website for a local hotel/restaurant client.",
        "Delivered a responsive, visually appealing site tailored to the client's brand and needs.",
        "Managed client communication, requirements gathering, and end-to-end project delivery.",
      ],
    },
  ],
  projects: [
    {
      name: "Hotel Website — Restaurant Client",
      year: "2025",
      desc: "Built a complete restaurant website using HTML, CSS, and JavaScript featuring a menu section, image gallery, and Google Maps integration.",
      tech: ["HTML5", "CSS3", "JavaScript", "Google Maps API"],
    },
    {
      name: "CareAI — Personal Health Companion App",
      year: "2026",
      desc: "Built an AI-powered health companion app with symptom triage, lab report summarization, and medicine information features. Won 3rd place at PROTONEX 2026 National Level Hackathon organized by IEEE ECE & ECE Chapters.",
      tech: ["React", "Python", "AI/ML", "FastAPI"],
    },
    {
      name: "Spot Flaw — Code Bug & Error Detection",
      year: "2026",
      desc: "Identified and fixed code bugs and errors on the spot through rapid analysis and debugging. Won 2nd place at Innovatex 4.0 International Tech Fest, Presidency University.",
      tech: ["Python", "Static Analysis", "AST Parsing"],
    },
  ],
  skills: {
    languages: "Python, Java, JavaScript, SQL, C, Swift",
    web: "HTML5, CSS3, JavaScript (ES6+), Frontend Development, Backend Development, RPA Software Development",
    dsa: "Arrays, Linked Lists, Stacks, Queues, Trees, Sorting & Searching",
    tools: "Git, GitHub, VS Code, Xcode, Hermes, Claude Code, Gemini CLI, Codex, Cursor, Trae, Antigravity",
    ai: "Generative AI Integration, Prompt Engineering, AI-powered App Development",
    soft: "Problem-Solving, Analytical Thinking, Strong Communication, Teamwork, Ability to Work Independently",
  },
  achievements: [
    "3rd Place — PROTONEX 2026 National Level Hackathon (April 2026)",
    "2nd Place — Innovatex 4.0 International Tech Fest (April 2026)",
    "Certificate — Mac OS App Development Workshop using Swift & Xcode (Nov 2025)",
    "Certificate — Claude with the Anthropic API (April 2026)",
    "Actively participated in Deloitte Digital Camp 2026",
  ],
  languages: "English (Professional), Hindi (Native), Urdu (Native), Kannada (Basic)",
} as const;

export const COLORS = {
  black: "#000000",
  neonGreen: "#00ff41",
  neonGreenDim: "#00cc33",
  white: "#ffffff",
  gray: "#888888",
  darkGray: "#1a1a1a",
} as const;

export const NODES = [
  { id: "DIAGNOSIS", label: "DIAGNOSIS", desc: "System Analysis & Debugging", angle: -Math.PI / 2 },
  { id: "SYSTEM", label: "SYSTEM", desc: "Architecture & Infrastructure", angle: -Math.PI / 2 + (2 * Math.PI) / 5 },
  { id: "OUTCOME", label: "OUTCOME", desc: "Results & Achievements", angle: -Math.PI / 2 + (4 * Math.PI) / 5 },
  { id: "CONSOLE", label: "CONSOLE", desc: "Development & Tools", angle: -Math.PI / 2 + (6 * Math.PI) / 5 },
  { id: "DISCOVERY", label: "DISCOVERY", desc: "Research & Exploration", angle: -Math.PI / 2 + (8 * Math.PI) / 5 },
] as const;

export type NodeId = typeof NODES[number]["id"];
