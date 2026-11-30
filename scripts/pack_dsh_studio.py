"""Pack the DSH plugin with its complete, digest-pinned portable studio."""
import argparse
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import tarfile
import tempfile
import urllib.request
import sys

ROOT = Path(__file__).resolve().parents[1]
PLUGIN = ROOT / "plugins/muse-frame"
sys.path.insert(0, str(PLUGIN / "studio"))
from runtime import ARCHIVE, DIGEST, URL


def build(output, local_archive):
    output.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as temporary:
        stage = Path(temporary) / "package"
        # Copy only the explicit npm distribution set from the clean checkout.
        manifest = json.loads((PLUGIN / "package.json").read_text(encoding="utf-8"))
        for name in ["package.json", *manifest["files"]]:
            original, target = PLUGIN / name, stage / name
            target.parent.mkdir(parents=True, exist_ok=True)
            if original.is_dir():
                shutil.copytree(original, target, ignore=shutil.ignore_patterns("__pycache__", "*.pyc"))
            else:
                shutil.copy2(original, target)
        archive = stage / "studio" / ARCHIVE
        source = local_archive.open("rb") if local_archive else urllib.request.urlopen(URL, timeout=60)
        with source, archive.open("wb") as dest:
            shutil.copyfileobj(source, dest)
        with archive.open("rb") as stream:
            if hashlib.file_digest(stream, "sha256").hexdigest() != DIGEST:
                raise ValueError("Unexpected studio release digest")
        npm = shutil.which("npm.cmd" if sys.platform == "win32" else "npm")
        if not npm:
            raise RuntimeError("npm is required to pack the publisher artifact")
        name = subprocess.check_output([npm, "pack", "--ignore-scripts", "--silent", "--pack-destination",
                                        str(output.resolve())], cwd=stage, text=True).strip().splitlines()[-1]
        package = output / name
        with tarfile.open(package) as packed:
            with packed.extractfile("package/studio/" + ARCHIVE) as stream:
                if hashlib.file_digest(stream, "sha256").hexdigest() != DIGEST:
                    raise ValueError("Packed studio release digest mismatch")
        print(package)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--release-archive", type=Path)
    args = parser.parse_args()
    build(args.output, args.release_archive)
