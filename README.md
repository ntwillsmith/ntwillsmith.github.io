# ntwillsmith.github.io

A personal portfolio with an original paper-and-forest visual design, a public
repository browser, a featured project, and project notes. Plain HTML, CSS, and
JavaScript; no dependencies, framework, tracking, cookies, or build service.

## Preview locally

Install Node.js 22 or later. No `npm install` is needed.

```powershell
npm run dev
```

Open <http://127.0.0.1:4173>. Stop the server with Ctrl+C. Use HTTP rather than
opening `index.html` directly, because browsers restrict local ES modules.

```powershell
npm run check
npm test
npm run build
```

The build copies only public website files into `_site`; scripts, tests, and
repository configuration are not published. Automated checks cover filtering,
search, ordering, GitHub pagination and failure paths, local asset/anchor links,
and the manual deployment requirement. They do not replace a real browser review.

## Content and factual boundaries

- `index.html`: introduction, featured project, project note, and About section.
  The biography covers the user-provided "not THE Will Smith" handle origin,
  Dynamics/Power Platform work since 2016, and current Solution Architect work
  building agents with Copilot Studio.
  No employment, credentials, project results, or benchmarks have been inferred.
- `styles.css`: colors, layout, responsive breakpoints, and reduced-motion behavior.
- `app.js`: initial repository snapshot and accessible browser interactions.
- `projects.js`: public GitHub API loading, metadata normalization, and filtering.
- `theme.js`: pre-paint theme selection and the accessible light/dark toggle.
- `assets/profile.png`: the owner's supplied profile portrait, served locally
  rather than hotlinked from LinkedIn. Replace this file to update the picture;
  update the image dimensions and alt text in `index.html` if needed.
- `assets/favicon.svg`: original local favicon. Decorative artwork is CSS.

The initial snapshot was verified against the public GitHub API on December 14,
2026. It includes the account's two public repositories: this website and
`skills-getting-started-with-github-copilot`, using their public descriptions and
language metadata. The latter is explicitly described as a learning exercise;
"Non-fork" reports GitHub's fork flag, not original authorship or completion.
The profile had no public name or biography; the About section instead uses the
handle's origin and career summary supplied directly by the owner.
The site's HTML/CSS/JavaScript and decorative artwork are original, not copied
from the reference portfolio. The portrait was supplied separately by the owner.

**Load from GitHub** requests the account's current public repositories directly
from `api.github.com`, only after the visitor clicks. It paginates through every
result, keeps descriptions as plain text, labels forks/archives, and does not
request private data or credentials. GitHub receives the visitor's network
request. No other external requests are needed. On an API limit, timeout, or
failed page, the previous complete list stays visible with an explanatory status
message; a partial list is never substituted. Reloading returns to the small
offline snapshot. Repository data is not stored in the browser or automatically
synced in the background.

## Light and dark mode

The header's **Dark mode** toggle switches the entire palette, including cards,
artwork, forms, and focus indicators. On a first visit the site follows the
operating system's color preference, including changes while the page is open.
An explicit toggle choice is saved locally as `portfolio-theme` and overrides
the system setting on future visits. Clear that local-storage entry to return
to following the system. The saved theme is applied before the stylesheet loads
to avoid a flash of the wrong palette.

Only this non-sensitive preference is stored; nothing is sent to a server. If
storage is blocked, the toggle still works for the current page and announces
that the choice could not be saved. Without JavaScript the original light
palette remains readable and the inactive toggle stays hidden.

To add repositories to the offline snapshot, verify their public GitHub metadata,
then update the `projects` array in `app.js` **and** the fallback cards inside
`#repository-grid` in `index.html`. Keep names, descriptions, language, fork, and
archive flags factual. Link to the public source; don't write personal results
without first-hand evidence. Do not put tokens, private data, or credentials in
this public repository.

To feature another project, edit the featured article in `index.html` and add a
corresponding note with a unique ID. Link to that ID from the feature. The initial
note describes this site's implementation, not a fictional earlier project.

## Review before publication

Check desktop and narrow mobile widths, keyboard navigation and visible focus,
the skip link, search, combined language/type filters, the empty state and reset,
and loading/error messages. Check that the site remains readable with JavaScript
disabled and that reduced-motion settings are respected. Verify the biography,
project descriptions, and outbound links before sharing.

## Publish only when ready

Nothing is automatically deployed on push. The checks workflow validates changes;
the separate Pages workflow requires a deliberate manual action.

1. Review the initial version and replace any content you want to personalize.
2. Commit and push your reviewed work to `main` (or merge a reviewed branch).
3. In repository **Settings > Pages > Build and deployment**, choose
   **GitHub Actions** as the source.
4. In **Actions > Publish portfolio to GitHub Pages**, choose **Run workflow**
   on **main**. Only this branch is permitted by the workflow.
5. After deployment succeeds, visit <https://ntwillsmith.github.io/>.

This workflow does not itself configure the repository's Pages source. That
setting and the explicit workflow run remain publication steps for the owner.
For later updates, push reviewed changes and manually run the workflow again.
