# tools/ — syllabus coverage and broken-link checker

A small, dependency-free checker for this ICT site. It lives outside the
student pages and changes nothing on the site; it only reads files and,
optionally, writes a Markdown report.

## What it checks

1. **Broken local links** in every HTML page (`tools/` itself excluded).
   Only real `href`/`src` attributes are checked. External URLs and other
   schemes (`http:`, `https:`, `mailto:`, `javascript:`, `data:`, …),
   protocol-relative URLs (`//host/…`) and pure `#anchors` are ignored.
   Query strings and fragments are stripped, `%xx` escapes are decoded, a
   leading `/` is resolved against the site root, and a link to a
   directory is resolved to that directory's `index.html`.

   **Code-example exclusion (a rule, not a manual list):** link-like text
   inside `<code>`/`<pre>` blocks is example markup shown to students, not
   site navigation, so it is counted but never checked as a link. The
   contents of `srcdoc` attributes (embedded example documents) are
   treated the same way. That is why example destinations that do not
   exist on the site — for instance in the HTML/CSS and Web Design
   lessons — are not reported as broken links.

2. **Structural coverage** against the editable reference list
   `syllabus-reference.json` in this folder:
   - every subject in the reference must exist as a folder with an
     `index.html`, and S1/S2 subjects must also exist in French
     (`s1/fr/<subject>/`) and Spanish (`s1/es/<subject>/`);
   - every subject folder found on the site must be in the reference with
     a classification of `syllabus` or `extension`. A subject missing from
     the reference, or with a missing/invalid classification, is reported
     as a finding — the checker never invents a classification.

   Reference syllabuses: ICT S1–S5, 2014-01-D-49-en-5 (competency-based);
   ICT Complementary S6–S7, 2019-05-D-24-en-2 (eight official topics, of
   which the school chooses at least four). Safer Internet Day 2027
   (S1–S5) and Data Protection Day 2027 (S1–S7) are classified
   `extension`, as are the S6/S7 subjects outside the eight official
   topics (Algorithms, Cybersecurity & Society, AI & Data, Final Project).

Exit status: `0` with no findings, `1` with findings.

## How to run it

From the repository root (Python 3, no dependencies):

```sh
python3 tools/check_syllabus.py
```

To also write a dated Markdown audit report:

```sh
python3 tools/check_syllabus.py --report tools/audit-report-YYYY-MM-DD.md
```

Useful options: `--date YYYY-MM-DD` (date shown in the report, default
today), `--root PATH` (check a copy of the site elsewhere) and
`--reference PATH` (use a different reference list). See
`python3 tools/check_syllabus.py --help`.

## Updating the reference list

`syllabus-reference.json` lists, per year, the expected subjects with
their name, slug, English path, languages and classification, plus the
syllabus reference for the year. When you add, rename or remove a subject
on the site, update this file in the same change — otherwise the checker
reports the new folder as unaccounted, or the removed subject as missing.
That is deliberate: the reference is the record of what the site is
supposed to contain. Keep `classification` to `syllabus` or `extension`;
anything else is reported as unclassified.

## Limitations

- This is a **structural** check against a reference list. It does not
  re-read the official syllabus documents and cannot judge whether the
  content inside a subject covers every competency or topic, or in what
  depth. It is not a substitute for reading the official syllabus
  (2014-01-D-49-en-5 and 2019-05-D-24-en-2) against the pages, and a
  clean run means "no known gaps within what was checked", never
  absolute completeness.
- Only local `href`/`src` attributes are checked: external links are not
  fetched, anchors (`#…`) are not verified against element ids, and URLs
  built by JavaScript at runtime are not seen.
- Link-like examples inside `<code>`/`<pre>` and `srcdoc` are excluded by
  design (see above), so a genuinely broken link placed inside a code
  block would not be caught.
