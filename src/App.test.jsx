import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import App from "./App.jsx";
import { experience } from "./data/profile.js";

const snapshot = {
  repos: [
    {
      name: "Uber",
      description: "Multi-cloud application",
      url: "https://github.com/nareshagrawal/Uber",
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

const jsonResponse = (body, ok = true) => Promise.resolve({ ok, status: ok ? 200 : 500, json: () => Promise.resolve(body) });

describe("App", () => {
  it("renders every section and the full experience history", () => {
    vi.stubGlobal("fetch", vi.fn(() => jsonResponse(snapshot)));
    render(<App />);

    expect(screen.getByRole("heading", { level: 1, name: "Naresh Agrawal" })).toBeInTheDocument();
    for (const id of ["about", "focus", "experience", "projects", "contact"]) {
      expect(document.getElementById(id)).not.toBeNull();
    }
    for (const job of experience) {
      expect(screen.getByRole("heading", { level: 3, name: new RegExp(job.company.replace(/[()&]/g, ".")) })).toBeInTheDocument();
    }
    // Content that must never come back.
    expect(document.body.textContent).not.toMatch(/facebook|instagram|looking for full-time/i);
    // Portfolio, not resume: role-level accomplishment detail stays in the resume.
    expect(document.body.textContent).not.toMatch(/14K\+ LOC|2,000\+ vulnerabilities|97 tests/);
  });

  it("renders stars and language breakdown from the build-time snapshot", async () => {
    const fetchMock = vi.fn(() => jsonResponse(snapshot));
    vi.stubGlobal("fetch", fetchMock);
    render(<App />);

    const card = (await screen.findByRole("link", { name: /^Uber/ })).closest("article");
    expect(within(card).getByLabelText("6 stars on GitHub")).toHaveTextContent("6");
    expect(within(card).getByText("JavaScript")).toBeInTheDocument();
    expect(within(card).getByRole("img", { name: "JavaScript 80%, HCL 20%" })).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toMatch(/github\.json$/);
  });

  it("falls back to a single live GitHub API call when the snapshot is missing", async () => {
    const fetchMock = vi.fn((url) =>
      url.endsWith("github.json")
        ? jsonResponse({}, false)
        : jsonResponse([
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
    );
    vi.stubGlobal("fetch", fetchMock);
    render(<App />);

    expect(await screen.findByLabelText("1 star on GitHub")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "HCL 100%" })).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("shows a friendly message when GitHub is unreachable", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.reject(new TypeError("network down"))));
    render(<App />);
    expect(await screen.findByText(/GitHub's API didn't respond/)).toBeInTheDocument();
  });
});
