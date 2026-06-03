import { RoadmapStep } from "../types";

export const DEFAULT_ROADMAPS: Record<string, RoadmapStep[]> = {
  "Software Engineer": [
    {
      title: "Foundations of Programming",
      description: "Learn the basics of computer science, algorithms, and data structures. Start with a language like Python or JavaScript.",
      duration: "3-6 months",
      resources: "FreeCodeCamp, CS50 on edX, MDN Web Docs"
    },
    {
      title: "Frontend Development",
      description: "Master HTML, CSS, and modern JavaScript frameworks like React, Vue, or Angular.",
      duration: "6 months",
      resources: "React Documentation, Frontend Masters, Scrimba"
    },
    {
      title: "Backend Development",
      description: "Learn server-side programming (Node.js, Python, or Java), databases (SQL & NoSQL), and API design.",
      duration: "6 months",
      resources: "The Odin Project, MongoDB University, Node.js docs"
    },
    {
      title: "Software Architecture & Devops",
      description: "Understand system design, version control with Git, and deployment practices (Docker, AWS/Azure).",
      duration: "4-6 months",
      resources: "AWS Training, Docker Docs, System Design Primer (GitHub)"
    },
    {
      title: "Personal Projects & Internships",
      description: "Build a portfolio of real-world applications and gain practical experience through internships or open source.",
      duration: "Ongoing",
      resources: "GitHub, LinkedIn, Local networking events"
    }
  ],
  "Data Scientist": [
    {
      title: "Mathematics & Statistics",
      description: "Focus on linear algebra, calculus, probability, and statistical inference.",
      duration: "6 months",
      resources: "Khan Academy, MIT OpenCourseWare"
    },
    {
      title: "Programming for Data Science",
      description: "Master Python and libraries like NumPy, Pandas, and Matplotlib for data manipulation.",
      duration: "4 months",
      resources: "Python Data Science Handbook, Kaggle Courses"
    },
    {
      title: "Machine Learning Foundations",
      description: "Learn supervised and unsupervised learning algorithms and evaluation metrics.",
      duration: "6 months",
      resources: "Andrew Ng's Machine Learning Specialization (Coursera)"
    },
    {
      title: "Advanced Data Analysis & Big Data",
      description: "Explore Deep Learning, Natural Language Processing, and tools like Spark or Hadoop.",
      duration: "6 months",
      resources: "Fast.ai, Google Cloud Training"
    }
  ],
  "UI/UX Designer": [
    {
      title: "Design Principles & Theory",
      description: "Learn about color theory, typography, layout, and visual hierarchy.",
      duration: "3 months",
      resources: "Design of Everyday Things (Book), Interaction Design Foundation"
    },
    {
      title: "Design Tools Mastery",
      description: "Become proficient in tools like Figma, Adobe XD, or Sketch for creating high-fidelity mockups.",
      duration: "3 months",
      resources: "Figma tutorials, YouTube courses"
    },
    {
      title: "User Research & Prototyping",
      description: "Conduct user interviews, create personas, and build interactive prototypes for testing.",
      duration: "4 months",
      resources: "Google UX Design Professional Certificate"
    },
    {
      title: "Portfolio Development",
      description: "Build a strong portfolio showcasing your process and case studies.",
      duration: "Ongoing",
      resources: "Behance, Dribbble, Personal Website"
    }
  ],
  "Cybersecurity Specialist": [
    {
      title: "Networking Basics",
      description: "Understand TCP/IP, DNS, and how data moves across the internet.",
      duration: "3 months",
      resources: "CompTIA Network+, Cisco Networking Academy"
    },
    {
      title: "Security Fundamentals",
      description: "Learn about threats, vulnerabilities, and basic security implementation.",
      duration: "4 months",
      resources: "CompTIA Security+, TryHackMe"
    },
    {
      title: "Ethical Hacking & Penetration Testing",
      description: "Master tools like Kali Linux, Metasploit, and learn how to identify security gaps.",
      duration: "6 months",
      resources: "Hack The Box, OSCP certification"
    },
    {
      title: "Advanced Defense & Compliance",
      description: "Focus on incident response, security auditing, and compliance standards (ISO 27001).",
      duration: "Ongoing",
      resources: "SANS Institute, Cybrary"
    }
  ],
  "Digital Marketer": [
    {
      title: "Marketing Fundamentals",
      description: "Learn about target audience, brand positioning, and the marketing funnel.",
      duration: "2 months",
      resources: "HubSpot Academy, Google Digital Garage"
    },
    {
      title: "SEO & Content Marketing",
      description: "Master search engine optimization and value-driven content creation.",
      duration: "4 months",
      resources: "Moz SEO Guide, Ahrefs Blog"
    },
    {
      title: "Social Media & Paid Advertising",
      description: "Learn how to manage social platforms and run high-ROI ad campaigns on Google/Meta.",
      duration: "4 months",
      resources: "Facebook Blueprint, Google Ads Certification"
    },
    {
      title: "Analytics & Strategy",
      description: "Understand data tracking with GA4 and build data-driven marketing strategies.",
      duration: "Ongoing",
      resources: "Google Analytics Academy"
    }
  ]
};

export const getGenericRoadmap = (careerName: string): RoadmapStep[] => [
  {
    title: "Educational Foundation",
    description: `Begin by researching the core requirements for becoming a ${careerName}. Identify necessary degrees or certifications.`,
    duration: "1-4 years",
    resources: "Coursera, EdX, University Websites"
  },
  {
    title: "Skill Development",
    description: `Focus on mastering the essential technical and soft skills required in the field of ${careerName}.`,
    duration: "6-12 months",
    resources: "Online Tutorials, Books, Workshops"
  },
  {
    title: "Practical Experience",
    description: "Look for internships, entry-level jobs, or volunteer opportunities to apply your knowledge in real-world scenarios.",
    duration: "6 months - 1 year",
    resources: "LinkedIn, Indeed, Handshake"
  },
  {
    title: "Specialization & Networking",
    description: "Connect with professionals in the field and consider specializing in a specific niche to stand out.",
    duration: "Ongoing",
    resources: "Professional Associations, Meetups, Networking Events"
  }
];
