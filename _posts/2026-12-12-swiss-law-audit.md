---
layout: post
comments: true
author: Manuel Capel
title: Verifying All Swiss Federal and Cantonal Law with Lean
date: 2026-12-12
categories: [programming, formal verification]
---

Last Thursday, I put a small side project online: an automated formal consistency check of Swiss federal and cantonal legislation, verified in [Lean 4](https://lean-lang.org/).

> **Update (December 15, 2026):** Thanks to sharp community feedback on Reddit, LinkedIn, and Hacker News, I removed 125 cantonal abrogation-schedule false positives (bringing audited precision to **91.5%** across **568** Lean 4 proofs), expanded the audit to **all 10 of Switzerland's largest cities**, and added **4 executable Lean 4 statutory engines** plus constitutional reasoning. Read the full follow-up in [Part 2](/swiss-law-audit-part-2.html).

You can explore the interactive results here:

- **Interactive Dashboard:** [mancap314.github.io/swiss-law-audit](https://mancap314.github.io/swiss-law-audit/)
- **Technical Report & Methodology:** [mancap314.github.io/swiss-law-audit/report.html](https://mancap314.github.io/swiss-law-audit/report.html)
- **Source Code & Lean 4 Proofs:** [github.com/mancap314/swiss-law-audit](https://github.com/mancap314/swiss-law-audit)

What started as a syntactic and cross-reference audit quickly grew over the following days into a deeper check covering multilingual contradictions across German, French, and Italian, modal obligation flips, orphaned ordinances, and Official Compilation (`AS/RO/RU`) provenance tracking.

In total, the pipeline analyzed **846,244 legislative articles** across **17,342 federal acts** (from Fedlex) and **15,995 active cantonal acts** across all **26 Swiss cantons**, surfacing **666 verified inconsistencies**, each backed by a pure-kernel Lean 4 theorem.

![Swiss Law Audit — findings across the 26 Swiss cantons](/assets/swiss-law-audit-cantons.jpg){: style="max-width: 50%;"}

---

## Why Check Legislation Like Code?

Legal codes behave a lot like large, decades-old codebases. Laws constantly import and reference other laws, specific articles, and individual paragraphs (`Abs./al./cpv.`). When Parliament or a cantonal legislature repeals an article or rewrites a statute, inbound references elsewhere in the corpus are sometimes left dangling.

Switzerland adds a unique twist: federal law is equally authentic in **three official languages** (German, French, and Italian), and several cantons legislate bilingually or trilingually. A single translation slip can turn an optional rule into a mandatory one, or change a deadline by a factor of five.

---

## Highlights from the 666 Findings

Here are six concrete examples, one from each of the main defect categories:

1. **Federal linguistic contradiction (`SR 231.2`, Art. 9 Abs. 2):** In the Federal Act on the Protection of Topographies of Semiconductor Products, the German and French texts set a protection deadline of **2 years**, while the Italian text says **10 years**.
2. **Cantonal linguistic contradiction (`VS 221.214`):** In a Valais cantonal regulation, the German text specifies a fee of **CHF 50**, while the French version says **CHF 100**.
3. **Impossible calendar dates (`BS 561.121` § 10 and `GL IV G/5/10` Art. 9):** Active cantonal provisions referencing **"31 June"** (Basel-Stadt) and **"31 September"** (Glarus).
4. **Reference to a non-existent article (`SR 120.52`, Art. 6):** Cites `Art. 13 BWIS`, an article that never existed in `SR 120`.
5. **Reference to a repealed law or article (`SR 142.20`, Art. 41b; `LU 258`, § 23):** Active provisions still pointing to repealed federal acts (`SR 120.4`) or articles repealed decades ago (such as `Art. 682 Abs. 3 ZGB`, repealed in 1994).
6. **Trilingual modal / obligation flip (`SR 742.161`, Art. 47 Abs. 5):** The German and Italian versions say authorities *may* act (*können* / *possono*, optional), whereas the French version says they *must* (*doivent*, mandatory).

A few other curiosities turned up along the way:
- **Orphaned federal ordinances:** 4 active federal ordinances whose sole enabling statute in the preamble (`<preamble>`) has been repealed (for example `SR 613.11`, whose enabling act `SR 613.1` was repealed in 2008).
- **Drafting typos:** 86 repeated-word typos, including `"de la la FF"` in `SR 170.512.1` Art. 30 FR, which happens to be the Official Publications Ordinance itself.

---

## How the Pipeline Works

A common question people ask is whether an LLM extracted the cross-references. It did not.

1. **Deterministic extraction:**
   - For **federal law**, I harvested the Fedlex SPARQL catalog (including active/repealed status and scheduled 2027 repeals) and parsed **16,566 official Akoma Ntoso XML files** across DE, FR, and IT, using structured `<ref>` tags, article/paragraph trees, and footnotes.
   - For **cantonal law**, I built deterministic harvesters and parsers for all 26 official cantonal portals (LexWork JSON/PDF, SIL, BLV, RLeggi, and LexFind).
2. **Formal verification in Lean 4:**
   - Every finding is compiled as a formal theorem (`by decide`) in **Lean 4.36.0** against a specification of legislative integrity rules (`lean/SwissLawAudit.lean`).
   - GitHub Actions continuously re-verifies all **666 / 666 theorems** on every commit, and a weekly workflow checks live Fedlex quotes for drift so I get notified whenever Parliament fixes an error.

   ```lean
   def isValidDate (d : Date) : Bool :=
     d.month >= 1 && d.month <= 12 && d.day >= 1 && d.day <= daysInMonth d.year d.month

   def isImpossibleDate (c : ImpossibleDateCheck) : Bool :=
     !isValidDate c.date

   -- Verified at compile time by the Lean 4 kernel
   theorem feb31_impossible :
       isImpossibleDate ⟨"TEST1", ⟨2024, 2, 31⟩⟩ = true := by decide
   ```
3. **Independent precision audit:**
   - Lean guarantees logical soundness *given* the extracted data, not the upstream XML/HTML/PDF parsing. To measure real-world accuracy, I ran a stratified **160-item precision audit** against the live official portals.
   - Overall precision is **90.0% (144/160)**: **92% to 100%** across structured XML/JSON rules (100% on multilingual numeric contradictions, modal flips, orphaned ordinances, and impossible dates), and **64%** on references to repealed acts, where some flagged clauses are intentional transitional or grandfathering references.

---

## By International Standards, Swiss Law Is High Quality

Finding 666 issues across 846,244 articles might sound like a lot at first glance, but international comparisons put it in perspective. Similar automated audits in other jurisdictions found:

- **Canada (Quebec):** 2,811 errors
- **Italy:** 1,658 errors
- **Netherlands:** 1,079 referencing errors alone (excluding other error classes)
- **Sweden:** 919 referencing errors alone

Relative to the size of the corpus and the complexity of maintaining trilingual federal law plus 26 cantonal legal systems, Swiss legislative drafting holds up remarkably well.

---

## What Comes Next?

This project focused mostly on structural, syntactic, temporal, and multilingual consistency. The natural next step is deeper **semantic formalization**: encoding concrete statutory formulas (such as tax schedules or social benefit rules) directly in Lean 4 to check for edge cases, benefit cliffs, and unintended paradoxes.

If you want to inspect the proofs, browse findings for your canton on the interactive map, or reproduce the pipeline locally, everything is open source under the MIT license on [GitHub](https://github.com/mancap314/swiss-law-audit).