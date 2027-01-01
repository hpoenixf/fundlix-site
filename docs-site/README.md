# Fundlix product site

This directory owns the bilingual product introduction, trial and operator paths. Technical learning and implementation articles stay on the separate engineering site; the Reading page only curates links and short original summaries.

- English: new canonical root `https://fundlix.net/`
- 简体中文: `https://fundlix.net/zh-CN/`
- The source build retains the existing legacy-compatible static representation; the single publisher projects canonical URLs and article links to the new domain. Old personal-blog paths are unaffected during cutover.
- User products: the homepage and Agent/Pass introduction lead with real household questions and browser examples, with a single short engineering ecosystem entrance. The old home fragment IDs still point to that entrance.
- Technology products: `/engineering/` and `/zh-CN/engineering/` introduce Data, Eval, Suite and DevOps as independent products. They link back to user products and forward to developer documentation. Existing Data/Eval/Suite detail pages remain available, including historical URLs and anchors; their navigation is now in the technology-product context.
- Developer documentation: `/developers/` and `/zh-CN/developers/` are compact independent documentation indexes. Seven documentation tabs open distinct static pages at `/developers/{agent,cli,data,eval,suite,pass,devops}/` and their `/zh-CN/` peers. Agent server and npm CLI have independent pages. Historic Agent CLI anchors resolve to links to the corresponding sections on the CLI page. Each page shows only that product's installation/initialization, API/CLI/MCP and architecture references. Language links retain the exact product route; tab navigation works with native links without JavaScript.
- The developer index also supports package-first readers at `/developers/#npm-packages` (and its Chinese peer). Each npm package has a stable index anchor, one task, its exact registry version, and a direct link to its own guide. CLI is not the Agent server; DSH and Codex/OpenCode adapters do not share a quick start with the synthetic SDK. DevOps remains a source-only project.
- The technical article library remains an independent reading experience. Product introductions do not duplicate its articles or developer API reference.


## Edit, check and preview

    node docs-site/build.mjs
    node docs-site/check.mjs
    python3 -m http.server 8080 --bind 127.0.0.1 --directory docs-site/public

Open http://127.0.0.1:8080/. The pages use relative links that also work below the production mount. The automated check verifies the nested path and all exact generated outputs. No new package is needed.

To preview the production mount locally, run these commands from the repository root instead:

    node docs-site/build.mjs
    preview_dir="$(mktemp -d)"
    mkdir "$preview_dir/fundlix"
    cp -R docs-site/public/. "$preview_dir/fundlix/"
    python3 -m http.server 8080 --bind 127.0.0.1 --directory "$preview_dir"

If the quick-preview server is running, stop it first to free port 8080. Open
http://127.0.0.1:8080/fundlix/ and http://127.0.0.1:8080/fundlix/zh-CN/. From the
English home page, switch to 简体中文, then open the product tab and confirm it
stays under /fundlix/zh-CN/. Stop the server with Ctrl+C when done; the temporary
directory can then be removed. Canonical URLs and the sitemap still identify the
production site. This recipe serves a local copy only; it does not publish anything.

Change localized copy in content.mjs, interactive sections in showcase.mjs and shared layout/SEO in build.mjs, regenerate the public HTML and sitemap, then submit both sources and the outputs in the same pull request. Keep the roadmap and pilot claims distinct from release-backed product functionality. Link to the repository's current Node.js requirements rather than maintaining a second copy. Existing home section anchors remain stable.

## Versioned developer documentation

The sixteen developer pages (two indexes and seven localized reference pages per language) and machine-readable `/developers/contracts.json`
are generated from `developer-contracts.json` and `developer-catalog.json`.
The catalog defines public product identities, publication type, and the
authoritative docs paths; the lock binds the exact source commit, tree and
document blobs. Agent server and npm CLI are independent releases. Data, Eval
and Suite use actual published npm API declarations, not similarly versioned
source files on main. Pass is an explicit alpha-only npm next preview; DevOps is a source preview. The
architecture map for the server comes from its reviewed module-status JSON.
Selected interfaces are generated from exact public code and declarations:
published manifest exports/bin, named exports from verified package declaration
bytes, CLI command source/help, TypeScript declarations, MCP tool schemas
(top-level arguments only; nested schemas remain linked), and the Suite catalog.
Agent's documented source application operations are checked against its exported
source façade, rather than labeling arbitrary internal functions as SDK APIs.
Quick-start commands are selected from the exact repository tutorials; where the
tutorial uses latest or an old example version, the command retains its documented
form and substitutes the verified npm release version. Pass uses a separate verified alpha next channel, not stable latest; source previews never
claim stable releases or real-data qualification. Each bounded excerpt and
guide is HTML-escaped and links to the complete immutable source. Registry
declarations and verified archive bytes are labeled separately.

Run `python3 docs-site/sync-developer-contracts.py` to check the official
sources without writing files, or add `--write` to prepare a local candidate.
The compatibility `node docs-site/sync-package-versions.mjs --write` entry
uses the same updater and regenerates and verifies the public files. There is
one writer for the public package pins, not a separate developer-docs refresh.
On a new npm release the updater compares version-specific and latest npm
metadata, verifies the actual tarball SRI, inspects archive declarations and
files without unpacking, and ties the release to its immutable source/tag.
Changed Data, Eval and Suite installation examples still pass the existing
no-key cold consumer gate using those same verified bytes. No second
download, model or external service is needed. For a new CLI version, the
archive SHA-256 must match the candidate on the exact npm release tag.
The updater reuses that tag's successful verification, publication and
anonymous install in `publish-cli.yml`. If the install is still pending or
cannot be confirmed from a complete run, the CLI keeps its previous pin
while other eligible products can advance. Unchanged CLI pins need no
Actions lookup or download. Previews update only when the
selected public contract files change. Missing evidence, incompatible package
examples, a downgrade or a moved identity stop the update; the last
published site remains unchanged. A future preview-to-release transition
requires catalog review rather than a silent relabeling.

The public workflow `update-developer-contracts.yml` is scheduled daily and
may also be dispatched after a product release. Its sole job has only read
access. Unchanged identities end without regenerating or writing an artifact;
qualified changes pass the existing product checks and upload a sealed
patch and manifest bound to the exact main source, run, file blobs and digest.
The maintainer's existing operator check consumes a successful changed
artifact, verifies its exact current base and hashes before creating one
normal PR, and skips duplicate or stale proposals. GitHub Actions-created
PRs are currently disabled in repository settings; this workflow does not
request a write token or change that policy. No credential, app, service,
automatic merge or deployment is created. The first genuine change is
independently reviewable; normal Site build, immutable artifact review and
deployment remain separate. The
`source-lock.json` product output hashes cover the generated bilingual pages
and machine-readable contracts under the existing publication receipt.

After changing the catalog or lock locally, run:

    node docs-site/build.mjs
    node --test docs-site/developer-center.test.mjs
    node docs-site/check.mjs
    python3 docs-site/sync-developer-contracts.test.py
    python3 docs-site/check-developer-update.test.py
    node docs-site/refresh-public-lock.mjs

Submit the source, generated public outputs and product hashes together.
A source-only update is not published; existing article and Pass locks
remain unchanged.

## Publishing contract

This independent Site repository owns product rendering, copy, public static output, and presentation tests. The publicly available Agent evidence is consumed from a pinned read-only checkout at `agent-source/`; it is not vendored or published. The technical library lives in its separate source repository. Only the exact allowlist and article build output ship. Product documentation publication does not deploy the application.

The public file list in check.mjs includes local-address.js, generated from the dependency-free shared cashfloor ledger and Try-page source (try-page.mjs). It still loads only on Try; do not edit this public artifact by hand or add another host file. The household cash trial accepts four unnamed inputs, updates in the browser without a form, network, storage or URL state, and resets on reload. The same exact-cent ledger drives cashfloor and career-break. Test it in both languages and with scripts disabled; the static examples and manual copy fallback must remain usable. Admission to a hosted Agent is separate: no public anonymous access or registration has been verified. Do not add a hosted sign-up link until it is. If scripts or clipboard access are unavailable, readers can still copy the read-only address. Never link to or probe a visitor’s loopback address. Keep both languages in the host allowlist and verify them on the canonical domain after deployment. Update the Site pin and hashes only after the public source evidence and generated files have been reviewed. The Fundlix Suite demo runs locally from the published package. The renamed open-source repository is fundlix-suite; the already published Suite pin may retain its historical repository URL in immutable npm metadata. New npm updates must use the canonical repository URL; the published executable and pinned historical examples remain unchanged.

### Reproduce the report on the product page

The CSI 300 fund quotation is a dated public disclosure, separate from the offline Orion example. The latter starts with repository-owned synthetic PDFs: FY2024 Revenue is in millions of USD; FY2025 is in billions. No model conversation or live market data is represented. To reproduce the displayed calculation, start with a supported Node version and installed locked dependencies. Specify a new output directory outside the tracked files, then run from a full independently prepared Agent checkout:

```sh
node scripts/financial-report-demo.mjs "$NEW_DEMO_DIR"
node --import ./scripts/financial-report-offline-guard.mjs src/financial-report-cli.mjs verify --bundle "$NEW_DEMO_DIR/report"
```
Then, from this Site repository, run `node docs-site/report-example.mjs "$NEW_DEMO_DIR/report" | diff - docs-site/report-example.json`. Use an absolute output path.

The generator emits only the selected comparison, its operands, PDF source references and digests. Do not publish whole workspaces or raw logs. The comparison trace is a calculation record, not a recorded stream of model events.

The Orion source-reference pins in `report-example.mjs` are golden evidence for these two immutable synthetic fixtures, not release-version settings. The middle SHA of `sourceRef` is a material manifest, not a PDF digest. When deliberately changing the synthetic evidence, regenerate and verify the bundle with the first two commands above, then read `origin.manifestSha256` from `report/evidence/disclosures/orion-fy2024.json` and `orion-fy2025.json` in that verified output. Update the two pins from that independent verified artifact, regenerate the excerpt with `node docs-site/report-example.mjs "$NEW_DEMO_DIR/report"`, and check both references before committing the pins and excerpt together. Ordinary package releases require no pin updates, and the site build remains parser-free.

The generated bilingual `/fundlix/llms.txt` is a Markdown-formatted plain-text directory for people and agents. It shares its page routes, examples and reading links with the HTML site. Keep both localized `overview.txt` files. After the normal host pin/allowlist update, verify that the public response is `text/plain` and contains the Fundlix heading, both language sections and their canonical links (not an HTML error page). Run `node docs-site/check-published-index.mjs out/llms.txt` using the exact deployed artifact to check the exact decoded UTF-8 text, media type and HTTP status. This is an optional read-only post-deploy check, not a release gate. The directory alone does not demonstrate search indexing or AI citations.

## Interactive sections

Both languages use native controls, inline SVG and the existing docs.css file. No third-party scripts, browser API keys or new public assets are needed.

- Open the product and developer menus. Check keyboard navigation and Escape. At 390px use the Menu control to reach the three product/documentation surfaces; the seven developer tabs are independently horizontally scrollable, while page content fits the viewport.
- Switch the home chart between return and drawdown. Both paths finish at +20%. At the four checkpoints the largest declines are 10% and 20%. Open the data link to see the synthetic inputs.
- Switch among the four scenarios and follow each link. The paused saving comparison reuses the CLI result in retirement.mjs. The chart and scenario previews illustrate examples. The Product page links to the recorded report walkthrough.
- On Data, check the full catalog and the no-key, credentials and local filters (8, 3, 4 and 1 rows). Availability follows the [1.3.0 source guide](https://github.com/hpoenixf/fundlix-data/blob/v1.3.0/PROVIDERS.md).
- Eval separates the [30-case study](https://github.com/hpoenixf/fundlix-eval/tree/v0.5.0/pilot/results) from the [2.0 casebook](https://github.com/hpoenixf/fundlix-eval/blob/v0.5.0/docs/roadmap-2.0.md). Keep the study denominator and missing answers visible.
- Suite shows nine skills and four local record checks before setup. Verify that the release example stays labeled as fictional.

The mascot and logo under public/assets are exact byte copies of the approved files from the pinned Agent docs/assets/brand. Match the approved files after brand changes, and update the host's pinned asset hashes deliberately. Open Graph uses the existing 1254×1254 mascot PNG. Source-compatible metadata retains the legacy paths; final publication projects it to fundlix.net and creates a host-root robots.txt and sitemap index.

The two home pages link to localized `overview.txt` files generated from the same public copy. They are useful for readers and tools that cannot render HTML. The HTML pages remain canonical; the text files are not a separate indexing program. Delivery must retain a `text/plain` response on the canonical host.

Layout references: [Actual Budget](https://actualbudget.org/) separates product explanation, a trial and manual setup. [OpenBB](https://docs.openbb.co/) routes readers by what they want to do. The site uses these ideas without copying their content, visual assets or feature claims.

### Browser trial examples

The original five questions and the savings pause example link from both homepages to the localized Try page. The benchmark and holdings overlap examples reuse the public synthetic ETF fixtures reproducing +8% versus +3% and 80% overlap with the compare CLI. The three-year drawdown exercise uses explicitly invented checkpoint values, not licensed historical prices or an actual backtest. The same synthetic holdings show why a fictional Nasdaq-100 fund and global equity fund can overlap without claiming any real constituents. The retirement example compares ages 60 and 62 using the existing offline calculator and fixed pension assumptions; the half-year income gap is a hypothetical cash buffer check, not an insurance recommendation. In More examples, the dated fee snapshot points to page 3 of the issuer's product summary on the Shanghai Stock Exchange (510300). It does not equate the two operating fees with all costs. No browser submissions, credentials or live model calls are involved in any of these examples.

### Advanced example: IVV disclosure

The bilingual home and Try pages start with familiar fund questions. The fee entry points to the dated CSI 300 fund disclosure. On Try, the advanced reference at the end keeps the older IVV anchors and both root READMEs still link to one frozen SEC excerpt. Source and excerpt metadata live in ivv-disclosure.mjs; this was transcribed from the linked public filing. The excerpt SHA-256 covers only the normalized English lines, not the SEC HTML. It is independent of the CLI's default synthetic 7 bp demo and does not claim a live Agent result.

For an offline comparison, follow [Compare with the Try page / 与官网费用合计核对](https://github.com/hpoenixf/fundlix/blob/4ba62d904a61144b6b5ce0dab622a14cf06c5a3d/examples/sec-ivv-evidence/README.md#inspect-the-selected-filing-optional). The check reads the local example’s receipt and compares the dated total with this checkout. Compare only `siteExcerptSha256` with the digest in the public source details.

    node --test docs-site/ivv-disclosure.test.mjs
    node docs-site/build.mjs
    node docs-site/check.mjs

For manual checking at the production mount, open both localized Try pages on narrow and wide screens. Tab to the fee link, press Enter, and confirm the highlighted row says Total Annual Fund Operating Expenses, not Management Fee. Reload that URL and confirm the same row. Open the SEC link to check the disclosure date and both lines. When a real first-use study is run, use five new visitors and note how many independently locate the amount, date and evidence within 30 seconds. Do not count this as passed until observed.

For the reader prompt, bilingual reproduction steps and a blank offline observation sheet, see [First visit / 首次试用](https://github.com/hpoenixf/fundlix/blob/4ba62d904a61144b6b5ce0dab622a14cf06c5a3d/docs/verification/first-visit.md). Keep browser regression results separate from reader observations.

## Optional page analytics

The static analytics.js bootstrap and the article reader use the existing GA4
stream `G-TPTFGQ4C1H` on https://fundlix.net. Consent and cookies stay on
the current host. Visits from the legacy hpoenixf.com site require a fresh
choice on fundlix.net. Declining keeps all content available.
The footer privacy control reopens the choice. Test changes with
`node --test docs-site/analytics.test.mjs`. Leave automatic history, outbound,
form and search tracking disabled. Page views do not establish installations.

## Optional browser measurement (candidate, not production)

For a scoped desktop-Chrome rendering check, run `python3 docs-site/viewport-evidence.py ./viewport-evidence` from the repository root with a local Chrome/Chromium and matching ChromeDriver on PATH (optional `CHROME_BIN` and `CHROMEDRIVER` overrides). The local script installs nothing. Provide a font that covers Chinese, e.g. Noto Sans CJK SC. The optional **product-site viewport evidence** Action uses the browser preinstalled on a public Ubuntu runner and installs Ubuntu’s `fonts-noto-cjk` only if no Chinese font is present; manually choose the reviewed ref to repeat it. The independent root mount is tested by default; set `FUNDLIX_VIEWPORT_BASE=/fundlix/` for a legacy-mount comparison. It does not run on release, publish or deploy events. Do not commit the output folder.

The only content this check serves is `docs-site/public/`. It captures both languages of Product, Suite and Try at 360, 390 and 1280 CSS pixels, follows the free example and language selector with the keyboard, and never opens the visitor’s local workspace link. The artifact contains PNGs and a JSON receipt with the commit, file digests, browser versions, geometry, distinct/nonblank glyph-rendering results for four Chinese characters, and possible repeated headings or links for review. These are candidate screenshots with desktop Chrome at emulated sizes, not first-time reader feedback, physical Android/iOS tests or a live deployment receipt.

## Product articles

The product site owns /learn/ and /zh-CN/learn/. Add paired translations to
product-articles.mjs with a stable slug. Each locale starts with topic, title
and summary, followed by sections. Keep examples reproducible, distinguish
hypothetical examples from shipped capabilities and cite primary references.
Run node docs-site/build.mjs, node docs-site/check.mjs and
node docs-site/refresh-public-lock.mjs from the repository root. The technical
library links to these indexes without duplicating the articles in its catalog.
