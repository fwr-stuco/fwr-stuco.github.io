"""Build reproducible, single-folder downloads from public Arduino sources."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo

root = Path(__file__).resolve().parents[1] / "arduino"
for group in ("starter-code", "diagnostics"):
    for folder in sorted((root / group).iterdir()):
        if not folder.is_dir():
            continue
        if not (folder / (folder.name + ".ino")).is_file():
            raise ValueError(f"Missing primary sketch in {folder}")
        with ZipFile(folder.with_suffix(".zip"), "w") as archive:
            for source in sorted(folder.iterdir()):
                if source.suffix in {".ino", ".cpp", ".h"}:
                    archive.writestr(ZipInfo(f"{folder.name}/{source.name}"), source.read_bytes())
