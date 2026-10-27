# Video Prompt Generator

A free, static web app (plain HTML/CSS/JS) for personal creative video projects. It writes copy-ready, shot-by-shot prompts for four open video models:

- **MiniMax H3** (MiniMax; structured visuals, soundscape and music)
- **Wan 2.2** (Alibaba)
- **LTX-Video** (Lightricks)
- **HunyuanVideo** (Tencent; the original 13B and 1.5)

It covers text-to-video and image-to-video. Goals include cinematic scene, short story, music video, character shot, nature/landscape, abstract/art, B-roll and social clip. For each shot you get a prompt in that model's preferred structure, plus a negative prompt, recommended settings and a CLI example. There are also variations, favourites and history (saved in `localStorage`). It works offline through a service worker. There is no backend, no API keys and no tracking.

## Run locally

```sh
python3 -m http.server 8765   # then open http://localhost:8765
```

## Files

- `index.html`: UI plus the About and sources section, with citations for every model fact
- `js/data.js`: goals, beats, styles, lighting, moods, camera vocabulary and aspect ratios
- `js/app.js`: prompt builders for each model, settings, tips and history
- `sw.js` and `manifest.webmanifest`: offline support and installability
- `screens/`: verification screenshots

## Sources

- Wan 2.2: [README](https://github.com/Wan-Video/Wan2.2), [configs](https://github.com/Wan-Video/Wan2.2/tree/main/wan/configs), [system_prompt.py](https://github.com/Wan-Video/Wan2.2/blob/main/wan/utils/system_prompt.py), [Alibaba prompt guide](https://www.alibabacloud.com/help/en/model-studio/text-to-video-prompt)
- LTX-Video: [README](https://github.com/Lightricks/LTX-Video), [inference.py](https://github.com/Lightricks/LTX-Video/blob/main/ltx_video/inference.py), [LTX prompting guide](https://docs.ltx.io/api-documentation/implementation-guides/prompting-guide)
- HunyuanVideo: [README](https://github.com/Tencent-Hunyuan/HunyuanVideo), [I2V README](https://github.com/Tencent-Hunyuan/HunyuanVideo-I2V), [1.5 README](https://github.com/Tencent-Hunyuan/HunyuanVideo-1.5), [1.5 Prompt Handbook](https://github.com/Tencent-Hunyuan/HunyuanVideo-1.5/blob/main/assets/HunyuanVideo_1_5_Prompt_Handbook_EN.md)

## Automatic mode

Choose Automatic, enter a subject and optionally an action and scene. Local creative rules complete missing details and select look, lighting, mood and per-shot camera movement. Results update as you type. This is a browser-based rule engine, not an LLM or video renderer. Manual controls remain available. H3 includes optional soundscape and music fields, separate T2VA/I2VA formats, and first-frame image alignment. No unverified H3 CLI, negative prompt or sampler presets are supplied.

## Verification

With Playwright available, serve the app on port 8768 and run node tests/browser.cjs. Set TEST_URL to verify a deployed URL. Checks include H3 formats, automatic completion, preserved inputs, persistence, model tabs, copying and 390px layout. Uses installed Chrome.

Audio prompts now provide ambience/effects, music and exact English dialogue. H3 receives native structured audio instructions (dialogue in the first clip only); other models receive a separate editing audio brief. H3 version and resolution controls distinguish Base FL2VA from the hosted regeneration pipeline; 2K requires Regenerate-2K.
