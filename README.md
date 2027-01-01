# Fundlix website

Independent source for the public bilingual Fundlix product website and its
Pages-ready publication. The technical articles remain maintained in
[`fundlix-article`](https://github.com/hpoenixf/fundlix-article). The Agent
application, financial algorithms, fixtures, account and runtime remain in
[`fundlix`](https://github.com/hpoenixf/fundlix).

## Ownership

- `docs-site/` owns the product presentation, generated public HTML and
  assets, three independent user-product, technology-product (/engineering/) and version-bound developer-documentation (/developers/{product}/) surfaces,
  package pin refresh and site-specific regression checks. Authoring
  and asset changes belong here, not in Agent after cutover.
- `agent-source/` is an ignored, pinned read-only public checkout of the
  minimal Agent evidence used by the site. The site runs the actual independent
  finance calculators and checks public synthetic report fixtures rather than
  implementing them again. The only site test dependency is the same
  integrity-locked Zod version used by Agent's career-break calculator.
- `article-source/` is another ignored public checkout, used for the bilingual
  library's actual build and source-owned receipt checks. No article corpus is
  vendored here.
- `mount.mjs` assembles one verified artifact: product at `/`,
  `/home/` redirects to it, technical library at `/article/`, HTML-only
  aliases at `/fundlix-article/` for historical relative portable links.
  Published article editions and six known section paths also get static
  redirects for old links missing the `/article/` prefix. Unknown paths keep
  returning 404. These aliases are excluded from the canonical sitemap.
  App origins and the existing personal blog remain independent.
- Pass is published as a separate bilingual product presentation at `/pass/` and `/pass/en/`.
  Ten exact presentation files include a bilingual replay at `/pass/demo/` and a Chinese walkthrough at `/pass/first-share/`.
  The host plugins support Linux x64 and offer an Apple Silicon source preview.
  The separate SDK and MCP alpha is for synthetic data only.
  No Pass runtime, private repository, account, credentials or data are included.

The initial product source migration comes from Agent
[`4ba62d904a61144b6b5ce0dab622a14cf06c5a3d`](https://github.com/hpoenixf/fundlix/tree/4ba62d904a61144b6b5ce0dab622a14cf06c5a3d/docs-site);
the 25 exact static bodies match the last reviewed product publication.
The locked Agent evidence commit and tree are independent of the product's
source commit (this repository's own reviewed build commit). The lock tracks
each product public file hash; after product source changes, regenerate the
output, run the checks and review the matching lock hashes together.
The article lock pins the tested [PR #315 source commit](https://github.com/hpoenixf/fundlix-article/commit/fdd9760c2347bc0854f90ee2dc673195b9e680b6), including the PR #314 SEO changes and the bilingual product article links.
The [brand checks](https://github.com/hpoenixf/fundlix-article/actions/runs/52682559087)
and [legacy checks](https://github.com/hpoenixf/fundlix-article/actions/runs/52682559038)
verify the reader separately from this site's candidate build and deployment.

## Candidate-only build

Pull requests to main that change the source lock, mount, public product files,
Pass site or build workflow run the same read-only build and local verification.
PR jobs never upload a Pages artifact. To produce a release candidate, manually
run **Build independent Fundlix Pages candidate** on main in Actions. It has
read-only repository permission and no deployment job, Pages configuration,
domain settings or secrets. It checks both exact source pins
before executing scripts. It tests the product's generated public outputs and
site-specific regressions, builds the actual article artifact because the
source-side QA run retained receipts not complete publishable output, and
verifies the assembled artifact with local byte readback. The already qualified
article source's additional browser suite is not run a second time.

The workflow uploads only the verified Pages candidate artifact (`github-pages`).
The generated root `publication-receipt.json` records the Site commit/tree, the
Agent evidence and article source pins and content fingerprints. A subsequent,
explicitly authorized deployment must consume this exact successful artifact,
not rebuild it. That requires separate Pages permissions/domain configuration
and actual public readback using `verifySite` from `mount.mjs`. The artifact is
**not deployed** by the candidate workflow.

## Local development

After checking out the immutable public Agent evidence into `agent-source/`
as shown in the workflow, run:

```sh
npm ci --ignore-scripts --no-audit --no-fund
node docs-site/build.mjs
node docs-site/check.mjs
python3 pass-site/check.py
node --test docs-site/ivv-disclosure.test.mjs docs-site/report-example.test.mjs docs-site/check-published-index.test.mjs test/*.test.mjs
```

See [product design and preview notes](docs-site/README.md) for details and
optional browser measurement. For a complete candidate use the additional
article build from the workflow, then:

```sh
FUNDLIX_PUBLICATION_PROFILE=brand node mount.mjs source-lock.json . article-source article-source/.vitepress/dist out "$(git rev-parse HEAD)"
```

The output directory must not already exist. The command validates the complete
combined candidate with local readback and makes no deployment or network
request. The ordinary article install creates no lockfile in this repository:
its source does not have a committed transitive lock; publisher checkouts are
isolated and tracked source must remain clean.

## Cutover safety

Keep the old site's immutable publication and links working until the new
domain's artifact has passed upload, real deployment and live readback. Do not
remove the old Agent site source or change the existing personal blog as part
of this initial publication. Retiring the duplicate authoring source and
switching old aliases to the new owner are a separate, verified cutover.
