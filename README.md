# Video Prompt Generator

A free, static web app (plain HTML/CSS/JS) that writes copy-ready prompts for promo and social videos for three open video models:

- **Wan 2.2** (Alibaba)
- **LTX-Video** (Lightricks)
- **HunyuanVideo** (Tencent; the original 13B and 1.5)

It covers text-to-video and image-to-video. For each shot you get a prompt in that model's preferred structure, plus a negative prompt, recommended settings, a CLI example, captions and CTA for editing, and a rules checklist. History and favourites are saved in `localStorage`. It works offline through a service worker. There is no backend, no API keys and no tracking.

Built for Josh Stebs's brands: Harbour & Main, FishAI, SyllabiQ, AI Receptionist and BorderStar. A custom brand option is also included.

## Run locally

```sh
python3 -m http.server 8765   # then open http://localhost:8765
```

## Files

- `index.html`: UI plus the About and sources section, with citations for every model fact
- `js/data.js`: brands, goals, beats, styles, lighting, moods, camera vocabulary and platforms
- `js/app.js`: prompt builders for each model, settings, the edit kit, the checklist and history
- `sw.js` and `manifest.webmanifest`: offline support and installability
- `screens/`: verification screenshots

## Sources

- Wan 2.2: [README](https://github.com/Wan-Video/Wan2.2), [configs](https://github.com/Wan-Video/Wan2.2/tree/main/wan/configs), [system_prompt.py](https://github.com/Wan-Video/Wan2.2/blob/main/wan/utils/system_prompt.py), [Alibaba prompt guide](https://www.alibabacloud.com/help/en/model-studio/text-to-video-prompt)
- LTX-Video: [README](https://github.com/Lightricks/LTX-Video), [inference.py](https://github.com/Lightricks/LTX-Video/blob/main/ltx_video/inference.py), [LTX prompting guide](https://docs.ltx.io/api-documentation/implementation-guides/prompting-guide)
- HunyuanVideo: [README](https://github.com/Tencent-Hunyuan/HunyuanVideo), [I2V README](https://github.com/Tencent-Hunyuan/HunyuanVideo-I2V), [1.5 README](https://github.com/Tencent-Hunyuan/HunyuanVideo-1.5), [1.5 Prompt Handbook](https://github.com/Tencent-Hunyuan/HunyuanVideo-1.5/blob/main/assets/HunyuanVideo_1_5_Prompt_Handbook_EN.md)
- Promo structure: Josh's Promo Video Playbook (Oct 2, 2026)
