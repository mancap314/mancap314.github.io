---
layout: post
comments: true
author: Manuel Capel
title: "Swiss Law in Lean 4 (Part 2): Cleaning Up False Positives, Auditing All 10 Largest Cities, and Executable Statutory Models"
date: 2026-12-14
categories: [programming, formal verification]
image: /assets/swiss-law-audit-part2.jpg
---

Last Saturday, I published [Part 1](/swiss-law-audit.html) of this side project, where I'm checking Swiss federal and cantonal legislation with [Lean 4](https://lean-lang.org/). The response on [Hacker News](https://news.ycombinator.com/item?id=50868864), [LinkedIn](https://www.linkedin.com/posts/manuel-capel-9a9b40134_i-found-662-errors-in-swiss-laws-yesterday-share-7536946315109289988-2-gh/), and [Reddit](https://www.reddit.com/r/Switzerland/comments/1yjamyf/found_666_errors_in_swiss_laws/) was both encouraging and genuinely useful: people immediately started spot-checking findings and poking at edge cases.

Here is what happened over the weekend as a result of that feedback, and how the project grew from a citation linter into a set of executable Lean 4 legal models.

- **Interactive Dashboard:** [mancap314.github.io/swiss-law-audit](https://mancap314.github.io/swiss-law-audit/)
- **Source Code & Lean 4 Proofs (MIT):** [github.com/mancap314/swiss-law-audit](https://github.com/mancap314/swiss-law-audit)

![Swiss Law Audit Part 2 overview: 568 Lean 4 proofs across federal law, all 26 cantons, all 10 largest cities, and 4 executable L3 statutory engines](/assets/swiss-law-audit-part2.jpg){: style="background: transparent; padding: 0;"}

---

## 1. Community Feedback Caught Real False Positives

The best part of putting an automated audit online is that readers and domain experts quickly point out where your parser was being too naive.

1. **Italian idiomatic repetition:** Someone flagged `CH00625` in Ticino, where the parser reported *"via via"* as a duplicated-word typo. In Italian, *"via via"* is perfectly valid (*stepwise / progressively*). I removed the flag and whitelisted `"via"` in the Italian detector.
2. **Abrogation schedules in Fribourg:** Another reader noticed on the canton map that Canton Fribourg stood out dramatically with far more flagged references to repealed acts than any other canton (141 errors). Looking closer, there was a clear pattern: many of those flags came from final abrogation clauses (*"The following ordinances are hereby repealed..."*), where citing a repealed act is the entire point of the sentence.

Writing a targeted filter for those abrogation and amendment schedules removed **125 cantonal false positives** (124 in Fribourg, 1 in Aargau). After also adding the new multilingual and structural checks below, the main corpus now stands at **568 verified Lean 4 theorems** across federal law and all 26 cantons, with independent audited precision rising from 90.0% to **91.5% (172/188)**.

---

## 2. Deeper Multilingual Checks (Federal & Graubünden)

While tightening precision, I also added a few new deterministic checks across German, French, and Italian:

- **Min/max and logic inversions:** In the Swiss Military Criminal Code (`SR 321.0`, Art. 162 Abs. 1), the German and French texts set a **minimum** sentence of **at least 1 year of imprisonment**, while the Italian text sets a **maximum** of **up to 3 years or a monetary penalty**. In Canton Graubünden's Personnel Ordinance (`GR 170.410`, Art. 13 Abs. 4), a salary guarantee lasts **at most 5 years** in German (*längstens*) vs. **at least 5 years** in Italian (*almeno*).
- **Graubünden DE/IT fine & solar mismatches:** Scanning all 419 active acts of Canton Graubünden turned up a **4x fine discrepancy** in `GR 496.100` (picking wild plants costs **CHF 100** in German vs. **CHF 400** in Italian) and a **3.5x solar-panel threshold mismatch** in `GR 820.210` (7% vs. 2%).
- **Missing paragraphs & time-unit swaps:** In the Swiss Code of Obligations (`SR 220`, Art. 644), paragraph 2 is missing entirely from the Italian text. In `SR 131.231` Art. 119 Abs. 1, a deadline is **4 months** in German/French vs. **4 years** in Italian.

---

## 3. Expanding to All 10 of Switzerland's Largest Cities

Several people asked whether the same checks could run at the municipal level. Switzerland has over 2,100 municipalities and no central registry, so auditing all of them isn't realistic. Covering the **largest cities**, though, turned out to be very doable.

Combining open `tlex.ch` JSON APIs (Winterthur, Luzern, St. Gallen, Biel/Bienne) with custom PDF/HTML crawlers (Zurich, Bern, Lausanne, Lugano, Geneva, plus bilingual Fribourg and Schaffhausen; Basel is already covered under Canton Basel-Stadt), the new **Municipal Pilot** covers **all 10 of Switzerland's largest cities** (**11 cities, 2,005 active acts, 29,159 articles**) and surfaced **21 verified defects**:

- **City of Zurich (`AS 551.135`):** The active municipal fixed-penalty fine schedule still lists **CHF 80 police fines** under two municipal taxi ordinances (`AS 935.460` and `AS 935.461`) that were **repealed on 1 January 2026**. The same schedule also cites the 2016 federal Fixed-Penalty Fines Act under the wrong, repealed SR number (`SR 741.03` instead of `SR 314.1`).
- **City of Lugano (`4.5`):** The municipal heating-control ordinance defines two heating seasons as running from October 1 to **"31 settembre"** (September only has 30 days).
- **Biel/Bienne (`4.3.1-2`, Art. 4 Abs. 1):** An annual foundation spending cap is **CHF 20,000** in German vs. **CHF 30,000** in French.
- **City of Fribourg (`300.16`):** An active commercial directive cites four repealed federal laws, including the 1969 Federal Poisons Act (`RS 813.0`, repealed in 2005) and the 1998 Federal Egg Ordinance (`SR 916.371`, repealed in 2004).
- **Bern (`SSSB 940.2`) & Schaffhausen (`RSS 401.1`):** Active market and fine decrees still cite the federal Mushroom Ordinance (`SR 817.022.106`, repealed in 2017) and the 1970 federal OBG (`SR 741.03`, repealed in 2020).

*(Lausanne, Luzern, St. Gallen, and the 22 live PDFs reachable on Geneva's portal came back clean.)*

---

## 4. Moving from Citation Linting to Executable Law in Lean 4

In Part 1, I noted that the natural next step beyond structural auditing (what the [Lean Law Map](https://lszoszk.github.io/lean-law-map/) calls **Route A**) is **semantic formalization**: encoding concrete statutory formulas as executable Lean 4 functions (**Route B / Bommarito L3**) and formalizing doctrinal legal reasoning (**Route C**).

All of the following are now on `main`, built by `lake build` in GitHub Actions CI with zero `sorry` and zero custom axioms:

1. **2026 Federal Direct Tax (`DBG`, `SR 642.11`, Art. 16–36)** (`dbg-formalization/lean/DbgFormal.lean`): An exact integer-Rappen tax and deduction engine proving tariff monotonicity, rounding boundaries, and the marriage penalty, cross-checked with a **20-case live differential test** against the official ESTV Tax Calculator.
2. **2026 Supplementary Benefits (`ELG`, `SR 831.30`, Art. 9–11)** (`elg-formalization/lean/ElgFormal.lean`): An executable household eligibility and benefit calculator that formally proves the wealth-threshold cliffs.
3. **2026 Inheritance & Forced Heirship (`ZGB`, `SR 210`, Art. 457–473)** (`zgb-formalization/lean/ZgbInheritance.lean`): An exact rational-share engine proving 100% estate conservation across all family configurations, the post-2023 >= 50% disposable quota floor, the blended-family bar on Art. 473 spousal usufruct, and the Art. 472 pending-divorce cliff (where dying without a will still leaves the spouse 50%–100%, while a will drops their forced share to 0% and doubles the children's forced share).
4. **2026 Criminal Sentencing & Limitations (`StGB`, `SR 311.0`)** (`stgb-formalization/lean/StgbSentencing.lean`): Proves monotonicity and concurrence (*Asperationsprinzip*) caps, alongside two sharp statutory cliffs: a **1-day execution cliff** (Art. 99 Abs. 1: 365 days of prison expires in **5 years**, while 366 days expires in **15 years**) and a **3-year double cliff** in prosecution limitation (Art. 97 Abs. 1: 7y -> 10y -> 15y).
5. **Swiss Constitutional & Deontic Reasoning (Art. 36 & 49 BV, Art. 14 PublG)** (`bv-reasoning/lean/SwissLegalReasoning.lean`): A Route C doctrinal framework modeling deontic conflicts (Obligation, Permission, Prohibition), federal supremacy (*Bundesrecht bricht kantonales Recht*), cycle-free defeasible precedence (`lex superior > lex specialis > lex posterior`), the 4-prong Art. 36 BV fundamental-rights restriction test (inviolability of *Kerngehalt*), and a formal proof that equal-authenticity multilingual modal flips (such as `SR 742.161` Art. 47) are unresolvable by norm hierarchy alone.

---

## Wrapping Up

All 7 Lean 4 libraries (`SwissLawAudit`, `Proofs`, `DbgFormal`, `ElgFormal`, `ZgbInheritance`, `StgbSentencing`, `SwissLegalReasoning`) now compile and verify in ~25 seconds in GitHub Actions CI.

If you spot another false positive, want to add a Swiss municipality, or are interested in formalizing another Swiss statute, pull requests and issues on [GitHub](https://github.com/mancap314/swiss-law-audit) are always welcome.
