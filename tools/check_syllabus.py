#!/usr/bin/env python3
"""Structural syllabus-coverage and broken-link checker for the EEB3 ICT site.

Run from the repository root:

    python3 tools/check_syllabus.py
    python3 tools/check_syllabus.py --report tools/audit-report-YYYY-MM-DD.md

What it checks (no third-party dependencies, Python 3 standard library only):

1. Broken local links in every HTML page on the site.
   - Only real ``href``/``src`` attributes are checked.
   - Ignored: absolute URLs and any other scheme (``http:``, ``https:``,
     ``mailto:``, ``javascript:``, ``data:``, ``tel:``, ...),
     protocol-relative URLs (``//host/...``), pure anchors (``#...``)
     and empty values.
   - Query strings and fragments are stripped, ``%xx`` escapes are decoded,
     a leading ``/`` is resolved against the site root, and a link to a
     directory is resolved to that directory's ``index.html``.
   - Exclusion rule (documented, not a manual allow-list): link-like text
     inside ``<code>``/``<pre>`` blocks is teaching material -- example
     markup shown to students, not site navigation -- so it is never
     checked as a link. The checker counts those examples (and any real
     ``href``/``src`` attribute nested inside ``<code>``/``<pre>``) and
     reports the count, but they can never become findings. The contents
     of ``srcdoc`` attributes are likewise embedded example documents,
     not links of the page itself, and are counted and excluded the
     same way. This is why example destinations that do not exist on
     the site (for instance in the HTML/CSS and Web Design lessons) are
     not reported as broken links.

2. Structural coverage against the editable reference list in
   ``syllabus-reference.json`` (next to this script):
   - Every subject in the reference must exist as a folder with an
     ``index.html``; S1/S2 subjects must also exist in French
     (``s1/fr/<subject>/``) and Spanish (``s1/es/<subject>/``).
   - Every subject folder found on the site must be accounted for in the
     reference with a classification of ``syllabus`` or ``extension``.
     A subject that is missing from the reference, or whose
     classification is missing or not one of those two values, is a
     finding -- the checker never invents a classification.

Exit status: 0 when there are no findings, 1 when there are findings.

This is a structural check against a reference list. It does not re-read
the official syllabus documents and it does not prove that every line of
a syllabus is taught; see tools/README.md for the limitations.
"""

import argparse
import datetime
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote

YEARS = ["s1", "s2", "s3", "s4", "s5", "s6", "s7"]
NON_SUBJECT_DIRS = {"en", "fr", "es", "images"}
VALID_CLASSIFICATIONS = {"syllabus", "extension"}
SCHEME_RE = re.compile(r"^[a-zA-Z][a-zA-Z0-9+.-]*:")
CODE_LINK_RE = re.compile(r"""\b(?:href|src)\s*=\s*(?:"([^"]*)"|'([^']*)')""")


class PageParser(HTMLParser):
    """Collect real href/src attributes, excluding code examples.

    Link-like text inside <code>/<pre> is accumulated and counted as an
    excluded example (see module docstring); srcdoc contents are counted
    the same way. Neither is ever returned as a link to check.
    """

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.links = []  # (attribute, value) real links to check
        self.excluded_code_examples = []  # href/src values shown as code text
        self.excluded_srcdoc_examples = []  # href/src values inside srcdoc
        self._code_depth = 0
        self._code_text = []

    def _flush_code_text(self):
        text = "".join(self._code_text)
        self._code_text = []
        for match in CODE_LINK_RE.finditer(text):
            self.excluded_code_examples.append(match.group(1) or match.group(2) or "")

    def handle_starttag(self, tag, attrs):
        attr_map = dict(attrs)
        if tag in ("code", "pre"):
            self._code_depth += 1
        for attr in ("href", "src"):
            value = attr_map.get(attr)
            if value is None:
                continue
            if self._code_depth > 0:
                self.excluded_code_examples.append(value)
            else:
                self.links.append((attr, value))
        srcdoc = attr_map.get("srcdoc")
        if srcdoc:
            for match in CODE_LINK_RE.finditer(srcdoc):
                self.excluded_srcdoc_examples.append(
                    match.group(1) or match.group(2) or ""
                )

    def handle_endtag(self, tag):
        if tag in ("code", "pre") and self._code_depth > 0:
            self._code_depth -= 1
            if self._code_depth == 0:
                self._flush_code_text()

    def handle_data(self, data):
        if self._code_depth > 0:
            self._code_text.append(data)

    def close(self):
        super().close()
        if self._code_text:
            self._flush_code_text()


def is_ignored(value):
    """True for values that are not local file links."""
    value = value.strip()
    return (
        not value
        or value.startswith("#")
        or value.startswith("//")
        or bool(SCHEME_RE.match(value))
    )


def resolve_link(root, page, value):
    """Resolve a local link value to a path, or None if not a file link.

    Returns (path, problem) where problem is None on success.
    """
    target = value.strip().split("#", 1)[0].split("?", 1)[0]
    if not target:
        return None, None  # pure anchor/query: nothing to check
    target = unquote(target)
    if target.startswith("/"):
        candidate = root / target.lstrip("/")
    else:
        candidate = page.parent / target
    # Normalise "." and ".." without touching the filesystem.
    parts = []
    for part in candidate.parts:
        if part == "..":
            if parts:
                parts.pop()
        elif part != ".":
            parts.append(part)
    candidate = Path(*parts) if parts else Path(".")
    try:
        candidate.resolve().relative_to(root.resolve())
    except ValueError:
        return candidate, "resolves outside the site root"
    if candidate.is_dir():
        index = candidate / "index.html"
        if index.is_file():
            return index, None
        return index, "directory has no index.html"
    if candidate.is_file():
        return candidate, None
    return candidate, "target does not exist"


def check_links(root):
    findings = []
    stats = {
        "html_pages": 0,
        "local_links_checked": 0,
        "ignored_links": 0,
        "excluded_code_examples": 0,
        "excluded_srcdoc_examples": 0,
        "broken_links": 0,
    }
    excluded_destinations = set()
    pages = sorted(
        p
        for p in root.rglob("*.html")
        if ".git" not in p.parts and "tools" not in p.relative_to(root).parts
    )
    for page in pages:
        stats["html_pages"] += 1
        parser = PageParser()
        try:
            parser.feed(page.read_text(encoding="utf-8", errors="replace"))
            parser.close()
        except Exception as exc:  # unreadable page is itself a finding
            findings.append(f"{page.relative_to(root)}: could not be parsed ({exc})")
            continue
        stats["excluded_code_examples"] += len(parser.excluded_code_examples)
        stats["excluded_srcdoc_examples"] += len(parser.excluded_srcdoc_examples)
        for value in parser.excluded_code_examples + parser.excluded_srcdoc_examples:
            if not is_ignored(value):
                excluded_destinations.add(value.strip())
        for attr, value in parser.links:
            if is_ignored(value):
                stats["ignored_links"] += 1
                continue
            resolved, problem = resolve_link(root, page, value)
            if resolved is None:
                stats["ignored_links"] += 1
                continue
            stats["local_links_checked"] += 1
            if problem:
                stats["broken_links"] += 1
                try:
                    shown = resolved.relative_to(root)
                except ValueError:
                    shown = resolved
                findings.append(
                    f"{page.relative_to(root)}: broken {attr}=\"{value}\" "
                    f"-> {shown} ({problem})"
                )
    stats["excluded_distinct_destinations"] = len(excluded_destinations)
    return stats, findings


def subject_paths(year, subject):
    """Yield (language, relative folder) for every language of a subject."""
    slug = subject.get("slug", "")
    base = subject.get("path", f"{year}/{slug}")
    for language in subject.get("languages", ["en"]):
        if language == "en":
            yield language, base
        else:
            yield language, f"{year}/{language}/{slug}"


def check_coverage(root, reference):
    findings = []
    per_year = {}
    reference_subjects = {}  # (year, slug) -> subject entry

    years = reference.get("years", {})
    for year_key in sorted(years):
        year = year_key.lower()
        subjects = years[year_key].get("subjects", [])
        counts = {"subjects": 0, "syllabus": 0, "extension": 0, "unclassified": 0}
        for subject in subjects:
            slug = subject.get("slug", "")
            name = subject.get("name", slug)
            counts["subjects"] += 1
            reference_subjects[(year, slug)] = subject
            classification = subject.get("classification")
            if classification in VALID_CLASSIFICATIONS:
                counts[classification] += 1
            else:
                counts["unclassified"] += 1
                findings.append(
                    f"{year_key} {name} ({subject.get('path', year + '/' + slug)}): "
                    f"unclassified in reference "
                    f"(classification={classification!r}); "
                    f"expected 'syllabus' or 'extension'"
                )
            for language, folder in subject_paths(year, subject):
                index = root / folder / "index.html"
                if not index.is_file():
                    findings.append(
                        f"{year_key} {name} [{language}]: missing subject page "
                        f"{folder}/index.html"
                    )
        per_year[year_key] = counts

    # Year and language index pages.
    for year in YEARS:
        index = root / year / "index.html"
        if not index.is_file():
            findings.append(f"{year.upper()}: missing year index {year}/index.html")
        if year in ("s1", "s2"):
            for language in ("en", "fr", "es"):
                lang_index = root / year / language / "index.html"
                if not lang_index.is_file():
                    findings.append(
                        f"{year.upper()} [{language}]: missing language index "
                        f"{year}/{language}/index.html"
                    )

    # Every subject folder on the site must be accounted for.
    discovered = 0
    for year in YEARS:
        year_dir = root / year
        if not year_dir.is_dir():
            findings.append(f"{year.upper()}: missing year folder {year}/")
            continue
        for child in sorted(year_dir.iterdir()):
            if not child.is_dir() or child.name in NON_SUBJECT_DIRS:
                continue
            discovered += 1
            if (year, child.name) not in reference_subjects:
                findings.append(
                    f"{year.upper()} {child.name}: subject folder {year}/{child.name}/ "
                    f"is on the site but not in syllabus-reference.json "
                    f"(unaccounted / unclassified)"
                )
        if year in ("s1", "s2"):
            for language in ("fr", "es"):
                lang_dir = year_dir / language
                if not lang_dir.is_dir():
                    continue
                for child in sorted(lang_dir.iterdir()):
                    if not child.is_dir() or child.name in NON_SUBJECT_DIRS:
                        continue
                    if (year, child.name) not in reference_subjects:
                        findings.append(
                            f"{year.upper()} {child.name} [{language}]: subject folder "
                            f"{year}/{language}/{child.name}/ is on the site but not "
                            f"in syllabus-reference.json (unaccounted / unclassified)"
                        )
    return per_year, discovered, findings


def build_report(date, reference, link_stats, per_year, discovered, findings):
    total_subjects = sum(c["subjects"] for c in per_year.values())
    total_syllabus = sum(c["syllabus"] for c in per_year.values())
    total_extension = sum(c["extension"] for c in per_year.values())
    total_unclassified = sum(c["unclassified"] for c in per_year.values())
    lines = []
    lines.append(f"# ICT syllabus coverage and broken-link audit — {date}")
    lines.append("")
    lines.append("## Scope")
    lines.append("")
    lines.append(
        "- Site: the whole ICT static site in this repository "
        f"({link_stats['html_pages']} HTML pages scanned, `tools/` excluded)."
    )
    lines.append(
        "- Syllabus reference: ICT S1–S5, 2014-01-D-49-en-5 (competency-based); "
        "ICT Complementary S6–S7, 2019-05-D-24-en-2 (eight official topics, "
        "of which the school chooses at least four). S1/S2 are trilingual "
        "(EN/FR/ES); S3–S7 are in English."
    )
    lines.append(
        f"- Subjects accounted for: {total_subjects} in the reference list "
        f"({total_syllabus} syllabus, {total_extension} extension, "
        f"{total_unclassified} unclassified); {discovered} English subject "
        "folders found on the site."
    )
    lines.append("")
    lines.append("## Method")
    lines.append("")
    lines.append(
        "Run with `python3 tools/check_syllabus.py` (Python 3, no dependencies). "
        "The checker (1) parses every HTML page and checks each real local "
        "`href`/`src` attribute: external URLs and other schemes (`http:`, "
        "`https:`, `mailto:`, `javascript:`, `data:`, …), protocol-relative "
        "URLs and pure `#anchors` are ignored; query strings and fragments are "
        "stripped, `%xx` escapes decoded, a leading `/` resolved against the "
        "site root, and directory links resolved to `index.html`. "
        "(2) It compares the subject folders on the site with the editable "
        "reference list `tools/syllabus-reference.json`: every reference "
        "subject must exist (folder + `index.html`, plus FR/ES versions in "
        "S1/S2) and every subject folder on the site must be in the reference "
        "with classification `syllabus` or `extension`; anything else is a "
        "finding and is never classified by guesswork."
    )
    lines.append("")
    lines.append(
        "**Code-example exclusion (rule, not a manual list):** link-like text "
        "inside `<code>`/`<pre>` blocks is example markup shown to students, "
        "not site navigation, so it is counted but never checked as a link; "
        "the contents of `srcdoc` attributes (embedded example documents) are "
        "treated the same way. Example destinations that do not exist on the "
        "site — for instance in the HTML/CSS and Web Design lessons — are "
        "therefore not reported as broken links. "
        f"In this run {link_stats['excluded_code_examples']} code-block "
        f"examples and {link_stats['excluded_srcdoc_examples']} `srcdoc` "
        f"examples were excluded this way "
        f"({link_stats['excluded_distinct_destinations']} distinct local "
        "destinations among them)."
    )
    lines.append("")
    lines.append("## Results")
    lines.append("")
    lines.append("| Check | Count |")
    lines.append("|---|---|")
    lines.append(f"| HTML pages scanned | {link_stats['html_pages']} |")
    lines.append(f"| Local links checked | {link_stats['local_links_checked']} |")
    lines.append(f"| Broken local links | {link_stats['broken_links']} |")
    lines.append(
        f"| Ignored links (external / scheme / anchor) | {link_stats['ignored_links']} |"
    )
    lines.append(
        f"| Excluded code/`srcdoc` examples | "
        f"{link_stats['excluded_code_examples'] + link_stats['excluded_srcdoc_examples']} |"
    )
    lines.append(f"| Subjects in reference | {total_subjects} |")
    lines.append(f"| — classified syllabus | {total_syllabus} |")
    lines.append(f"| — classified extension | {total_extension} |")
    lines.append(f"| — unclassified | {total_unclassified} |")
    lines.append(f"| English subject folders on site | {discovered} |")
    lines.append("")
    lines.append("| Year | Subjects | Syllabus | Extension | Unclassified | Syllabus reference |")
    lines.append("|---|---|---|---|---|---|")
    for year_key in sorted(per_year):
        counts = per_year[year_key]
        ref = reference.get("years", {}).get(year_key, {}).get("syllabus_reference", "")
        lines.append(
            f"| {year_key} | {counts['subjects']} | {counts['syllabus']} | "
            f"{counts['extension']} | {counts['unclassified']} | {ref} |"
        )
    lines.append("")
    lines.append("## Findings")
    lines.append("")
    if findings:
        for finding in findings:
            lines.append(f"- {finding}")
    else:
        lines.append(
            "No findings: no broken local links, every reference subject "
            "exists in every expected language, and every subject folder on "
            "the site is accounted for with a classification."
        )
    lines.append("")
    lines.append("## Conclusion")
    lines.append("")
    if findings:
        lines.append(
            f"{len(findings)} finding(s) above need attention. Beyond those, "
            "the checks described here found no further structural problems."
        )
    else:
        lines.append(
            "Within the scope checked — local-link integrity and structural "
            "coverage against `tools/syllabus-reference.json` — there are no "
            "known gaps: no broken local links and no missing or unaccounted "
            "subjects."
        )
    lines.append(
        "This is not a claim of absolute syllabus completeness: the checker "
        "does not re-read the official syllabus documents "
        "(2014-01-D-49-en-5 and 2019-05-D-24-en-2) and cannot judge whether "
        "the content inside a subject covers every competency or topic in "
        "depth. That still requires reading the official syllabus against "
        "the pages themselves."
    )
    lines.append("")
    return "\n".join(lines)


def main(argv=None):
    script_dir = Path(__file__).resolve().parent
    parser = argparse.ArgumentParser(
        description="Check ICT site local links and structural syllabus coverage."
    )
    parser.add_argument(
        "--root",
        type=Path,
        default=script_dir.parent,
        help="site root (default: parent of the tools/ folder containing this script)",
    )
    parser.add_argument(
        "--reference",
        type=Path,
        default=script_dir / "syllabus-reference.json",
        help="reference JSON (default: syllabus-reference.json next to this script)",
    )
    parser.add_argument(
        "--report",
        type=Path,
        default=None,
        help="also write a Markdown audit report to this path",
    )
    parser.add_argument(
        "--date",
        default=datetime.date.today().isoformat(),
        help="date shown in the report (default: today, YYYY-MM-DD)",
    )
    args = parser.parse_args(argv)

    root = args.root.resolve()
    if not root.is_dir():
        print(f"error: site root not found: {root}", file=sys.stderr)
        return 2
    try:
        reference = json.loads(args.reference.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        print(f"error: cannot read reference {args.reference}: {exc}", file=sys.stderr)
        return 2

    link_stats, link_findings = check_links(root)
    per_year, discovered, coverage_findings = check_coverage(root, reference)
    findings = sorted(link_findings) + sorted(coverage_findings)

    total_subjects = sum(c["subjects"] for c in per_year.values())
    total_syllabus = sum(c["syllabus"] for c in per_year.values())
    total_extension = sum(c["extension"] for c in per_year.values())
    total_unclassified = sum(c["unclassified"] for c in per_year.values())

    print(f"ICT syllabus + link check — {args.date} — root: {root}")
    print(
        f"Pages scanned: {link_stats['html_pages']} | "
        f"local links checked: {link_stats['local_links_checked']} | "
        f"broken: {link_stats['broken_links']} | "
        f"ignored (external/scheme/anchor): {link_stats['ignored_links']}"
    )
    print(
        "Excluded code/<pre>/srcdoc examples (teaching material, not links): "
        f"{link_stats['excluded_code_examples'] + link_stats['excluded_srcdoc_examples']} "
        f"({link_stats['excluded_code_examples']} in code blocks, "
        f"{link_stats['excluded_srcdoc_examples']} in srcdoc; "
        f"{link_stats['excluded_distinct_destinations']} distinct local destinations)"
    )
    print(
        f"Subjects: {total_subjects} in reference "
        f"({total_syllabus} syllabus, {total_extension} extension, "
        f"{total_unclassified} unclassified); "
        f"{discovered} English subject folders on site"
    )
    for year_key in sorted(per_year):
        counts = per_year[year_key]
        print(
            f"  {year_key}: {counts['subjects']} subjects "
            f"({counts['syllabus']} syllabus, {counts['extension']} extension, "
            f"{counts['unclassified']} unclassified)"
        )
    if findings:
        print(f"\nFindings ({len(findings)}):")
        for finding in findings:
            print(f"  - {finding}")
    else:
        print("\nFindings: none.")

    if args.report:
        report = build_report(
            args.date, reference, link_stats, per_year, discovered, findings
        )
        args.report.parent.mkdir(parents=True, exist_ok=True)
        args.report.write_text(report, encoding="utf-8")
        print(f"\nReport written to {args.report}")

    return 1 if findings else 0


if __name__ == "__main__":
    sys.exit(main())
