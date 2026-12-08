# QingForm — repository instructions

Before implementation read `PRODUCT_SPEC.md` and `QUESTION_BANK.md` in full. They are the authoritative handoff from the product discussion. Explicit later user instructions supersede them. Do not silently restore rejected proposals. Distinguish confirmed requirements from proposed implementation defaults and unvalidated creative mappings.

Build a complete, polished, mobile-first static web experience, not a backend service or a generic quiz template. No accounts, cloud database, paid AI APIs, telemetry by default, public gallery, or free-form design editor. All scoring, generation, restoration, composition and export run locally. Preserve the original master artwork and its visual identity; only transient states and output layouts may vary. Form Code is a self-contained versioned data protocol, not a database ID.

Before coding, inspect the repository, available relevant design skills and existing assets; record implementation plan and decisions in `docs/IMPLEMENTATION.md`. Do not assume an existing local path or deploy without verifying the target. Implement and test the complete experience rather than stopping at a skeleton. Use real rendered previews on mobile and desktop, check exports, restore codes across reloads, validate malformed codes, verify deterministic rendering and old-version compatibility. Document remaining issues honestly. Do not claim a validated psychological test. Ask the user only about consequential unresolved product decisions; use documented defaults for reversible implementation details. Do not treat illustrative SVG sketches as final artwork. Preserve Chinese copy and the Wholesome Unhinged tone.

## Updated handoff: scoring + runnable core
Read `SCORING_SPEC.md` and `ENGINE_SPEC.md` before implementation. The executable question bank is `engine/questions.mjs` (24 items / 96 choices); `QUESTION_BANK.md` is retained as the historical V3 draft. Use `engine/core.mjs`, `engine/render.mjs`, `engine/exports.mjs` as the V1 reference implementation; do not replace Form Code with a remote ID. Run `node --test tests/engine.test.mjs` and the local developer preview. The V1 protocol is a pre-release candidate; after first public release keep renderer/assets/decoder compatibility. The final Q character and polished visual assets remain a distinct unfinished task. Do not describe this engine as a finished public website or validated personality test.

## GitHub Pages 与小红书发版

- 题库、计分、形状生成、解读报告和 Form Code 共用源码。小红书容器适配放在 `mini-tool/`。
- 发布流程目标：日常提交只做检查，正式发版用与 `package.json` 一致的 `vX.Y.Z` 标签。Actions 从同一提交运行 `npm test`，执行 `npm run build`、`npm run build:minitool` 和 `node mini-tool/verify.mjs`。全部通过后部署 Pages，并留存 ZIP 供手动上传到现有小红书小工具。
- 两端可以错峰上线。记录版本号、提交及各端实际生效时间。补传使用该版本已验证的 ZIP。
- 改题库结构、计分或形状生成时，验证旧 Form Code 仍能恢复原作，并确认新码可被另一端当前线上版本读取。引入不兼容协议时，先让两端支持读取，再启用新码生成。
