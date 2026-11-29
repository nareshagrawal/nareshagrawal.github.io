import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import App from "./App.jsx";
import { caseStudies, experience, github, toolsFocus } from "./data/profile.js";

const snapshot = {
  repos: [
    {
      name: "Weather-Alert-API",
      description: "Microservices",
      url: "https://github.com/nareshagrawal/Weather-Alert-API",
      homepage: null,
      stars: 0,
      forks: 0,
      topics: [],
      pushedAt: "2021-06-14T00:00:00Z",
      languages: [{ name: "Java", pct: 100, color: "#b07219" }],
    },
    {
      name: "multi-cloud-ride-booking",
      description: "Multi-cloud application",
      url: "https://github.com/nareshagrawal/multi-cloud-ride-booking",
      homepage: null,
      stars: 6,
      forks: 2,
      topics: ["kubernetes"],
      pushedAt: "2021-05-03T00:00:00Z",
      languages: [
        { name: "JavaScript", pct: 80, color: "#f1e05a" },
        { name: "HCL", pct: 20, color: "#844FBA" },
      ],
    },
  ],
};

const today = new Date().toISOString().slice(0, 10);
const uptime = {
  target: "https://nareshagrawal.com/",
  last: { at: new Date().toISOString(), ok: true, ms: 120, status: 200 },
  days: [{ date: today, checks: 10, ok: 10, msTotal: 1200 }],
};

const json = (body, ok = true) => Promise.resolve({ ok, status: ok ? 200 : 500, json: () => Promise.resolve(body) });

/** Route fetches by URL: github.json snapshot, live GitHub API, uptime history. */
function mockFetch({ github = () => json(snapshot), api = () => json([]), status = () => json(uptime) } = {}) {
  const fn = vi.fn((url) => {
    if (url.endsWith("github.json")) return github();
    if (url.includes("raw.githubusercontent.com")) return status();
    return api();
  });
  vi.stubGlobal("fetch", fn);
  return fn;
}

describe("App", () => {
  it("renders every section, the case studies and the career timeline", () => {
    mockFetch();
    render(<App />);

    expect(screen.getByRole("heading", { level: 1, name: "Naresh Agrawal" })).toBeInTheDocument();
    for (const id of ["about", "focus", "work", "experience", "projects", "contact"]) {
      expect(document.getElementById(id)).not.toBeNull();
    }
    expect(screen.getByRole("heading", { level: 3, name: toolsFocus.title })).toBeInTheDocument();
    for (const b of toolsFocus.built) expect(screen.getByText(b.name)).toBeInTheDocument();
    for (const c of caseStudies) {
      expect(screen.getByRole("heading", { level: 3, name: c.title })).toBeInTheDocument();
    }
    for (const job of experience) {
      expect(screen.getByRole("heading", { level: 3, name: new RegExp(job.company.replace(/[()&]/g, ".")) })).toBeInTheDocument();
    }
    // Content that must never come back.
    expect(document.body.textContent).not.toMatch(/facebook|instagram|looking for full-time/i);
    // Portfolio, not resume: role-level accomplishment detail stays in the resume.
    expect(document.body.textContent).not.toMatch(/14K\+ LOC|2,000\+ vulnerabilities|97 tests/);
    // Old repos must not advertise how old they are.
    expect(document.body.textContent).not.toMatch(/Updated (Jun|May|Sep|Feb)/);
  });

  it("server-renders real content (pre-render) without touching the network", () => {
    const fetchMock = mockFetch();
    const html = renderToString(<App />);
    expect(html).toContain("Naresh Agrawal");
    expect(html).toContain(caseStudies[0].title);
    expect(html).toContain("Checking status");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("features Weather-Alert-API above the grid, pre-rendered, with live stars once loaded", async () => {
    mockFetch();
    const html = renderToString(<App />);
    expect(html).toContain(github.featured.headline);
    expect(html).toContain("OpenWeatherMap");

    render(<App />);
    const card = screen.getByRole("heading", { level: 3, name: /^Weather-Alert-API/ }).closest("article");
    expect(within(card).getByText("Featured project")).toBeInTheDocument();
    expect(await within(card).findByLabelText("0 stars on GitHub")).toBeInTheDocument();
    expect(within(card).getByRole("img", { name: "Java 100%" })).toBeInTheDocument();
    // Not duplicated in the regular grid.
    expect(screen.getAllByRole("link", { name: /^Weather-Alert-API/ })).toHaveLength(1);
  });

  it("shows live uptime from the probe history", async () => {
    mockFetch();
    render(<App />);
    expect(await screen.findByText("All systems operational")).toBeInTheDocument();
    const panel = screen.getByRole("complementary", { name: /live status/i });
    expect(within(panel).getByText("100%")).toBeInTheDocument();
    expect(within(panel).getByText(/120 ms avg/)).toBeInTheDocument();
    // History starts today, so the legend says when monitoring began instead of "45 days ago".
    expect(within(panel).getByText(/^since [A-Z][a-z]{2} \d{1,2}$/)).toBeInTheDocument();
  });

  it("reports an outage when the latest probe failed", async () => {
    mockFetch({ status: () => json({ ...uptime, last: { ...uptime.last, ok: false, status: 503 } }) });
    render(<App />);
    expect(await screen.findByText("Investigating an outage")).toBeInTheDocument();
  });

  it("degrades gracefully when uptime data is unavailable", async () => {
    mockFetch({ status: () => json({}, false) });
    render(<App />);
    expect(await screen.findByText("All systems operational")).toBeInTheDocument();
    const panel = screen.getByRole("complementary", { name: /live status/i });
    // No invented numbers: without history there is no uptime figure.
    expect(within(panel).queryByText(/uptime$/)).not.toBeInTheDocument();
    expect(within(panel).getByText("collecting data")).toBeInTheDocument();
  });

  it("renders stars and language breakdown from the build-time snapshot", async () => {
    const fetchMock = mockFetch();
    render(<App />);

    const card = (await screen.findByRole("link", { name: /^multi-cloud-ride-booking/ })).closest("article");
    expect(within(card).getByLabelText("6 stars on GitHub")).toHaveTextContent("6");
    expect(within(card).getByText("JavaScript")).toBeInTheDocument();
    expect(within(card).getByRole("img", { name: "JavaScript 80%, HCL 20%" })).toBeInTheDocument();
    // Exactly one live call (the star refresh), never one per repo.
    await waitFor(() => expect(fetchMock.mock.calls.filter(([u]) => u.includes("api.github.com"))).toHaveLength(1));
  });

  it("refreshes star counts live after showing the snapshot", async () => {
    mockFetch({
      api: () =>
        json([
          { name: "Weather-Alert-API", stargazers_count: 1 },
          { name: "multi-cloud-ride-booking", stargazers_count: 7 },
        ]),
    });
    render(<App />);

    const featured = screen.getByRole("heading", { level: 3, name: /^Weather-Alert-API/ }).closest("article");
    expect(await within(featured).findByLabelText("1 star on GitHub")).toBeInTheDocument();
    const card = (await screen.findByRole("link", { name: /^multi-cloud-ride-booking/ })).closest("article");
    expect(await within(card).findByLabelText("7 stars on GitHub")).toBeInTheDocument();
    // Languages still come from the snapshot.
    expect(within(card).getByRole("img", { name: "JavaScript 80%, HCL 20%" })).toBeInTheDocument();
  });

  it("keeps the snapshot stars when the live refresh is rate-limited", async () => {
    mockFetch({ api: () => json({ message: "API rate limit exceeded" }, false) });
    render(<App />);

    const card = (await screen.findByRole("link", { name: /^multi-cloud-ride-booking/ })).closest("article");
    expect(within(card).getByLabelText("6 stars on GitHub")).toBeInTheDocument();
    expect(screen.queryByText(/GitHub's API didn't respond/)).not.toBeInTheDocument();
  });

  it("falls back to a single live GitHub API call when the snapshot is missing", async () => {
    const fetchMock = mockFetch({
      github: () => json({}, false),
      api: () =>
        json([
          {
            name: "ECS",
            fork: false,
            archived: false,
            stargazers_count: 1,
            language: "HCL",
            html_url: "https://github.com/nareshagrawal/ECS",
            pushed_at: "2021-06-14T00:00:00Z",
          },
        ]),
    });
    render(<App />);

    expect(await screen.findByLabelText("1 star on GitHub")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "HCL 100%" })).toBeInTheDocument();
    expect(fetchMock.mock.calls.filter(([u]) => u.includes("api.github.com"))).toHaveLength(1);
  });

  it("shows a friendly message when GitHub is unreachable", async () => {
    mockFetch({ github: () => Promise.reject(new TypeError("network down")), api: () => Promise.reject(new TypeError("network down")) });
    render(<App />);
    expect(await screen.findByText(/GitHub's API didn't respond/)).toBeInTheDocument();
  });
});
