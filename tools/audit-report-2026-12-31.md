# ICT syllabus coverage and broken-link audit — 2026-12-31

## Scope

- Site: the whole ICT static site in this repository (1110 HTML pages scanned, `tools/` excluded).
- Syllabus reference: ICT S1–S5, 2014-01-D-49-en-5 (competency-based); ICT Complementary S6–S7, 2019-05-D-24-en-2 (eight official topics, of which the school chooses at least four). S1/S2 are trilingual (EN/FR/ES); S3–S7 are in English.
- Subjects accounted for: 69 in the reference list (53 syllabus, 16 extension, 0 unclassified); 69 English subject folders found on the site.

## Method

Run with `python3 tools/check_syllabus.py` (Python 3, no dependencies). The checker (1) parses every HTML page and checks each real local `href`/`src` attribute: external URLs and other schemes (`http:`, `https:`, `mailto:`, `javascript:`, `data:`, …), protocol-relative URLs and pure `#anchors` are ignored; query strings and fragments are stripped, `%xx` escapes decoded, a leading `/` resolved against the site root, and directory links resolved to `index.html`. (2) It compares the subject folders on the site with the editable reference list `tools/syllabus-reference.json`: every reference subject must exist (folder + `index.html`, plus FR/ES versions in S1/S2) and every subject folder on the site must be in the reference with classification `syllabus` or `extension`; anything else is a finding and is never classified by guesswork.

**Code-example exclusion (rule, not a manual list):** link-like text inside `<code>`/`<pre>` blocks is example markup shown to students, not site navigation, so it is counted but never checked as a link; the contents of `srcdoc` attributes (embedded example documents) are treated the same way. Example destinations that do not exist on the site — for instance in the HTML/CSS and Web Design lessons — are therefore not reported as broken links. In this run 47 code-block examples and 16 `srcdoc` examples were excluded this way (15 distinct local destinations among them).

## Results

| Check | Count |
|---|---|
| HTML pages scanned | 1110 |
| Local links checked | 19982 |
| Broken local links | 0 |
| Ignored links (external / scheme / anchor) | 474 |
| Excluded code/`srcdoc` examples | 63 |
| Subjects in reference | 69 |
| — classified syllabus | 53 |
| — classified extension | 16 |
| — unclassified | 0 |
| English subject folders on site | 69 |

| Year | Subjects | Syllabus | Extension | Unclassified | Syllabus reference |
|---|---|---|---|---|---|
| S1 | 11 | 9 | 2 | 0 | ICT S1-S5, 2014-01-D-49-en-5 (competency-based) |
| S2 | 10 | 8 | 2 | 0 | ICT S1-S5, 2014-01-D-49-en-5 (competency-based) |
| S3 | 13 | 11 | 2 | 0 | ICT S1-S5, 2014-01-D-49-en-5 (competency-based) |
| S4 | 8 | 6 | 2 | 0 | ICT S1-S5, 2014-01-D-49-en-5 (competency-based) |
| S5 | 13 | 11 | 2 | 0 | ICT S1-S5, 2014-01-D-49-en-5 (competency-based) |
| S6 | 7 | 4 | 3 | 0 | ICT Complementary S6-S7, 2019-05-D-24-en-2 (eight official topics; school chooses at least four) |
| S7 | 7 | 4 | 3 | 0 | ICT Complementary S6-S7, 2019-05-D-24-en-2 (eight official topics; school chooses at least four) |

## Findings

No findings: no broken local links, every reference subject exists in every expected language, and every subject folder on the site is accounted for with a classification.

## Conclusion

Within the scope checked — local-link integrity and structural coverage against `tools/syllabus-reference.json` — there are no known gaps: no broken local links and no missing or unaccounted subjects.
This is not a claim of absolute syllabus completeness: the checker does not re-read the official syllabus documents (2014-01-D-49-en-5 and 2019-05-D-24-en-2) and cannot judge whether the content inside a subject covers every competency or topic in depth. That still requires reading the official syllabus against the pages themselves.
