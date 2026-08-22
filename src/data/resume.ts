export interface ExperienceItem {
  id: string;
  startDate: string;
  endDate: string;
  company: string;
  fullCompany: string;
  location: string;
  role: string;
  highlightMetric?: string;
  logs: string[];
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  githubUrl?: string;
  stack: string[];
  description: string;
  features: string[];
  model?: string;
  accuracy?: string;
  status: string;
  codeSnippet?: string;
}

export interface SkillCategory {
  category: string;
  items: Array<{ name: string; level?: string; subItems?: string[] }>;
}

export interface CertificationItem {
  id: string;
  pkgName: string;
  title: string;
  issuer: string;
  status: string;
}

export interface ResumeData {
  personal: {
    name: string;
    handle: string;
    title: string;
    tagline: string;
    positioning: string;
    location: string;
    email: string;
    phone: string;
    linkedin: string;
    github: string;
    statusTags: string[];
  };
  experiences: ExperienceItem[];
  projects: ProjectItem[];
  skills: SkillCategory[];
  education: {
    degree: string;
    field: string;
    institution: string;
    location: string;
    graduatedYear: string;
    status: string;
    metadata: Record<string, string>;
  };
  certifications: CertificationItem[];
}

export const resumeData: ResumeData = {
  personal: {
    name: "Yash Navin Mishra",
    handle: "yash@portfolio:~$",
    title: "Artificial Intelligence Engineer",
    tagline: "Building practical AI systems from data to deployment.",
    positioning: "Artificial Intelligence graduate with hands-on experience in machine learning, data analysis, geospatial analysis, AI applications, and full-stack development.",
    location: "Nagpur, Maharashtra",
    email: "yashnmisra@gmail.com",
    phone: "+91-7597461334",
    linkedin: "https://linkedin.com/in/yashnmishra",
    github: "https://github.com/yashnmishra",
    statusTags: [
      "[AVAILABLE FOR OPPORTUNITIES]",
      "[PYTHON]",
      "[ML]",
      "[GENAI]",
      "[GEOSPATIAL]"
    ]
  },

  experiences: [
    {
      id: "cmt-gsc",
      startDate: "2025-07",
      endDate: "PRESENT",
      company: "CMT-GSC",
      fullCompany: "Critical Minerals Trackers - GeoSolution Center at IIT-Hyderabad",
      location: "IIT-Hyderabad, India",
      role: "Data Analyst",
      highlightMetric: "97%+",
      logs: [
        "Contributed to 3 major state government projects.",
        "Developed ML models for critical mineral zone prediction.",
        "Worked with Random Forest and XGBoost.",
        "Achieved reported model accuracy above 97%.",
        "Applied spatial interpolation and error analysis.",
        "Used Matplotlib, Seaborn, Plotly and Folium.",
        "Worked on data preprocessing, outlier detection and interpretability."
      ]
    },
    {
      id: "acube-ai",
      startDate: "2024-12",
      endDate: "2025-06",
      company: "ACUBE AI",
      fullCompany: "Acube AI",
      location: "Remote / Office",
      role: "Data Analysis Intern",
      highlightMetric: "40%",
      logs: [
        "Designed and maintained 5+ Power BI dashboards.",
        "Developed AI Q&A bots using Azure AI Foundry.",
        "Reduced manual query resolution time by 40%.",
        "Built cost-efficient Q&A systems using MiniLM and MPNet.",
        "Used MySQL backend.",
        "Executed 3+ data projects for clients."
      ]
    }
  ],

  projects: [
    {
      id: "delta-sense-ai",
      slug: "delta-sense-ai",
      title: "DeltaSense AI",
      category: "Full-Stack Repository Analysis Application",
      githubUrl: "https://github.com/yashnmishra/deltasense_python.git",
      stack: ["Python", "Gemini API", "Docker"],
      status: "COMPLETED",
      description: "A full-stack application enabling users to add Git repositories, compare branches and commits, and generate AI-assisted summaries of code changes.",
      features: [
        "Git repository integration",
        "branch comparison",
        "commit comparison",
        "AI-assisted code summaries",
        "code contextualization",
        "automated documentation generation",
        "Docker containerization"
      ],
      codeSnippet: "$ cd delta-sense-ai\n$ git status\nOn branch main\nYour branch is up to date with 'origin/main'.\n\n[READY] System operational"
    },
    {
      id: "smart-health-consultation",
      slug: "smart-health-consultation",
      title: "Smart Health Consultation for Cardiovascular Risks",
      category: "ML Health Prediction Web Application",
      stack: ["Flask", "Scikit-learn", "SQLite"],
      status: "COMPLETED",
      model: "Decision Tree",
      accuracy: "~85%",
      description: "An intelligent healthcare consultation system predicting cardiovascular risks based on medical parameters with instant visualization.",
      features: [
        "cardiovascular risk prediction",
        "SQLite consultation records",
        "Flask interface",
        "instant risk assessment visualization"
      ],
      codeSnippet: "$ python predict_risk.py --model decision_tree\nAccuracy: 85.4%\nStatus: ACTIVE"
    }
  ],

  skills: [
    {
      category: "LANGUAGES",
      items: [
        { name: "Python" },
        { name: "C/C++" }
      ]
    },
    {
      category: "FRAMEWORKS / TOOLS",
      items: [
        { name: "Flask" },
        { name: "Streamlit" },
        { name: "Postman" },
        { name: "QGIS" },
        { name: "Git" },
        { name: "Power BI" },
        { name: "MS Excel" },
        { name: "MS Office" }
      ]
    },
    {
      category: "LIBRARIES",
      items: [
        { name: "Pandas" },
        { name: "NumPy" },
        { name: "Matplotlib" },
        { name: "Seaborn" },
        { name: "Scikit-learn" },
        { name: "spaCy" }
      ]
    },
    {
      category: "DATABASES",
      items: [
        { name: "MySQL" },
        { name: "PostgreSQL" },
        { name: "SQLite" }
      ]
    },
    {
      category: "PLATFORMS / CLOUD",
      items: [
        { name: "Azure AI Foundry" },
        { name: "AWS", level: "BASIC" }
      ]
    },
    {
      category: "CORE CONCEPTS",
      items: [
        { name: "Machine Learning" },
        { name: "Deep Learning", subItems: ["ANN"] },
        { name: "NLP" },
        { name: "Geospatial Analysis" },
        { name: "Data Visualization" }
      ]
    }
  ],

  education: {
    degree: "BACHELOR OF TECHNOLOGY",
    field: "ARTIFICIAL INTELLIGENCE",
    institution: "G H Raisoni College of Engineering and Management",
    location: "Nagpur, Maharashtra",
    graduatedYear: "2025",
    status: "COMPLETED",
    metadata: {
      EDUCATION_STATUS: "COMPLETED",
      DEGREE: "B.TECH",
      FIELD: "ARTIFICIAL_INTELLIGENCE",
      INSTITUTION: "G H RAISONI COLLEGE OF ENG & MGMT",
      YEAR: "2025"
    }
  },

  certifications: [
    {
      id: "pcap",
      pkgName: "python.pcap",
      title: "PCAP – Python Certification Course",
      issuer: "KodeKloud",
      status: "INSTALLED"
    },
    {
      id: "deep-learning",
      pkgName: "deep-learning.fundamentals",
      title: "Fundamentals of Deep Learning",
      issuer: "NVIDIA",
      status: "INSTALLED"
    },
    {
      id: "sql",
      pkgName: "sql.datacamp",
      title: "SQL",
      issuer: "DataCamp",
      status: "INSTALLED"
    },
    {
      id: "elements-ai",
      pkgName: "elements-of-ai",
      title: "Elements of AI",
      issuer: "University of Helsinki",
      status: "INSTALLED"
    }
  ]
};
