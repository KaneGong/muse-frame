# Quick start

## Install the local WebUI

1. On an **Apple Silicon Mac**, open the DMG, drag `Muse Frame.app` into Applications and double-click it. The app is ad-hoc signed and lacks Apple notarization. Requires macOS 12 or later. [Apple's guidance for opening an app](https://support.apple.com/en-us/102445).
2. On **Windows x64**, open the Setup executable and confirm installation for your Windows user. It launches Muse Frame after setup and adds a Start menu entry. The installer and launcher are unsigned. [Windows x64 automated checks](https://github.com/KaneGong/muse-frame/actions/workflows/checks.yml?query=branch%3Amain) passed.
3. Muse Frame opens in your default browser. Closing the tab leaves the local service running. Double-click the launcher to reopen it. To stop the service, finish active jobs and use **Home → Workspace migration and backup → Quit Muse Frame**.

The redesigned studio is available in Simplified Chinese. English keeps the classic layout. Switch languages from the English Home screen or the Chinese 更多 menu. Both use the same desktop workspace.

In the Chinese studio, choose 拍一组人像 to start a portrait series. Set the subject, outfit and location, then select each shot in the filmstrip to adjust pose, framing and expression. Open 提示词 to check the numbered references and prompt before review.

To generate, connect your own Lovart, LibTV or Ark account, create a shoot and choose your references. Start with one shot. In the generation review, check the model, parameters, reference images and order, and prompt. Submitting sends that material to your provider and uses your provider credits.

## Start from Home

From Home, upload a portrait to extract a seven-view outfit board, an empty-handed pose drawing or an empty environment. Environment extraction removes people and their belongings and fills occluded areas using the existing furniture, light and perspective. Save the chosen result to the matching local gallery for reuse in another shoot.

- **Shoot a portrait series.** Choose a shooting plan, review the person and outfit references, then select a shot and check it before generation.
- **Create product photos.** Add the first product variant and its reference photos, create a batch, then review the accepted files and outstanding shots before saving a delivery.
- **Retouch a photo.** Select an image, then choose local adjustments or AI editing. Saving a local edit adds a version. Use Compare existing versions to inspect it next to the original.
- **Import agent shot plan.** Paste the complete JSON or open the plan file. Preview and create a separate shoot, then add reference photos. [Planner installation and example](../agent-plugins.md)

## Source browser UI

Use Python 3.14 to match the build environment. From the source root on macOS or Linux:

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python design/muse-frame-04/beta.py --data ./data --no-browser
```

From PowerShell on Windows with the Python launcher installed:

```powershell
py -3.14 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe design/muse-frame-04/beta.py --data ./data --no-browser
```

Open the loopback URL printed in the terminal, usually `http://127.0.0.1:9014/`. The launcher selects a nearby port when its default is occupied. These commands keep source-run data in the ignored `data/` folder. Keep the service on loopback for single-user use.

## Update, migrate and roll back

**Updating a WebUI build.** Finish active jobs, save your work and quit the running service before opening the new app. When a different version still holds the workspace open, the new launcher shows both version numbers and links to the running copy. Open that copy's workspace page, quit there once the jobs finish, then launch the version you want.

**Bringing over an older workspace.** Quit the old application and leave its files in place. In **Home → Workspace migration and backup**, choose a detected old workspace or the folder containing its database and images. Choose **Inspect workspace** and review the counts for shoots, assets, results and job history. Resolve missing local files before you choose **Migrate workspace**. Migration creates a separate workspace from supported data, including the saved prompts and locally available images. Historical jobs brought in by migration are not resubmitted automatically.

**Back up or switch workspaces.** Use **Back up to a folder** to save a separate copy of the active workspace. After a migration, **Switch back to the previous workspace** reopens the preceding copy and keeps the workspace you just left. The old app can still open its original data. Keep both versions' data and avoid opening a new workspace in the old app.

The packaged WebUI profile is `~/Library/Application Support/MUSE FRAME` on macOS and `%LOCALAPPDATA%\MUSE FRAME` on Windows. The 0.4.0-beta.2 Mac App used `~/Library/Application Support/AI Portrait Studio Standalone`. The WebUI's workspace copy and backup exclude account credentials. If the WebUI needs authorization, connect the provider yourself. A full manual profile copy may include credentials and should be kept private.

[Compatibility](compatibility.md) · [Privacy](privacy.md) · [0.4.0-beta.2 illustrated guide](user-guide.md)
