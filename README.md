# Video Prompt Generator

A free, static web app (plain HTML/CSS/JS) for personal creative video projects. It writes copy-ready, shot-by-shot prompts for three open video models:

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
