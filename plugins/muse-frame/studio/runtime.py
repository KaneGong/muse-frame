"""Prepare the release-verified Muse Frame studio, then serve it inside DSH."""
import argparse
import hashlib
import os
from pathlib import Path
import shutil
import socket
import sys
import tempfile
import threading
import time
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


def watch_host(pid):
    """Stop this one engine if the DSH host exits without unloading plugins."""
    import _thread
    if sys.platform == "win32":
        import ctypes
        from ctypes import wintypes
        kernel = ctypes.WinDLL("kernel32", use_last_error=True)
        kernel.OpenProcess.argtypes = [wintypes.DWORD, wintypes.BOOL, wintypes.DWORD]
        kernel.OpenProcess.restype = wintypes.HANDLE
        kernel.WaitForSingleObject.argtypes = [wintypes.HANDLE, wintypes.DWORD]
        kernel.CloseHandle.argtypes = [wintypes.HANDLE]
        handle = kernel.OpenProcess(0x00100000, False, pid)  # SYNCHRONIZE only.
        if handle:
            try:
                kernel.WaitForSingleObject(handle, 0xffffffff)
            finally:
                kernel.CloseHandle(handle)
    else:
        while os.getppid() == pid:
            time.sleep(1)
    _thread.interrupt_main()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("directory", type=Path)
    parser.add_argument("host_pid", type=int)
    args = parser.parse_args()
    from PIL import Image
    del Image
    threading.Thread(target=watch_host, args=(args.host_pid,), daemon=True).start()
    base = args.directory.resolve()
    studio = prepare(base / "runtime")
    progress("start")
    workspace = base / "workspace"
    workspace.mkdir(mode=0o700, exist_ok=True)
    for key in list(os.environ):
        if key.startswith("PORTRAIT_") or key in {"PYTHONPATH", "PYTHONHOME"}:
            del os.environ[key]
    os.environ.update(MUSE_FRAME_PACKAGED="1", PORTRAIT_STUDIO_DATA=str(workspace))
    sys.dont_write_bytecode = True
    sys.path.insert(0, str(studio / "design/muse-frame-04"))
    import beta
    from launcher import existing_instance_info
    while True:
        if (workspace / "instance.json").exists():
            live = existing_instance_info(workspace, timeout=0.5, surface=beta.SURFACE)
            if live:
                if live.get("version") != VERSION:
                    raise RuntimeError("已有其他版本的工作台正在使用这个工作区。")
                print(f"http://127.0.0.1:{live['port']}/", flush=True)
                while True:
                    time.sleep(2)
                    same = existing_instance_info(workspace, timeout=0.5, surface=beta.SURFACE)
                    if not same or same["pid"] != live["pid"]:
                        break
                continue
        with socket.socket() as available:
            available.bind(("127.0.0.1", 0))
            port = available.getsockname()[1]
        # Serve in the DSH-managed Python process. This also supports the isolated
        # Windows Python distribution without a second interpreter or inherited pipes.
        beta.main(["--no-browser", "--data", str(workspace), "--port", str(port)])
        # Concurrent openers can race for the instance lock. Attach to the winner.
        if not existing_instance_info(workspace, timeout=2, surface=beta.SURFACE):
            return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except KeyboardInterrupt:
        sys.exit(0)
