// Single source of truth for the site's content.
// This is a portfolio, not the resume: themes and highlights here, full detail in the resume.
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
    "I like the unglamorous work that makes production **boring**: clear SLOs, calm incidents, infrastructure you can rebuild instead of repair, and pipelines engineers actually trust.",
    "I've spent the last several years doing that at BlackRock, Juniper Networks/HPE and now IonQ, across AWS, GCP and a lot of Kubernetes. When the right fix is software I write it in **Go or Python**; when it's infrastructure, it goes in **Terraform**. Either way, it should still make sense to whoever is on call at 3 a.m.",
  ],
};

// Headline numbers, shown on the hero "status page".
export const metrics = [
  { label: "Availability sustained across 30+ services", value: "99.9%" },
  { label: "MTTR reduction with AI-assisted triage", value: "−40%" },
  { label: "Kubernetes clusters operated (EKS/GKE)", value: "60+" },
  { label: "DR failover, validated by drills", value: "<15 min RTO" },
];

// "What I do": themes of the work, not a list of resume bullets.
export const focusAreas = [
  {
    title: "Platforms as code",
    summary:
      "Multi-account AWS and GCP foundations built end to end in Terraform and Terragrunt, designed so an environment, or a whole region, can be recreated rather than repaired.",
    tools: ["Terraform", "Terragrunt", "AWS", "GCP", "Packer", "Ansible"],
  },
  {
    title: "Kubernetes at scale",
    summary:
      "Running fleets of EKS and GKE clusters: zero-downtime upgrades, right-sized autoscaling, policy guardrails, and the tooling to debug a misbehaving node down to the syscall.",
    tools: ["Kubernetes", "Karpenter", "Helm", "Argo CD", "Flux CD", "Kyverno"],
  },
  {
    title: "Reliability engineering",
    summary:
      "SLOs and error budgets that drive real decisions, incident command on follow-the-sun rotations, blameless postmortems, drilled disaster recovery, and chaos experiments that find failure modes first.",
    tools: ["SLOs", "Incident response", "Disaster recovery", "AWS FIS", "Capacity planning"],
  },
  {
    title: "Safe, self-service delivery",
    summary:
      "Reusable CI/CD and GitOps workflows with production-readiness gates and rollout health checks, so teams ship often without paging anyone.",
    tools: ["GitHub Actions", "Jenkins", "OPA/Rego", "Go", "Python"],
  },
  {
    title: "Observability",
    summary:
      "Telemetry that answers questions instead of making noise: OpenTelemetry instrumentation, focused dashboards, and burn-rate alerts that page only when users are affected.",
    tools: ["OpenTelemetry", "Datadog", "Prometheus", "Grafana", "CloudWatch"],
  },
  {
    title: "AI for operations",
    summary:
      "Putting LLMs to work for on-call engineers, such as alert triage that recalls how similar incidents were fixed, while keeping AI usage and spend governed.",
    tools: ["Amazon Bedrock", "RAG", "LiteLLM", "Langfuse"],
  },
];

// Career at a glance. Detailed accomplishments live in the resume.
export const experience = [
  {
    company: "IonQ",
    url: "https://ionq.com",
    roles: ["Senior Site Reliability Engineer"],
    period: "2026 – Present",
    summary: "Building the cloud platform and delivery tooling behind IonQ's quantum computing services.",
  },
  {
    company: "HPE (formerly Juniper Networks)",
    url: "https://www.hpe.com",
    roles: ["Site Reliability Engineer II", "Site Reliability Engineer III"],
    period: "2023 – 2026",
    summary:
      "Kept a multi-cluster SaaS platform on AWS and GCP reliable: SLOs, incident command, multi-region DR, chaos engineering and AI-assisted operations.",
  },
  {
    company: "BlackRock",
    url: "https://www.blackrock.com",
    roles: ["Site Reliability Engineer II"],
    period: "2021 – 2023",
    summary: "Reliability, cost efficiency and release safety for Aladdin, BlackRock's investment platform.",
  },
  {
    company: "SS&C Intralinks",
    url: "https://www.intralinks.com",
    roles: ["Site Reliability Engineer Intern"],
    period: "2020 – 2021",
    summary: "Where it started: a public status page, and automating away operational toil.",
  },
];

export const education = [
  { degree: "M.S., Information Systems", school: "Northeastern University", year: "2021" },
  { degree: "B.E., Electronics & Telecommunication", school: "SGSITS, Indore", year: "2018" },
];

// GitHub projects. Fetched at build time by scripts/fetch-github-data.mjs.
export const github = {
  username: "nareshagrawal",
  limit: 6,
  // Repos hidden from the Projects section (forks and archived repos are always hidden).
  exclude: ["nareshagrawal.github.io"],
};
