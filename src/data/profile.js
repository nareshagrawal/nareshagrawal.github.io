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

// Career highlights under the live status bars in the hero.
export const metrics = [
  { label: "MTTR cut with AI-assisted alert triage", value: "−40%" },
  { label: "Regional failover, proven in drills", value: "<15 min" },
  { label: "Kubernetes clusters operated (EKS/GKE)", value: "60+" },
  { label: "Latent failure modes found by chaos tests", value: "10+" },
];

// Case studies: the story behind a few results. Context, not confidential detail.
export const caseStudies = [
  {
    id: "dr",
    title: "Failing over a region with one flag",
    context: "HPE · Multi-region AWS",
    metric: { value: "<15 min", label: "recovery time (RTO), with under 5 min of data loss (RPO)" },
    challenge:
      "Disaster recovery that lives in a runbook tends to fail the one time it's needed: steps drift, dependencies change, and nobody has run it end to end.",
    approach:
      "Designed a warm-standby deployment in a second AWS region, kept ready to take traffic. Failing over became a single flag rather than a sequence of manual steps.",
    outcome:
      "Recovery stopped being a plan and became a practice: failover drills validated a recovery time under 15 minutes and data loss under 5 minutes.",
    tags: ["AWS", "Terraform", "Disaster recovery"],
  },
  {
    id: "triage",
    title: "Giving on-call engineers a memory",
    context: "HPE · Incident response",
    metric: { value: "−40%", label: "mean time to resolve (MTTR)" },
    challenge:
      "On-call engineers often start each alert from scratch, even when a similar incident has already been solved and written up. Finding that write-up under pressure is the slow part.",
    approach:
      "Built an AI triage service on Amazon Bedrock for Datadog alerts. It uses retrieval-augmented generation over past incidents to suggest a likely fix in Jira.",
    outcome:
      "Responders begin with context instead of a search, and mean time to resolve dropped by 40%.",
    tags: ["Amazon Bedrock", "RAG", "Datadog", "Python"],
  },
  {
    id: "chaos",
    title: "Breaking things on purpose",
    context: "HPE · Chaos engineering",
    metric: { value: "10+", label: "latent failure modes found and fixed before users hit them" },
    challenge:
      "Some failure modes only show up when real infrastructure misbehaves, and finding them during an incident is the most expensive way to learn.",
    approach:
      "Introduced chaos engineering to the team with AWS Fault Injection Service, running 20+ controlled experiments against our infrastructure to see how it really behaves when things fail.",
    outcome:
      "Found and fixed 10+ latent failure modes before users ran into them. In the same spirit, re-architected an Apache Storm cluster on Auto Scaling groups so replacing a node went from a ~30 minute outage to zero downtime.",
    tags: ["AWS FIS", "Auto Scaling", "Apache Storm"],
  },
];

// Featured first card in "What I do": the software side of the job.
export const toolsFocus = {
  title: "Building tools in Go and Python",
  summary:
    "A lot of my SRE work is software. I write Go services and Python libraries with real test suites, and add a React front end when a dashboard is the right answer. The best tools are the ones on-call engineers trust without reading the source.",
  built: [
    { name: "Rollout-health API", detail: "Go on AWS Lambda; gates every deploy on the real health of the rollout" },
    { name: "Shared CI/CD library", detail: "Python, heavily tested; powers a catalogue of reusable GitHub Actions for self-service GitOps" },
    { name: "Release-validation framework", detail: "Go; automated checks that cut deployment verification time" },
    { name: "LLM spend governance platform", detail: "Go and React; tracks AI token usage per user" },
    { name: "Kubernetes debugging toolbox", detail: "Container image with strace, gdb, lsof and tcpdump for live troubleshooting via kubectl debug" },
  ],
  tools: ["Go", "Python", "pytest", "React", "AWS Lambda", "Docker"],
};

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
  limit: 3,
  // Repos hidden from the Projects section (forks and archived repos are always hidden).
  exclude: ["nareshagrawal.github.io"],
  // Shown as a large card above the grid, regardless of stars.
  featured: {
    repo: "Weather-Alert-API",
    headline: "Event-driven weather alerts on Kubernetes",
    summary:
      "Users set watches on a zip code with rules like “temperature above 90°F”. Three Spring Boot microservices talk over Kafka: the backend publishes watches, a poller checks OpenWeatherMap for every watched zip code every 30 seconds, and a notifier evaluates each reading against the rules, suppressing duplicates and capping how often an alert can fire.",
    flow: ["webapp-backend", "Kafka · watch", "poller", "OpenWeatherMap", "Kafka · weather", "notifier", "MySQL"],
    platform:
      "Runs on a kops-built Kubernetes cluster on AWS, deployed with Helm from a Jenkins pipeline, with Cluster Autoscaler and HPA, an NGINX ingress, Prometheus and Grafana for custom service metrics, and EFK for logs.",
  },
};
