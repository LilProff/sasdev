"""Export Samuel's CV facts into the site, so the site and the CV never disagree.

Reads the private CV source (cv_content.py, kept outside this public repo) and writes:
  src/data/cv.json                site data, with phone numbers removed
  public/Samuel-Sholarin-CV.pdf   public CV, same layout as the private one but without phone numbers

Run:  python scripts/export_cv.py [path-to-CV-folder]
Default CV folder: ../Samuel_Sholarin_CV (next to this repo in the owner's workspace).
"""
import importlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CV_DIR = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT.parent / "Samuel_Sholarin_CV"
SITE_URL = "https://samuel.sastech.com.ng/"

# This site sits on a Sastech subdomain, so client systems stay anonymous here.
# Matched by what the project is, so this public file never names the client.
ANON_SUFFIXES = {
    ": AI CRM and WhatsApp Automation": "Logistics CRM and WhatsApp automation",
}


def public_name(name: str) -> str:
    for suffix, label in ANON_SUFFIXES.items():
        if name.endswith(suffix):
            return label
    return name

PHONE = re.compile(r"^\+?\d[\d\s]{7,}$")


def load(module_dir: Path, name: str):
    sys.path.insert(0, str(module_dir))
    try:
        return importlib.import_module(name)
    finally:
        sys.path.pop(0)


def public_contact(contact):
    return [(label, href) for label, href in contact if not PHONE.match(label)]


def main():
    if not (CV_DIR / "cv_content.py").exists():
        sys.exit(f"cv_content.py not found in {CV_DIR}")
    cv = load(CV_DIR, "cv_content")

    contact = public_contact(cv.CONTACT)
    email = next(label for label, href in contact if href and href.startswith("mailto:"))
    links = [(l, h) for l, h in cv.LINKS if "sasdev" not in h]

    projects = [
        {**p, "name": public_name(p["name"]),
         "link": {"label": p["link"][0], "url": p["link"][1]} if p["link"] else None}
        for p in cv.PROJECTS
    ]

    data = {
        "name": cv.NAME,
        "headline": cv.HEADLINE,
        "summary": cv.SUMMARY,
        "location": contact[0][0],
        "email": email,
        "links": [{"label": l, "url": h} for l, h in links],
        "expertise": cv.EXPERTISE,
        "experience": cv.EXPERIENCE,
        "earlier": [{"title": t, "org": o, "dates": d} for t, o, d in cv.EARLIER],
        "projects": projects,
        "hackathons": [{"name": n, "date": d} for n, d in cv.HACKATHONS],
        "skills": [{"group": g, "items": [s.strip() for s in items.split(",")]} for g, items in cv.SKILLS],
        "softSkills": cv.SOFT_SKILLS,
        "education": [{"award": a, "school": s, "year": y} for a, s, y in cv.EDUCATION],
        "certifications": [{"name": n, "issuer": i, "date": d} for n, i, d in cv.CERTIFICATIONS],
        "additional": [{"label": k, "text": v} for k, v in cv.ADDITIONAL],
    }
    blob = json.dumps(data, ensure_ascii=False, indent=2)
    if re.search(r"\+?234\s?\d{3}", blob):
        sys.exit("A phone number slipped into the site data. Stopping.")
    out = ROOT / "src" / "data" / "cv.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(blob + "\n", encoding="utf-8")
    print("Wrote", out.relative_to(ROOT))

    # Public PDF: reuse the private builder with phones removed and the new site link.
    build = load(CV_DIR, "build_cv")
    build.CONTACT = contact
    build.LINKS = links + [("Portfolio: " + SITE_URL.split("//")[1].rstrip("/"), SITE_URL)]
    build.PROJECTS = [{**p, "name": public_name(p["name"])} for p in cv.PROJECTS]
    pub = ROOT / "public"
    pub.mkdir(exist_ok=True)
    html_path = ROOT / "scripts" / ".cv_public.html"
    html_path.write_text(build.build_html(), encoding="utf-8")
    build.build_pdf(html_path, pub / "Samuel-Sholarin-CV.pdf")
    html_path.unlink()
    print("Wrote public/Samuel-Sholarin-CV.pdf")


if __name__ == "__main__":
    main()
