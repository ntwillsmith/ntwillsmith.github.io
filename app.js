import { filterProjects, fetchPublicProjects, PORTFOLIO } from "./projects.js";

const grid = document.querySelector("#repository-grid");
const search = document.querySelector("#search");
const language = document.querySelector("#language");
const status = document.querySelector("#repository-status");
const refresh = document.querySelector("#refresh-repositories");
const count = document.querySelector("#results-count");
const empty = document.querySelector("#empty-state");
let projects = [{
  name: PORTFOLIO,
  description: "Personal website and project portfolio.",
  language: "",
  topics: [],
  fork: false,
  archived: false,
  url: "https://github.com/ntwillsmith/ntwillsmith.github.io",
}, {
  name: "skills-getting-started-with-github-copilot",
  description: "Exercise: Get started using GitHub Copilot",
  language: "JavaScript",
  topics: [],
  fork: false,
  archived: false,
  url: "https://github.com/ntwillsmith/skills-getting-started-with-github-copilot",
}];

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function renderCard(project) {
  const card = element("article", "repository-card");
  const top = element("div", "card-top");
  const icon = element("span", "repo-icon", "⌘");
  icon.setAttribute("aria-hidden", "true");
  top.append(icon, element("span", "repo-kind", [project.fork ? "Fork" : "Non-fork", project.archived ? "Archived" : ""].filter(Boolean).join(" / ")));
  const heading = element("h4");
  const link = element("a", "", `${project.name} ↗`);
  link.href = project.url;
  heading.append(link);
  const footer = element("div", "card-footer");
  footer.append(element("span", "", project.language || "Language not listed"));
  const source = element("a", "", project.name === PORTFOLIO ? "Project note →" : "View repository ↗");
  source.href = project.name === PORTFOLIO ? "#portfolio-note" : project.url;
  footer.append(source);
  card.append(top, heading, element("p", "", project.description || "No description provided on GitHub. Open the repository to explore its source."), footer);
  return card;
}

function render() {
  const results = filterProjects(projects, {
    search: search.value,
    type: document.querySelector('input[name="type"]:checked').value,
    language: language.value,
  });
  grid.replaceChildren(...results.map(renderCard));
  empty.hidden = results.length !== 0;
  count.hidden = false;
  count.textContent = `${results.length} of ${projects.length} ${projects.length === 1 ? "repository" : "repositories"}`;
}

function updateLanguages() {
  const selected = language.value;
  const options = [...new Set(projects.map((project) => project.language).filter(Boolean))].sort();
  language.replaceChildren(new Option("All languages", "all"), ...options.map((value) => new Option(value, value)));
  language.value = options.includes(selected) ? selected : "all";
}

document.querySelector("#repository-tools").hidden = false;
refresh.hidden = false;
updateLanguages();
search.addEventListener("input", render);
language.addEventListener("change", render);
document.querySelectorAll('input[name="type"]').forEach((input) => input.addEventListener("change", render));
document.querySelector("#reset-filters").addEventListener("click", () => {
  search.value = "";
  language.value = "all";
  document.querySelector('input[name="type"][value="all"]').checked = true;
  render();
  search.focus();
});
refresh.addEventListener("click", async () => {
  refresh.disabled = true;
  grid.setAttribute("aria-busy", "true");
  status.textContent = "Loading public repositories from GitHub…";
  try {
    const latest = await fetchPublicProjects();
    projects = latest;
    updateLanguages();
    render();
    status.textContent = `Loaded directly from public GitHub metadata at ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}. Forks and archives are labeled.`;
    refresh.textContent = "Refresh from GitHub ↻";
  } catch (error) {
    status.textContent = `${error instanceof Error ? error.message : "Could not load GitHub repositories."} ${projects.length} previously shown ${projects.length === 1 ? "repository is" : "repositories are"} still available. You can also browse GitHub using the link below.`;
  } finally {
    refresh.disabled = false;
    grid.removeAttribute("aria-busy");
  }
});
render();
