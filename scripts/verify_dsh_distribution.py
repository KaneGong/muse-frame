"""Exercise the published plugin with DSH's own runtime on a clean CI worker."""
import argparse
import base64
from contextlib import ExitStack
import hashlib
import json
import os
from pathlib import Path
import platform
import re
import shutil
import subprocess
import sys
import tempfile
import threading

VERSION = "0.2.2-rc.5"
PAYLOADS = {
    "Darwin": ("mac-arm64", "zip", "b8IeYHgM1ROXNspHpCkgEgPCqo1ZXOke8A05Utk5xy5yCLyBftHNbLQgngpAC6dZ5BPsow8ci+96OhKtgIInEQ=="),
    "Windows": ("win-x64", "exe", "fuoQRNZstCSpgmXpmrUrEtx4+dQ0VJg0zkBtMBFqP8E772upeG6Wx3aR+3D2mD57QGCqa+S7u8h5l1x1l6SxIg=="),
}


def official_resources(root):
    system = platform.system()
    target, ext, digest = PAYLOADS[system]
    name = f"deepseek-harness-{VERSION}-{target}.{ext}"
    source = f"https://download.deepseek.com/dsh-desk/bin/{target}/stable/{name}"
    archive = root / name
    # curl retries intermittent CDN errors. No private headers are used.
    subprocess.run(["curl", "--fail", "--location", "--silent", "--show-error", "--retry", "3",
                    "--max-time", "240", "-o", str(archive), source], check=True)
    with archive.open("rb") as stream:
        if hashlib.file_digest(stream, "sha512").digest() != base64.b64decode(digest):
            raise ValueError("Official DSH archive did not match the release-feed checksum")
    unpack = root / "desktop"
    if system == "Darwin":
        subprocess.run(["ditto", "-x", "-k", str(archive), str(unpack)], check=True)
    else:
        subprocess.run(["7z", "x", "-y", "-bso0", "-bsp0", str(archive), "-o" + str(unpack)], check=True)
        nested = list(unpack.rglob("app-64.7z"))
        if nested:
            subprocess.run(["7z", "x", "-y", "-bso0", "-bsp0", str(nested[0]), "-o" + str(unpack)], check=True)
    marker, = [f for f in unpack.rglob("runtime.json") if f.parent.name == "primary-runtime"]
    resources = marker.parents[2]
    return resources


def cli(resources):
    if platform.system() == "Darwin":
        return [str(resources / "runtime/cli/bin/dsh")]
    # This is the same Electron-as-Node entry shipped in the desktop CLI wrapper.
    executable = resources.parent / "DeepSeek Harness.exe"
    return [str(executable), "--expose-internals",
            str(resources / "app.asar/dsh/node_modules/@deepseek-ai/dsh-desktop-host/lib/cli.js")]


def run(root, package, ui, desktop=False):
    resources = official_resources(root)
    python = resources / "runtime/primary-runtime/dependencies/python" / ("python.exe" if platform.system() == "Windows" else "bin/python3")
    probe = subprocess.check_output([str(python), "-I", "-c", "import PIL; print(PIL.__version__)"], text=True).strip()
    print("Verified DSH-provided Pillow:", probe, flush=True)
    command = cli(resources)
    home = root / "clean-profile"
    env = {**os.environ, "DSH_HOME": str(home), "MF_TEST_LOCAL_MODEL": "local-fixture"}
    if platform.system() == "Windows":
        env["ELECTRON_RUN_AS_NODE"] = "1"
    subprocess.run([*command, "--version"], env=env, check=True)
    if desktop:
        executable = (resources.parent / "MacOS" / "DeepSeek Harness" if platform.system() == "Darwin"
                      else resources.parent / "DeepSeek Harness.exe")
        native_env = {**os.environ, "DSH_HOME": str(home)}
        desktop_command = ["node", str(ui), str(executable), str(root / "electron-user-data")]
        subprocess.run([*desktop_command, "initialize"], env=native_env, check=True, timeout=130)
    profile = "desktop" if desktop else "web"
    subprocess.run([*command, "plugin", "--profile", profile, "add", package], env=env, check=True)
    modules = home / "profiles" / profile / "node_modules"
    installed = modules / "muse-frame-shot-planner"
    if not installed.is_dir():
        # When a catalog installs the repository root, verify its pinned studio dependency.
        root_manifest = (modules / "muse-frame" / "package.json").resolve(strict=True)
        resolve_studio = ("const req = require('node:module').createRequire(process.argv[1]);"
                          "console.log(req.resolve('muse-frame-shot-planner/package.json'))")
        manifest = subprocess.check_output(["node", "-e", resolve_studio, str(root_manifest)], text=True)
        installed = Path(manifest.strip()).parent
    data = json.loads((installed / "package.json").read_text(encoding="utf-8"))
    expected = json.loads((Path(__file__).resolve().parents[1] / "plugins/muse-frame/package.json").read_text(encoding="utf-8"))
    if (data["name"], data["version"]) != (expected["name"], expected["version"]):
        raise ValueError("Installed plugin differs from the expected public name or version")
    # Git index entries download the verified engine on first open. Release packages bundle it.
    if not package.startswith("git+") and not list((installed / "studio").glob("Muse-Frame-*-source.zip")):
        raise ValueError("Public package is missing the bundled studio")
    if desktop:
        subprocess.run(desktop_command, env=native_env, check=True, timeout=275)
        return
    overlay = root / "test-route.yml"
    # The DSH Web profile models an existing DSH user's workspace. The host's optional
    # chat-key tutorial is unrelated to the plugin; the normal authenticated transport is used.
    overlay.write_text("""- id: ui-settings-models
  config:
    credentialOnboarding: false
- id: ui-settings-general
  config:
    welcomeNoticeVersion: 2026-09-28.1
- id: llm-pi-ai
  config:
    providers:
      mf-local:
        api: openai-completions
        baseURL: http://127.0.0.1:1/v1
        apiKeyEnv: MF_TEST_LOCAL_MODEL
        models:
          - id: offline-test
            contextWindow: 8192
            maxTokens: 200
- id: agent-default-model
  config:
    provider: mf-local
    model: offline-test
""", encoding="utf-8")
    with ExitStack() as cleanup:
        host = subprocess.Popen([*command, "web", "--patch", str(overlay), "--no-open", "--host",
                                 "127.0.0.1", "--port", "0"], env=env, stdout=subprocess.PIPE,
                                stderr=subprocess.STDOUT, text=True, errors="replace")
        def stop():
            host.terminate()
            try:
                host.wait(timeout=8)
            except subprocess.TimeoutExpired:
                host.kill()
                host.wait()
        cleanup.callback(stop)
        # The ephemerally authenticated startup URL stays in memory and never enters a command or a log.
        ready, address = threading.Event(), []
        def drain():
            for line in host.stdout:
                match = re.search(r"dsh web: (http://127\.0\.0\.1:\d+/\S*)", line)
                if match and not address:
                    address.append(match.group(1))
                    ready.set()
        threading.Thread(target=drain, daemon=True).start()
        if not ready.wait(75):
            raise RuntimeError("Official DSH Web host did not become ready")
        try:
            subprocess.run(["node", str(ui)], input=address[0], text=True, env=env, check=True, timeout=225)
        except (subprocess.SubprocessError, OSError):
            studio_data = home / "muse-frame-studio"
            print("Installed resources:", [p.name for p in (installed / "studio").glob("*")])
            if studio_data.exists():
                print("Cache complete:", bool(list(studio_data.glob("runtime/*/complete"))))
                print("Workspace files:", [p.name for p in (studio_data / "workspace").glob("*")])
                log = studio_data / "workspace/logs/startup.log"
                if log.is_file():
                    # The CI workspace is empty and has no real provider accounts.
                    print("Engine startup diagnostics:", log.read_text(errors="replace")[-1500:])
            raise
    print(f"{platform.system()}: DSH {VERSION}, installed plugin {data['version']}, panel and three uploads passed")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("package")
    parser.add_argument("--ui", type=Path, required=True)
    parser.add_argument("--desktop", action="store_true")
    args = parser.parse_args()
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as folder:
        run(Path(folder), args.package, args.ui, args.desktop)
