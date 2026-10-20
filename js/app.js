/* Video Prompt Generator — logic. No network calls, no keys. */
'use strict';
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
  const words = (s) => (s.trim() ? s.trim().split(/\s+/).length : 0);
  const clean = (s) => s.replace(/\s+/g, ' ').replace(/\s+([.,;:])/g, '$1').replace(/\.\.+/g, '.').replace(/,\./g, '.').trim();
  const LS_HIST = 'vpg.history.v1';
  const LS_LAST = 'vpg.last.v1';

  /* ---------- Model knowledge (see SOURCES in data.js) ---------- */
  const MODELS = {
    wan: {
      name: 'Wan 2.2', maker: 'Alibaba · open weights',
      how: {
        t2v: 'Style first, then up to 4 cinematic tags (time, light source, shot size, colour tone, composition), then a detailed subject + scene + step-by-step motion. Aim for about 60–200 words. Avoid literary mood words — describe light, colour and motion instead.',
        i2v: 'The image already sets subject, scene and style, so describe only motion and camera movement. Keep it under 100 words, and use “Fixed camera” to keep the camera still.'
      },
      src: ['wanSys', 'wanGuide', 'wanConfigs', 'wanReadme']
    },
    ltx: {
      name: 'LTX-Video', maker: 'Lightricks · open weights',
      how: {
        t2v: 'One flowing, chronological paragraph in the present tense. Open with the main action, then give movement, appearance, environment, camera, lighting/colour and any change. Keep it literal and precise, within 200 words.',
        i2v: 'The same single paragraph, written as one continuous take that starts from your image. Lead with the action and describe the camera relative to the subject.'
      },
      src: ['ltxReadme', 'ltxInference', 'ltxGuide']
    },
    hy: {
      name: 'HunyuanVideo', maker: 'Tencent · open weights',
      how: {
        t2v: 'Formula: Subject + Motion + Scene + [Shot type] + [Camera movement] + [Lighting] + [Style] + [Atmosphere]. Write the action as a timed sequence (“first… then… finally…”), with concrete details and left/right/foreground positions.',
        i2v: 'Subject motion + scene motion + [camera movement]. Keep it concise, because long or overly detailed I2V prompts can cause unwanted transitions.'
      },
      src: ['hy15Book', 'hyI2V', 'hy15', 'hyReadme', 'hyConst']
    }
  };

  const NEG = {
    wanZh: '色调艳丽，过曝，静态，细节模糊不清，字幕，风格，作品，画作，画面，静止，整体发灰，最差质量，低质量，JPEG压缩残留，丑陋的，残缺的，多余的手指，画得不好的手部，画得不好的脸部，畸形的，毁容的，形态畸形的肢体，手指融合，静止不动的画面，杂乱的背景，三条腿，背景人很多，倒着走',
    wanEn: 'garish oversaturated colours, overexposed, static, blurry details, subtitles, style, artwork, painting, picture, still, overall greyish, worst quality, low quality, JPEG compression artifacts, ugly, mutilated, extra fingers, poorly drawn hands, poorly drawn face, deformed, disfigured, malformed limbs, fused fingers, motionless frame, cluttered background, three legs, many people in the background, walking backwards',
    ltx: 'worst quality, inconsistent motion, blurry, jittery, distorted',
    hy: 'Aerial view, aerial view, overexposed, low quality, deformation, a poor composition, bad hands, bad teeth, bad eyes, bad limbs, distortion',
    add: 'text, watermark, logo, subtitles'
  };

  const CAM_ALT = {
    hook: ['push', 'handheld', 'orbit'], problem: ['panRight', 'static', 'track'], demo: ['push', 'orbit', 'track'],
    detail: ['static', 'push', 'tiltUp'], evidence: ['pull', 'track', 'crane'], cta: ['static', 'push', 'crane']
  };

  /* ---------- State ---------- */
  let variation = 0;
  let lastResult = null;
  let activeTab = 'wan';

  const F = {};
  function bindForm() {
    ['brand', 'customName', 'customUrl', 'customWhat', 'platform', 'goal', 'length', 'shots', 'subject', 'action', 'scene', 'style', 'camera', 'light', 'mood', 'wanVar', 'wanRes', 'ltxVar', 'hyVar']
      .forEach((id) => { F[id] = document.getElementById(id); });
  }
  const radio = (name) => ($(`input[name="${name}"]:checked`) || {}).value;

  function fillSelect(sel, obj, labelKey = 'label') {
    sel.innerHTML = Object.entries(obj).map(([k, v]) => `<option value="${k}">${esc(v[labelKey] || v.name)}</option>`).join('');
  }

  function readInputs() {
    return {
      brand: F.brand.value, customName: F.customName.value.trim(), customUrl: F.customUrl.value.trim(), customWhat: F.customWhat.value.trim(),
      model: radio('model'), mode: radio('mode'), platform: F.platform.value, goal: F.goal.value,
      length: +F.length.value, shots: F.shots.value, subject: F.subject.value.trim(), action: F.action.value.trim(), scene: F.scene.value.trim(),
      style: F.style.value, camera: F.camera.value, light: F.light.value, mood: F.mood.value,
      wanVar: F.wanVar.value, wanRes: F.wanRes.value, ltxVar: F.ltxVar.value, hyVar: F.hyVar.value, variation
    };
  }
  function writeInputs(s) {
    Object.keys(F).forEach((k) => { if (s[k] !== undefined && F[k]) F[k].value = s[k]; });
    ['model', 'mode'].forEach((n) => { const r = $(`input[name="${n}"][value="${s[n]}"]`); if (r) r.checked = true; });
    variation = s.variation || 0;
    toggleCustom();
  }

  /* ---------- Helpers for prompt assembly ---------- */
  const PREP = /^(in|on|at|inside|just|aboard|beside|by|near|under|along|with|over|across|through|behind|outside)\b/i;
  function sceneClause(scene) {
    if (!scene) return '';
    if (PREP.test(scene)) return scene;
    if (/\bdesk\b/i.test(scene.split(',')[0]) && !/room/i.test(scene.split(',')[0])) return 'at ' + scene;
    return 'in ' + scene;
  }
  function headNoun(subject) {
    let s = subject.replace(/^(a|an|the|two|three)\s+/i, '');
    s = s.split(/\s+(in|with|on|beside|at|behind|holding|wearing|surrounded|near|under|of|leaning|sitting|standing|closing)\s+/i)[0];
    return s;
  }
  function joinSteps(steps, style) {
    if (!steps.length) return '';
    let out = steps[0];
    for (let i = 1; i < steps.length; i++) {
      const s = steps[i];
      if (/^(while|as|and)\b/i.test(s)) out += ' ' + s;
      else if (style === 'hy') out += (i === steps.length - 1 && steps.length > 2 ? ', and finally ' : ', then ') + s;
      else out += ', then ' + s;
    }
    return out;
  }
  function splitAction(a) {
    return a.split(/\s*(?:,\s*and then|,\s*then|;\s*|\s+and then\s+|\s+then\s+)\s*/i).map((x) => x.trim()).filter(Boolean);
  }
  const looksPerson = (s) => /\b(person|man|woman|owner|student|angler|broker|customer|people|plumber|worker|chef|baker|barista|staff|he|she|they|team|family|kid|child|teacher|client|mechanic|stylist|couple)\b/i.test(s);

  function brandOf(inp) {
    const b = BRANDS[inp.brand];
    if (inp.brand !== 'custom') return b;
    return Object.assign({}, b, { name: inp.customName || 'Your brand', url: inp.customUrl || '[your URL]', what: inp.customWhat || '[what you sell]', cta: `[One clear CTA] — ${inp.customUrl || '[your URL]'}` });
  }

  /* Build the beat list (one per shot). */
  function planShots(inp, brand) {
    const goal = GOALS[inp.goal];
    let n = inp.shots === 'auto' ? Math.max(1, Math.min(6, Math.round(inp.length / 5))) : +inp.shots;
    let arc = goal.arc.slice();
    let list;
    if (n >= arc.length) {
      list = arc.slice();
      const extras = ['demo', 'detail', 'demo'];
      let i = 0;
      while (list.length < n) { list.splice(list.length - 1 - (list.includes('evidence') ? 1 : 0), 0, extras[i++ % extras.length]); }
    } else if (n === 1) {
      list = [inp.goal === 'problem' ? 'problem' : inp.goal === 'testimonial' ? 'evidence' : 'hook'];
    } else {
      const keep = new Set(goal.min.slice(0, n));
      for (const b of arc) { if (keep.size >= n) break; keep.add(b); }
      list = arc.filter((b) => keep.has(b));
      if (list[0] !== 'hook' && n >= 3 && !keep.has('hook')) list[0] = list[0];
    }
    // timecodes
    const L = inp.length; const k = list.length;
    const hookLen = Math.min(3, L / k); const ctaLen = list[k - 1] === 'cta' && k > 1 ? Math.min(3, L / k) : 0;
    const restCount = k - 1 - (ctaLen ? 1 : 0);
    const rest = restCount > 0 ? (L - hookLen - ctaLen) / restCount : 0;
    let t = 0;
    const custom = inp.brand === 'custom' || isCustomised(inp, brand);
    return list.map((beat, i) => {
      const dur = i === 0 ? (k === 1 ? L : hookLen) : (i === k - 1 && ctaLen ? ctaLen : rest);
      const start = t; t += dur;
      const vis = custom ? customVisual(beat, inp) : Object.assign({}, brand.beats[beat]);
      return { beat, start, end: t, vis };
    });
  }
  function isCustomised(inp, brand) {
    const d = brand.defaults;
    return !!(inp.subject || inp.action || inp.scene) && !(inp.subject === d.subject && inp.action === d.action && inp.scene === d.scene);
  }
  function customVisual(beat, inp) {
    const subject = inp.subject || '[main subject, with appearance details]';
    const scene = inp.scene || '[where it happens]';
    const acts = splitAction(inp.action || '[what happens, step by step]');
    const person = looksPerson(subject);
    const first = acts[0]; const last = acts[acts.length - 1];
    const map = {
      hook: { steps: [last], focus: 'the key moment' },
      problem: { steps: [person ? 'stops mid-task and frowns, shoulders tense' : 'sits unused and unnoticed', 'while the surroundings stay busy'], focus: 'the problem', edit: true },
      demo: { steps: acts, focus: 'the product in use' },
      detail: { steps: [first + ', seen in fine detail'], focus: 'the hands and product details' },
      evidence: { steps: [last, 'as the finished result is clearly visible'], focus: 'the result' },
      cta: { steps: ['settles into a calm, still moment'], focus: 'the scene', sceneExtra: ', with clean empty space in the upper third of the frame' }
    };
    const m = map[beat] || map.demo;
    return { subject, person, steps: m.steps, scene: scene + (m.sceneExtra || ''), bg: beat === 'cta' ? 'light shifts very slightly across the scene' : 'subtle natural movement continues, such as light shifting and people passing', focus: m.focus, edit: !!m.edit, src: 'a real photo, screenshot or screen recording that shows ' + subject };
  }

  function camFor(inp, beat, i) {
    let key = inp.camera;
    if (key === 'auto') { const alts = CAM_ALT[beat] || ['static']; key = alts[(variation + i) % alts.length]; if (variation === 0) key = BEATS[beat].camAuto; }
    return key;
  }
  const camText = (key, model, focus) => (CAMERAS[key][model] || '').replace(/\{f\}/g, focus || 'the subject');

  const wantCue = (v, shot) => v.person && (shot.beat === 'evidence' || shot.beat === 'hook') && !/smil|grin|laugh/i.test(v.steps.join(' '));

  /* ---------- Per-model prompt builders ---------- */
  function buildWan(shot, inp, i) {
    const v = shot.vis; const S = STYLES[inp.style]; const Lt = LIGHTS[inp.light]; const M = MOODS[inp.mood];
    const camKey = camFor(inp, shot.beat, i);
    const steps = v.steps.slice();
    if (wantCue(v, shot)) steps.push('and ' + M.cue);
    if (inp.mode === 'i2v') {
      const who = 'The ' + headNoun(v.subject);
      let p = `${who} ${joinSteps(steps)}.`;
      if (v.bg) p += ` ${cap(v.bg)}.`;
      p += ' ' + camText(camKey, 'wan', v.focus);
      return clean(p);
    }
    const tags = [];
    if (!S.nonReal) { tags.push(BEATS[shot.beat].size); Lt.wan.slice(0, 2).forEach((t) => tags.push(t)); if (!tags.includes(M.wan)) tags.push(M.wan); }
    else tags.push(BEATS[shot.beat].size);
    const t4 = Array.from(new Set(tags)).slice(0, 4);
    let p = `${S.wan}. ${t4.join(', ')}. ${cap(v.subject)}, ${sceneClause(v.scene)}, ${joinSteps(steps)}.`;
    if (v.bg) p += ` In the background, ${v.bg}.`;
    if (!S.nonReal) p += ` ${Lt.ltx}.`;
    p += ' ' + camText(camKey, 'wan', v.focus);
    if (t4.indexOf('Center composition') < 0 && shot.beat === 'cta') p += ' Center composition.';
    return clean(p);
  }

  function buildLtx(shot, inp, i) {
    const v = shot.vis; const S = STYLES[inp.style]; const Lt = LIGHTS[inp.light]; const M = MOODS[inp.mood];
    const camKey = camFor(inp, shot.beat, i);
    const steps = v.steps.slice();
    if (wantCue(v, shot)) steps.push('and ' + M.cue);
    const groups = [];
    steps.forEach((s) => { if (groups.length && /^(while|as)\b/i.test(s)) groups[groups.length - 1] += ' ' + s; else groups.push(s.replace(/^and\s+/i, '')); });
    const main = groups[0]; const restSteps = groups.slice(1);
    const who = 'the ' + headNoun(v.subject);
    let p;
    if (inp.mode === 'i2v') {
      p = `${cap(who)} ${main}.`;
      if (restSteps.length) p += ` ${restSteps.map((s) => 'Then ' + who + ' ' + s).join('. ')}.`;
      if (v.bg) p += ` ${cap(v.bg)}.`;
      p += ` ${camText(camKey, 'ltx', v.focus)} The shot stays one continuous take, with the lighting and colours consistent from start to finish.`;
    } else {
      p = `${cap(v.subject)} ${main} ${sceneClause(v.scene)}.`;
      if (restSteps.length) p += ` ${restSteps.map((s) => 'Then ' + who + ' ' + s).join('. ')}.`;
      if (v.bg) p += ` In the background, ${v.bg}.`;
      p += ` The scene has a ${S.ltx}.`;
      p += ` The shot is ${BEATS[shot.beat].sizeLtx} at eye level. ${camText(camKey, 'ltx', v.focus)}`;
      p += ` ${Lt.ltx}; ${M.ltx} throughout.`;
      if (shot.beat === 'hook') p += ' The action starts immediately, with no slow build-up.';
    }
    return clean(p);
  }

  function buildHy(shot, inp, i) {
    const v = shot.vis; const S = STYLES[inp.style]; const Lt = LIGHTS[inp.light]; const M = MOODS[inp.mood];
    const camKey = camFor(inp, shot.beat, i);
    const steps = v.steps.slice();
    if (wantCue(v, shot)) steps.push(M.cue);
    const mainCount = steps.filter((s) => !/^(while|as|and)\b/i.test(s)).length;
    const seq = mainCount > 1 ? 'first ' + joinSteps(steps, 'hy') : joinSteps(steps, 'hy');
    if (inp.mode === 'i2v') {
      let p = `The ${headNoun(v.subject)} ${seq}.`;
      if (v.bg) p += ` ${cap(v.bg)}.`;
      p += ' ' + camText(camKey, 'hy', v.focus);
      return clean(p);
    }
    let p = `${cap(v.subject)} ${seq}, ${sceneClause(v.scene)}.`;
    if (v.bg) p += ` In the background, ${v.bg}.`;
    p += ` ${BEATS[shot.beat].sizeHy}, ${camText(camKey, 'hy', v.focus).replace(/^The/, 'the')}`;
    p += ` ${Lt.hy}.`;
    p += ` The overall style is ${S.hy.replace(/ style$/, '')}, creating a ${M.hy} atmosphere.`;
    return clean(p);
  }

  /* ---------- Settings ---------- */
  function aspectOf(inp) { return PLATFORMS[inp.platform].aspect; }
  function wanSettings(inp) {
    const a = aspectOf(inp); const five = inp.wanVar === '5b'; const r480 = inp.wanRes === '480' && !five;
    const vert = a === '9:16' || a === '4:5' || a === '1:1';
    const size = five ? (vert ? '704*1280' : '1280*704') : r480 ? (vert ? '480*832' : '832*480') : (vert ? '720*1280' : '1280*720');
    const task = five ? 'ti2v-5B' : inp.mode === 'i2v' ? 'i2v-A14B' : 't2v-A14B';
    const rows = [
      ['Checkpoint', five ? 'Wan2.2-TI2V-5B (T2V + I2V in one model, consumer GPU friendly)' : (inp.mode === 'i2v' ? 'Wan2.2-I2V-A14B (MoE)' : 'Wan2.2-T2V-A14B (MoE)')],
      ['Size (--size, width*height)', size + (five ? ' — TI2V-5B’s 720p is 1280*704 / 704*1280 only' : ' — supported: 1280*720, 720*1280, 832*480, 480*832')],
      ['Frames / fps', five ? '121 frames @ 24 fps ≈ 5 s (default)' : '81 frames @ 16 fps ≈ 5 s (default)'],
      ['Sampling steps', five ? '50 (default)' : '40 (default)'],
      ['Guidance scale', five ? '5.0' : inp.mode === 'i2v' ? '3.5 (both experts)' : '3.0 low-noise / 4.0 high-noise'],
      ['Sample shift', five ? '5.0' : inp.mode === 'i2v' ? '5.0' : '12.0'],
      ['Prompt extension', 'Officially recommended (--use_prompt_extend) for richer detail; optional if you paste these structured prompts.']
    ];
    const notes = [];
    if (inp.mode === 'i2v') notes.push('For image-to-video, --size sets the pixel AREA; the output aspect follows your input image. Crop or pad your screenshot to the platform aspect first.');
    if (a === '4:5' || a === '1:1') notes.push(`Wan has no native ${a} text-to-video size. Generate 9:16, then crop to ${a} in editing.`);
    if (a === '9:16') notes.push('Native vertical size, so it suits a 9:16 master.');
    let cli = `python generate.py --task ${task} --size ${size} --ckpt_dir ./Wan2.2-${five ? 'TI2V-5B' : inp.mode === 'i2v' ? 'I2V-A14B' : 'T2V-A14B'} --offload_model True --convert_model_dtype${five ? ' --t5_cpu' : ''}${inp.mode === 'i2v' ? ' --image ./your-real-screenshot.png' : ''} --prompt `;
    return { rows, notes, cli };
  }
  function ltxSettings(inp) {
    const a = aspectOf(inp);
    const res = { '9:16': [704, 1216], '16:9': [1216, 704], '1:1': [768, 768], '4:5': [768, 960] }[a];
    const v = inp.ltxVar;
    const cfg = { dev: 'configs/ltxv-13b-0.9.8-dev.yaml', distilled: 'configs/ltxv-13b-0.9.8-distilled.yaml', '2b': 'configs/ltxv-2b-0.9.8-distilled.yaml' }[v];
    const rows = [
      ['Checkpoint', { dev: 'ltxv-13b-0.9.8-dev (highest quality, most VRAM)', distilled: 'ltxv-13b-0.9.8-distilled (faster, slight quality drop)', '2b': 'ltxv-2b-0.9.8-distilled (smallest, fastest)' }[v]],
      ['Width × height', `${res[0]} × ${res[1]}` + (a === '9:16' || a === '16:9' ? ' (default 1216×704, rotated as needed)' : ' (computed by this tool: must be divisible by 32; not an official preset)')],
      ['Frames / fps', '121 frames @ 30 fps ≈ 4 s (default). Frames must be 8n+1 (e.g. 97, 121, 161); best below 257.'],
      ['Guidance scale', v === 'dev' ? '3–3.5 (recommended)' : 'Distilled pipeline config sets guidance 1; no CFG/STG needed'],
      ['Inference steps', v === 'dev' ? '40+ for quality, 20–30 for speed' : 'Use the steps set in the distilled config (few-step sampling; 8 recommended for distilled models)'],
      ['Seed', 'Save the seed of any take you like so you can recreate it'],
      ['Prompt enhancement', 'Optional: enhance_prompt=True in the pipeline (applies to short prompts)']
    ];
    const notes = ['Best below 720×1280. Native 4K/audio belongs to the newer LTX-2 models, not LTX-Video.'];
    if (inp.mode === 'i2v') notes.push('Image-to-video: pass your real image with --conditioning_media_paths and --conditioning_start_frames 0.');
    const cli = `python inference.py --height ${res[1]} --width ${res[0]} --num_frames 121 --seed 42 --pipeline_config ${cfg}${inp.mode === 'i2v' ? ' --conditioning_media_paths ./your-real-screenshot.png --conditioning_start_frames 0' : ''} --prompt `;
    return { rows, notes, cli };
  }
  function hySettings(inp) {
    const a = aspectOf(inp); const v = inp.hyVar;
    const notes = []; let rows; let cli;
    if (v === 'orig') {
      const hw = { '9:16': [1280, 720], '16:9': [720, 1280], '1:1': [960, 960], '4:5': [1104, 832] }[a];
      if (inp.mode === 'i2v') {
        rows = [
          ['Checkpoint', 'HunyuanVideo-I2V (13B)'],
          ['Resolution', '--i2v-resolution 720p (up to 720p)'],
          ['Frames', '129 frames (≈5 s); maximum 129'],
          ['Steps', '50'],
          ['Motion', 'Stable: --i2v-stability --flow-shift 7.0 · Dynamic: no stability flag, --flow-shift 17.0'],
          ['Embedded CFG', '6.0']
        ];
        cli = `python3 sample_image2video.py --model HYVideo-T/2 --i2v-mode --i2v-image-path ./your-real-screenshot.png --i2v-resolution 720p --i2v-stability --infer-steps 50 --video-length 129 --flow-reverse --flow-shift 7.0 --embedded-cfg-scale 6.0 --save-path ./results --prompt `;
      } else {
        rows = [
          ['Checkpoint', 'HunyuanVideo T2V (13B)'],
          ['--video-size (height width)', `${hw[0]} ${hw[1]}` + (a === '4:5' ? ' (3:4, the nearest preset — crop to 4:5 in editing)' : '')],
          ['Frames / fps', '129 frames @ 24 fps ≈ 5.4 s'],
          ['Steps', '50'],
          ['Embedded CFG scale', '6.0 (default)'],
          ['Flow shift', '7.0, with --flow-reverse']
        ];
        cli = `python3 sample_video.py --video-size ${hw[0]} ${hw[1]} --video-length 129 --infer-steps 50 --flow-reverse --use-cpu-offload --save-path ./results --prompt `;
      }
      notes.push('720p is the recommended preset (about 60 GB of GPU memory). 544×960 is the lighter option.');
    } else {
      const res = v === '15-480' ? '480p' : '720p';
      const ar = a === '4:5' ? '3:4' : a;
      const shift = res === '480p' ? '5' : inp.mode === 'i2v' ? '7' : '9';
      rows = [
        ['Checkpoint', `HunyuanVideo-1.5 ${res} ${inp.mode === 'i2v' ? 'I2V' : 'T2V'} (8.3B)`],
        ['--resolution / --aspect_ratio', `${res} / ${ar}` + (a === '4:5' ? ' (no 4:5 option; crop to 4:5 in editing)' : '')],
        ['Frames / fps', '121 frames (default) @ 24 fps ≈ 5 s'],
        ['Steps', res === '480p' && inp.mode === 'i2v' ? '50, or 8–12 with the 480p I2V step-distilled model' : '50'],
        ['CFG scale', '6, or 1 for CFG-distilled checkpoints'],
        ['Flow shift', shift],
        ['Prompt rewrite', 'On by default (--rewrite true, needs a vLLM server). The README says turning it off may lower quality.']
      ];
      cli = `torchrun --nproc_per_node=1 generate.py --image_path ${inp.mode === 'i2v' ? './your-real-screenshot.png' : 'none'} --resolution ${res} --aspect_ratio ${ar} --seed 1 --rewrite false --output_path ./outputs/shot.mp4 --model_path ./ckpts --prompt `;
      notes.push('Supported aspect ratios are 16:9, 4:3, 1:1, 3:4 and 9:16. Super-resolution to 1080p is available (--sr).');
    }
    return { rows, notes, cli };
  }

  function negFor(model, inp) {
    if (model === 'wan') return {
      blocks: [
        { label: 'Official default (Chinese, as shipped in Wan’s code)', text: NEG.wanZh },
        { label: 'English translation (unofficial, by this tool) + added “text, watermark, logo”', text: NEG.wanEn + ', ' + 'text, watermark, logo' }
      ],
      note: 'Wan’s generate.py applies the Chinese default automatically. It has no negative-prompt flag. Paste it into the negative field in ComfyUI or Diffusers.'
    };
    if (model === 'ltx') return {
      blocks: [{ label: 'Official default + added “text, watermark, logo, subtitles”', text: NEG.ltx + ', ' + NEG.add }],
      note: 'The first five terms are LTX-Video’s default negative prompt. The extra terms were added by this tool so the model doesn’t try to draw text. With the distilled configs, guidance is 1, so a negative prompt probably has little effect (not verified).'
    };
    const orig = inp.hyVar === 'orig';
    return {
      blocks: [{ label: orig ? 'HunyuanVideo default + added terms' : 'Suggested (1.5 default is empty) — based on HunyuanVideo’s default', text: (inp.camera === 'crane' ? NEG.hy.replace('Aerial view, aerial view, ', '') : NEG.hy) + ', ' + NEG.add }],
      note: orig
        ? 'HunyuanVideo uses the negative prompt only when --cfg-scale is above 1. The default is 1.0 with embedded CFG 6.0, so it is ignored unless you raise --cfg-scale.'
        : 'HunyuanVideo-1.5’s --negative_prompt defaults to empty and applies with CFG 6 on non-distilled checkpoints. CFG-distilled checkpoints (CFG 1) probably ignore it (not verified).'
    };
  }

  /* ---------- Edit kit, checklist, warnings ---------- */
  function onScreen(beat, brand, inp) {
    const h = brand.hooks[variation % brand.hooks.length];
    return {
      hook: h,
      problem: '[The problem in 3–5 words]',
      demo: `${brand.name}: [what it does — verified feature, 3–6 words]`,
      detail: '[One concrete benefit]',
      evidence: inp.goal === 'testimonial' ? '“[Real customer quote, with permission]” — [Name, Business]' : '[Verified result or real customer quote]',
      cta: brand.cta + (brand.disclaimer ? ` · ${brand.disclaimer}` : '')
    }[beat];
  }

  function warnings(inp, brand) {
    const w = [];
    const txt = `${inp.subject} ${inp.action} ${inp.scene} ${inp.customName}`.toLowerCase();
    if (/\bh\s*&\s*m\b|h and m|hennes/.test(txt)) w.push('Your text mentions “H&M”. Video models may draw the H&M clothing company’s logo. Don’t put logos in prompts; add the official Harbour & Main logo in editing.');
    if (/\bjosh\b|stebs/.test(txt)) w.push('Don’t use personal photos or footage of Josh in promos. Describe a generic person or show the product instead.');
    if (/\b(review|rating|stars?|5-star|five star|testimonial)\b/.test(txt)) w.push('Reviews and ratings must be real and verified. Never generate fake reviewers or star ratings.');
    if (/\$\s?\d|\bprice|per month|\/month|\bfree\b/.test(txt)) w.push('Prices and offers belong in editing as verified text, not in the prompt. Leave a [verified price] placeholder.');
    if (/only \d+ left|limited time|last chance|selling out|hurry/.test(txt)) w.push('Use scarcity or urgency only if it is true.');
    if (/\b(logo|text|caption|title|words?|sign that says|reads)\b/.test(txt)) w.push('AI video models render text and logos poorly. Add them in editing.');
    if (/\bcbsa\b|border services|customs officer|uniform/.test(txt)) w.push('Don’t show CBSA logos, uniforms or official signage. BorderStar materials must say “Not affiliated with or endorsed by the CBSA.”');
    if (inp.mode === 't2v' && ['hm', 'fishai', 'syllabiq', 'receptionist', 'borderstar'].includes(inp.brand) && ['demo', 'explainer'].includes(inp.goal)) w.push('This is a product demo in text-to-video mode. The model will invent UI. For product screens, switch to image-to-video with a real screenshot, or use a real screen recording.');
    if (inp.goal === 'testimonial') w.push('For testimonial-style videos, use real, permissioned customer quotes. Don’t present AI-generated people as real customers; use them as illustrative B-roll only.');
    return w;
  }

  function checklist(inp, brand) {
    const c = [
      ['Hook lands in the first 3 seconds: result or problem first. No logo or intro card.', 'must'],
      ['The arc runs hook → demo/problem → evidence → ONE call to action.', 'must'],
      ['The master is 9:16 vertical (1080×1920), re-edited for each platform rather than just re-uploaded.', 'must'],
      ['All on-screen text, captions and the logo are added in editing, not generated by the model.', 'must'],
      ['Captions are readable on mute, sit in the middle third and stay clear of platform UI (top ~14%, bottom ~20–35%, ~6% sides).', 'must'],
      ['Real product or site screenshots (image-to-video) or real screen recordings are used instead of invented UI.', 'must'],
      ['No fake reviews, ratings, prices or scarcity. Every [verified …] placeholder is filled with a checked fact.', 'must'],
      ['No personal photos or footage of Josh.', 'must'],
      ['Music and assets are cleared for commercial use (TikTok business accounts: Commercial Music Library).', 'tip'],
      ['Checked on a phone with the sound on and off.', 'tip'],
      ['The landing page delivers what the video promises.', 'tip'],
      ['Test 3–5 hooks, then check retention at 3 s and 10 s.', 'tip']
    ];
    if (inp.brand === 'hm' || inp.brand === 'receptionist' || inp.brand === 'fishai') c.splice(3, 0, ['Only the official Harbour & Main logo (harbourandmain.com/assets/logo.svg) is used. Never the H&M clothing company’s logo.', 'must']);
    if (inp.brand === 'borderstar') c.splice(3, 0, ['“Not affiliated with or endorsed by the CBSA.” is on screen and in the post caption.', 'must']);
    brand.rules.forEach((r) => { if (!c.some((x) => x[0] === r)) c.push([r, 'must']); });
    return c;
  }

  /* ---------- Generate ---------- */
  function generate() {
    const inp = readInputs();
    const brand = brandOf(inp);
    const plat = PLATFORMS[inp.platform];
    const shots = planShots(inp, brand);
    const models = inp.model === 'all' ? ['wan', 'ltx', 'hy'] : [inp.model];
    const out = { inp, brand, plat, shots, models, per: {} };
    models.forEach((m) => {
      const fn = { wan: buildWan, ltx: buildLtx, hy: buildHy }[m];
      out.per[m] = {
        prompts: shots.map((s, i) => fn(s, inp, i)),
        neg: negFor(m, inp),
        settings: { wan: wanSettings, ltx: ltxSettings, hy: hySettings }[m](inp)
      };
    });
    out.warn = warnings(inp, brand);
    out.check = checklist(inp, brand);
    lastResult = out;
    if (!models.includes(activeTab)) activeTab = models[0];
    render(out);
    try { localStorage.setItem(LS_LAST, JSON.stringify(inp)); } catch (e) { /* ignore */ }
    return out;
  }

  const fmtT = (x) => (Math.round(x * 10) / 10).toString().replace(/\.0$/, '');
  const shq = (s) => "'" + s.replace(/'/g, "'\\''") + "'";
  let copyId = 0;
  function copyBlock(text, label, cls = '') {
    const id = 'cp' + (++copyId);
    return `<div class="copyblock ${cls}"><div class="copyhead"><span class="copylabel">${esc(label)}</span><button type="button" class="btn-copy" data-copy="${id}" aria-label="Copy ${esc(label)}">Copy</button></div><pre id="${id}" class="copytext" tabindex="0">${esc(text)}</pre></div>`;
  }

  function render(o) {
    copyId = 0;
    const { inp, brand, plat, shots, models } = o;
    const modeLbl = inp.mode === 'i2v' ? 'Image-to-video' : 'Text-to-video';
    $('#summary').innerHTML = `<span>${esc(brand.name)}</span><span>${esc(plat.label)}</span><span>${esc(GOALS[inp.goal].label)}</span><span>${inp.length} s · ${shots.length} shot${shots.length > 1 ? 's' : ''}</span><span>${modeLbl}</span>`;
    $('#warnings').innerHTML = o.warn.length ? `<h3 class="h-sm">Heads-up</h3><ul>${o.warn.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>` : '';
    $('#warnings').hidden = !o.warn.length;

    // tabs
    const tabs = $('#modelTabs');
    tabs.hidden = models.length < 2;
    tabs.innerHTML = models.map((m) => `<button type="button" role="tab" id="tab-${m}" aria-controls="panel-${m}" aria-selected="${m === activeTab}" tabindex="${m === activeTab ? 0 : -1}" data-tab="${m}">${MODELS[m].name}</button>`).join('');

    $('#modelPanels').innerHTML = models.map((m) => {
      const M = MODELS[m]; const r = o.per[m];
      const shotHtml = shots.map((s, i) => {
        const p = r.prompts[i]; const wc = words(p);
        const limit = m === 'wan' ? (inp.mode === 'i2v' ? [0, 100] : [60, 200]) : m === 'ltx' ? [0, 200] : [0, inp.mode === 'i2v' ? 80 : 200];
        const ok = wc <= limit[1] && wc >= limit[0];
        return `<article class="shot">
          <header class="shot-h"><span class="shot-n">Shot ${i + 1}</span><span class="shot-role">${esc(BEATS[s.beat].label)}</span><span class="shot-t">${fmtT(s.start)}–${fmtT(s.end)} s</span></header>
          <p class="shot-job">${esc(BEATS[s.beat].job)}${s.vis.edit ? ' <strong>Edit this prompt to show your customer’s specific problem.</strong>' : ''}</p>
          ${inp.mode === 'i2v' ? `<p class="shot-src"><strong>Source image:</strong> ${esc(s.vis.src)}</p>` : ''}
          ${copyBlock(p, `${M.name} prompt, shot ${i + 1}`)}
          <p class="meta ${ok ? '' : 'meta-warn'}">${wc} words ${ok ? '✓' : '— outside the guide’s range'} (guide: ${limit[0] ? limit[0] + '–' : '≤ '}${limit[1]}${m === 'hy' && inp.mode === 'i2v' ? ', “concise”' : ''})</p>
          <p class="shot-text"><strong>On-screen text (add in editing):</strong> ${esc(onScreen(s.beat, brand, inp))}</p>
        </article>`;
      }).join('');
      const all = shots.map((s, i) => `Shot ${i + 1} — ${BEATS[s.beat].label} (${fmtT(s.start)}–${fmtT(s.end)} s)\n${r.prompts[i]}`).join('\n\n');
      const set = r.settings;
      return `<section class="panel" role="tabpanel" id="panel-${m}" aria-labelledby="tab-${m}" ${models.length > 1 && m !== activeTab ? 'hidden' : ''}>
        <div class="model-head"><h3>${M.name} <small>${M.maker}</small></h3>
        <p class="how"><strong>How ${M.name} likes ${inp.mode === 'i2v' ? 'image-to-video' : 'text-to-video'} prompts:</strong> ${esc(M.how[inp.mode])} <a href="#about-${m}">Sources</a></p></div>
        <div class="row-actions"><button type="button" class="btn btn-ghost" data-copyall="${m}">Copy all ${shots.length} shot prompt${shots.length > 1 ? 's' : ''}</button></div>
        <pre class="sr-only" id="all-${m}">${esc(all)}</pre>
        ${shotHtml}
        <h4 class="h-sm">Negative prompt</h4>
        ${r.neg.blocks.map((b) => copyBlock(b.text, b.label, 'neg')).join('')}
        <p class="note">${esc(r.neg.note)}</p>
        <h4 class="h-sm">Recommended settings</h4>
        <dl class="settings">${set.rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
        ${set.notes.map((n) => `<p class="note">${esc(n)}</p>`).join('')}
        ${copyBlock(set.cli + shq(r.prompts[0]), 'Command line (official repo, shot 1)', 'cli')}
      </section>`;
    }).join('');

    // edit kit
    const hook = brand.hooks[variation % brand.hooks.length];
    const vo = brand.vo[variation % brand.vo.length];
    let caption = `${hook} ${brand.cta}`;
    if (brand.disclaimer) caption += ` ${brand.disclaimer}`;
    const tags = brand.tags.slice(0, /1–2/.test(plat.tags) ? 2 : 5).join(' ');
    const lines = shots.map((s, i) => `${fmtT(s.start)}–${fmtT(s.end)} s  ${onScreen(s.beat, brand, inp)}`).join('\n');
    $('#editKit').innerHTML = `
      ${copyBlock(hook, 'Text hook (2–6 bold words, upper-middle of frame)')}
      ${copyBlock(vo, 'Spoken first line (start mid-thought)')}
      ${copyBlock(lines, 'On-screen text by shot')}
      ${copyBlock(brand.cta + (brand.disclaimer ? '\n' + brand.disclaimer : ''), 'Call to action (one only)')}
      ${copyBlock(caption + '\n' + tags, `Post caption (${caption.length} chars; aim ≤ ${plat.captionMax}) + hashtags`)}
      <p class="note"><strong>${esc(plat.label)}:</strong> ${esc(plat.len)} · ${esc(plat.tags)}.</p>
      <ul class="tips">${plat.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>
      <p class="note">Each AI clip is about 4–5 s. Trim to the timecodes above, cut on action, and burn in captions. Add the logo and CTA on the final plate in your editor.${inp.brand === 'hm' ? ` Official logo: <a href="${HM_LOGO_URL}">${HM_LOGO_URL}</a>` : ''}</p>`;

    $('#checklist').innerHTML = o.check.map(([t, lvl], i) => `<li><input type="checkbox" id="ck${i}"><label for="ck${i}">${lvl === 'must' ? '<span class="pill">Must</span> ' : '<span class="pill pill-tip">Tip</span> '}${esc(t)}</label></li>`).join('');
    $('#results').hidden = false;
  }

  /* ---------- Copy ---------- */
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) {
      const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e2) { ok = false; } ta.remove(); return ok;
    }
  }
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 1800); }

  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-copy],[data-copyall]');
    if (!b) return;
    const el = b.dataset.copy ? document.getElementById(b.dataset.copy) : document.getElementById('all-' + b.dataset.copyall);
    const ok = await copyText(el.textContent);
    if (ok) { const old = b.textContent; b.textContent = 'Copied ✓'; b.classList.add('copied'); setTimeout(() => { b.textContent = old; b.classList.remove('copied'); }, 1500); }
    toast(ok ? 'Copied to clipboard' : 'Copy failed. Long-press the text to copy it.');
  });

  /* ---------- Tabs ---------- */
  function selectTab(m) {
    activeTab = m;
    $$('#modelTabs [role=tab]').forEach((t) => { const on = t.dataset.tab === m; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
    $$('#modelPanels .panel').forEach((p) => { p.hidden = p.id !== 'panel-' + m; });
  }
  document.addEventListener('click', (e) => { const t = e.target.closest('#modelTabs [role=tab]'); if (t) selectTab(t.dataset.tab); });
  document.addEventListener('keydown', (e) => {
    const t = e.target.closest('#modelTabs [role=tab]'); if (!t) return;
    const list = $$('#modelTabs [role=tab]'); let i = list.indexOf(t);
    if (e.key === 'ArrowRight') i = (i + 1) % list.length; else if (e.key === 'ArrowLeft') i = (i - 1 + list.length) % list.length; else return;
    e.preventDefault(); list[i].focus(); selectTab(list[i].dataset.tab);
  });

  /* ---------- History / favourites ---------- */
  function getHist() { try { return JSON.parse(localStorage.getItem(LS_HIST) || '[]'); } catch (e) { return []; } }
  function setHist(h) { try { localStorage.setItem(LS_HIST, JSON.stringify(h.slice(0, 40))); } catch (e) { toast('Could not save (storage full or blocked)'); } }
  function saveHistory(fav) {
    if (!lastResult) generate();
    const o = lastResult; const h = getHist();
    const m0 = o.models[0];
    const entry = { id: Date.now(), at: new Date().toISOString(), fav: !!fav, inp: o.inp, title: `${o.brand.name} · ${GOALS[o.inp.goal].label} · ${PLATFORMS[o.inp.platform].label}`, preview: o.per[m0].prompts[0].slice(0, 140), models: o.models.map((m) => MODELS[m].name).join(', ') };
    const dup = h.find((x) => JSON.stringify(x.inp) === JSON.stringify(entry.inp));
    if (dup) { if (fav) dup.fav = true; dup.at = entry.at; } else h.unshift(entry);
    h.sort((a, b) => (b.fav - a.fav) || (b.id - a.id));
    setHist(h); renderHist(); if (fav) toast('Saved to favourites');
  }
  function renderHist() {
    const h = getHist();
    const box = $('#history');
    if (!h.length) { box.innerHTML = '<p class="note">Nothing saved yet. Press <strong>Generate prompts</strong> to add a run to your history, or <strong>★ Save favourite</strong> to keep it at the top. History is stored only on this device.</p>'; return; }
    box.innerHTML = `<ul class="hist">${h.map((x) => `<li class="${x.fav ? 'fav' : ''}">
      <div class="hist-main"><strong>${x.fav ? '★ ' : ''}${esc(x.title)}</strong><span class="hist-meta">${new Date(x.at).toLocaleString()} · ${esc(x.models)} · ${x.inp.mode === 'i2v' ? 'I2V' : 'T2V'}</span><span class="hist-prev">${esc(x.preview)}…</span></div>
      <div class="hist-btns"><button type="button" class="btn btn-ghost btn-sm" data-load="${x.id}">Load</button><button type="button" class="btn btn-ghost btn-sm" data-fav="${x.id}" aria-pressed="${x.fav}">${x.fav ? 'Unstar' : 'Star'}</button><button type="button" class="btn btn-ghost btn-sm" data-del="${x.id}" aria-label="Delete ${esc(x.title)}">Delete</button></div></li>`).join('')}</ul>
      <button type="button" class="btn btn-ghost btn-sm" id="clearHist">Clear non-favourites</button>`;
  }
  document.addEventListener('click', (e) => {
    const t = e.target; let h;
    if (t.dataset.load) { h = getHist().find((x) => x.id === +t.dataset.load); if (h) { writeInputs(h.inp); generate(); $('#results').scrollIntoView({ behavior: 'smooth' }); toast('Loaded'); } }
    else if (t.dataset.fav) { h = getHist(); const x = h.find((y) => y.id === +t.dataset.fav); x.fav = !x.fav; h.sort((a, b) => (b.fav - a.fav) || (b.id - a.id)); setHist(h); renderHist(); }
    else if (t.dataset.del) { setHist(getHist().filter((x) => x.id !== +t.dataset.del)); renderHist(); }
    else if (t.id === 'clearHist') { setHist(getHist().filter((x) => x.fav)); renderHist(); }
  });

  /* ---------- Brand defaults & custom fields ---------- */
  let prevBrand = null;
  function applyBrandDefaults(force) {
    const b = BRANDS[F.brand.value]; const pb = prevBrand ? BRANDS[prevBrand] : null;
    ['subject', 'action', 'scene'].forEach((k) => {
      const cur = F[k].value.trim();
      if (force || F.brand.value !== 'custom' || !cur || (pb && cur === pb.defaults[k])) F[k].value = b.defaults[k];
    });
    prevBrand = F.brand.value;
    toggleCustom();
  }
  function toggleCustom() { $('#customFields').hidden = F.brand.value !== 'custom'; }

  function randomize() {
    const pick = (o) => { const k = Object.keys(o); return k[Math.floor(Math.random() * k.length)]; };
    F.style.value = pick(STYLES); F.light.value = pick(LIGHTS); F.mood.value = pick(MOODS);
    F.camera.value = Math.random() < 0.5 ? 'auto' : pick(CAMERAS);
    variation = Math.floor(Math.random() * 6);
    generate(); toast('Randomized style, light, mood and camera');
  }

  /* ---------- Init ---------- */
  function init() {
    bindForm();
    fillSelect(F.brand, BRANDS, 'name');
    fillSelect(F.platform, PLATFORMS); fillSelect(F.goal, GOALS);
    F.length.innerHTML = LENGTHS.map((l) => `<option value="${l.v}">${esc(l.label)}</option>`).join('');
    fillSelect(F.style, STYLES); fillSelect(F.camera, CAMERAS); fillSelect(F.light, LIGHTS); fillSelect(F.mood, MOODS);
    F.length.value = '25'; F.style.value = 'local'; F.light.value = 'daylight'; F.mood.value = 'friendly';
    let last = null; try { last = JSON.parse(localStorage.getItem(LS_LAST) || 'null'); } catch (e) { last = null; }
    if (last && BRANDS[last.brand]) { writeInputs(last); prevBrand = last.brand; } else { applyBrandDefaults(true); }

    F.brand.addEventListener('change', () => { applyBrandDefaults(false); generate(); });
    F.platform.addEventListener('change', () => { F.length.value = String(PLATFORMS[F.platform.value].lenDefault); generate(); });
    $('#form').addEventListener('input', (e) => { if (e.target === F.brand || e.target === F.platform) return; clearTimeout(init._t); init._t = setTimeout(generate, 250); });
    $('#form').addEventListener('change', (e) => { if (e.target === F.brand || e.target === F.platform) return; generate(); });
    $('#form').addEventListener('submit', (e) => { e.preventDefault(); generate(); saveHistory(false); $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' }); $('#results').focus({ preventScroll: true }); });
    $('#btnRandom').addEventListener('click', randomize);
    $('#btnVariation').addEventListener('click', () => { variation++; generate(); toast(`Variation ${variation + 1}: new hook and camera picks`); });
    $('#btnFav').addEventListener('click', () => saveHistory(true));
    $('#btnReset').addEventListener('click', () => { applyBrandDefaults(true); generate(); });
    $('#btnCopyAllModels').addEventListener('click', async () => {
      if (!lastResult) return;
      const o = lastResult;
      const txt = o.models.map((m) => `=== ${MODELS[m].name} ===\n` + o.shots.map((s, i) => `Shot ${i + 1} — ${BEATS[s.beat].label}\n${o.per[m].prompts[i]}`).join('\n\n') + `\n\nNegative: ${o.per[m].neg.blocks[o.per[m].neg.blocks.length - 1].text}`).join('\n\n');
      toast((await copyText(txt)) ? 'All prompts copied' : 'Copy failed');
    });
    generate(); renderHist();
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  window.VPG = { generate, readInputs, MODELS };
  document.addEventListener('DOMContentLoaded', init);
})();
