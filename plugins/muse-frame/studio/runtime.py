"""Prepare the release-verified Muse Frame studio, then serve it inside DSH."""
import argparse
import hashlib
import os
from pathlib import Path
import shutil
import socket
import subprocess
import sys
import tempfile
import threading
import urllib.request
import zipfile

VERSION = "0.7.0"
DIGEST = "3954073d8493bb7702ac80519bb0ca2a0f62e5e1233db5864e23992de57b3908"
ARCHIVE = f"Muse-Frame-{VERSION}-source.zip"
URL = f"https://github.com/KaneGong/muse-frame/releases/download/v{VERSION}/{ARCHIVE}"
ROOT = f"muse-frame-{VERSION}/"


def progress(stage, amount=0):
    print(f"progress {stage} {amount}", flush=True)


def prepare(cache):
    cache.mkdir(parents=True, exist_ok=True)
    release = cache / DIGEST
    if (release / "complete").is_file():
        return release
    with tempfile.TemporaryDirectory(dir=cache) as temporary:
        staging = Path(temporary)
        archive = staging / "source.zip"
        digest = hashlib.sha256()
        packaged = Path(__file__).with_name(ARCHIVE)
        progress("verify" if packaged.is_file() else "download")
        source = packaged.open("rb") if packaged.is_file() else urllib.request.urlopen(URL, timeout=45)
        with source as response, archive.open("wb") as out:
            for chunk in iter(lambda: response.read(1024 * 1024), b""):
                digest.update(chunk)
                out.write(chunk)
        progress("unpack")
        if digest.hexdigest() != DIGEST:
            raise ValueError("工作台资源校验失败，请重新准备。")
        tree = staging / "studio"
        tree.mkdir()
        with zipfile.ZipFile(archive) as files:
            infos = files.infolist()
            for index, info in enumerate(infos):
                if index % 100 == 0:
                    progress("unpack", round(index * 100 / len(infos)))
                if info.is_dir() or not info.filename.startswith(ROOT):
                    continue
                name = info.filename[len(ROOT):]
                if not (name.startswith(("app/", "design/muse-frame-04/", "licenses/")) or name in
                        {"VERSION", "LICENSE", "COPYRIGHT", "ASSET_LICENSES.md", "THIRD_PARTY_NOTICES.md", "TRADEMARKS.md"}):
                    continue
                parts = name.split("/")
                if any(s in {"", ".", ".."} for s in parts) or "\\" in name or ":" in name:
                    raise ValueError("工作台资源路径无效。")
                dest = tree.joinpath(*parts)
                dest.parent.mkdir(parents=True, exist_ok=True)
                with files.open(info) as source, dest.open("wb") as out:
                    shutil.copyfileobj(source, out)
        if not (tree / "design/muse-frame-04/beta.py").is_file():
            raise ValueError("工作台发行包缺少启动文件。")
        (tree / "complete").write_text(DIGEST)
        try:
            tree.rename(release)
        except OSError:
            if not (release / "complete").is_file():
                raise
    return release


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("directory", type=Path)
    args = parser.parse_args()
    from PIL import Image  # Verify the DSH runtime before downloading the studio.
    del Image
    base = args.directory.resolve()
    studio = prepare(base / "runtime")
    # Use the release's own record and health checks when other DSH profiles share this workspace.
    sys.path.insert(0, str(studio / "app"))
    from launcher import existing_instance_info
    progress("start")
    workspace = base / "workspace"
    workspace.mkdir(mode=0o700, exist_ok=True)
    env = dict(os.environ)
    for key in list(env):
        if key.startswith("PORTRAIT_") or key in {"PYTHONPATH", "PYTHONHOME"}:
            env.pop(key, None)
    env.update(PYTHONNOUSERSITE="1", PYTHONUNBUFFERED="1", PYTHONDONTWRITEBYTECODE="1",
               MUSE_FRAME_PACKAGED="1", PORTRAIT_STUDIO_DATA=str(workspace))
    stopped = threading.Event()
    def parent_closed():
        sys.stdin.buffer.read()
        stopped.set()
    threading.Thread(target=parent_closed, daemon=True).start()
    while not stopped.is_set():
        if (workspace / "instance.json").exists():
            live = existing_instance_info(workspace, timeout=0.5, surface="muse-frame-webui")
            if live:
                if live.get("version") != VERSION:
                    raise RuntimeError("已有其他版本的工作台正在使用这个工作区。")
                print(f"http://127.0.0.1:{live['port']}/", flush=True)
                while not stopped.wait(2):
                    same = existing_instance_info(workspace, timeout=0.5, surface="muse-frame-webui")
                    if not same or same["pid"] != live["pid"]:
                        break
                continue
        with socket.socket() as available:
            available.bind(("127.0.0.1", 0))
            port = available.getsockname()[1]
        entry = studio / "design/muse-frame-04/beta.py"
        # Embedded Windows Python can omit the script directory from sys.path.
        # Make the release's module directory explicit on both supported hosts.
        launcher = ("import os,runpy,sys; entry=sys.argv.pop(1); "
                    "sys.path.insert(0,os.path.dirname(entry)); runpy.run_path(entry,run_name='__main__')")
        with subprocess.Popen([sys.executable, "-I", "-u", "-X", "utf8", "-c", launcher, str(entry),
                               "--no-browser", "--data", str(workspace), "--port", str(port)],
                              cwd=studio, env=env, stdout=subprocess.PIPE, text=True) as engine:
            ready = threading.Event()
            def relay():
                for line in engine.stdout:
                    if line.startswith("http://127.0.0.1:"):
                        print(line.strip(), flush=True)
                        ready.set()
            reader = threading.Thread(target=relay, daemon=True)
            reader.start()
            while engine.poll() is None and not stopped.wait(0.3):
                pass
            if stopped.is_set() and engine.poll() is None:
                engine.terminate()
            try:
                code = engine.wait(timeout=6)
            except subprocess.TimeoutExpired:
                engine.kill()
                code = engine.wait()
            reader.join()
        if stopped.is_set():
            return 0
        if code != 0 or ready.is_set():
            raise RuntimeError("摄影工作台已停止。")
        # Another opener won the instance lock. Read the verified endpoint on the next pass.
        if not existing_instance_info(workspace, timeout=3, surface="muse-frame-webui"):
            raise RuntimeError("摄影工作台未就绪。")
    return 0


if __name__ == "__main__":
    sys.exit(main())
