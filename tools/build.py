"""Bundle the inner pages' base stylesheets into one file (same order, so the cascade is identical).
Edit the source files, then run:  python3 tools/build.py
palette.css stays separate: it is the layer that changes most."""
import pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
BASE = ["system", "minimal", "layout", "color", "fundamentals", "motion", "devices", "brand", "scroll", "d", "refine", "unify", "fresh", "polish"]
out = ["/* Built by tools/build.py from: " + ", ".join(b + ".css" for b in BASE) + ". Do not edit; edit the sources. */"]
for b in BASE:
    out.append(f"\n/* ---- {b}.css ---- */\n" + (ROOT / "assets" / f"{b}.css").read_text())
(ROOT / "assets" / "inner.css").write_text("\n".join(out))
print("assets/inner.css", sum(len(x) for x in out), "bytes")
