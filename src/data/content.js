/**
 * Site content – single source of truth for nav, challenges, work, education, contact.
 * Edit here to update copy; structure is consumed by App and section components.
 * Nav destinations are fully data-driven: every link has href (and optional external).
 */

export const RESUME_FILES = {
  resumePdf: 'karim-elhakim-cv-ai-engineer-data-analysis.pdf',
  resumeDocx: 'karim-elhakim-cv-ai-engineer-data-analysis.docx'
}

export const CONTACT_INFO = {
  location: 'Family City Compound - Fifth Settlement New Cairo - Cairo',
  email: 'karimali1896@gmail.com',
  phone: '01018999261',
  phoneTel: '+201018999261',
  linkedInUrl: 'https://www.linkedin.com/in/karim-elhakim-200725104/',
  githubUrl: 'https://github.com/KarimElhakim',
  emailSubject: 'Hi%20There',
  emailBody: 'Hi%20Karim,%0D%0A%0D%0A',
  description: "Have a project in mind? I'm currently available for full-time opportunities and collaborations. Let's build something impactful together.",
  formErrorMessage: 'Sorry, there was an error sending your message. Please email me directly at karimali1896@gmail.com'
}

function buildMailto (contact) {
  return `mailto:${contact.email}?subject=${contact.emailSubject}&body=${contact.emailBody}`
}

export const NAV_ITEMS = [
  {
    label: 'Home',
    href: '#home',
    bgColor: '#0D0716',
    textColor: '#fff',
    links: [
      { label: 'About', href: '#home', ariaLabel: 'About Karim' },
      { label: 'Skills', href: '#home', ariaLabel: 'View Skills' }
    ]
  },
  {
    label: 'Experience',
    href: '#experience',
    bgColor: '#170D27',
    textColor: '#fff',
    links: [
      { label: 'Work History', href: '#experience', ariaLabel: 'Work Experience' },
      { label: 'Projects', href: '#projects', ariaLabel: 'View Projects' }
    ]
  },
  {
    label: 'Contact',
    href: '#contact',
    bgColor: '#271E37',
    textColor: '#fff',
    links: [
      { label: 'Email', href: buildMailto(CONTACT_INFO), ariaLabel: 'Email Karim' },
      { label: 'LinkedIn', href: CONTACT_INFO.linkedInUrl, external: true, ariaLabel: 'LinkedIn Profile' },
      { label: 'GitHub', href: CONTACT_INFO.githubUrl, external: true, ariaLabel: 'GitHub Profile' }
    ]
  }
]

export const CHALLENGE_ITEMS = [
  {
    title: 'Backend Development',
    items: [
      'Built scalable .NET Core applications with clean architecture and SOLID principles',
      'Developed RESTful APIs using ASP.NET Core Web API for enterprise applications',
      'Optimized SQL Server databases with efficient T-SQL queries and Entity Framework Core',
      'Implemented robust error handling, logging, and monitoring using Serilog and Application Insights',
      'Designed and maintained microservices architecture with Docker containerization'
    ]
  },
  {
    title: 'Enterprise Integration & Support',
    items: [
      'Integrated applications with SharePoint, ServiceNow, and AgilePoint for seamless workflow automation',
      'Resolved complex production issues by analyzing logs, testing fixes, and coordinating with QA teams',
      'Supported SharePoint migrations, ensuring content and access moved correctly',
      'Created comprehensive documentation and training materials for development teams',
      'Participated in sprint planning and code reviews to improve codebase quality'
    ]
  },
  {
    title: 'Cloud & DevOps',
    items: [
      'Deployed applications to Azure App Services and Azure Functions',
      'Set up CI/CD pipelines using Azure DevOps for automated builds and deployments',
      'Managed containerized services with Docker for consistent development and production environments',
      'Configured Azure Storage and Application Insights for monitoring and analytics'
    ]
  },
  {
    title: 'AI & Machine Learning',
    items: [
      "Completed Master's in Artificial Intelligence with focus on Machine Learning and Data Engineering",
      'Applied AI techniques for backend integration and automation',
      'Worked on optimization and automation using AI models'
    ]
  }
]

export const WORK_HISTORY = [
  {
    title: 'Senior Software Engineer',
    company: 'ITWORX',
    period: '2023 - 2024',
    description: 'Worked on improving backend features in .NET and SQL Server applications, helping make the system more stable and easier to maintain for users and support teams.',
    achievements: [
      'Helped solve several recurring production issues by carefully analyzing logs, testing fixes, and coordinating with QA to ensure changes were safe before deployment',
      'Supported integrations with SharePoint, ServiceNow, and AgilePoint, so information and workflows could move smoothly across different tools used by clients',
      'Participated in sprint planning and discussions about how to make the codebase cleaner and more reliable over time, while keeping delivery on track'
    ],
    logoFile: 'itworx-logo.png'
  },
  {
    title: 'Software Support Specialist',
    company: 'ITWORX',
    period: '2020 - 2023',
    description: 'Supported AgilePoint and other internal applications, helping users resolve issues quickly so they could continue their work without disruptions.',
    achievements: [
      'Worked on handling requests and investigating problems by reviewing logs, testing scenarios, and coordinating with developers when deeper fixes were needed',
      'Participated in SharePoint migrations, ensuring content and access moved correctly and users understood the new environment',
      'Prepared clear documentation and guides to help teams get used to updated features and reduce repeated questions'
    ],
    logoFile: 'itworx-logo.png'
  },
  {
    title: 'Application Support Specialist',
    company: 'ITWORX',
    period: '2019 - 2020',
    description: 'Handled user tickets and technical requests, making sure issues were understood clearly and resolved or escalated in a timely manner.',
    achievements: [
      'Assisted in system configurations and basic integrations as my responsibilities expanded over time',
      'Helped deliver training sessions and walkthroughs when new features were introduced, improving user confidence with the tools'
    ],
    logoFile: 'itworx-logo.png'
  }
]

export const EDUCATION = [
  {
    degree: "Master's in Artificial Intelligence",
    institution: 'University of the West of England (UWE Bristol), UK | Completed: September 2025',
    description: 'Focus areas: Machine Learning, Data Engineering, Applied AI Systems. Relevant work: Backend integration of AI models, optimization, and automation.',
    linkUrl: 'https://courses.uwe.ac.uk/I4001/artificial-intelligence',
    linkText: 'View Course Details →',
    logoFile: 'uwe-logo.png',
    logoFallback: 'uwe-logo.svg'
  },
  {
    degree: 'Bachelor of Engineering in Mechatronics',
    institution: 'Arab Academy for Science and Technology (AAST), Cairo, Egypt | Graduated: 2018',
    description: 'Coursework in programming, control systems, and embedded technologies.',
    linkUrl: 'https://aast.edu/en/programs-courses/program.php?unit_id=353&program_id=136&language_id=1',
    linkText: 'View Course Details →',
    logoFile: 'aast-logo.png',
    logoFallback: null
  }
]
