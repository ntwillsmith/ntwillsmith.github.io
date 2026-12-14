export const OWNER = "ntwillsmith";
export const PORTFOLIO = "ntwillsmith.github.io";
const HIDDEN_REPOSITORIES = new Set(["skills-getting-started-with-github-copilot"]);

export function normalizeRepository(repo) {
  if (!repo || repo.owner?.login?.toLowerCase() !== OWNER || typeof repo.name !== "string" || !/^[\w.-]+$/.test(repo.name)) {
    throw new Error("GitHub returned an unexpected repository record.");
  }
  return {
    name: repo.name,
    description: typeof repo.description === "string" ? repo.description : "",
    language: typeof repo.language === "string" ? repo.language : "",
    topics: Array.isArray(repo.topics) ? repo.topics.filter((topic) => typeof topic === "string") : [],
    fork: repo.fork === true,
    archived: repo.archived === true,
    url: `https://github.com/${OWNER}/${encodeURIComponent(repo.name)}`,
  };
}

export function filterProjects(projects, { search = "", type = "all", language = "all" } = {}) {
  const words = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return projects.filter((project) => {
    const text = [project.name, project.description, project.language, ...project.topics].join(" ").toLowerCase();
    return words.every((word) => text.includes(word))
      && (language === "all" || project.language === language)
      && (type !== "original" || !project.fork)
      && (type !== "fork" || project.fork)
      && (type !== "archived" || project.archived);
  }).sort((a, b) => Number(a.archived) - Number(b.archived)
    || Number(b.name === PORTFOLIO) - Number(a.name === PORTFOLIO)
    || a.name.localeCompare(b.name));
}

export async function fetchPublicProjects(fetcher = fetch) {
  const projects = [];
  for (let page = 1; ; page += 1) {
    const response = await fetcher(`https://api.github.com/users/${OWNER}/repos?type=owner&sort=full_name&per_page=100&page=${page}`, {
      headers: { Accept: "application/vnd.github+json" },
      signal: AbortSignal.timeout(15000),
      credentials: "omit",
      referrerPolicy: "no-referrer",
    });
    if (!response.ok) {
      throw new Error(response.status === 403 || response.status === 429
        ? "GitHub’s public API limit was reached. Try again later."
        : `GitHub returned HTTP ${response.status}. Try again later.`);
    }
    const records = await response.json();
    if (!Array.isArray(records)) throw new Error("GitHub returned an unexpected response.");
    projects.push(...records.map(normalizeRepository).filter((project) => !HIDDEN_REPOSITORIES.has(project.name.toLowerCase())));
    if (records.length < 100) return projects;
  }
}
