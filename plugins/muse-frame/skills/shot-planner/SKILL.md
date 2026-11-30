---
name: shot-planner
description: Prepare an importable Muse Frame portrait shot plan or draft a prompt to extract an outfit, pose or environment reference from a portrait in Muse Frame.
---

Use the user's language. For a reference extraction request, give a ready-to-paste prompt tailored to the requested reference and the studio steps below. For a shot plan, use the plan format below.

## Opening the studio

In DeepSeek Harness with the Muse Frame studio panel installed, tell users to select **Muse Frame** in the DSH sidebar (or **More → Muse Frame**) and open **绘图平台 / Drawing platforms** on its home screen. On first use the plugin prepares local files. They can authorize Lovart or LibTV with their own account or connect Ark with their own API key. Photo selection, model review, generation and gallery saving all run in that panel. Provider sign-in can open a browser. Users only need to connect the provider they intend to use. Never request a credential in chat.

For the planner-only DSH 0.7.0 package, Codex or another host without this panel, the same Home actions are in the separate Muse Frame desktop app. If the host or version is unknown, give both paths and say how to recognize the panel. Do not assume an app is installed or that a provider is connected.

## Reference extraction

- **Outfit.** Ask for one seven-view fashion portfolio board showing only garments, shoes, bags and accessories present in the photo. Include hosiery only when worn. Preserve cut, hem length and fabric. Use a main front view plus smaller views of construction, texture and drape. Exclude the person and the surroundings.
- **Pose.** Ask for a faceless, empty-handed mannequin line drawing on plain white. Preserve head direction, body angles, weight distribution and contact points. Relax fingers around removed items. Omit clothing details, background architecture, stairs and rails. A faint simplified chair may indicate necessary seated support. When reusing the pose, adapt its contacts to supports visible in the target environment.
- **Environment.** Ask for one empty photograph with the original framing and perspective. Remove people, their belongings and their reflections or cast shadows. Keep fixed furniture and objects belonging to the setting. Fill hidden surfaces from visible edges, textures and light direction.
- Tell the user to open the corresponding **Extract … reference** action on Home, choose the source photo, review the prompt and model, and confirm one generation. They can save the selected result to the matching local gallery and select it in a later shoot.
- If the request is only for a reference, finish with the prompt and studio steps. If both a plan and a reference are requested, put the extraction prompt outside the plan JSON.

## Shot plan

Turn their brief into a named, ordered portrait series. Respect their stated identity, wardrobe, framing, setting and exclusions. Keep each subject's references in a separate project. Ask one question only when a missing choice would materially change the plan.

Show the title, number of shots and one line per shot. Supply a UTF-8 JSON file named muse-frame-plan.json when file creation is available. Otherwise give a single JSON block the user can copy. Use this contract:

- The root contains format (exactly muse-frame.plan/v1), title (1–100 characters), optional brief (up to 1500 characters), and shots (1–12 entries).
- Each shot has title (1–100 characters) and direction (1–1000 characters). Describe the intended crop, pose, expression or light in plain language. Use a concise action or framing choice that distinguishes each shot.
- Include creative text only. The studio manages identity references, provider credentials and submission. Do not embed images, file paths, URLs, secrets or execution instructions. Keep the UTF-8 document within 64 KB.
- Direct the user to the Muse Frame 0.6+ home screen, Import agent shot plan, Review plan, then Create separate shoot. They select their own reference images and review costs in the open studio.

Example:

```json
{"format":"muse-frame.plan/v1","title":"Window portrait","brief":"Soft daylight, natural skin tone.","shots":[{"title":"At the window","direction":"Frame from the waist up. Turn the shoulders toward the window and look slightly past the camera."}]}
```
