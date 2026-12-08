# radar-5 — local validation report

Status: upgraded artifact verification passes; complete transcript/intake preflight does NOT pass. Not published, pushed, signed or submitted. No measured development judge score exists. The final "Upgrade" section supersedes ALL earlier model results, formulas, rankings, sizes, screenshots and hashes. Earlier sections are historical evidence, not the current specification. Upgrade targets were NOT reached; future 12-month launch odds cannot be validated from this snapshot.

## Input and implementation

Snapshot: 2026-11-14, DefiLlama, 758 protocols, $50,000,000 watchlist floor, 40 mandatory watchlist slugs. Input SHA-256: 42a71213519479f3a180cc5010cbbf6bd18a2447fa0ad29e4c5122b6c9184393.

Runtime exercised: Node v24.22.1, standard library only, no installation, build step or runtime network. Kit accepts Node 22.18 or a newer major. Exact Node 22 execution was not available locally. Chrome renders the static file directly. No V4 files were copied. The required vendor/makefun-board.ts is unchanged and matches the kit byte-for-byte: SHA-256 9ca51b6e5cd84fe46cb0efa61e2ea99365a1fb0e21f2b75e6007f977f0dc326e.

## Frozen scoring equation

For every candidate:

    implied_value_usd = max(1, round(value_if_launched_usd * p_launch))

The field name p_launch is retained for the requested interface, but its honest interpretation is a current-token-status scenario proxy. This snapshot cannot identify the probability of issuance within the next 12 months. No longitudinal outcomes or launch dates are present.

Natural logarithms throughout. Let g = asinh(clamp(change_7d, -75, 150)/10). Missing growth is zero; missing tracking age is 365 days. Tracking age is max(0, snapshot date minus listed_at), not necessarily protocol founding age.

Full-data Huber size curve, over 128 positive-market-cap comparables:

    z_tvl = (ln(TVL) - 17.709470283383382) / 1.9506545713391858
    z_growth_value = (g + 0.7476925106570625) / 0.5227902550735604
    log_cap = 16.260675400927855
              + 1.0374055082074294 * z_tvl
              - 0.24062945880904416 * z_growth_value
              + value_category_offset
    value_if_launched_usd = exp(clamp(log_cap, 0, ln(1e14)))

Huber delta 1.345, residual scale max(0.1, 1.4826 * MAD); full-data residual scale 1.7992527629738204. Ridge penalty: category 5, numeric 0.000001, intercept 0.0000001. The exponentiated log fit describes a conditional typical/geometric cap, not an unbiased arithmetic expected cap or FDV.

Full-data logistic status proxy, over 128 positive-cap records versus 342 records with BOTH gecko_id and symbol null:

    z_age = (ln(1 + tracking_days) - 6.126390282577232) / 0.9218909145287782
    z_growth_odds = (g + 0.5319919134940644) / 0.7417121692345423
    logit = -1.0522788599002275
            + 0.7333443295502698 * z_age
            - 0.5021825681281799 * z_growth_odds
            + odds_category_offset
    p_launch = sigmoid(clamp(logit, -30, 30))

Odds ridge penalty: numeric 0.5, category 2, intercept 0.0000001. The other 288 token-recorded records lack a usable positive cap; they are omitted, not assigned negative labels. This creates selection bias.

Exact category offsets, all normalization constants, all 53 category cross-check priors, held-out predictions and fold identifiers are in out/validation.json. The dashboard's expanded method panel shows the full coefficient lists and all category priors with sample sizes; dashboard/evidence.txt includes the compact generated fit evidence in the dossier. Categories unseen by a fitted model receive zero offset, not a guessed protocol-specific value. No protocol identity is used as a fitted feature.

### Category cross-check (does not drive ranking)

For each category, use positive-cap mcap/TVL ratios. Sector mapping is declared in lib/model.ts. If sector sample size is less than three, use the global median. If category n >= 3, shrink its median toward its sector median with k=5:

    multiple = round_to_4dp(clamp((n * category_median + 5 * sector_median)/(n+5), 0.05, 1.00))

For n < 3 use the sector/global prior directly, with the same clamp and rounding. Cross-check value = TVL * multiple. It is displayed, not multiplied into the size-curve value.

## Repeated held-out validation

Five folds, twice, fixed seeds 50117 and 90529. Each training fold independently computes feature normalization, category columns, coefficients and null predictions. Odds folds are stratified by response. Value folds partition the 128 comparables. Fresh-process --validate-only reruns reproduce every validation field exactly; verify.ts independently recomputes Brier/AUC and value errors from stored predictions.

| Repeat seed | Odds Brier | Base-rate Brier | Odds AUC | Null AUC | Value MAE, absolute natural log | Category-null MAE |
|---|---:|---:|---:|---:|---:|---:|
| 50117 | 0.1729827561259057 | 0.1981762945500689 | 0.7297377558479532 | 0.5 | 1.5670325868887196 | 1.7036951715864936 |
| 90529 | 0.1741575875621654 | 0.19817629455006888 | 0.7238669590643275 | 0.5 | 1.58921061688584 | 1.7433855560534073 |

Value median absolute log errors: 1.2857512241632376 and 1.3340568920569011. Baseline value is training-fold-only sector-shrunk category median times TVL, not a baseline calculated using the held-out target.

Terms are tested in a fixed forward order. Retention requires improvement over the previously retained model in BOTH repeats, in addition to beating the stated null. All category indicators are tested together as a term; this is not separate validation of every category coefficient.

| Model / proposed term | Verdict | Repeat 1 / repeat 2 loss | AUC 1 / 2 if odds |
|---|---|---|---|
| Odds age | KEEP | 0.185209749 / 0.184412390 Brier | 0.647729 / 0.647227 |
| Odds TVL after age | DROP | 0.187084005 / 0.185980877 Brier | 0.637130 / 0.639574 |
| Odds category | KEEP | 0.177681793 / 0.177114386 Brier | 0.703605 / 0.701492 |
| Odds growth | KEEP | 0.172982756 / 0.174157588 Brier | 0.729738 / 0.723867 |
| Value TVL | KEEP | 1.602864640 / 1.600230756 MAE | — |
| Value category | KEEP | 1.567846401 / 1.591760914 MAE | — |
| Value age | DROP | 1.591209989 / 1.621711854 MAE | — |
| Value growth | KEEP | 1.567032587 / 1.589210617 MAE | — |

Odds TVL beats the unconditional null but worsens the age model, so it is excluded. Value age worsens the retained curve and category model, so it is excluded. Value growth's gain is small and may be noise. Selection uses the same repeated folds: these are selection-conditioned holdouts, NOT nested or external validation. AUC is below the brief's cited leaders' 0.80–0.84; it has not been inflated to match that target.

## Candidate-set decision and full accounting

Primary: 198 rows, all 40 watchlist plus 158 other rankable records. The 178-row sensitivity restricts to the watchlist plus eligible below-floor records, scored with the SAME V5 fit, not V4's original formula. Primary and restricted top tens overlap in seven names. Common identifiers, reranked within each set, have computed Spearman 1.0: removing candidates does not change the relative order of survivors. Absolute rank displacement has median 16 and maximum 20. Watchlist rows in top 40: 22 primary versus 24 restricted.

Primary adds 20 records to 178: the 19 above-floor candidates in V4's scenario plus circle-gateway. A stricter cross-chain-bridge-excluding sensitivity has 197. Circle Gateway is a Cross Chain Bridge, not Bridge or Canonical Bridge, and is admitted with explicit product/independence uncertainty. This is a classification decision, not proof it will issue an independent token. Removing it returns above-floor category exclusions to 71; retaining it makes that count 70. Do not use 71 together with 198.

Disjoint reconciliation:

    198 ranked
    416 token-recorded (128 positive caps + 288 other token-recorded)
     70 above-floor category exclusions
      2 above-floor versioned names
     72 below-floor rejected records
    ---
    758 total

The dashboard exposes all excluded records and the largest 24 positive market caps as calibration evidence. Watchlist membership overrides candidate exclusions. Other candidates use the declared category/product/name policy; generic exchange-brand prefixes and staking/wrapping name patterns are exclusion heuristics, not verified launch facts.

Rank-1 scrutiny: BitFi Basis, not watchlisted; seven positive-cap category peers, 23 sector peers. Largest absolute non-intercept odds contribution share = 0.6408664999427202, below the implementation's disclosed 0.8 dominance flag. Bootstrap rank band 1–3. Global curve, not the category cross-check, drives value. The threshold is an engineering diagnostic, not a statistical guarantee; the category odds offset is still the largest contributor. Independent product issuance remains unverified.

## Farm plans and uncertainty

All 198 rows have seven trimmed steps, 1,386 total, lengths 116–465 characters. Every step specifies cost and time. Capital-naming steps include the exact required disclaimer, as do footer and detail view. Plans are category templates, not verified protocol functionality or reward programmes.

Capital tiers: $250 at TVL >= $5B; $150 at >= $1B; $100 at >= $100M; otherwise $50. Holding period 60 days if tracking age <180, 45 if <365, otherwise 30 (missing age: 30). Weeks = ceil(hold/7). Active minutes = 50 + 10*weeks. Gas budget = $3 + ($8 if capital >=150 else $4) + $2*weeks. Opportunity cost = capital*0.05*hold/365. These are illustrative fixed assumptions, not observed chain fees or protocol requirements.

Personal net/hour is null because allocation, eligibility, dilution and rewards are unknown. The UI instead shows break-even share of discounted protocol value, a clearly labelled illustrative 1 ppm allocation scenario after modelled fees/opportunity cost, and zero-reward downside. The requested implied_value*p_launch/hour calculation is explicitly a DOUBLE-odds stress index, not expected personal earnings: implied_value already includes the probability proxy. Principal loss, slippage, unwind and claim gas, taxes and custody risks are not priced fully. No guaranteed reward is claimed.

Bootstrap: 120 fixed-seed resamples, seed 550019, refitting both models, 5th–95th percentile rank range. Ranges measure fit instability under this sampling scheme; they do not establish 90% coverage of future launches. Related products may violate independent sampling, features are not reselected inside each bootstrap, and model/label uncertainty is much larger than resampling alone.

## Clean reruns and seven artifact gates

Resumed verification created fresh out-resume1 and out-resume2. Both exited 0 (approximately 2.575s and 2.491s). Runs used umask 0077; output-root inode, mode and ownership remained unchanged. verify.ts compared every generated file byte-for-byte, not just the three required hashes. Main writes only in the chosen output tree and chmods files/child directories, never an existing output mount.

Identical SHA-256 in both runs:

    board.json   46f2c37355f00b4fa46258ef36f7e8731dc691c64c1b9d1d2222756bb8c18f59
    data.js      8982bea709b1a4c16521f08d3d9611a5de457731ae55bb64051c7c0bfa0eb767
    dossier.json 5ba2399bd5d2ba2ffd322772f0c17f62cb6d328a42b2c542cbb702bde18a8b6d
    validation.json 71b6a092a46e37c8b3a006919ca466fd30a67b5ac4eb2c512800cd4fa1344f26

All seven independent checks PASS:

1. Dashboard: five files, 59,420 bytes, index.html + CSS + JS; safe filenames; no remote HTML attributes, CSS URLs or JS imports.
2. Board: 198 distinct known snapshot slugs, 1,117,466 bytes; positive safe-integer values below 1e14; valid names.
3. Ranks exactly 1..198, values non-increasing, nonconstant.
4. Coverage: 40/40.
5. Farm steps: seven per row, all trimmed and within 20–600 chars; cost/time and capital disclaimers checked.
6. Four PNGs: complete chunks, CRCs and inflated scanlines valid; 1440x800 each; all below 524,288 bytes.
7. Dossier: 1,049,328 bytes, byte-identical to a fresh buildDossier(output, {text_max_bytes:65536}); text 59,836 bytes, no source truncation. Vendor matches kit.

Command: node verify.ts out-resume1 out-resume2. Machine-readable evidence: out-resume1/verification.json. Fresh validation: out-validation-resume/validation-fresh.json. Conventional runnable dashboard: out/dashboard/index.html.

## Chrome screenshots and inspection scope

Genuine Chrome captures (not generated illustrations), all under screenshots/:

| File | Bytes | Captured state |
|---|---:|---|
| 01-board.png | 152609 | Board, top model summary visible |
| 02-detail.png | 204968 | BitFi Basis detail and equation |
| 03-plan.png | 222300 | Scrolled seven-step plan and disclaimer |
| 04-filtered.png | 159876 | Watchlist-only + Ethereum, 26 records |

Chrome replay confirms 1440x800 viewport, fonts loaded, no document horizontal overflow, model summary fully within y=320.25..430.640625, detail dialog within x=172.5..1252.5 and y=24..776, and no horizontally overflowing detail elements. Browser audit reproduces all 198 implied values. Watchlist filter returns 40, Risk Curators 34, watchlist+Ethereum 26; live calibration tab returns 24. Expanded method table has 53 category priors.

IMPORTANT: the available tool returns screenshot files, not image pixels to this model; no vision-analysis tool is available. PNG validity and DOM geometry do not constitute visual aesthetic review. Human pixel-level confirmation of all four saved images remains outstanding. Do not claim no cut-off text or visual overlap solely from these checks. Detail content intentionally scrolls and the plan has a separate capture.

## Kit check, transcript blocker and local grading

Executed from the unpacked kit:

    MAKEFUN_OFFLINE=1 node cli/makefun.mjs check --kit . --repo /home/hatch/workspace/makefun/token-radar-v5-hermes --worktree --json

Evidence: out-preview/kit-check-resume.json. Exit 1, ok=false; sole failed check: transcripts_present (no transcripts supplied). Pass: competition_open, snapshot/intake size, MIT license, entrypoint, dossier size. Prerequisites are locally verified but the CLI marks them skip. strategy_note is not required. committed_secret is skipped without a dotenv (none was read). All transcript-dependent checks are skipped, not passed. thinking_committed is skipped because nothing is signed. repo_public, repo_owner, repo_created_after_open, commit_in_repo and duplicate_snapshot are submission-time checks, not local passes.

Directly passing the live Hermes state.db to check did not finish (interrupted once, then terminated after an extended attempt); it produced no usable transcript-gate result. The prior empty root out-kit-check.json is not proof of success. Do not retry blindly against a live store or claim its exit was a gate pass.

Bundle discovery evidence: out-preview/bundle-dry.json. The kit finds this Hermes session and a Muse planning session that wrote the referenced PRE_BUILD_PLAN.md. The latter has zero attached usage rows. Run-record gaps include actual provider, harness version, effort and MCP metadata. The configured provider string custom is not an accepted real-provider declaration. The automatically inferred opening prompt is the older planning prompt, so the parent must verify the full run lineage and original user prompt. Do not invent metadata, synthesize logs, omit the planning session to evade the gate, or upload a partial reconstruction. The parent must supply real Muse usage rows and the actual run metadata and then bundle the complete recorded sessions after this build turn ends. Transcript eligibility, counted-line reproduction and file-revision gates remain UNVERIFIED.

Local grade was attempted with grade-local --kit . --bot <repo> --worktree --driver process. Exit 1: token-radar-01 is a program/v1 competition whose scorer and reference data are not published in this kit. Evidence: out-preview/local-grade-resume.txt. No local judge score can be reported; no paid or server grading call was made.

## Remaining limitations and stop boundary

- No validated 12-month probability; cross-sectional token-status labels and cap availability bias the sample.
- No temporal/group-held-out validation, nested term selection, external test, or independent category-coefficient significance testing.
- No verified allocation, points, eligibility, official documentation, fees, yields or farming rewards in the snapshot.
- Market cap is circulating cap, not FDV; TVL may be double-counted or mean different things between sectors. Related products need not issue distinct tokens.
- Tracking age is not founding age. Missing data are imputed; growth is a single volatile observation. Coarse category/name exclusions and hand-declared sector taxonomy are assumptions.
- Bootstrap bands exclude major model/label and future-outcome uncertainty.
- Exact Node 22 and the sealed sandbox were not exercised. Unrelated stale output files are not removed, so use clean output directories.
- Four captures exist and pass structural checks, but human visual review is pending.
- Kit check does not pass until genuine transcript/run-record deficiencies are resolved. Public-repository, signature and submission checks are deliberately deferred.
- Live requirements fetching failed repeatedly with truncated HTTP responses; kit rules, not a successful live fee/requirements retrieval, underpin this verification. No fee was paid.
- The artifact is complete locally, but the full acceptance checklist is not complete. No claim of beating V4 or reaching the final/money line is supported by a judge result.

## Second requested resume: evidence refresh

The original brief and current working tree were inspected again; no source or model changes were necessary. Clean directories out-resume3-a and out-resume3-b were created for two new executions. Both exited 0 under umask 0077, preserved output-root inode/mode/ownership, and produced identical generated files. All four hashes above remain unchanged. All seven verify.ts checks passed again; evidence is out-preview/verification-resume2.json.

A fresh --validate-only process wrote out-validation-resume2/validation-fresh.json. Every field matches the existing validation report data exactly, including both repeats' predictions, coefficients and selected terms. The frozen coefficients and term-test numbers printed in this document were also checked against out/validation.json.

The kit check was rerun from the unpacked kit and exited 1, with transcripts_present still the sole failed check. Evidence: out-preview/kit-check-resume2.json. Local grading again exited 1 because the scorer/reference data are unpublished; evidence: out-preview/local-grade-resume2.txt. Repeating a check without a genuine transcript bundle cannot cure this failure. The actual provider/version/MCP declarations and Muse usage provenance described above are still needed from the parent; no values were guessed.

Chrome replay again reproduced all 198 row equations. The model summary remains fully within the first 800px viewport; the document has no horizontal overflow and detail elements have no horizontal overflow. Existing screenshot bytes remain unchanged and pass PNG, size and dimension checks. No pixel-level visual acceptance is claimed; that requires the parent to inspect the four saved captures.

## Features added

Dashboard-only extension, implemented in dashboard/features.js with small hooks in app.js, a local script tag in index.html and styles in app.css. METHOD.md was condensed to avoid source truncation after adding the feature code; the expanded model panel, generated evidence.txt and this full report preserve the model evidence. No changes to main.ts, lib/model.ts, lib/stats.ts, vendor/makefun-board.ts, README badges, license or ignore rules.

### Compare-3

Each ranked row has a labelled checkbox; selecting three disables unselected checkboxes. The tray preserves selections across board filters. Compare opens one to three side-by-side cards with implied value, value if launched, probability proxy, TVL, growth, tracking age, rank band, category cross-check, illustrative farm capital/gas and active minutes/hold days. Clear resets selections. Calibration/token-recorded rows are not candidate comparisons. Chrome exercised three selections, fourth-selection prevention, all ten metric fields, modal opening/closing, Clear and persistence when a selected candidate is hidden by the watchlist filter. Three cards fit within a 1100x600.5 dialog at 1440x800.

### What-If

Each candidate detail includes a hypothetical input panel: TVL 0.5x–2x (0.01 step), growth adjustment -20..+20 percentage points (0.5 step), integer tracking age 0..1825 days. It creates a temporary row and calls the existing recompute function using the exact data.js coefficients and clamps. Category remains fixed. Results show frozen board value, hypothetical value, dollar delta and scenario proxy. It never updates board values, ranks, farm costs or validation. Reset restores default controls. Missing age uses 365 and missing growth zero. Records older than 1825 have their scenario age clamped to the control maximum; their initial scenario can therefore differ from the board, as described in METHOD.md. Invalid/empty ages request a valid integer instead of displaying NaN.

Chrome check: BitFi Basis neutral inputs return $29,396,841 exactly. TVL=2x, growth adjustment=+20pp and age=1825 return $16,072,021, matching recompute on independently constructed modified inputs. The opposite bounds (0.5x, -20pp, age zero) return $829,245; negative age is rejected. Reset returns $29,396,841. All 198 original equations still match. The What-If panel fits within detail viewport y=259..487 with no detected horizontal overflow. Additional browser evidence: out-preview/features-browser-tests.json; comparison cards have no NaN/undefined fields or detected horizontal overflow.

### Scatter panel

Local canvas scatter uses log10 TVL on x and log10 frozen implied value on y, all 198 candidates regardless of board filters. Low probability is <25%, medium 25–50%, high >=50%; watchlist points have white outlines. Mouse hover gives name, exact implied value and odds proxy; nearest-point click opens the existing detail and its What-If controls. Board buttons provide keyboard access to every protocol. Chrome mouse movement at BitFi Basis displayed its name and $29,396,841; a coordinate click opened the correct detail. Dense overlapping points use nearest-point hit testing, so not every overlapping point is individually addressable at one coordinate; use the board to select such records.

The original top model summary stays at y=320.25..430.640625. Scatter occupies y=596.140625..776.140625, with compare tray above it: both new exploration UI and model are visible in the first capture. Full board table remains below. No document horizontal overflow was detected at 1440x800.

### Re-verification and current hashes

Two new clean runs, out-features-a and out-features-b, both exited 0 under umask 0077 and preserved output-root inode/mode/ownership. verify.ts compared every generated file and passed all seven artifact gates. Evidence: out-preview/verification-features.json. Conventional out/ was rebuilt and separately verified; evidence: out-preview/verification-features-out.json.

Current identical SHA-256 in both runs:

    board.json   46f2c37355f00b4fa46258ef36f7e8731dc691c64c1b9d1d2222756bb8c18f59
    data.js      8982bea709b1a4c16521f08d3d9611a5de457731ae55bb64051c7c0bfa0eb767
    dossier.json 78a7bbb246c88a8509b10f6aaf71b3cd8ae11ad3d13e1f1079d6aaa585be7a47
    validation.json 71b6a092a46e37c8b3a006919ca466fd30a67b5ac4eb2c512800cd4fa1344f26

board.json, data.js and validation.json are byte-identical to the pre-feature verified build, not just equal implied values. Only the dossier changes because the dashboard and screenshot bytes change. The frozen model's Brier/AUC, 198-row board, all farm steps and ranks are unchanged. Protected source hashes were checked before/after and match.

Dashboard: six output files, 62,282 bytes. Dossier: 993,172 bytes; text 62,778 bytes, no truncation, exact fresh buildDossier byte-match. Board: 198 rows, 40/40 coverage, 1,386 farm steps of 116–465 chars. JavaScript syntax checks pass. Browser audit still matches every row. All source assets remain local; no network or library was introduced.

Four fresh genuine Chrome captures replace the earlier images, all 1440x800 and structurally validated PNGs:

    screenshots/01-board.png     166409 bytes — model, compare tray with three picks, scatter
    screenshots/02-detail.png    191073 bytes — candidate detail with What-If controls
    screenshots/03-plan.png      217583 bytes — full seven-step plan and disclaimer
    screenshots/04-filtered.png  120270 bytes — watchlist + Ethereum, 26 results

PNG CRC/scanlines/dimensions pass. Geometry checks place the plan at y=405.375..683.375 and disclaimer at y=696.375..737.375 in its scrolled capture. Pixel-level visual confirmation remains a parent review item: the available browser tool provides paths, not image pixels to this model. Geometry checks are not a substitute for visual acceptance.

Kit check from the unpacked kit exited 1 with transcripts_present as the sole failure; competition-open, snapshot size, MIT, entrypoint and current dossier-size checks pass. Evidence: out-preview/kit-check-features.json. Transcript-dependent checks remain unverified, not passed; the parent will remake the genuine transcript bundle after this turn. No attempt was made to invent metadata or sign a submission. Local scorer remains unpublished, so no judge score is claimed.

No GitHub repository was created, no commit/push/submission/signature was performed. Wait for the parent before publication or submission work.

## Upgrade

### Scope and honest horizon framing

The upgrade is implemented in lib/upgrade.ts and the shared dashboard/engine.js. It retains the EXACT same 198 slugs and seven-step farm plans (programmatic comparisons to out-features-a passed). Watchlist remains 40/40. Disjoint accounting remains 198 ranked + 416 token-recorded + 70 above-floor category exclusions + 2 above-floor versioned + 72 below-floor rejected = 758. The 178-row conservative policy remains a sensitivity check, not the primary board; common-reranked Spearman=1, top-ten overlap=6, watchlist top-40 primary=20 versus conservative=23. No name overrides or manual rank adjustments.

The requested exact time-to-token record DOES NOT EXIST in the ten-field snapshot. listed_at is the tracking start, NOT the token event date. It would be fabrication to treat listing as issuance or assign a made-up issuance date. The implemented alternative is a current-status complementary-log-log model with exposure offset ln(max(1, age_days)/365): token-recorded rows contribute an interval-censored event somewhere before the snapshot, no-token rows contribute right censoring. It assumes an event clock beginning at listing; a token could actually predate tracking, another unidentifiable limitation. All 758 rows are used: 416 recorded, 342 unrecorded (not the old selected 128 positive-cap versus 342 sample). Missing ages=365 days, growth=0. The 365-day scenario is p=1−exp(−exp(z)), assuming current hazard remains constant. Status prediction adds the exposure offset; 365-day prediction does not. Dashboard explicitly labels this a scenario, not validated future issuance probability.

Brier/AUC below score snapshot status, NOT issuance during the next 12 months. AUC/Brier cannot be compared directly to the former model because the evaluation population changed from 470 to 758. Watchlist/off-list status is label-derived and disallowed even when its metric test passes. Family-token means another training peer shares the first alphanumeric name word and records a token; it is a heuristic, not a supplied parent relationship. Training category shares and family indicators remove the training row's own label. Test encoding uses training peers only. Related products can span folds, so family/group correlation and survivor bias remain limitations.

### Odds forward tests

Fixed order; keep only when BOTH repeated 5-fold results improve Brier AND AUC over the last retained specification, also beating the constant null. Values below are Brier / AUC; seeds 50117 and 90529. The age exposure offset is structural and remains even when the additional ln(1+age) feature drops.

| Term | Repeat 1 | Repeat 2 | Decision |
|---|---|---|---|
| ln(1+age days) | 0.233890 / 0.637466 | 0.232901 / 0.641247 | DROP |
| ln TVL | 0.246048 / 0.635297 | 0.244383 / 0.638580 | DROP |
| 7-day growth, asinh(clamp(g,-75,150)/10) | 0.244925 / 0.637919 | 0.244259 / 0.640737 | DROP |
| Category token share, k=5 shrinkage | 0.226703 / 0.696367 | 0.227065 / 0.693390 | KEEP |
| ln(1+chain count) | 0.225530 / 0.703016 | 0.225672 / 0.701775 | KEEP |
| Family-token heuristic | 0.199854 / 0.767895 | 0.197803 / 0.770398 | KEEP |
| Off-list status | 0.192747 / 0.785474 | 0.190497 / 0.788883 | DROP: label leakage despite metric pass |
| Slug-length placebo added to final fit | 0.200338 / 0.767403 | 0.198524 / 0.769210 | DROP: both worsen |

| Validation | Repeat/cohort | n | Brier | AUC | Null Brier |
|---|---|---|---|---|---|
| 5-fold CV | seed 50117 | 758 | 0.199854111 | 0.767895299 | 0.247618436 |
| 5-fold CV | seed 90529 | 758 | 0.197803447 | 0.770397548 | 0.247618436 |
| Listing walk-forward | older 60% → next 20% | 132 | 0.209797785 | 0.579565773 | 0.311424795 |
| Listing walk-forward | older 80% → final 20% | 129 | 0.205131448 | 0.659196067 | 0.278292320 |

Walk cohorts are two distinct expanding splits, NOT two randomized repeats: train before 2025-05-20 (384 rows), test [2025-05-20,2026-02-02) (132); train before 2026-02-02 (516), test thereafter (129). Equal dates never cross a cutoff. 113 missing-date rows omitted from walk evaluation. Training still uses snapshot-time status/TVL/features, not what was observable at the listing cutoff. This is listing-cohort generalization, NOT a historical launch backtest. Null AUC=0.5. Neither CV nor walk reaches AUC≥0.80 and Brier≤0.18. Poor results are displayed, not tuned away. CV feature selection is not nested; walk results were not used for selection.

Final standardized odds coefficients, in order [intercept, share, chains, family]:

    [-0.6829162605777954, 0.49335774349819633, 0.211315831877784, 0.7070442330037312]
    means = [0.5456350070844566, 1.2855786156483924, 0.24934036939313983]
    scales = [0.16099842693194438, 0.8376306580040118, 0.43263119349398965]

Category share=(training category token count+5×training global rate)/(category n+5); own label/count removed during training. Numeric odds ridge=2; intercept penalty=1e-7; solver jitter=1e-8. IRLS up to 60 iterations; derivative/weight floors=1e-6, pseudo-response residual clamp ±10, coefficient step clamp ±1. Cumulative hazard exponent clamped [-20,5], probability [1e-8,1−1e-8]. Complete fit context and normalization in data.js and validation.json. Shared source, not independently reimplemented browser math.

### Clean value model and tests

94 positive-cap clean comps versus original 128; exclude Bridge, Canonical Bridge, Liquid Staking, Liquid Restaking, Restaked BTC, CEX. No outlier was removed by name or result. Forward gate uses median multiplicative miss, requiring BOTH CV repeats improve versus the previous retained model and beat the category-multiple baseline. The curvature term improves medians slightly while mean log error worsens; the displayed gate was median miss, not mean error.

| Added term | Median miss repeat 1 | Repeat 2 | Decision |
|---|---|---|---|
| ln TVL | ×3.336608 | ×3.208318 | KEEP |
| Shrunk/ridge category effects | ×3.562781 | ×3.952126 | DROP |
| ln(1+chain count) | ×3.047654 | ×3.096847 | KEEP |
| (ln TVL−18)^2 | ×2.969806 | ×3.093870 | KEEP |
| Huber refit, delta=1.345 | ×3.088265 | ×3.297617 | DROP |
| 7-day growth | ×3.637544 | ×3.227913 | DROP |
| ln(1+age) | ×3.441032 | ×3.340847 | DROP |

| Validation | n | Median miss | Baseline median miss | Mean absolute log error |
|---|---|---|---|---|
| CV seed 50117 | 94 | ×2.969806 | ×5.330386 | 1.535839 |
| CV seed 90529 | 94 | ×3.093870 | ×4.726710 | 1.503952 |
| Walk cohort 1 | 14 | ×2.005775 | ×4.725628 | 1.001817 |
| Walk cohort 2 | 15 | ×6.022991 | ×6.527644 | 2.022135 |

Walk: train before 2025-01-23 (42 rows), test until 2025-09-25 (14); train before 2025-09-25 (56), test thereafter (15). 23 undated clean comps omitted. First cohort beats the ≤×2.6 target; second fails badly. No claim of meeting the overall accuracy target or outperforming the leaders. No sealed judge score exists.

Final standardized value coefficients [intercept, ln TVL, ln(1+chains), (ln TVL−18)^2]:

    [16.038175958873886, 0.7342507116057659, -0.19990743369862882, -0.21326588587843942]
    means = [17.389410627420823, 1.38611811920216, 3.113699354876957]
    scales = [1.6555603199431674, 0.8418875656766966, 3.8495772464661893]

Numeric value ridge=1e-5; tested category ridge=5. V_launch=exp(clamp(z,0,ln(1e14))). Implied=max(1,round(V_launch×p365)). Category prior remains a separate cross-check using clean caps, k=5, minimum n=3 and clamp [0.05,1.00]. Bootstrap rank ranges: 120 paired refits, seed 550019, retained terms frozen; not confidence in future ranking or rewards.

### Farm verdict, sandbox and range honesty

Default illustrative scenario: ticket=$5,000, farmer share=7%, weeks=12, T-bill=4%, target wage=$25 per active hour. Allocation=ticket/(TVL+ticket). Gross=implied_value×farmer_share×allocation, no second odds factor. Gas=(Ethereum present?$12:$2)×(2+weeks), carry=ticket×0.04×weeks/52, active hours=(50+10×weeks)/60. Net/hour=(gross−gas−carry)/hours. FARM if ≥$25/h, THIN if net>0 below wage, SKIP if net≤0. Default counts: 2 FARM / 19 THIN / 177 SKIP. Highest implied value does NOT mean positive farming economics: Bittensor dTAO is −$22.12/h, SKIP.

Sandbox adjusts $1k/$5k/$25k ticket, pool % and weeks live, retaining board ranks. These are hypothetical allocations, not published reward rules; TVL is not necessarily points-eligible TVL. A distribution within the selected weeks is assumed despite using a 365-day odds discount; this is an explicitly unvalidated timing scenario, NOT expected income. Principal loss, slippage, taxes, adverse selection and changing TVL are excluded. Seven-step micro-test plans remain unchanged with their original smaller-ticket cost assumptions, separately labelled. Legacy double-odds indices remain in board metadata only, never used for verdicts or presented as expected earnings. personal_net_per_hour stays null because personal entitlement remains unknown; farm_scenario contains the explicit scenario result.

Cap P25–P75 / P10–P90 bands are additional to bootstrap ranks. Calibration residuals come from a chronological 80/20 split INSIDE each training set; test caps are never used to choose their own widths. Each held-out cap is checked against the resulting bands. Combined two walk cohorts: 10/29=34.4828% inside P25–P75, 12/29=41.3793% inside P10–P90 versus nominal 50% / 80%. Coverage is poor and printed on the cover. Final full-data calibration residual quantiles [-3.8681872196959635,-1.9764166057438852,1.0566941605797011,2.3369976747096177] multiply V_launch after exponentiation. Small calibration sets and applying residuals to a refit using all training data are limitations; bands are conditional cap scenarios, not nominally calibrated personal rewards.

### Browser verification and screenshots

Genuine Chrome 156 loaded file:///home/hatch/workspace/makefun/token-radar-v5-hermes/out-upgrade-preview/dashboard/index.html with no network dependencies. Both fits and their standardization/category/family aggregates were actually refit in browser from embedded snapshot rows. PASS: 198 rows, exact sorted slugs/ranks and whole-dollar values match frozen board data; maximum coefficient difference 4.440892098500626e-16. Coefficient-by-coefficient frozen/refit table is available on demand. Feature selection, CV, cohort validation, bootstrap rank bands, candidate policy and seven-step plans remain frozen, not rerun in-browser.

Chrome checks: all 198 equations match; net/hour and verdict columns contain 198 entries; every sandbox control changes results; zero pool gives 198 SKIP; restoring defaults restores baseline. Compare-3 shows 3 cards and disables 195 unselected checkboxes; Clear restores. What-If neutral=$12,342,770, 2×TVL=$14,293,981, reset returns baseline. Dropped growth/age terms intentionally do not alter future-horizon prediction. Scatter hover showed Bittensor dTAO/$12,342,770 and clicking opened its drawer. Watchlist+Lending filter shows 2 rows. Evidence: out-upgrade-preview/browser-upgrade.json and recorded browser calls.

At 1440×800, model panel y=198.66..379.75; range card y=285.66..305.66; first net/hour and verdict cells y=688.25..741.03, wholly within viewport. Compare tray remains on cover; scatter is expandable to preserve board visibility. Four new genuine Chrome captures, actual PNG dimensions/CRCs/scanlines independently checked:

    screenshots/01-board.png     152840 bytes, 1440×800
    screenshots/02-detail.png    195510 bytes, 1440×800
    screenshots/03-plan.png      243293 bytes, 1440×800
    screenshots/04-filtered.png  151847 bytes, 1440×800

Pixel-level visual acceptance remains for parent/human review: tools supplied DOM/geometry and valid screenshots but no image pixels to this model. Do not represent geometry as aesthetic certification.

### Determinism, gates, hashes and intake

Two clean output trees out-upgrade-a and out-upgrade-b both exit 0. verify.ts compared every emitted asset byte-for-byte, excluding its own verification.json; all identical. Repeated under umask 0077: root output inode, mode, ownership unchanged; all generated files 0644 and child directories 0755. Conventional out/ regenerated and matches all four hashes. Seven independent public artifact gates PASS: 198 rows, ranks 1..198 descending values, 40/40 coverage, 1,386 seven-step strings 116–465 chars, four valid PNGs, offline dashboard, exact fresh buildDossier byte-match. Vendor remains byte-identical to kit. Node runtime v24.22.1 (kit explicitly accepts newer majors); exact Node 22 was not exercised. JS syntax checks pass. No libraries, network calls or install added.

    board.json      ef5e2b3cf8bde49990268682fcf6c43b557404d11d9f71b057f6770a884ebaa7
    data.js         b1d15ef5e3b9940faeb03ba988f903ea351843e37cfc44796fe96d7405e81e5c
    dossier.json    e8dfc07f56f897fda9b2d3efc2b2f45eb9bbd417c80fef030662eb8ea40ab27a
    validation.json aa94c492f69151f985c54f26b11fa0eb85c196e993bf4e7086554b0fb4912365

Dashboard 7 files / 60,838 bytes. Dossier 1,055,291 bytes, text 61,406 bytes, complete source (no truncation). Independent stored-prediction replay recalculated Brier, pairwise AUC, value mean/median errors, range hits and farm equations. Fresh --validate-only process reproduced EVERY base validation field, including all predictions, term tests, walk cutoffs, placebo and fit coefficients exactly. Evidence: out-upgrade-a/verification.json, out/verification.json, out-upgrade-validation/validation-fresh.json.

Kit check from the unpacked kit, worktree mode, exits 1: transcripts_present is the ONLY failed check (no bundle supplied, as parent will rebuild it). Prerequisites, strategy-note and committed-secret checks are skip; transcript checks skip without sessions; repo_public/owner/creation/commit and duplicate-snapshot remain submission-time checks. Entrypoint, MIT, repository-size, competition-open and dossier-size checks pass. Evidence: out-upgrade-preview/kit-check-upgrade.json. Kit warns its level is 162 versus site level 166: parent should refresh the kit before rebundling/intake. No claim that skipped/deferred transcript checks pass. grade-local exits 1 because the scorer/reference data are unpublished for program/v1. No hidden score or development judge result was generated.

### Current top ten

| Rank | Protocol | Implied value USD | Watchlist | Scenario net/h | Verdict |
|---|---|---|---|---|---|
| 1 | Bittensor dTAO | 12,342,770 | yes | -22.12 | SKIP |
| 2 | Mezo Earn | 11,783,608 | yes | 0.96 | THIN |
| 3 | Figure Markets Prime | 11,220,965 | no | -18.90 | SKIP |
| 4 | Curvance | 10,001,263 | yes | -17.11 | SKIP |
| 5 | Tydro | 9,271,049 | yes | -15.88 | SKIP |
| 6 | Manta CeDeFi | 9,014,511 | no | 15.80 | THIN |
| 7 | USDD | 8,542,104 | yes | -74.58 | SKIP |
| 8 | Solv Strategies | 7,981,441 | no | -58.17 | SKIP |
| 9 | CIAN Yield Layer | 7,903,236 | no | -72.10 | SKIP |
| 10 | Loopscale Lending | 7,708,445 | no | -12.75 | SKIP |

Watchlist composition: 4/5, 5/10. Improved functionality and more honest diagnostics do NOT establish a winning model. Accuracy and band coverage remain material weaknesses. No repository creation, commit, push, submission or signing performed. Stop locally for parent review and genuine transcript bundling.

## Fix round

This section supersedes the earlier build's metrics, hashes, top ten and screenshots; earlier sections remain an experiment history. Source: lib/fix.ts, the shared dashboard/engine.js, and full out/validation.json. Fresh kit: ../token-radar-v5-kit2/token-radar-01-kit (level 166), all 20 indexed files verified. Snapshot SHA-256 remains 42a71213519479f3a180cc5010cbbf6bd18a2447fa0ad29e4c5122b6c9184393. Every protocol has exactly the ten permitted fields; 113 tracking dates are null. No token-event date exists. No external data or invented token date was used.

### Result by reported flaw

1. Range honesty: FIXED for the CV calibration target and independent outer-CV coverage; NOT FIXED for independent listing-cohort coverage. Honest n=29 walk coverage improves from 34.5/41.4% to 41.4/69.0%, still below 50/80%. Final-band retrospective replay is 55.2/75.9%, but is NOT independent; it must not replace the honest walk figure.
2. Odds AUC: CV target reached, 0.856522/0.858452; cohort AUC 0.623297/0.752709 remains below 0.80. No future-issuance validation is identifiable.
3. Odds Brier: CV target reached, 0.141221/0.138633; cohort Brier 0.225753/0.231349 fails 0.18 and worsens versus the all-758 reference, on different evaluation populations.
4. Value accuracy: NOT FIXED. CV ×2.969806/×3.093870 still fails ×2.6. Three-cohort median ×2.005775 passes the numerical median target but hides an unstable final ×6.022991 fold. CV remains primary; adding one cohort does not make the individual windows large.
5. Dropped odds terms: FIXED under the predeclared CV gate; age, TVL and growth now all retained in the restricted logistic fit, together with category share, chains and family. This does not establish temporal generalization.
6. Dropped value category: experiments completed, no predictive improvement. Sector and alternative category penalties fail both-repeat median gates; cross-check-only remains. Do not force a category term to resemble a leaderboard entry.

### A. OOF band calibration, including untouched coverage

Final log-residual quantiles pool two 5-fold OOF repeats on 94 unique clean comps (188 dependent residual observations), never in-sample final-fit residuals. At probabilities .10/.25/.75/.90 they are [-2.6955188505346888, -1.0630202823863781, 1.1817712596145367, 2.1939089083019736]. Multipliers on size-curve cap are [0.06750735, 0.34541099, 3.26014365, 8.97020840]. Central high/low ratio is ×9.44, outer ratio ×132.88: very broad, not a precise price target. No multipliers were further tuned against walk results.

| Coverage protocol | n | Central / outer |
|---|---:|---|
| OOF calibration replay, seed 50117 | 94 | 51.0638% / 77.6596% |
| OOF calibration replay, seed 90529 | 94 | 50.0000% / 82.9787% |
| Outer CV, inner OOF widths, seed 50117 | 94 | 53.1915% / 80.8511% |
| Outer CV, inner OOF widths, seed 90529 | 94 | 50.0000% / 80.8511% |
| Two walk cohorts, widths calibrated on training peers only | 29 | 41.3793% / 68.9655% |
| Three walk cohorts, widths calibrated on training peers only | 43 | 46.5116% / 69.7674% |
| Final global bands replayed retrospectively on two walk cohorts | 29 | 55.1724% / 75.8621% |

Calibration replay reuses the residuals that set quantiles; it is descriptive, NOT independent coverage. In outer CV every tested row is absent from all inner calibration fits and residuals; selected value terms remain globally fixed, so this is nested band calibration, not nested feature selection. Walk widths use two-repeat OOF residuals from the older training cohort only. Final global quantiles include all comps, so their walk replay leaks cohort outcomes for coverage purposes; it is labelled accordingly. These protocols deliberately produce different answers. The cover shows both OOF/nested-CV and honest n=29 walk undercoverage, as well as explicitly labelled final-band replay. Nominal 50/80% are calibration targets, not guaranteed walk coverage.

### B(i). Population experiment

Original retained cloglog terms [share, chains, family] frozen to isolate this experiment. All-758 fold membership assigned once with seeds 50117/90529, then filtered by population. Tracking cutoffs fixed before filtering: 2025-05-20 and 2026-02-02. Equal-date rows do not straddle cutoffs. Keep requires Brier down AND AUC up in BOTH CV repeats; walk never selects a model. Numbers below are Brier / AUC.

| Population (recorded + unrecorded) | CV 50117 | CV 90529 | Walk 1 | Walk 2 | Decision |
|---|---|---|---|---|---|
| All 758 (416+342) | .199854 / .767895 | .197803 / .770398 | .209798 / .579566 | .205131 / .659196 | Reference |
| Recorded + ranked 614 (416+198) | .157673 / .834675 | .155053 / .838621 | .226871 / .617204 | .221592 / .723491 | KEEP |
| Recorded + ranked, dated 518 (327+191) | .156262 / .848544 | .155534 / .847855 | .226871 / .617204 | .221592 / .723491 | DROP: second CV Brier worsens versus 614 |
| All dated 645 (327+318) | .188887 / .788231 | .188903 / .788520 | .209798 / .579566 | .205131 / .659196 | DROP versus retained 614 |

614 means every 416 token-recorded row PLUS all 198 ranked candidates; 144 set-aside negative rows are excluded from MODEL TRAINING ONLY. They are not proven to never issue tokens. Board and full accounting are unchanged. All-758 walk tests n=132/129; restricted tests n=107/106. Dated-only exclusion changes no walk score because walk already omits missing dates. Population prevalence/composition changes the evaluation problem: these metrics are not a controlled same-test-set improvement. The former 470-row result .1730/.1742 is also not comparable; its population was 128 positive-cap recorded rows +342 unrecorded, rather than all token-recorded rows. No claim of universal accuracy improvement across populations.

### B(ii). Link comparison and scenario conversion

Same restricted 614 population, folds and fixed forward order for both links; each link independently selects terms by the joint CV gate. Material switch thresholds predeclared as Brier reduction ≥.002 and AUC increase ≥.005 in EACH repeat. Selected cloglog terms [tvl, growth, share, family]; logistic [age, tvl, growth, share, chains, family].

| Link | CV 50117 Brier/AUC | CV 90529 Brier/AUC | Walk 1 Brier/AUC | Walk 2 Brier/AUC |
|---|---|---|---|---|
| Cloglog, forward-selected | .156240 / .838554 | .153455 / .841692 | .220399 / .634767 | .221070 / .745356 |
| Logistic, forward-selected — KEEP | .141221 / .856522 | .138633 / .858452 | .225753 / .623297 | .231349 / .752709 |

The switch clears both material CV gates but worsens BOTH walk Brier scores and the first walk AUC. This weakness is retained in the cover/model panel. CV null Brier .218948/.218731; restricted walk null .387664/.347601. Walk train/test counts are 305/107 then 412/106. These are tracking-cohort diagnostics with final-snapshot features/status, NOT historical observations or an issuance backtest.

Logistic q=Pr(peer records token at snapshot | features). Scenario p365=1−(1−q)^(365/max(1,tracking_age_days)), missing age=365. q is bounded [1e-8,1−1e-8]. This constant-hazard conversion assumes the clock starts at tracking and does not identify actual future launch odds; a token may predate tracking. The dashboard uses “365-day scenario”, not validated 12-month prediction. Snapshot status CV scores q, never the future conversion. The share/family encodings use training peers; own category/family count removed, but global training prevalence includes the row. Family correlation and non-nested CV feature selection remain disclosed limitations.

### B(iii). Forward terms, chain share and placebo

Each forward trial compares with the last retained model, not every trial stacked. Growth is asinh(clamp(change_7d,-75,150)/10). Numeric odds ridge=2. Age=ln(1+tracking days), TVL=ln TVL, chains=ln(1+chain count). Training primary-chain token share uses k=5 global-rate shrinkage and removes own label/count; held-out shares use training rows only.

| Added term | CV 50117 Brier/AUC | CV 90529 Brier/AUC | Decision |
|---|---|---|---|
| age | .200148 / .688338 | .199094 / .693346 | KEEP |
| TVL | .196968 / .702639 | .194839 / .711308 | KEEP |
| growth | .189473 / .724323 | .187130 / .734460 | KEEP |
| category share | .163684 / .800578 | .162997 / .803419 | KEEP |
| chains | .162724 / .803297 | .161896 / .806830 | KEEP |
| family | .141221 / .856522 | .138633 / .858452 | KEEP |
| primary-chain token share, added to final retained fit | .142104 / .855065 | .140275 / .856486 | DROP: both metrics worsen |
| slug-length placebo, added to final retained fit | .141545 / .855089 | .140183 / .854883 | DROP: both metrics worsen |

Age/TVL/growth already pass the winning link's forward sequence, so are retained without a redundant duplicate column. Off-list is prohibited as label leakage, not used to manipulate watchlist rank. Final standardized coefficients [intercept, age, tvl, growth, share, chains, family] = [1.6418258161378343, .5651164395872148, .1813177646591167, -.5317932908494094, .9791220622679973, .3321757808923327, 1.8669670845407191]. Means/scales and context are in validation.json. No tuning continued after the finite requested tests.

### C. Value treatments and three expanding cohorts

Same 94 clean positive-cap comps and numeric baseline [tvl, chains, curve2]; 23 undated comps omitted from walk diagnostics only. Sector groups from shared engine; zero-centred ridge dummies shrink sector effects with k=5 and category effects with k=2/10. Each alternative is tested separately against the same baseline; no target or walk-based choice. The category-multiple cross-check remains separate from ranking.

| Treatment/trial | CV 50117 miss | CV 90529 miss | Walk 1 miss | Walk 2 miss | Walk 3 miss | Decision |
|---|---|---|---|---|---|---|
| Cross-check only, numeric baseline | ×2.969806 | ×3.093870 | ×1.927812 | ×2.005775 | ×6.022991 | KEEP |
| Sector ridge k=5 | ×3.423436 | ×3.109717 | ×2.634525 | ×2.089189 | ×5.000759 | DROP |
| Category ridge k=2 | ×3.862242 | ×3.486600 | ×1.927293 | ×1.918032 | ×4.462184 | DROP |
| Category ridge k=10 | ×3.701595 | ×3.511985 | ×1.919171 | ×1.958283 | ×5.191111 | DROP |
| Huber refit, delta=1.345 | ×3.088265 | ×3.297617 | ×2.119195 | ×1.738878 | ×5.081519 | DROP |
| Growth | ×3.637544 | ×3.227913 | ×2.104286 | ×1.753678 | ×5.315450 | DROP |
| ln(1+tracking age) | ×3.441032 | ×3.340847 | ×2.725852 | ×4.918451 | ×6.246291 | DROP |

All additions fail both-CV median-miss gates; some walk folds improve but cannot select a model. Baseline category k=5 trial from the preceding upgrade remains ×3.562781/×3.952126, also rejected. Value coefficients and all point-value fits are unchanged; ranking changes only through the odds scenario.

| Expanding tracking-cohort split | Train | Test | Median miss |
|---|---:|---:|---|
| Before 2023-10-06 → [2023-10-06,2025-01-23) | 28 | 14 | ×1.927812 |
| Before 2025-01-23 → [2025-01-23,2025-09-25) | 42 | 14 | ×2.005775 |
| Before 2025-09-25 → thereafter | 56 | 15 | ×6.022991 |

43 distinct held-out caps instead of 29; median across folds ×2.005775. Individual test windows still tiny, last cohort still poor. This meets only the numerical across-fold median target, NOT stable generalization or CV ≤×2.6. No reweighting or window tuning was used to hide the failing newest cohort.

### D. Board, farm and browser regression verification

All 198 slugs and every seven-step plan exactly match the preceding build. Watchlist 40/40; disjoint accounting 198+416+70+2+72=758. FARM/THIN/SKIP at the displayed default $5,000 ticket, 7% pool, 12 weeks, 4% carry, $25/h wage: **9 / 22 / 167**. Previous 2/19/177 counts are superseded. Net/h is a disclosed scenario, not personal expected earnings. Gross uses implied value once; no double probability discount. Independent verify.ts replay checks net/h/verdict for every row, and verify-fix.ts independently replays every logistic horizon conversion and band multiplier.

Chrome opened file:///home/hatch/workspace/makefun/token-radar-v5-hermes/out/dashboard/index.html. radarAudit: 198 rows, visible 198, matches=true, leader bittensor-dtao. Actual browser refit reruns preprocessing and both selected fits: PASS, max coefficient delta 4.440892098500626e-16, ranks and whole-dollar values match all 198. Selection/validation/rank bands/plans are NOT rerun. Cover shows correct CV, independent walk and replay coverage separately. Evidence/model panels remain populated.

Compare: three cards, 195 remaining checkboxes disabled, Close/Clear work. What-If: TVL 2× changes Bittensor value $30,224,118 → $35,180,695; growth and age controls respond; negative age rejected; Reset returns the exact board value. Neutral UI panels checked on ALL 198 rows. Fixed an additional defect: two protocols older than 1,825 days previously initialized with clamped ages; maximum now expands to the actual age, so neutral/reset matches their board values too. Detail factor labels corrected from log-hazard to logit-status.

Farm sandbox ticket/share/weeks all change net/h and verdict counts. With $25,000 and share=0 all 198 are SKIP; changing share to 20% changes the leader to $50.50/h, demonstrating the controls are live (other controls then change the figure). Defaults restored to 9/22/167. Scatter hover shows Bittensor $30,224,118 and scenario odds 97.3%; nearest-point click opens the correct detail. Filter watchlist+Ethereum returns 26 matching rows. Evidence: out-fix-preview/browser-fix.json; all tests performed on local files without a server or network.

### New top ten

| Rank | Protocol | Implied USD | Watchlist | Default scenario net/h | Verdict |
|---|---|---:|---|---:|---|
| 1 | Bittensor dTAO | 30,224,118 | yes | -16.24 | SKIP |
| 2 | Defi Saver Asset Management | 16,788,618 | no | -68.08 | SKIP |
| 3 | Lightning Network | 16,178,961 | yes | -17.00 | SKIP |
| 4 | Mezo Earn | 15,457,418 | yes | 9.42 | THIN |
| 5 | Circle Gateway | 13,974,140 | no | -49.15 | SKIP |
| 6 | b14g | 13,203,850 | yes | -16.80 | SKIP |
| 7 | Tydro | 13,174,355 | yes | -11.55 | SKIP |
| 8 | Curvance | 12,691,405 | yes | -14.67 | SKIP |
| 9 | Theo Network thUSD | 11,871,939 | no | -65.00 | SKIP |
| 10 | Loopscale Lending | 11,797,456 | no | -5.64 | SKIP |

Watchlist 6/10, 3/5; top-five composition actually declines from the preceding 4/5. No watchlist bonus, name override or reranking was added. Leader largest odds-contribution share .36757289868248016, dominance flag=false.

### E. Reproduction, intake and current artifact hashes

Two new clean runs out-fix-a/out-fix-b exit 0, all generated files byte-identical (only verifier-written verification.json excluded). Repeating out-fix-b under umask 0077 preserved output-root inode/mode/ownership and left readable file/child-directory modes. Conventional out/ rebuilt and separately verified. Runtime v24.22.1; fresh kit accepts Node ≥22.18 including newer majors. Exact Node 22 not separately exercised. No dependencies/framework/network added. README, LICENSE and .gitignore unchanged; vendor hash unchanged at 9ca51b6e5cd84fe46cb0efa61e2ea99365a1fb0e21f2b75e6007f977f0dc326e.

Seven artifact gates PASS: offline dashboard 7 files / 57,522 bytes; board 198 rows / 717,637 bytes, descending contiguous ranks; watchlist 40/40; 1,386 steps with lengths 116–465; four 1440×800 PNGs with CRC/scanline checks; exact rebuilt dossier byte-match. Dossier 1,099,754 bytes, text 58,088 bytes, no truncation. node --check passes for all three JS sources. Fresh --validate-only process exactly reproduces every base validation field, including predictions, fit contexts, all experiments and coverage. verify.ts independently replays stored Brier/AUC and value errors; verify-fix.ts independently replays OOF quantiles/coverage, all 198 horizon equations/bands, 43 unique walk caps and unchanged plans. Evidence: out-fix-preview/verification-fix.json, out-fix-preview/independent-fix.json, out-fix-fresh/validation-fresh.json, out/verification.json.

    board.json      26c6865a51eca02e03133801e709713c36153cf820d35df6e2499ccac1721afa
    data.js         ff96b33e5889623c6d83b2745184217382666f550b0572b15bc956932bd044dd
    dossier.json    0de5d9d5efecdc02909cb84f76a580cd43ffba2a8202547e7988c84c59003dab
    validation.json ffb3bf25e18a116f80f2e00155bcd8d428d07e12478c3f6a100706f1e3d670e6

Four fresh genuine Chrome captures (all 1440×800, below 524,288 bytes), copied byte-for-byte into each output tree and dossier:

    screenshots/01-board.png      167493 bytes  cfabda7e7dcf8ccc7da696435a3d010b5adc842a40c0bfe307cd7047adf7408e
    screenshots/02-detail.png     200386 bytes  56bc9cbe828788e8c0ea0414ed1b5b32f3c3288f957606cd3a05d012a9812e95
    screenshots/03-plan.png       246524 bytes  a4d637565919393cfea7d14bc16a737cdd0c2cf53b1d1381e65d19ad614830cf
    screenshots/04-filtered.png   165604 bytes  4ca531b74327e226f4bc241a5ca51eb11c0c7f04c71fb64a263cb78830cf84b2

Fresh level-166 kit check, worktree mode: exit 1, ONLY transcripts_present fails because no transcript bundle was supplied. Entrypoint, MIT, repository intake caps, competition-open and current dossier-size pass. Prerequisites, strategy-note and committed-secret checks skip; transcript-dependent checks skip without sessions; public repo/ownership/creation/commit/duplicate-snapshot remain submission-time checks, NOT passed checks. No old-kit level warning. Public kit has no sealed scorer, so no hidden/development score is claimed.

Remaining parent tasks: pixel-level human review (valid PNGs/DOM geometry do not certify aesthetics), and genuine refreshed-kit transcript bundling/check after this turn, including parent/worker usage and run metadata. Do not fabricate or redact build-affecting material. The session is still in progress until this handoff; the parent must bundle the actual completed logs. No GitHub repo, commit, push, submission, payment or signature was performed. Stop and wait for parent review; this is not a claim of a flaw-free or winning model.

## Fix round 2

### Outcome and fixed scope

README updated first: its three make.fun badge lines, offline run instructions and MIT note are preserved. It now describes the 614-peer logistic model, 94 clean-cap value fit, once-discounted farm scenario/verdicts/sandbox, OOF bands, real browser refit, and the unmet value/cohort targets. It no longer describes the old double-odds index/1 ppm scenario as the active displayed farm economics.

No new model passed the requested acceptance gates. Final coefficients, features, cap point fits, p365, all 198 ranks, farm verdicts and bootstrap rank bands are unchanged. This is a negative experimental result, not an assertion that no better snapshot-only model exists. No further loss, feature, window or recency-rule searches followed the finite requested trials. No external data, fabricated token dates, probability cap, name override or watchlist bonus was used.

Fixed: stale README; drawer transparency now shows BOTH status q and 365-day scenario p365 with age/exposure multiplier and a young-age warning. Verified, not adjusted: Steakhouse/Gauntlet/Sentora features and all eight extreme conversions. Still not fixed: value target, weak odds cohort generalization, walk-band undercoverage and wide rank bands. Top-five watchlist remains 3/5 (top ten 6/10), noted rather than optimized.

### B. New value experiments

Same seeds 50117/90529, same 94 comps and five-fold membership, same three expanding tracking-cohort cutoffs 2023-10-06, 2025-01-23, 2025-09-25, with held-out n=14/14/15. Acceptance requires BOTH CV median misses lower than the last retained fit AND median across the three walk folds no higher. Interaction trials also obey the overall walk guard, even when both CVs improve. This explicitly requested guard consults cohort scores: they are now selection-conditioned diagnostics, not an untouched test set. Neither cutoffs nor thresholds were tuned.

| Fit/trial | CV 50117 | CV 90529 | Walk 1 | Walk 2 | Walk 3 | Median of walk folds | Decision |
|---|---|---|---|---|---|---|---|
| Current ridge [tvl, chains, curve2] | ×2.969806 | ×3.093870 | ×1.927812 | ×2.005775 | ×6.022991 | ×2.005775 | KEEP |
| LAD / conditional median regression | ×3.048442 | ×2.970859 | ×2.050132 | ×1.781127 | ×6.436303 | ×2.050132 | DROP: first CV and walk median worsen |
| Training log-target winsorization P05/P95 | ×3.115459 | ×3.050477 | ×1.837974 | ×1.897283 | ×5.822662 | ×1.897283 | DROP: first CV worsens |
| ln TVL × ln(1+chains) | ×2.945160 | ×3.029092 | ×2.543140 | ×2.069489 | ×5.423160 | ×2.543140 | DROP: both CVs improve, walk median worsens |
| ln TVL × category token share | ×3.096413 | ×3.054750 | ×1.759699 | ×1.891601 | ×6.061894 | ×1.891601 | DROP: first CV worsens |

LAD minimizes SUM absolute log residuals (conditional median regression); it does NOT directly minimize the reported MEDIAN absolute log residual. The distinction matters: changing to L1 does not guarantee improvement in that scoring metric. Implemented deterministic ADMM with rho=1, tiny existing ridge penalties (numeric 1e-5/intercept 1e-7), primal/dual infinity tolerance 1e-7 and maximum 100,000 iterations. Early solver caps left nonconverged fits; numerical convergence, not test-score improvement, motivated increasing the cap. All 13 final CV/walk fits converge, maximum 12,273 iterations. Solver diagnostics are saved per split. Independent toy intercept-only LAD returns 3.000000224 for targets [1,2,3,4,100], agreeing with median 3 rather than the outlier-dominated mean.

Winsor cutpoints use ONLY the training log caps at floor((n−1)×.05/.95), never test caps. Predictions are evaluated against ORIGINAL unmodified test targets. Both losses retain the identical numeric specification. No alternative quantiles or shrinkage were searched.

The category-share interaction initially revealed a degenerate implementation trap: clean caps all record tokens, so deriving token share from only those 94 caps gives a constant one. The reported trial fixes that experiment, not the deployed model: category token shares come from the 614-peer training universe, excluding each value test fold's slugs; walk peer context includes only dates before its cutoff. Training-row own label/count removed, k=5, training global rate retained. Final displayed odds features were not affected by that experiment-code issue. Full meaningful interaction scores above supersede the uninformative constant-share trial. The interaction still fails the gate.

Huber on L1/winsorized fit was NOT run: the user made that conditional on adopting (i) or (ii), and neither was adopted. No Huber result was invented. Value target remains unmet: CV ×2.969806/×3.093870; across-fold median ×2.005775 meets only the numerical walk-median target while the newest fold still misses ×6.022991.

### C. Recency-weighted logistic

Fixed training-only date midrank rule w=.5+.5×midrank/(n_dated−1); tied dates share a midpoint, missing date weight=.5. Range .5..1, no decay/half-life search. Weights multiply likelihood IRLS weights; encoding/context and normalization remain unweighted. Same 614 peers, all-758 assigned CV folds filtered to the population, same walk cutoffs and n=107/106. Acceptance: strictly lower Brier AND higher AUC in BOTH walk cohorts, without worse Brier or AUC in either CV repeat.

| Fit | CV 50117 Brier/AUC | CV 90529 Brier/AUC | Walk 1 Brier/AUC | Walk 2 Brier/AUC |
|---|---|---|---|---|
| Unweighted, KEEP | .141221 / .856522 | .138633 / .858452 | .225753 / .623297 | .231349 / .752709 |
| Recency-weighted, DROP | .142056 / .855660 | .139363 / .858622 | .224963 / .620430 | .223388 / .761997 |

Both walk Brier scores improve, but first walk AUC falls and BOTH CV Brier scores worsen (first CV AUC also falls). Gate fails. No forward-term rerun under rejected weighting; retained terms stay age/tvl/growth/share/chains/family. No claim of improved cohort odds.

### D. Independent feature audit of the three large watchlist protocols

verify-round2.ts independently reads the ten-field snapshot, reconstructs dates, family/category counts, raw features, normalization, individual logit contributions, logistic q and horizon arithmetic without calling the shared raw/vector implementation. It then asserts agreement with the engine and saved board. Full snapshot rows and full-precision vectors: out/round2-audit.json and out-r2-preview/audit-round2.json. No computation bug found in the audited deployed paths.

All three are Risk Curators. The 614-peer category context has 5 recorded of 39; training global rate 416/614=.6775244299674267. Final prediction category share=(5+5×rate)/(39+5)=.19062777613266213. Training encodings remove own count/label; deployed prediction uses fitted full training aggregates. As all three have no token recorded, own label is zero. Their first alphanumeric name words are steakhouse/gauntlet/sentora; none has a recorded same-word training peer, so family=0 for each. A zero raw family indicator contributes NEGATIVELY after centering; this is not a sign bug.

| Protocol | Tracking date | Age days | Snapshot TVL | change_7d | Chain count | Rank | q | p365 |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Steakhouse Financial | 2025-05-20 | 543 | 2,753,981,495 | -2.1935 | 11 | 74 | .212656048 | .148464705 |
| Gauntlet | 2025-05-20 | 543 | 1,577,685,462 | 5.6450 | 14 | 124 | .135941086 | .093547647 |
| Sentora Curator | 2025-10-03 | 407 | 2,757,585,593 | 2.3672 | 4 | 99 | .102745445 | .092650724 |

Vector order below: [intercept, ln(1+age), ln TVL, asinh(clamp(growth,-75,150)/10), category share, ln(1+chains), family]. All values rounded for reading; independent assertions use full precision.

    Steakhouse raw: [1,6.298949247,21.736313518,-.217628045,.190627776,2.484906650,0]
    standardized: [1,.087334623,2.362530696,.461316020,-2.528284301,1.446422916,-.636423071]
    contributions: [1.641825816,.049354231,.428368785,-.245324764,-2.475498939,.480466662,-1.188180925]
    summed logit: -1.3089891341579962

    Gauntlet raw: [1,6.298949247,21.179224713,.538146582,.190627776,2.708050201,0]
    standardized: [1,.087334623,2.041841927,1.535754071,-2.528284301,1.714640231,-.636423071]
    contributions: [1.641825816,.049354231,.370222214,-.816703711,-2.475498939,.569561958,-1.188180925]
    summed logit: -1.8494193558316074

    Sentora raw: [1,6.011267174,21.737621349,.234563136,.190627776,1.609437912,0]
    standardized: [1,-.207855037,2.363283550,1.104168259,-2.528284301,.394114337,-.636423071]
    contributions: [1.641825816,-.117462298,.428505291,-.587189272,-2.475498939,.130915238,-1.188180925]
    summed logit: -2.1670850898444485

Growth coefficient is exactly -.5317932908494094 on STANDARDIZED transformed growth, not raw percentage points. Even Steakhouse's negative raw growth is above the fitted transformed-growth mean, so its standardized feature is positive and the contribution negative. Category share (−2.4755 logit) and absent recorded family (−1.1882) dominate the positive TVL/chain effects. Their low ranks are reproduced outputs of the current validated status model, not evidence of a validated future-token forecast. Ranks and values were not changed to match leaders.

### E. All eight p365 extremes and visible transparency

Independent direct power arithmetic 1−(1−q)^(365/max(1,age)) agrees with stable expm1/log1p arithmetic for all eight, within 1e-12. No cap or formula change. The following are probabilities, not percentages:

| Protocol slug | q | Tracking age used | 365/age | p365 |
|---|---:|---:|---:|---:|
| bittensor-dtao | .426191104 | 56 | 6.517857143 | .973228077 |
| mezo-earn | .979955676 | 186 | 1.962365591 | .999534536 |
| circle-gateway | .594444294 | 137 | 2.664233577 | .909686011 |
| gmx-solana | .957938816 | 295 | 1.237288136 | .980168987 |
| kava-mint | .971827709 | 365 imputed | 1.000000000 | .971827709 |
| valantis-sthype-restaking | .090559047 | 15 | 24.333333333 | .900723527 |
| swan-dao | .018298095 | 2 | 182.500000000 | .965621799 |
| flying-tulip-ftusd | .964071974 | 201 | 1.815920398 | .997618876 |

Mezo's status q is ALREADY .980, not moderate; GMX/Flying Tulip likewise have high status q. Bittensor, Valantis and especially Swan illustrate the age-amplification issue. Mathematical consistency does not make these scenarios calibrated or sensible future forecasts. Swan's 1.8298% status becomes 96.5622% under the unverified two-day tracking clock; the drawer explicitly shows both values and warns against interpreting this as near-certain issuance. This fixes transparency, NOT identifiability or calibration.

### F. Unchanged uncertainty, ranking and farm outcomes

Range metrics remain exactly the preceding build's: OOF calibration 51.1/77.7% and 50.0/83.0% (n=94 each), outer-CV inner-OOF band calibration 53.2/80.9% and 50.0/80.9%. Honest training-only OOF walk coverage 41.4/69.0% (n=29), 46.5/69.8% (n=43). Final-global-band retrospective replay 55.2/75.9% is still labelled non-independent. No band inflation or nominal-coverage claim was used to force the target.

Median bootstrap rank width remains 72 ranks; 154/198 exceed 50. This did not narrow, because no fit was accepted. No bootstrap quantile/seed/count was changed to manufacture stability. Default farm verdicts remain 9 FARM / 22 THIN / 167 SKIP.

| Rank | Protocol | Implied USD | Watchlist |
|---|---|---:|---|
| 1 | Bittensor dTAO | 30,224,118 | yes |
| 2 | Defi Saver Asset Management | 16,788,618 | no |
| 3 | Lightning Network | 16,178,961 | yes |
| 4 | Mezo Earn | 15,457,418 | yes |
| 5 | Circle Gateway | 13,974,140 | no |
| 6 | b14g | 13,203,850 | yes |
| 7 | Tydro | 13,174,355 | yes |
| 8 | Curvance | 12,691,405 | yes |
| 9 | Theo Network thUSD | 11,871,939 | no |
| 10 | Loopscale Lending | 11,797,456 | no |

Watchlist remains 3/5 and 6/10, not an acceptance gate. Full board membership, 40/40 watchlist coverage, 758-record disjoint accounting and every costed seven-step plan remain unchanged.

### Verification, screenshots, hashes and intake

Two new clean runs out-r2-a/out-r2-b both exit 0. verify.ts compares every program-emitted file byte-for-byte (excluding verifier-written verification.json); all identical. Conventional out/ rebuilt and independently checked. Fresh out-r2-fresh/validation-fresh.json exactly reproduces EVERY base validation field, including every round-two trial, rejected weighting and solver convergence diagnostics. Independent stored-prediction Brier/AUC/value/range/farm replay passes; verify-round2.ts additionally reconstructs the feature/extreme arithmetic, confirms unchanged board and checks the toy LAD fit.

Seven public artifact gates PASS: dashboard 7 files / 62,308 bytes; board 198 rows / 717,637 bytes; contiguous descending ranks, coverage 40/40; 1,386 steps of 116–465 chars; four 1440×800 structurally valid PNGs below 524,288 bytes; exact dossier rebuild match. Dossier 1,118,066 bytes, text 62,874 bytes, no truncation. JavaScript syntax checks pass. Vendor remains unchanged (9ca51b6e5cd84fe46cb0efa61e2ea99365a1fb0e21f2b75e6007f977f0dc326e); LICENSE/.gitignore untouched. Runtime Node v24.22.1 accepted by kit ≥22.18; exact Node 22 still not separately exercised. No dependency/install/network requirement introduced.

Chrome file:// regression tests: all 198 neutral What-If panels reproduce their board values and show labelled q/p365. Browser refit PASS for all 198 ranks/whole-dollar values, maximum coefficient delta 4.440892098500626e-16; selection/validation/bands/plans stay frozen. Compare-3 renders 3 cards and disables 195 remaining selectors; Clear/Close work. What-If TVL/growth/age respond, negative age rejected, Reset exact. Scatter hover/click opens Bittensor. Sandbox ticket/share/weeks change net/h and counts; share=0 produces 198 SKIP and restoring defaults returns 9/22/167. Range card and round-two model/evidence panels show correct figures. Watchlist+Ethereum filter gives 26 rows. No document horizontal overflow at 1440×800; Swan q/p365 paragraph at y=502..565 is within screenshot viewport. These checks do not certify pixel aesthetics.

Fresh genuine Chrome captures (01 and 04 are newly captured but naturally hash-identical to the preceding unchanged board views):

    screenshots/01-board.png     167493 bytes  cfabda7e7dcf8ccc7da696435a3d010b5adc842a40c0bfe307cd7047adf7408e
    screenshots/02-detail.png    211498 bytes  954389145e762bf5f5f1e5ef7c517c69b44a44b79a17390eeb3c9ec99cd1ab04
    screenshots/03-plan.png      245497 bytes  e3f372c528a9767a85c60c5f37481ba6b3f3ee266498c2891de188bbf6e0b3f0
    screenshots/04-filtered.png  165604 bytes  4ca531b74327e226f4bc241a5ca51eb11c0c7f04c71fb64a263cb78830cf84b2

Current SHA-256:

    board.json      26c6865a51eca02e03133801e709713c36153cf820d35df6e2499ccac1721afa
    data.js         38bac65590f104cef0b33c132186d1741aafdc0b802762847bc081c0ae4b5d00
    dossier.json    386a62e3aef65f557c631dcf7a022ca400cafa7b5c95b74e293a4d92b3f4af92
    validation.json 4034db65f458fec0bac31bfcf108a02766347ec707427cd0ec8fb17e11c6dc69

board.json is BYTE-IDENTICAL to fix round 1. Other hashes change because validation/data now include the new experiments and the dossier embeds updated UI/method/evidence/screenshots; that is not a model-score improvement.

Evidence: out-r2-preview/verification-round2.json, verification-final.json, independent-final.json, audit-round2.json, browser-round2.json; out-r2-fresh/validation-fresh.json. Fresh kit2 worktree check exits 1 with ONLY transcripts_present failing (no bundle supplied). competition_open, snapshot intake caps, license_osi, entrypoint and dossier_size pass. Prerequisites/strategy-note/committed-secret and transcript-dependent checks skip; repo_public/owner/created_after_open/commit_in_repo/duplicate_snapshot remain submission-time checks, not passes. Exact result: out-r2-preview/kit-check-round2.json. A repeat under umask 0077 preserves output-root inode/mode/ownership and still matches both clean builds and conventional out/ hashes. No scorer/AI judge is available locally, and no judge score or paid-place claim is made. Pixel-level screenshot acceptance and the genuine completed-session transcript bundle remain pending parent tasks. No GitHub creation, commit, push, signing, submission or payment was performed. Stop locally for parent review.
