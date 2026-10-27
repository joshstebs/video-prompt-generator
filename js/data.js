/* Video Prompt Generator — data. All model facts come from the sources listed in SOURCES. */
'use strict';

const SOURCES = {
  h3Guide: { label: 'MiniMax H3 official Base prompt guide', url: 'https://huggingface.co/MiniMaxAI/MiniMax-H3/blob/main/docs/VIDEO_PROMPT_WRITING_GUIDE_base_en.md' },
  wanReadme: { label: 'Wan2.2 GitHub README', url: 'https://github.com/Wan-Video/Wan2.2' },
  wanConfigs: { label: 'Wan2.2 configs (shared_config.py, wan_t2v_A14B.py, wan_i2v_A14B.py, wan_ti2v_5B.py)', url: 'https://github.com/Wan-Video/Wan2.2/tree/main/wan/configs' },
  wanSys: { label: 'Wan2.2 prompt-extension system prompts (wan/utils/system_prompt.py)', url: 'https://github.com/Wan-Video/Wan2.2/blob/main/wan/utils/system_prompt.py' },
  wanGuide: { label: 'Alibaba Cloud Model Studio — Wan video prompt guide', url: 'https://www.alibabacloud.com/help/en/model-studio/text-to-video-prompt' },
  ltxReadme: { label: 'LTX-Video GitHub README (Prompt Engineering + Parameter Guide)', url: 'https://github.com/Lightricks/LTX-Video' },
  ltxInference: { label: 'LTX-Video ltx_video/inference.py (defaults: 1216×704, 121 frames, 30 fps, negative prompt)', url: 'https://github.com/Lightricks/LTX-Video/blob/main/ltx_video/inference.py' },
  ltxGuide: { label: 'LTX docs — Prompting Guide (LTX-2.x, newer models)', url: 'https://docs.ltx.io/api-documentation/implementation-guides/prompting-guide' },
  hyReadme: { label: 'HunyuanVideo GitHub README', url: 'https://github.com/Tencent-Hunyuan/HunyuanVideo' },
  hyConst: { label: 'HunyuanVideo hyvideo/constants.py + inference.py (default negative prompt, CFG behaviour)', url: 'https://github.com/Tencent-Hunyuan/HunyuanVideo/blob/main/hyvideo/constants.py' },
  hyI2V: { label: 'HunyuanVideo-I2V GitHub README (tips for I2V prompts)', url: 'https://github.com/Tencent-Hunyuan/HunyuanVideo-I2V' },
  hy15: { label: 'HunyuanVideo-1.5 GitHub README (optimal inference configs)', url: 'https://github.com/Tencent-Hunyuan/HunyuanVideo-1.5' },
  hy15Book: { label: 'HunyuanVideo 1.5 Prompt Handbook (EN)', url: 'https://github.com/Tencent-Hunyuan/HunyuanVideo-1.5/blob/main/assets/HunyuanVideo_1_5_Prompt_Handbook_EN.md' }
};

/* ---------- Goals ----------
   Each goal has an ordered arc of beats and an example subject / action / scene used to prefill empty fields. */
const GOALS = {
  cinematic: { label: 'Cinematic scene', arc: ['establish', 'approach', 'detail', 'reveal', 'closing'], min: ['establish', 'reveal', 'closing'],
    ex: { subject: 'a lone traveller in a long wool coat', action: 'walks slowly along a rain-slicked platform, then stops and looks up at the flickering departure board', scene: 'an empty train station at night, mist drifting under the lights' }, look: { style: 'cinematic', light: 'neon', mood: 'mysterious' } },
  story: { label: 'Short story / narrative', arc: ['establish', 'character', 'conflict', 'turn', 'resolution'], min: ['establish', 'turn', 'resolution'],
    ex: { subject: 'a young woman carrying a paper lantern', action: 'searches a narrow forest path, then pauses at a hidden stream, then smiles as fireflies rise around her', scene: 'a misty pine forest at dusk' }, look: { style: 'cinematic', light: 'fire', mood: 'dreamy' } },
  music: { label: 'Music video', arc: ['opener', 'performance', 'detail', 'movement', 'finale'], min: ['opener', 'performance', 'finale'],
    ex: { subject: 'a guitarist in a faded denim jacket', action: 'strums hard on an electric guitar, then throws her head back as the chorus hits', scene: 'on a small rooftop at sunset strung with warm lights' }, look: { style: 'bold', light: 'golden', mood: 'energetic' } },
  character: { label: 'Character shot', arc: ['portrait', 'action', 'detail', 'closing'], min: ['portrait', 'action'],
    ex: { subject: 'an elderly fisherman with a white beard and a knitted cap', action: 'mends a net with weathered hands, then looks up toward the sea', scene: 'on a wooden fishing dock at dawn' }, look: { style: 'natural', light: 'dawn', mood: 'calm' } },
  nature: { label: 'Nature / landscape', arc: ['wide', 'mid', 'detail', 'closing'], min: ['wide', 'detail'],
    ex: { subject: 'a tall waterfall', action: 'pours over mossy rocks, then throws fine mist across the pool below', scene: 'a deep green canyon in early morning light' }, look: { style: 'cinematic', light: 'daylight', mood: 'epic' } },
  abstract: { label: 'Abstract / art', arc: ['form', 'transform', 'detail', 'dissolve'], min: ['form', 'transform'],
    ex: { subject: 'swirling ribbons of blue and gold ink', action: 'bloom outward through clear water, then fold into a slow spiral', scene: 'against a clean black backdrop' }, look: { style: 'minimal', light: 'studio', mood: 'dreamy' } },
  broll: { label: 'B-roll / ambience', arc: ['wide', 'mid', 'detail', 'motion'], min: ['wide', 'detail'],
    ex: { subject: 'a steaming cup of coffee on a worn wooden table', action: 'sends thin steam curling upward, then catches a beam of sunlight', scene: 'beside a sunlit kitchen window in the morning' }, look: { style: 'natural', light: 'daylight', mood: 'calm' } },
  social: { label: 'Social clip', arc: ['hook', 'main', 'detail', 'payoff'], min: ['hook', 'payoff'],
    ex: { subject: 'a scruffy dog in a yellow raincoat', action: 'sprints toward a puddle, then leaps in and shakes off the water', scene: 'on a city sidewalk just after the rain' }, look: { style: 'handheld', light: 'overcast', mood: 'joyful' } }
};

/* ---------- Beats ----------
   use: which part of the action to show (all / first / last). add: extra motion appended. sceneAdd: extra scene detail.
   focus: what a push-in or orbit moves toward. */
const BEATS = {
  establish: { label: 'Establishing', size: 'Wide shot', sizeLtx: 'a wide establishing shot', sizeHy: 'Long shot', camAuto: 'crane', use: 'first', add: 'as the surroundings come into view', focus: 'the scene', job: 'Set the place and mood before the action.' },
  approach: { label: 'Approach', size: 'Medium shot', sizeLtx: 'a medium shot', sizeHy: 'Medium shot', camAuto: 'track', use: 'first', focus: 'the subject', job: 'Move with the subject into the scene.' },
  detail: { label: 'Detail', size: 'Extreme close-up shot', sizeLtx: 'an extreme close-up', sizeHy: 'Close-up shot', camAuto: 'static', use: 'first', add: 'with fine texture and small movements in sharp focus', focus: 'the details', job: 'One tactile detail: hands, textures, small motion.' },
  reveal: { label: 'Reveal', size: 'Medium close-up shot', sizeLtx: 'a medium close-up', sizeHy: 'Medium shot', camAuto: 'push', use: 'last', focus: 'the subject', job: 'The key moment of the scene.' },
  closing: { label: 'Closing', size: 'Wide shot', sizeLtx: 'a wide shot', sizeHy: 'Long shot', camAuto: 'pull', use: 'last', add: 'as the moment settles', focus: 'the subject', job: 'Let the scene breathe and end calmly.' },
  character: { label: 'Character intro', size: 'Medium close-up shot', sizeLtx: 'a medium close-up', sizeHy: 'Medium shot', camAuto: 'push', use: 'first', focus: 'the face', person: true, job: 'Introduce who we are following.' },
  conflict: { label: 'Tension', size: 'Medium shot', sizeLtx: 'a medium shot', sizeHy: 'Medium shot', camAuto: 'handheld', use: 'middle', focus: 'the subject', job: 'Something changes or goes wrong.' },
  turn: { label: 'Turning point', size: 'Close-up shot', sizeLtx: 'a tight close-up', sizeHy: 'Close-up shot', camAuto: 'push', use: 'last', focus: 'the face', job: 'The emotional turn.' },
  resolution: { label: 'Resolution', size: 'Wide shot', sizeLtx: 'a wide shot', sizeHy: 'Long shot', camAuto: 'pull', use: 'last', add: 'as everything grows still', focus: 'the subject', job: 'Where the story lands.' },
  opener: { label: 'Opener', size: 'Close-up shot', sizeLtx: 'a tight close-up', sizeHy: 'Close-up shot', camAuto: 'push', use: 'first', focus: 'the subject', job: 'A striking first image on the downbeat.' },
  performance: { label: 'Performance', size: 'Medium shot', sizeLtx: 'a medium shot', sizeHy: 'Medium shot', camAuto: 'orbit', use: 'all', focus: 'the performer', job: 'The main performance, with energy.' },
  movement: { label: 'Movement', size: 'Medium wide shot', sizeLtx: 'a medium wide shot', sizeHy: 'Long shot', camAuto: 'track', use: 'all', add: 'in rhythm with the music', focus: 'the subject', job: 'Big motion for cutting on the beat.' },
  finale: { label: 'Finale', size: 'Wide shot', sizeLtx: 'a wide shot', sizeHy: 'Long shot', camAuto: 'crane', use: 'last', focus: 'the subject', job: 'The peak, then release.' },
  portrait: { label: 'Portrait', size: 'Close-up shot', sizeLtx: 'a tight close-up portrait', sizeHy: 'Close-up shot', camAuto: 'push', use: 'none', focus: 'the face', job: 'Character study: face, expression, presence.' },
  action: { label: 'Action', size: 'Medium shot', sizeLtx: 'a medium shot', sizeHy: 'Medium shot', camAuto: 'track', use: 'all', focus: 'the subject', job: 'The character doing their thing.' },
  wide: { label: 'Wide', size: 'Extreme wide shot', sizeLtx: 'an extreme wide shot', sizeHy: 'Long shot', camAuto: 'panRight', use: 'first', focus: 'the landscape', job: 'Scale and place.' },
  mid: { label: 'Mid', size: 'Medium wide shot', sizeLtx: 'a medium wide shot', sizeHy: 'Medium shot', camAuto: 'track', use: 'all', focus: 'the subject', job: 'The main subject in context.' },
  motion: { label: 'Motion', size: 'Medium shot', sizeLtx: 'a medium shot', sizeHy: 'Medium shot', camAuto: 'orbit', use: 'last', focus: 'the subject', job: 'A moving shot to cut with.' },
  form: { label: 'Form', size: 'Close-up shot', sizeLtx: 'a close-up', sizeHy: 'Close-up shot', camAuto: 'static', use: 'first', focus: 'the shapes', job: 'Introduce the shapes and colours.' },
  transform: { label: 'Transformation', size: 'Medium shot', sizeLtx: 'a medium shot', sizeHy: 'Medium shot', camAuto: 'orbit', use: 'all', focus: 'the shapes', job: 'The shapes change and evolve.' },
  dissolve: { label: 'Dissolve', size: 'Wide shot', sizeLtx: 'a wide shot', sizeHy: 'Long shot', camAuto: 'pull', use: 'last', add: 'as the forms slowly fade and drift apart', focus: 'the shapes', job: 'Fade out or loop back.' },
  hook: { label: 'Opening hook', size: 'Close-up shot', sizeLtx: 'a tight close-up', sizeHy: 'Close-up shot', camAuto: 'push', use: 'last', focus: 'the key moment', job: 'Lead with the most striking moment in the first 1–3 seconds.' },
  main: { label: 'Main moment', size: 'Medium shot', sizeLtx: 'a medium shot', sizeHy: 'Medium shot', camAuto: 'track', use: 'all', focus: 'the subject', job: 'The full action, start to finish.' },
  payoff: { label: 'Payoff', size: 'Medium wide shot', sizeLtx: 'a medium wide shot', sizeHy: 'Long shot', camAuto: 'pull', use: 'last', add: 'as the moment lands', focus: 'the subject', job: 'The satisfying end beat.' }
};

/* ---------- Creative options ---------- */
const STYLES = {
  cinematic: { label: 'Cinematic', wan: 'Cinematic realistic style', ltx: 'cinematic look with shallow depth of field and subtle film grain', hy: 'cinematic photorealistic style' },
  natural: { label: 'Natural documentary', wan: 'Natural documentary style', ltx: 'natural documentary look with real textures and honest colour', hy: 'natural documentary style' },
  vintage: { label: 'Vintage film', wan: 'Vintage 16mm film style', ltx: 'vintage 16mm film look with soft halation, grain and faded colour', hy: 'vintage 16mm film style' },
  noir: { label: 'Film noir', wan: 'Black-and-white film noir style', ltx: 'black-and-white film noir look with deep shadows and hard contrast', hy: 'black-and-white film noir style' },
  bold: { label: 'Bold / vivid', wan: 'Bold vivid high-contrast style', ltx: 'bold look with vibrant, saturated colours, high contrast and punchy motion', hy: 'bold, vivid high-contrast style' },
  dreamy: { label: 'Dreamy / soft', wan: 'Dreamy soft-focus style', ltx: 'dreamy look with soft focus, gentle bloom and pastel tones', hy: 'dreamy soft-focus style' },
  handheld: { label: 'Handheld phone footage', wan: 'Authentic handheld smartphone footage style', ltx: 'authentic phone-shot look with slight handheld movement', hy: 'authentic handheld smartphone footage style' },
  minimal: { label: 'Minimalist', wan: 'Minimalist style', ltx: 'minimalist look with a plain backdrop and soft reflections', hy: 'minimalist style' },
  animated: { label: 'Soft 3D animation', wan: 'Soft 3D animation style', ltx: 'soft 3D animated look with rounded shapes and pastel colours', hy: 'soft 3D animation style', nonReal: true },
  anime: { label: '2D anime illustration', wan: '2D anime illustration style', ltx: 'hand-drawn 2D anime look with clean line art and cel shading', hy: '2D anime illustration style', nonReal: true }
};

/* Wan tags are from Wan's own prompt-extension vocabulary (system_prompt.py). */
const LIGHTS = {
  daylight: { label: 'Soft natural daylight', wan: ['Day time', 'Daylight', 'Soft lighting'], ltx: 'Soft natural daylight with gentle shadows', hy: 'Soft natural daylight with gentle shadows' },
  golden: { label: 'Golden hour', wan: ['Sunny lighting', 'Edge lighting', 'Warm colors'], ltx: 'Low, warm golden-hour sunlight comes from the side, outlining the subject with a golden edge', hy: 'Warm golden-hour backlight outlines the subject with a golden edge' },
  studio: { label: 'Bright clean studio', wan: ['Artificial lighting', 'Soft lighting'], ltx: 'Bright, even studio lighting with soft gradients and no harsh shadows', hy: 'Bright, soft studio lighting with soft gradients' },
  lowkey: { label: 'Moody low-key', wan: ['Practical lighting', 'Hard lighting', 'Side lighting'], ltx: 'Low-key light from a single practical lamp leaves deep shadows and high contrast', hy: 'Low-key side lighting with deep shadows and high contrast' },
  neon: { label: 'Night / neon', wan: ['Night time', 'Artificial lighting', 'Mixed colors'], ltx: 'At night, neon signs cast blue and magenta reflections across glass and wet pavement', hy: 'Neon lighting at night with reflections on glass and wet pavement' },
  overcast: { label: 'Overcast / even', wan: ['Overcast lighting', 'Soft lighting', 'Cool colors'], ltx: 'Even overcast light gives soft, cool tones with almost no shadows', hy: 'Soft, even overcast light with cool tones' },
  dawn: { label: 'Dawn / misty', wan: ['Dawn time', 'Soft lighting', 'Cool colors'], ltx: 'Pale blue dawn light with soft mist, slowly warming toward the horizon', hy: 'Pale dawn light with soft mist and cool tones' },
  moon: { label: 'Moonlight', wan: ['Night time', 'Moonlight', 'Cool colors'], ltx: 'Cold silver moonlight from above, with deep blue shadows', hy: 'Cold silver moonlight with deep blue shadows' },
  fire: { label: 'Firelight / candlelight', wan: ['Night time', 'Firelight', 'Warm colors'], ltx: 'Warm flickering firelight dances across faces and surfaces', hy: 'Warm flickering firelight casting dancing shadows' }
};

/* Wan guide: avoid literary mood words, so mood becomes a colour tag + a physical cue (LTX guide: emotion via physical cues). */
const MOODS = {
  calm: { label: 'Calm / peaceful', wan: 'Soft lighting', cue: 'moves unhurriedly and breathes out slowly', ltx: 'calm, muted colours', hy: 'calm and peaceful' },
  joyful: { label: 'Joyful', wan: 'Warm colors', cue: 'smiles widely, eyes crinkling', ltx: 'warm, bright colours', hy: 'joyful and warm' },
  melancholic: { label: 'Melancholic', wan: 'Cool colors', cue: 'lowers their gaze and lets their shoulders sink', ltx: 'cool, desaturated colours', hy: 'melancholic and quiet' },
  tense: { label: 'Tense / suspenseful', wan: 'Hard lighting', cue: 'freezes, jaw tight, eyes darting', ltx: 'deep shadows and cold highlights', hy: 'tense and suspenseful' },
  epic: { label: 'Epic / awe', wan: 'Balanced composition', cue: 'stands still and looks up, lips parted', ltx: 'rich, expansive contrast', hy: 'epic and awe-inspiring' },
  dreamy: { label: 'Dreamy / nostalgic', wan: 'Warm colors', cue: 'drifts slowly with a faint, distant smile', ltx: 'soft, hazy colours', hy: 'dreamy and nostalgic' },
  energetic: { label: 'Energetic', wan: 'Mixed colors', cue: 'moves quickly with a sharp, decisive gesture', ltx: 'bright, punchy colours', hy: 'energetic and upbeat' },
  mysterious: { label: 'Mysterious', wan: 'Cool colors', cue: 'tilts their head and leans in slowly', ltx: 'cool tones with a single warm highlight', hy: 'mysterious and intriguing' }
};

/* Camera vocabulary per model. {f} = focus.
   Wan: Alibaba guide ("camera pushes in", "camera moves left", "fixed camera"). Hunyuan: 1.5 Handbook Camera Movement Library.
   LTX: LTX Prompting Guide "Camera Language" terms. */
const CAMERAS = {
  auto: { label: 'Auto (best per shot)' },
  static: { label: 'Static / locked-off', wan: 'Fixed camera.', ltx: 'The camera holds a static frame.', hy: 'The camera remains static.' },
  push: { label: 'Slow push-in', wan: 'The camera slowly pushes in toward {f}.', ltx: 'The camera slowly pushes in toward {f}.', hy: 'The camera moves forward slowly toward {f}.' },
  pull: { label: 'Pull-out / reveal', wan: 'The camera pulls out to reveal the wider scene.', ltx: 'The camera pulls back, revealing the wider scene around {f}.', hy: 'The camera moves back, revealing the surroundings.' },
  panLeft: { label: 'Pan left', wan: 'The camera pans left.', ltx: 'The camera pans slowly to the left across the scene.', hy: 'The camera pans to the left.' },
  panRight: { label: 'Pan right', wan: 'The camera pans right.', ltx: 'The camera pans slowly to the right across the scene.', hy: 'The camera pans to the right.' },
  tiltUp: { label: 'Tilt up', wan: 'The camera tilts up.', ltx: 'The camera tilts upward, ending on {f}.', hy: 'The camera tilts up.' },
  track: { label: 'Tracking / follow', wan: 'The camera tracks alongside the subject.', ltx: 'The camera tracks alongside the subject at the same pace.', hy: 'The camera follows the subject.' },
  orbit: { label: 'Orbit', wan: 'The camera orbits around {f}.', ltx: 'The camera circles slowly around {f}.', hy: 'The camera circles around {f}.' },
  crane: { label: 'Crane up', wan: 'The camera rises upward.', ltx: 'The camera rises smoothly upward, revealing the scene below.', hy: 'The camera moves upward.' },
  handheld: { label: 'Handheld', wan: 'Handheld camera with slight natural shake.', ltx: 'Handheld movement with a slight natural sway.', hy: 'Handheld camera with slight natural shake.' }
};

const PLATFORMS = {
  vertical: { label: 'Vertical 9:16 (TikTok, Reels, Shorts)', aspect: '9:16', notes: ['Phone apps draw buttons and captions over the top and bottom of vertical video. Keep faces and key action near the centre.', 'Deliver at 1080×1920 (upscale in your editor if the model renders 720p).'] },
  youtube: { label: 'Landscape 16:9 (YouTube, desktop)', aspect: '16:9', notes: ['Deliver at 1920×1080 (upscale in your editor if the model renders 720p).'] },
  square: { label: 'Square 1:1 (feeds)', aspect: '1:1', notes: ['Deliver at 1080×1080.'] },
  portrait: { label: 'Portrait 4:5 (feeds)', aspect: '4:5', notes: ['Deliver at 1080×1350.'] },
  x: { label: 'X (16:9 or 1:1)', aspect: '16:9', notes: ['Check X’s current media specs before posting.'] }
};

const LENGTHS = [
  { v: 5, label: '5 s (one clip)' },
  { v: 10, label: '10 s' },
  { v: 15, label: '15 s' },
  { v: 20, label: '20 s' },
  { v: 30, label: '30 s' },
  { v: 45, label: '45 s' },
  { v: 60, label: '60 s' }
];
