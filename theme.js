(() => {
  const root = document.documentElement;
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
  let preference = null;

  try {
    const saved = window.localStorage.getItem("portfolio-theme");
    if (saved === "light" || saved === "dark") preference = saved;
  } catch (error) {
    console.warn("Theme preference could not be read; using the system setting.", error);
  }

  function applyTheme() {
    const dark = (preference || (systemTheme.matches ? "dark" : "light")) === "dark";
    root.dataset.theme = dark ? "dark" : "light";
    document.querySelector('meta[name="theme-color"]').content = dark ? "#15231d" : "#f5f4ed";
    const toggle = document.querySelector("#theme-toggle");
    if (toggle) {
      toggle.setAttribute("aria-pressed", String(dark));
      toggle.title = `Switch to ${dark ? "light" : "dark"} mode`;
    }
  }

  applyTheme();
  systemTheme.addEventListener("change", () => {
    if (preference === null) applyTheme();
  });

  document.addEventListener("DOMContentLoaded", () => {
    const toggle = document.querySelector("#theme-toggle");
    const status = document.querySelector("#theme-status");
    applyTheme();
    toggle.hidden = false;
    toggle.addEventListener("click", () => {
      preference = root.dataset.theme === "dark" ? "light" : "dark";
      applyTheme();
      try {
        window.localStorage.setItem("portfolio-theme", preference);
        status.textContent = `${preference === "dark" ? "Dark" : "Light"} mode enabled. Preference saved.`;
      } catch (error) {
        console.warn("Theme preference could not be saved.", error);
        status.textContent = `${preference === "dark" ? "Dark" : "Light"} mode enabled for this visit. Your browser could not save the preference.`;
      }
    });
  });
})();
