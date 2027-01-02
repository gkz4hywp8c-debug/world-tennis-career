#!/usr/bin/env python3
"""Build a V10.5.7 candidate from the reviewed V10.5.6 archive.

No gameplay or retention semantics are changed by this preparatory build.
The source audit must be completed before enabling code changes.
"""
from pathlib import Path
import shutil
import tempfile
import zipfile

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "archives/world-tennis-career/world-tennis-career-v10.5.6.zip"
DEST = ROOT / "archives/world-tennis-career/world-tennis-career-v10.5.7.zip"
APP = "world-tennis-career-v10.5.7"


def safe_extract(zf: zipfile.ZipFile, destination: Path) -> None:
    base = destination.resolve()
    for info in zf.infolist():
        target = (destination / info.filename).resolve()
        if target != base and base not in target.parents:
            raise RuntimeError(f"Unsafe archive path: {info.filename}")
    zf.extractall(destination)


def main() -> None:
    if not SOURCE.is_file():
        raise SystemExit(f"Reviewed source archive missing: {SOURCE}")
    with tempfile.TemporaryDirectory(prefix="wtc-v1057-") as td:
        work = Path(td)
        with zipfile.ZipFile(SOURCE) as zf:
            safe_extract(zf, work)
        source_root = work / "world-tennis-career-v10.5.6"
        if not (source_root / "index.html").is_file():
            raise SystemExit("V10.5.6 application root not found")
        candidate = work / APP
        shutil.copytree(source_root, candidate)

        # The next corrective pass will update this marker once code changes are
        # reviewed and tested. Keep all existing simulation logic unchanged.
        for rel in ("index.html", "manifest.webmanifest", "sw.js", "src/engine.js", "src/app.js"):
            path = candidate / rel
            if path.exists():
                content = path.read_text(encoding="utf-8")
                content = content.replace("10.5.6", "10.5.7").replace("10\\.5\\.6", "10\\.5\\.7")
                content = content.replace("wtc-v1056", "wtc-v1057")
                path.write_text(content, encoding="utf-8")

        with zipfile.ZipFile(DEST, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as out:
            for path in sorted(candidate.rglob("*")):
                if path.is_file() and "node_modules" not in path.parts and ".git" not in path.parts:
                    out.write(path, Path(APP) / path.relative_to(candidate))
        print(f"Built {DEST} ({DEST.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
