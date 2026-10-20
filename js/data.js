/* Video Prompt Generator — data. All model facts below come from the sources listed in SOURCES. */
'use strict';

const SOURCES = {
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
  hy15Book: { label: 'HunyuanVideo 1.5 Prompt Handbook (EN)', url: 'https://github.com/Tencent-Hunyuan/HunyuanVideo-1.5/blob/main/assets/HunyuanVideo_1_5_Prompt_Handbook_EN.md' },
  playbook: { label: 'Promo Video Playbook (Josh’s, researched Oct 2, 2026; botlog/docs/promo-video-playbook)', url: '' }
};

const HM_LOGO_URL = 'https://harbourandmain.com/assets/logo.svg';

/* ---------- Brands ---------- */
/* Each beat visual: subject, steps (chronological actions), scene, bg (background motion), person (bool),
   focus (what a push-in moves toward), src (real asset to use for image-to-video), i2vMotion (motion over that still). */
const BRANDS = {
  hm: {
    name: 'Harbour & Main',
    url: 'harbourandmain.com',
    what: 'small-business web design in Windsor-Essex / Amherstburg, Ontario',
    defaults: {
      subject: 'a local shop owner in a canvas apron',
      action: 'flips the door sign to OPEN and checks a phone as a new customer enquiry comes in',
      scene: 'a brick storefront on a historic small-town main street near the Detroit River, morning light'
    },
    beats: {
      hook: { subject: 'a local shop owner in a canvas apron', person: true, steps: ['glances down at a phone in her hand', 'looks up and smiles as it buzzes again with a new enquiry'], scene: 'just inside the glass front door of a brick storefront on a small-town main street', bg: 'people pass on the sidewalk outside, a flag moves gently in the breeze', focus: 'her face and the phone', src: 'a real photo of a client storefront (with permission) or a real screenshot of a live client site on a phone', i2vMotion: 'the phone screen lights softly while the camera slowly pushes in' },
      problem: { subject: 'a busy shop owner behind a wooden counter', person: true, steps: ['serves a customer', 'glances at an old printed flyer taped to the window', 'sighs and shakes her head slightly'], scene: 'a cosy independent shop with exposed brick and shelves of local goods', bg: 'a customer browses the shelves in the background', focus: 'the faded flyer', src: 'a real photo of the business interior (with permission)', i2vMotion: 'subtle movement of people in the shop while the camera pans slowly right' },
      demo: { subject: 'a laptop on a café table beside a coffee cup', person: false, steps: ['glows with a softly out-of-focus, clean website layout', 'as a hand scrolls the trackpad'], scene: 'at a sunlit café window overlooking a main street', bg: 'steam rises from the coffee and cars pass outside', focus: 'the laptop screen', src: 'a real screenshot or screen recording of harbourandmain.com or a live client site', i2vMotion: 'the camera slowly pushes in toward the screen while window light shifts across the table' },
      detail: { subject: 'a hand holding a smartphone', person: true, steps: ['taps a call button on a softly blurred mobile web page with the thumb', 'raises the phone to the ear'], scene: 'on a sidewalk in front of a row of heritage brick shops', bg: 'shallow depth of field, shop windows glowing behind', focus: 'the phone', src: 'a real mobile screenshot of a live client site', i2vMotion: 'the hand tilts the phone slightly toward the camera, fixed camera' },
      evidence: { subject: 'a shop owner and a customer at the counter', person: true, steps: ['complete a sale as the customer hands over a card', 'the owner packs a paper bag and smiles'], scene: 'a bright independent shop with local products on wooden shelves', bg: 'the front door opens as another customer walks in', focus: 'the counter', src: 'a real photo of a client business (with permission)', i2vMotion: 'gentle natural movement of the people while the camera pulls out slowly' },
      cta: { subject: 'a historic small-town main street of brick storefronts', person: false, steps: ['sits calmly as shop awnings ripple slightly in the breeze', 'while a few people walk past in the distance'], scene: 'on a calm late afternoon, with clear open sky in the upper third of the frame', bg: 'soft movement of trees and awnings', focus: 'the street', src: 'a real photo of Amherstburg’s main street or a client storefront (with permission)', i2vMotion: 'very slow push-in with the upper third left clear for text added in editing' }
    },
    hooks: ['Is your website working as hard as you?', 'Local shop. Real website.', 'Your next customer just searched you.'],
    vo: ['If a customer looked you up right now, what would they find?', 'Stop sending customers to a Facebook page until you see this.'],
    cta: 'Talk to Harbour & Main — harbourandmain.com',
    tags: ['#smallbusiness', '#windsoressex', '#amherstburg', '#shoplocal', '#webdesign'],
    rules: ['Use only the official Harbour & Main logo (harbourandmain.com/assets/logo.svg), added in editing. Never use the H&M clothing company’s logo or wordmark, and never type “H&M logo” into a prompt.'],
    disclaimer: ''
  },
  fishai: {
    name: 'FishAI',
    url: 'harbourandmain.com/fishai',
    what: 'fishing intelligence app',
    defaults: {
      subject: 'an angler in a weathered rain jacket',
      action: 'checks a phone mounted by the console, then casts a line',
      scene: 'a small aluminium boat on a calm river at dawn, mist drifting over the water'
    },
    beats: {
      hook: { subject: 'an angler in a weathered rain jacket', person: true, steps: ['reels in quickly', 'lifts a bass out of the water', 'grins'], scene: 'a small aluminium boat on a calm river at dawn', bg: 'mist drifts low over the water and ripples spread out', focus: 'the fish and his hands', src: 'a real photo from a trip (with permission; not Josh)', i2vMotion: 'water drips from the fish and the camera pushes in slightly' },
      problem: { subject: 'an angler sitting in a small boat', person: true, steps: ['casts', 'waits', 'reels in an empty line and shakes his head'], scene: 'on open grey water on an overcast morning', bg: 'light chop on the water, gulls in the distance', focus: 'the empty hook', src: 'a real photo of the water or launch', i2vMotion: 'gentle bobbing of the boat, fixed camera' },
      demo: { subject: 'a smartphone in a waterproof mount beside a boat console', person: false, steps: ['glows with a softly blurred map and colour bands', 'as a wet finger taps the screen'], scene: 'aboard a small boat on a river at sunrise', bg: 'water slides past the hull', focus: 'the phone screen', src: 'a real FishAI app screenshot', i2vMotion: 'the camera slowly pushes in while reflections of the sky slide across the screen glass' },
      detail: { subject: 'a bright fishing lure', person: false, steps: ['splashes into the water', 'as rings spread outward'], scene: 'on a glassy river surface at golden hour', bg: 'reeds sway at the edge of the frame', focus: 'the splash', src: 'a real close-up photo of tackle', i2vMotion: 'ripples spread across the water, fixed camera' },
      evidence: { subject: 'two anglers in a small boat', person: true, steps: ['net a fish together', 'one laughs and gives a thumbs up'], scene: 'on a wide calm river with a tree-lined shore', bg: 'morning sun breaks through thin cloud', focus: 'the net', src: 'a real trip photo (with permission)', i2vMotion: 'natural movement of the anglers while the camera pulls out to show the river' },
      cta: { subject: 'a calm river at sunrise', person: false, steps: ['glows softly as mist lifts slowly off the water', 'while a small boat drifts in the distance'], scene: 'with wide open sky in the upper third of the frame', bg: 'soft light grows warmer', focus: 'the horizon', src: 'a real sunrise photo of the water', i2vMotion: 'slow push-in toward the horizon, clean space for text added in editing' }
    },
    hooks: ['Where are they biting today?', 'Stop guessing. Start fishing.', 'POV: you finally picked the right spot.'],
    vo: ['If I had one morning to fish tomorrow, here’s what I’d check first.'],
    cta: 'Try FishAI — harbourandmain.com/fishai',
    tags: ['#fishing', '#bassfishing', '#fishingtips', '#greatlakes'],
    rules: ['Only show catches, forecasts or app results that are real. No invented “bite guaranteed” claims.'],
    disclaimer: ''
  },
  syllabiq: {
    name: 'SyllabiQ',
    url: 'syllabiq.ca',
    what: 'semester-planning tool for students',
    defaults: {
      subject: 'a university student in a hoodie',
      action: 'drops a stack of printed syllabi on a desk, opens a laptop and relaxes as the semester comes together',
      scene: 'a small dorm-room desk with a warm desk lamp and a coffee mug, evening'
    },
    beats: {
      hook: { subject: 'a university student in a hoodie', person: true, steps: ['drops a tall stack of printed syllabi onto a desk', 'stares at it, eyebrows raised'], scene: 'a cluttered dorm-room desk lit by a warm desk lamp', bg: 'papers slide and settle on the desk', focus: 'the paper stack', src: 'a real photo of a syllabus stack on a desk (no identifiable students without permission)', i2vMotion: 'papers settle and the camera pushes in quickly' },
      problem: { subject: 'a student surrounded by sticky notes', person: true, steps: ['flips between pages', 'rubs their forehead'], scene: 'a dorm desk covered in highlighters and a paper calendar', bg: 'a wall clock ticks in the background', focus: 'the calendar', src: 'a real photo of a messy planner', i2vMotion: 'subtle hand movement while the camera pans slowly left' },
      demo: { subject: 'a laptop on a tidy desk', person: false, steps: ['shows a softly blurred, clean colour-coded calendar', 'as a hand scrolls the trackpad'], scene: 'in a bright study space with a plant and a coffee mug', bg: 'steam rises from the mug', focus: 'the laptop screen', src: 'a real SyllabiQ screenshot or screen recording', i2vMotion: 'the camera slowly pushes in toward the screen' },
      detail: { subject: 'a phone on a desk', person: false, steps: ['lights up with a softly blurred reminder', 'a hand picks it up'], scene: 'on a tidy desk next to a closed textbook', bg: 'shallow depth of field', focus: 'the phone', src: 'a real SyllabiQ mobile screenshot', i2vMotion: 'the screen glows softly, fixed camera' },
      evidence: { subject: 'a student closing a laptop', person: true, steps: ['closes the laptop', 'leans back and smiles, shoulders relaxed'], scene: 'a calm, tidy dorm room at night', bg: 'string lights glow on the wall', focus: 'the student', src: 'a real, permissioned photo of a student user', i2vMotion: 'natural relaxed movement, camera pulls out slowly' },
      cta: { subject: 'a neat desk with a closed laptop and a single coffee mug', person: false, steps: ['sits still as the desk lamp clicks off', 'while soft evening light remains'], scene: 'with clear empty wall space in the upper third of the frame', bg: 'very slight steam from the mug', focus: 'the desk', src: 'a real photo of a tidy desk', i2vMotion: 'slow push-in, clean space for text added in editing' }
    },
    hooks: ['Your whole semester, in one place.', '5 syllabi. 1 plan.', 'Don’t start the semester until you see this.'],
    vo: ['Don’t start your semester until you see this.'],
    cta: 'Plan your semester — syllabiq.ca',
    tags: ['#studenttips', '#university', '#studytok', '#backtoschool'],
    rules: ['Do not show a real school’s logo or name without permission.'],
    disclaimer: ''
  },
  receptionist: {
    name: 'AI Receptionist',
    url: 'harbourandmain.com/ai-receptionist',
    what: 'AI receptionist for Windsor-Essex businesses ($199/month flat per Josh — confirm before posting)',
    defaults: {
      subject: 'a plumber with both hands busy under a kitchen sink',
      action: 'hears his phone ring on the counter, glances at it, then keeps working as it stops ringing and lights up with a message',
      scene: 'a bright residential kitchen, tools spread on a towel on the floor'
    },
    beats: {
      hook: { subject: 'a smartphone on a kitchen counter', person: false, steps: ['vibrates and lights up with an incoming call', 'keeps ringing'], scene: 'beside a toolbox in a bright kitchen', bg: 'a pair of work boots under the sink in the background', focus: 'the ringing phone', src: 'a real photo of a job site or counter (no customer data visible)', i2vMotion: 'the phone vibrates and the camera pushes in quickly' },
      problem: { subject: 'a plumber with both hands busy under a kitchen sink', person: true, steps: ['tightens a pipe with a wrench', 'glances toward the ringing phone', 'grimaces and keeps working'], scene: 'in a residential kitchen, tools spread on a towel', bg: 'water drips into a bucket', focus: 'his hands on the wrench', src: 'a real photo of a tradesperson at work (with permission, not Josh)', i2vMotion: 'his hands keep working while the camera pans slowly left toward the phone' },
      demo: { subject: 'a smartphone on the counter', person: false, steps: ['stops ringing', 'shows a softly blurred, neat call-summary notification'], scene: 'on a bright kitchen counter next to a toolbox', bg: 'soft daylight through a window', focus: 'the phone screen', src: 'a real screenshot of an AI Receptionist call summary (test data only)', i2vMotion: 'the screen glows and the camera slowly pushes in' },
      detail: { subject: 'a hand picking up a smartphone', person: true, steps: ['wipes his hand on a rag', 'picks up the phone', 'reads it and nods'], scene: 'at a kitchen counter with tools', bg: 'shallow depth of field', focus: 'the phone', src: 'a real screenshot of the booking or message view (test data)', i2vMotion: 'subtle hand movement, fixed camera' },
      evidence: { subject: 'a plumber standing in a kitchen', person: true, steps: ['puts the phone in his pocket', 'packs his toolbox', 'heads for the door'], scene: 'a tidy kitchen after the job is done', bg: 'sunlight moves across the floor', focus: 'the toolbox', src: 'a real job-site photo (with permission)', i2vMotion: 'natural movement as the camera tracks right' },
      cta: { subject: 'a work van parked on a quiet residential street', person: false, steps: ['sits still as leaves stir in the breeze', 'while the street stays calm'], scene: 'with clear sky in the upper third of the frame, afternoon light', bg: 'soft moving shadows of trees', focus: 'the van', src: 'a real photo of a local street or the client’s vehicle (with permission)', i2vMotion: 'slow push-in, clean space for text added in editing' }
    },
    hooks: ['Who answers when you can’t?', 'Hands full? Phone ringing?', 'I almost missed this job…'],
    vo: ['If you’re on a job right now, who’s answering your phone?'],
    cta: 'AI Receptionist — [verified price, e.g. $199/month flat] — harbourandmain.com/ai-receptionist',
    tags: ['#smallbusiness', '#windsoressex', '#tradesbusiness', '#customerservice'],
    rules: ['Say “helps manage routine calls and capture enquiries” — do not claim it replaces staff or never misses a call unless verified.', 'Confirm the $199/month flat price is current before posting.'],
    disclaimer: ''
  },
  borderstar: {
    name: 'BorderStar',
    url: 'borderstar.ca',
    what: 'customs-intelligence tool for Canadian customs brokers, importers and trade-compliance teams',
    defaults: {
      subject: 'a customs broker at a tidy office desk',
      action: 'reviews a monitor, highlights a line on a printed notice and makes a quick note',
      scene: 'a modern office with a window overlooking a busy border crossing with transport trucks, morning'
    },
    beats: {
      hook: { subject: 'a line of transport trucks at a border crossing', person: false, steps: ['inches forward', 'as brake lights flicker in sequence'], scene: 'on a wide highway approach to a bridge at dawn', bg: 'clouds move across the sky', focus: 'the line of trucks', src: 'a real, licensed photo of a border-area highway (no CBSA insignia, uniforms or signage)', i2vMotion: 'trucks creep forward while the camera pushes in' },
      problem: { subject: 'a customs broker at a desk covered in printed notices', person: true, steps: ['flips through a thick stack of pages', 'frowns', 'checks the clock'], scene: 'a busy office with a window onto a highway', bg: 'trucks move past outside the window', focus: 'the stack of notices', src: 'a real photo of an office desk (no client documents visible)', i2vMotion: 'pages turn slightly while the camera pans slowly right' },
      demo: { subject: 'a monitor on an office desk', person: false, steps: ['shows a softly blurred, clean dashboard with a few highlighted items', 'as a hand moves a mouse'], scene: 'in a modern office with morning light', bg: 'soft reflections on the screen', focus: 'the monitor', src: 'a real BorderStar screenshot (test data only)', i2vMotion: 'the camera slowly pushes in toward the screen' },
      detail: { subject: 'a hand with a highlighter', person: true, steps: ['marks a single line on a printed page', 'sets the highlighter down'], scene: 'on an office desk next to a keyboard', bg: 'shallow depth of field', focus: 'the highlighted line', src: 'a real close-up of a generic printed page (no real client data)', i2vMotion: 'the highlighter moves along the line, fixed camera' },
      evidence: { subject: 'a broker leaning back from the desk', person: true, steps: ['nods at the screen', 'picks up a phone to call a client'], scene: 'a calm, organised office', bg: 'trucks move steadily outside the window', focus: 'the broker', src: 'a real, permissioned photo of a broker office', i2vMotion: 'natural movement while the camera pulls out slowly' },
      cta: { subject: 'a highway bridge at sunrise', person: false, steps: ['carries steady traffic', 'as the light grows warmer'], scene: 'with open sky in the upper third of the frame', bg: 'clouds drift slowly', focus: 'the bridge', src: 'a real, licensed sunrise photo of a border-area bridge', i2vMotion: 'slow push-in, clean space for text added in editing' }
    },
    hooks: ['See what changed. Know what matters.', 'New customs notice? Read this first.', 'Brokers: stop digging for updates.'],
    vo: ['Don’t start your morning reading every notice until you see this.'],
    cta: 'BorderStar — borderstar.ca [verify access status, e.g. invite-only pilot]',
    tags: ['#customsbroker', '#trade', '#importexport', '#canada'],
    rules: ['Keep the note “Not affiliated with or endorsed by the CBSA.” on screen and in the post caption.', 'No CBSA logos, uniforms, badges or official signage in prompts or footage.'],
    disclaimer: 'Not affiliated with or endorsed by the CBSA.'
  },
  custom: {
    name: 'Custom brand',
    url: '',
    what: '',
    defaults: { subject: '', action: '', scene: '' },
    beats: null,
    hooks: ['[2–6 word hook]', 'Watch what happens.', 'This changed everything.'],
    vo: ['[First sentence, mid-thought, outcome-led]'],
    cta: '[One clear CTA] — [your URL]',
    tags: ['#smallbusiness'],
    rules: [],
    disclaimer: ''
  }
};

/* ---------- Goals (arc beats in order) ---------- */
const GOALS = {
  demo: { label: 'Product demo', arc: ['hook', 'demo', 'detail', 'evidence', 'cta'], min: ['hook', 'demo', 'cta'] },
  problem: { label: 'Problem / solution', arc: ['hook', 'problem', 'demo', 'evidence', 'cta'], min: ['problem', 'demo', 'cta'] },
  testimonial: { label: 'Testimonial-style', arc: ['hook', 'evidence', 'demo', 'detail', 'cta'], min: ['evidence', 'demo', 'cta'] },
  teaser: { label: 'Brand teaser', arc: ['hook', 'detail', 'evidence', 'cta'], min: ['hook', 'cta'] },
  explainer: { label: 'Explainer', arc: ['hook', 'problem', 'demo', 'detail', 'evidence', 'cta'], min: ['hook', 'demo', 'cta'] }
};

const BEATS = {
  hook: { label: 'Hook', size: 'Close-up shot', sizeLtx: 'a tight close-up', sizeHy: 'Close-up shot', camAuto: 'push', job: 'Win the first 3 seconds: show the result or the problem immediately. No logo, no intro card.' },
  problem: { label: 'Problem', size: 'Medium shot', sizeLtx: 'a medium shot', sizeHy: 'Medium shot', camAuto: 'panRight', job: 'Show the pain the viewer recognises.' },
  demo: { label: 'Demo / solution', size: 'Medium close-up shot', sizeLtx: 'a medium close-up', sizeHy: 'Medium shot', camAuto: 'push', job: 'Show the product doing the job. Prefer a real screenshot or screen recording.' },
  detail: { label: 'Detail', size: 'Extreme close-up shot', sizeLtx: 'an extreme close-up', sizeHy: 'Close-up shot', camAuto: 'static', job: 'One concrete detail that makes the benefit tangible.' },
  evidence: { label: 'Evidence / result', size: 'Medium wide shot', sizeLtx: 'a medium wide shot', sizeHy: 'Long shot', camAuto: 'pull', job: 'Proof: the outcome. Use only real, verified results, quotes or numbers.' },
  cta: { label: 'CTA plate', size: 'Wide shot', sizeLtx: 'a wide establishing shot', sizeHy: 'Long shot', camAuto: 'static', job: 'Hold a calm frame for 2–3 s with clean space; add ONE call to action and the logo in editing.' }
};

/* ---------- Creative options ---------- */
const STYLES = {
  cinematic: { label: 'Cinematic', wan: 'Cinematic realistic style', ltx: 'cinematic look with shallow depth of field and subtle film grain', hy: 'cinematic photorealistic style' },
  corporate: { label: 'Clean corporate', wan: 'Clean modern commercial style', ltx: 'clean, modern commercial look with a neutral palette and uncluttered surfaces', hy: 'clean commercial advertising style' },
  bold: { label: 'Bold / energetic', wan: 'Bold high-contrast commercial style', ltx: 'vibrant, saturated colours, high contrast and punchy motion', hy: 'bold, energetic commercial style' },
  local: { label: 'Warm local', wan: 'Warm natural documentary style', ltx: 'warm, natural documentary look with real textures of brick, wood and worn fabric', hy: 'warm documentary style' },
  ugc: { label: 'Authentic phone / UGC', wan: 'Authentic handheld smartphone footage style', ltx: 'authentic phone-shot look with slight handheld movement', hy: 'authentic handheld smartphone footage style' },
  minimal: { label: 'Minimal product', wan: 'Minimalist product commercial style', ltx: 'minimalist product look with a plain backdrop and soft reflections', hy: 'minimalist product commercial style' },
  animated: { label: 'Soft 3D animation', wan: 'Soft 3D animation style', ltx: 'soft 3D animated look with rounded shapes and pastel colours', hy: 'soft 3D animation style', nonReal: true }
};

/* Wan tags are from Wan's own prompt-extension vocabulary (system_prompt.py). */
const LIGHTS = {
  daylight: { label: 'Soft natural daylight', wan: ['Day time', 'Daylight', 'Soft lighting'], ltx: 'Soft natural daylight with gentle shadows', hy: 'Soft natural daylight with gentle shadows' },
  golden: { label: 'Golden hour', wan: ['Sunny lighting', 'Edge lighting', 'Warm colors'], ltx: 'Low, warm golden-hour sunlight comes from the side, outlining the subject with a golden edge', hy: 'Warm golden-hour backlight outlines the subject with a golden edge' },
  studio: { label: 'Bright clean studio', wan: ['Artificial lighting', 'Soft lighting'], ltx: 'Bright, even studio lighting with soft gradients and no harsh shadows', hy: 'Bright, soft studio lighting with soft gradients' },
  lowkey: { label: 'Moody low-key', wan: ['Practical lighting', 'Hard lighting', 'Side lighting'], ltx: 'Low-key light from a single practical lamp leaves deep shadows and high contrast', hy: 'Low-key side lighting with deep shadows and high contrast' },
  neon: { label: 'Night / neon', wan: ['Night time', 'Artificial lighting', 'Mixed colors'], ltx: 'At night, neon signs cast blue and magenta reflections across glass and wet pavement', hy: 'Neon lighting at night with reflections on glass and wet pavement' },
  overcast: { label: 'Overcast / even', wan: ['Overcast lighting', 'Soft lighting', 'Cool colors'], ltx: 'Even overcast light gives soft, cool tones with almost no shadows', hy: 'Soft, even overcast light with cool tones' },
  dawn: { label: 'Dawn / misty', wan: ['Dawn time', 'Soft lighting', 'Cool colors'], ltx: 'Pale blue dawn light with soft mist, slowly warming toward the horizon', hy: 'Pale dawn light with soft mist and cool tones' }
};

/* Wan guide: avoid literary mood words — mood becomes a colour tag + a physical cue (LTX guide: emotion via physical cues). */
const MOODS = {
  friendly: { label: 'Friendly / welcoming', wan: 'Warm colors', cue: 'smiles warmly, eyes crinkling slightly', ltx: 'warm, inviting colours', hy: 'warm and welcoming' },
  confident: { label: 'Confident', wan: 'Balanced composition', cue: 'stands tall with relaxed shoulders and gives a small nod', ltx: 'rich, confident contrast', hy: 'confident and assured' },
  calm: { label: 'Calm / trustworthy', wan: 'Soft lighting', cue: 'moves unhurriedly and breathes out slowly', ltx: 'calm, muted colours', hy: 'calm and trustworthy' },
  energetic: { label: 'Energetic', wan: 'Mixed colors', cue: 'moves quickly with a decisive gesture', ltx: 'bright, punchy colours', hy: 'energetic and upbeat' },
  relieved: { label: 'Relief (problem solved)', wan: 'Warm colors', cue: 'lets their shoulders drop, exhales and smiles', ltx: 'colours warming as the moment resolves', hy: 'relieved and reassuring' },
  curious: { label: 'Curious / intriguing', wan: 'Cool colors', cue: 'tilts their head and leans in', ltx: 'cool tones with a single warm highlight', hy: 'curious and intriguing' }
};

/* Camera vocabulary per model. {f} = focus, {s} = scene.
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
  handheld: { label: 'Handheld (UGC feel)', wan: 'Handheld camera with slight natural shake.', ltx: 'Handheld movement with a slight natural sway.', hy: 'Handheld camera with slight natural shake.', hyNote: 'Handheld is not in Hunyuan’s official camera library — results may vary.' }
};

const PLATFORMS = {
  tiktok: { label: 'TikTok (9:16)', aspect: '9:16', len: '20–35 s organic · 9–15 s ad', lenDefault: 25, captionMax: 150, tags: '3–5 hashtags', notes: ['Sound-on platform: business accounts should use the Commercial Music Library.', 'Completion rate matters most — cut anything slow.', 'Keep text clear of the top ~14% and bottom ~20–35% (UI overlays).'] },
  reels: { label: 'Instagram / Facebook Reels (9:16)', aspect: '9:16', len: '15–45 s (FB Reels 15–30 s)', lenDefault: 20, captionMax: 125, tags: '3–5 hashtags (IG) · 1–2 (FB)', notes: ['Front-load the caption’s key message before ~125 characters (“See more” fold).', 'No TikTok watermark on Reels.', 'Keep text clear of top ~14% and bottom ~20–35%.'] },
  shorts: { label: 'YouTube Shorts (9:16)', aspect: '9:16', len: '15–45 s', lenDefault: 25, captionMax: 70, tags: 'Title under 70 characters; skip long tag lists', notes: ['Centre the subject; keep captions mid-frame.', 'Bottom ~15–20% and right ~10% carry title and buttons.'] },
  youtube: { label: 'YouTube (16:9)', aspect: '16:9', len: 'Promo/ad 15–60 s (bumper 6 s)', lenDefault: 30, captionMax: 70, tags: 'Title under 70 characters + custom thumbnail 1280×720', notes: ['Treat the opening as the only part anyone sees.', 'Deliver at 1920×1080 (upscale in editing if the model renders 720p).'] },
  fb11: { label: 'Facebook feed (1:1)', aspect: '1:1', len: 'Feed 30–60 s · ads 6–15 s', lenDefault: 15, captionMax: 125, tags: '1–2 hashtags', notes: ['Playbook prefers 4:5 over 1:1 for feed — consider the 4:5 option.', 'Front-load the message before ~125 characters.'] },
  fb45: { label: 'Facebook / Instagram feed (4:5)', aspect: '4:5', len: 'Feed 30–60 s · ads 6–15 s', lenDefault: 15, captionMax: 125, tags: '1–2 hashtags (FB) · 3–5 (IG)', notes: ['Deliver 1080×1350.', 'Front-load the message before ~125 characters.'] },
  x: { label: 'X (16:9 or 1:1)', aspect: '16:9', len: 'Keep it short; check X’s current limits', lenDefault: 15, captionMax: 200, tags: '1–2 hashtags', notes: ['The playbook does not cover X — check X’s current media specs before posting.', 'Burn in captions; many viewers watch muted.'] }
};

const LENGTHS = [
  { v: 6, label: '6 s (bumper / short ad)' },
  { v: 10, label: '10 s' },
  { v: 15, label: '15 s (ad)' },
  { v: 20, label: '20 s' },
  { v: 25, label: '25 s (TikTok sweet spot)' },
  { v: 30, label: '30 s' },
  { v: 45, label: '45 s' },
  { v: 60, label: '60 s' }
];
