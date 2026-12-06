# Card Points V2 — preview / publishing contract

- This preview is isolated at card-points/v2/. Existing card-points/index.html, manifest, assets, archive and data are untouched. Do not switch the current automation until approved.
- Runtime is a static JSON reader. Page Registry is pages.json. New categories using existing block types require registry and section JSON only; no renderer change. History is generated from the manifest JSON.
- Registry entries: id (lowercase slug), label, enabled. IDs are permanent; do not recycle. Unknown/absent pages in historical descriptors must fail locally, not replace other data.
- Section document: schemaVersion=1, section (matches registry ID), title, blocks[]. Each block is independently rendered.
- notes: title, items[{text,date?,kind? ("positive"/"negative"/"neutral"),url?}]. PP changes include before, after, effective date, affected cards, official link in text/fields.
- table: title, columns[{key,label,format? ("yen"/"yesno"/"link")}], rows[{id, ...column values}]. Unknown values are null, never false or zero. Values for yesno are boolean; numeric annual fees are JPY. Add columns without modifying JS. Use notes for conditions and family card fees.
- offers: title, items using v1 compatible offer fields (id,category,provider,title,reward,summary,start?,end?,deadline?,checkout?,requirement?,eligibility,rules[],tip?,url). Dates ISO JST. Unknown deadline stays absent. Keep stable campaign IDs; never use account-specific offers as guaranteed public offers.
- Descriptor: schemaVersion=1,id,sections keyed by page ID, each with path,status,checkedAt? (JST YYYY-MM-DD). A checkedAt must be evidence-backed, not inferred. Status verified/unchanged/not-checked/imported. Unchanged only after checking; not-checked may reuse the previous part and checkedAt. Part paths relative to preview root; only data/YYYY-MM-DD-SECTION.json. 
- Manifest: schemaVersion=1,mode,latest,issues[{id,headline,descriptor}]. Preview manifest is not the production publication pointer.
- For formal publication: read live publish-config, pages, manifest, previous descriptor/parts. Check official sources. Preserve still-active campaigns, deduplicate, retain historical snapshots. No fixed item cap. Write only changed part files (unchanged sections reference previous immutable versions); validate/read back parts and descriptor; then update manifest last with optimistic concurrency. Never rewrite a part referenced by a published issue; repairs need a distinct revision or approved migration. If interrupted, resume staged files; never advance manifest until all enabled categories have valid data. An explicitly unchecked category can reuse its last data, not silently represent it as current. Report coverage and blockers. No private card holdings or travel data in public JSON.
- Preview seed: imported four items from v1 2026-12-06; all PP values intentionally unknown until official research. No fabricated signup history. No routine task changes.

## Card catalog and local preferences
- cards.json is a public catalog of stable card IDs, names and tiers; it does not contain any user's holdings. Keep IDs permanent. New products are added to the catalog, not hardcoded in the renderer.
- PP comparisons include gold, platinum, top-tier and other premium cards, including cards with confirmed no PP access. ppEligible boolean true/false or null (unchecked). Never infer eligibility from tier. Distinguish zero visits, unlimited, and unknown. Preserve the cardId even when a card changes name.
- For table blocks with cardFilter:true, rows.cardId joins cards.json. Browser-only localStorage stores selected IDs; preferences.js is optional and independent of issue loading. No account or external service. Offer cardIds[] can be added later after eligibility mapping is verified; do not auto-match via names.
- Preview 0.2 expands the existing preview-only PP seed in place; formal published snapshots remain immutable. No production task change.

## Handover / architecture map
- Read `REQUIREMENTS_MAP.md` and `requirements-map.json` before implementation or migration. Map IDs connect requirements, modules, dependencies, acceptance and tasks. They are design tracking only; `pages.json` and `publish-config.json` remain live runtime/publishing contracts. Update map status and evidence with each functional change; never interpret planned rows as implemented. Preserve V1 and do not switch the current automation before approval.

## Preview 0.3 — expanded registry and references
- Registry groups and kind=section/derived; history and expiring are derived, not descriptor parts. Legacy travel is available for older descriptors, and redirects to hotels only when the current issue has hotels but no travel. For new issue data, hotels/airlines/status-match/networks/benefit-changes are separate.
- Part and descriptor path may end in .rN.json (N >= 1); repairs write new files rather than overwrite. Preview 2026-12-06 revision r2 retains original parts and descriptor.
- references block: refs[{section,id}] for explicit canonical items, or select:{section,topic} for ID-bearing notes. No duplicate full content in derived sections. PP references benefit-changes topic pp. Notes representing verified changes require stable id, topic, text, date/effective date, official URL. The 14-day view uses current JST, deduplicates IDs, excludes unknown dates, displays source status; partial failures are visible.
- sources.json is a seed source registry: target=null URL and imported-url are not verified. Fill official source URLs and coverage only with evidence. cards.json network values derive only from explicitly named products; issuer/networkTier are null pending verification. Explicit cardIds[] matching is supported; never infer applicability from names or network alone.
- Use the live requirements map and config; V2 remains preview, no routine task switch. Browser UAT and source research pending.

## Lightweight scheduled operating policy (2026-12-06; supersedes exhaustive assumptions)
- Read live `publish-config.json#operatingPolicy`. Prioritize source quality and single-run feasibility over exhaustive rechecking. Scan important official notices/offers each run; rotate signup/payment weekly and PP monthly; changes can trigger immediate updates. These are target review intervals, not separate automations.
- Initial research and historical backfill are incremental and never a prerequisite for regular publication. Unchecked sections retain prior references and checkedAt with not-checked status; do not label as unchanged unless actually checked. Research gaps do not block valid partial-coverage releases.
- Reserve capacity for JSON writes, read-back and manifest-last commit; no fixed item cap, no HTML/JS/MAP edits in routine runs. Only structural/publishing failures block release. Validate sources, terms/dates and minimal JSON/ref integrity. Avoid a rules engine or extra services; manual lightweight checks suffice unless failures justify tooling. Report unverified public deployment honestly.
- V2 is still preview; existing automation is unchanged. Test workload before formal migration.

## Card selector UI 0.4
- Persistent inline settings panel and header entry; stable localStorage key unchanged. Public catalog can include standard cards without adding them to PP table. Keep alias search and IDs stable. No daily task UI changes.

## 0.5 personalization
- signup comparison table uses cardFilterMode=unowned. Imported eligibility mappings remain visibly unverified; accountSpecific offers must be marked and never guaranteed. PP feeSource optional for distinct fee evidence.

## Production cutover — approved 2026-12-06 (overrides preview-only instructions above)
- The existing every-other-day 10:00 JST task is authorized to automatically publish public V2 information; no per-issue confirmation. Expected first scheduled run 2026-12-08, not yet verified. No new automation. Only card-points/v2/ is writable by routine publication. V1 remains intact and read-only for rollback; do not switch back automatically.
- Live publish-config.json is authoritative. Read configuration, registry, manifest, prior descriptor and relevant parts; use source-backed incremental updates and weekly/monthly rotation. Reuse unchanged or unchecked immutable parts with honest status and original verification dates. Do not confuse research incompleteness with structural failure. Do not copy expired items as active. Read back changed parts and descriptor before manifest-last; do not advance on structural/write/read-back failure. Report actual GitHub and public Pages outcomes separately.
- Public publication authority is limited to anonymized information files; no applications, account linking, registrations, payments, transfers or other actions. No private holdings, personal plans, or account details in GitHub. Observe the first three scheduled runs; do not edit UI, MAP, or unrelated folders in routine runs.
