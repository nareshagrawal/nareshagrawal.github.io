// Single source of truth for the site's content.
// Inline **double asterisks** render as bold highlights. No HTML is ever injected.

export const SITE_URL = "https://nareshagrawal.com";

export const profile = {
  name: "Naresh Agrawal",
  firstName: "Naresh",
  title: "Senior Site Reliability Engineer",
  company: "IonQ",
  location: "San Francisco Bay Area",
  email: "nareshagrawal316@gmail.com",
  links: {
    github: "https://github.com/nareshagrawal",
    linkedin: "https://www.linkedin.com/in/naresh-agrawal/",
  },
  tagline:
    "I build and run the platforms that keep large-scale distributed systems fast, safe to change, and boring in production.",
  about: [
    "I'm a Senior Site Reliability Engineer with **5+ years** building and operating large-scale distributed systems at BlackRock, Juniper Networks/HPE, and now IonQ.",
    "Most of my work sits where software engineering meets operations: I write production **Go and Python**, build multi-account AWS/GCP platforms as code with **Terraform and Terragrunt**, and have operated **60+ Kubernetes clusters**. I care about SLOs and error budgets, calm incident command, disaster recovery that has actually been drilled, and observability that helps engineers rather than paging them.",
    "I hold an M.S. in Information Systems from Northeastern University, Boston.",
  ],
};

// Headline numbers, shown on the hero "status page".
export const metrics = [
  { label: "Availability sustained across 30+ services", value: "99.9%" },
  { label: "MTTR reduction with AI-assisted triage", value: "−40%" },
  { label: "Kubernetes clusters operated (EKS/GKE)", value: "60+" },
  { label: "DR failover, validated by drills", value: "<15 min RTO" },
];

export const experience = [
  {
    company: "IonQ",
    location: "Santa Clara, CA",
    url: "https://ionq.com",
    roles: [
      {
        title: "Senior Site Reliability Engineer",
        period: "Nov 2026 – Present",
        highlights: [
          "Took **dev, stage, and prod live in 4 weeks**: built a multi-account AWS platform from scratch in Terraform/Terragrunt (EKS, Karpenter, Aurora, MSK, Lambda, Bedrock) and moved **20+ microservices** off legacy clusters.",
          "Developed a **Python CI/CD library (14K+ LOC, 500 tests)** powering **28 reusable GitHub Actions** for self-service GitOps.",
          "Authored a production-readiness standard of **15+ OPA/Rego PR gates** (PDBs, HPA, non-root) that **all 20+ services** pass.",
          "Designed region-agnostic IaC where **one variable rebuilds the full EKS stack in the DR region**, verified by a test rebuild.",
          "Wrote a **Go Lambda rollout-health API (97 tests)** that gates every deploy; fixed false verdicts caused by crash-looping pods.",
          "Built an EKS debugging toolbox image (strace, gdb, lsof, tcpdump) for live **Linux troubleshooting** via kubectl debug.",
        ],
      },
    ],
  },
  {
    company: "HPE (formerly Juniper Networks)",
    location: "Sunnyvale, CA",
    url: "https://www.hpe.com",
    roles: [
      {
        title: "Site Reliability Engineer III",
        period: "Jul 2025 – Oct 2026",
        highlights: [
          "**Cut MTTR 40%** with an AI triage service on Amazon Bedrock for Datadog alerts; RAG over past incidents suggests fixes in Jira.",
          "Led major outages as **incident commander** in a 24x7 follow-the-sun on-call (US/EU/India) across **60+ clusters**; mentored 2 SREs.",
          "Defined SLOs and error budgets for **30+ services**, sustaining **99.9% availability** with Datadog burn-rate alerting.",
          "Designed warm-standby multi-region AWS DR with one-flag failover; drills validated **<15 min RTO / <5 min RPO**.",
          "Developed a Go/React AI governance platform tracking per-user LLM token spend, **cutting AI spend 30%**.",
          "Introduced chaos engineering: **20+ AWS FIS experiments** found and fixed **10+ latent failure modes**.",
          "Re-architected Apache Storm on Auto Scaling groups for **zero-downtime** node replacement (previously a ~30 min outage).",
        ],
      },
      {
        title: "Site Reliability Engineer II",
        period: "May 2023 – Jun 2025",
        highlights: [
          "Automated migrations across **60+ EKS/GKE clusters** (Go/React, Python health checks), **lifting CI/CD failure detection 30%**.",
          "Led CVE remediation across 10 AWS accounts, patching **2,000+ vulnerabilities**; cut patch MTTR from months to **2 weeks**.",
          "Load-tested services with JMeter, **improving latency 25%**; **cut compute cost 20%** with spot instances and autoscaling.",
          "Refactored shared Terraform modules, **cutting provisioning time 40%** and enabling reuse across **4 business units**.",
          "Rolled out OpenTelemetry and Datadog agents for logs, metrics, and alerts, **cutting alert noise 30%**.",
          "Ran **zero-downtime Kubernetes upgrades** across **20+ EKS/GKE clusters**.",
        ],
      },
    ],
  },
  {
    company: "BlackRock",
    location: "Atlanta, GA",
    url: "https://www.blackrock.com",
    roles: [
      {
        title: "Site Reliability Engineer II",
        period: "Oct 2021 – Mar 2023",
        highlights: [
          "**Cut infrastructure costs 20%** through capacity planning and performance tuning.",
          "Primary on-call for Aladdin, BlackRock's investment platform; led postmortems that **cut repeat incidents 15%**.",
          "Built a Go-based release-validation framework, **cutting deployment verification time 30%**.",
          "Hardened AWS/GCP foundations: secure VPCs, least-privilege IAM, and Packer/Ansible images via Terraform.",
        ],
      },
    ],
  },
  {
    company: "SS&C Intralinks",
    location: "Waltham, MA",
    url: "https://www.intralinks.com",
    roles: [
      {
        title: "Site Reliability Engineer Intern",
        period: "Jun 2020 – Jan 2021",
        highlights: [
          "Launched a public status page on cloud monitoring and scripted routine ops (log rotation, health checks, restarts) to cut toil.",
        ],
      },
    ],
  },
];

export const skills = [
  { group: "Languages", items: ["Go", "Python", "JavaScript", "React", "Next.js", "Java", "Bash", "SQL", "pytest", "Go testing"] },
  { group: "Cloud & Serverless", items: ["AWS EKS", "EC2", "Lambda", "Aurora", "MSK", "Amplify", "Bedrock", "VPC", "IAM", "GCP GKE"] },
  { group: "Containers & GitOps", items: ["Kubernetes", "Karpenter", "Helm", "Docker", "Flux CD", "Argo CD"] },
  { group: "Linux & Debugging", items: ["Linux administration", "strace", "lsof", "gdb", "tcpdump", "sysstat", "iproute2"] },
  { group: "IaC & CI/CD", items: ["Terraform", "Terragrunt", "CloudFormation", "Ansible", "Packer", "GitHub Actions", "Jenkins"] },
  { group: "Reliability", items: ["SLOs & error budgets", "Incident command", "DR (RTO/RPO)", "Chaos engineering (AWS FIS)", "Capacity planning"] },
  { group: "Observability", items: ["Datadog", "OpenTelemetry", "Prometheus", "Grafana", "CloudWatch", "ELK Stack", "JMeter"] },
  { group: "Security, Data & AI", items: ["Kyverno", "OPA/Rego", "Vault", "Wiz", "Kafka", "Flink", "Storm", "ClickHouse", "LiteLLM", "Langfuse"] },
];

export const education = [
  {
    degree: "M.S., Information Systems",
    school: "Northeastern University",
    location: "Boston, MA",
    year: "2021",
  },
  {
    degree: "B.E., Electronics & Telecommunication",
    school: "Shri G.S. Institute of Technology and Science (SGSITS)",
    location: "Indore, India",
    year: "2018",
  },
];

// GitHub projects. Fetched at build time by scripts/fetch-github-data.mjs.
export const github = {
  username: "nareshagrawal",
  limit: 6,
  // Repos hidden from the Projects section (forks and archived repos are always hidden).
  exclude: ["nareshagrawal.github.io"],
};
