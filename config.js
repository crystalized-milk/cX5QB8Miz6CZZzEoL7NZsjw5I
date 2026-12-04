/* =====================================================================
   THE ONLY FILE YOU NEED TO EDIT
   ===================================================================== */

/* ---------- 1. POSITIONS (percent of the game screen) ----------
   X: 0 = left edge, 50 = middle, 100 = right edge   (center of the image)
   Y: 0 = top,       50 = middle, 100 = bottom       (BOTTOM of the image)
   SIZE: image width. 50 = half of the screen width                      */
/* ---- Your background and its window (in PIXELS of your background image) ----
   The doll hides below the window and rises up to look through it.        */
const BG_WIDTH = 1080,  BG_HEIGHT = 1900;      // size of background.png
const WINDOW_LEFT = 127, WINDOW_TOP = 530;     // window's top-left corner
const WINDOW_WIDTH = 348, WINDOW_HEIGHT = 359; // window's size

// (converts the window to % of the game screen, even when the screen crops the image)
const _s = Math.max(100 / BG_WIDTH, 150 / BG_HEIGHT);
const _x = (px) => (100 - BG_WIDTH * _s) / 2 + px * _s;
const _y = (py) => ((150 - BG_HEIGHT * _s) / 2 + py * _s) / 1.5;
const WINDOW = {
  left: _x(WINDOW_LEFT), right: _x(WINDOW_LEFT + WINDOW_WIDTH),
  top: _y(WINDOW_TOP),   bottom: _y(WINDOW_TOP + WINDOW_HEIGHT),
};

const STUDENT_X = 20;
const STUDENT_Y = 84;
const STUDENT_SIZE = 45;

// Doll when it looks through the window. Y = the BOTTOM of the doll image.
// Default: centered in the window, bottom edge on the window's bottom edge.
const DOLL_X = (WINDOW.left + WINDOW.right) / 2;
const DOLL_Y = WINDOW.bottom;
const DOLL_SIZE = 30;
const DOLL_RISE_MS = 500;    // time to rise up into the window
const DOLL_SINK_MS = 800;    // time to sink down below the window

// Where the doll moves when it catches the student (not clipped by the window)
const DOLL_CAUGHT_X = 15;
const DOLL_CAUGHT_Y = 90;
const DOLL_CAUGHT_SIZE = 60;
const DOLL_APPROACH_MS = 450;   // how long the doll takes to come out of the window to you

/* ---------- 2. DOLL SINKS BELOW THE WINDOW (music plays, safe to scroll) ----------
   The music decides the time: the doll rises to look the moment it ends.
   Each turn picks a random music speed: 1 = normal, 2 = twice as fast.   */
const SONG_SPEED_MIN = 0.7;
const SONG_SPEED_MAX = 1.8;
const LOOK_AWAY_MAX_SECONDS = 6;   // longest the doll can look away
// A song too long for this limit (even at top speed) starts partway through,
// so it still ENDS exactly when the doll looks.

/* ---------- 3. DOLL LOOKING (no music, must study) ---------- */
const LOOKING_MIN_SECONDS = 0.8;
const LOOKING_MAX_SECONDS = 3;
const LONG_LOOK_CHANCE = 0.2;      // 0 = never, 0.2 = 20% of looks, 1 = always
const LONG_LOOK_MIN_SECONDS = 4;
const LOOKING_TIME_LIMIT_SECONDS = 8;  // longest the doll can ever look

/* ---------- 4. FAIRNESS ----------
   Hidden time to lift your finger after the music ends. Nothing is shown.
   0 = caught instantly (almost impossible to survive).                   */
const REACTION_TIME_MS = 250;

window.GAME_CONFIG = {
  images: {
    background:       'assets/images/bg.png',        // 2:3, e.g. 1080 × 1620
    studentStudying:  'assets/images/studying.png',
    studentScrolling: 'assets/images/scrolling.png',
    studentCaught:    'assets/images/caught.png',    // shown while the doll approaches
    dollLookAway:     '',   // not used: the doll just sinks below the window. To use an image: 'assets/images/doll-look-away.png'
    dollCaught:       'assets/images/rampage.png',       // shown while the doll approaches
    dollLooking:      'assets/images/looking.png',
    smoke:            '',   // optional: your own smoke image/GIF, e.g. 'assets/images/smoke.gif'
  },

  sounds: {
    lookAway:  'assets/sounds/song.m4a',   // its end = the doll looks
    caught:    'assets/sounds/syllabus-full.m4a',      // plays when caught
    scrolling: 'assets/sounds/scrolling.mp3',   // optional, while scrolling
    reward:    'assets/sounds/reward.mp3',      // optional, hearts refilled
  },

  layout: {
    student:    { x: STUDENT_X, y: STUDENT_Y, size: STUDENT_SIZE },
    doll:       { x: DOLL_X, y: DOLL_Y, size: DOLL_SIZE },
    window:     WINDOW,
    dollCaught: { x: DOLL_CAUGHT_X, y: DOLL_CAUGHT_Y, size: DOLL_CAUGHT_SIZE },
  },

  rules: {
    hearts: 4,
    pointsPerSecond: 10,
    scorePerMinute: 5,          // 5 points = 1 minute of screen time (so 300 points = 1 hour)
    resetScoreOnCatch: false,   // false: score continues until all hearts are gone
    songSpeed: [SONG_SPEED_MIN, SONG_SPEED_MAX],
    lookAwayMaxSeconds: LOOK_AWAY_MAX_SECONDS,
    keepPitch: false,            // false: fast = higher voice, slow = deeper voice
    looking: [LOOKING_MIN_SECONDS, LOOKING_MAX_SECONDS],
    longLookChance: LONG_LOOK_CHANCE,
    longLookMinSeconds: LONG_LOOK_MIN_SECONDS,
    lookingLimitSeconds: LOOKING_TIME_LIMIT_SECONDS,
    reactionTimeMs: REACTION_TIME_MS,
    dollRiseMs: DOLL_RISE_MS,
    dollSinkMs: DOLL_SINK_MS,
    dollApproachMs: DOLL_APPROACH_MS,
    caughtSceneSeconds: 3,      // how long before the "Caught" message appears
    testSongSeconds: [3, 4],    // used only while your look-away music is missing
  },

  ads: {
    // 'demo'    = fake 5-second ad for testing. DO NOT publish like this (free hearts, no money).
    // 'adsense' = Google AdSense H5 Games Ads (rewarded). Needs Google's approval.
    provider: 'demo',
    adsenseClient: '',          // 'ca-pub-XXXXXXXXXXXXXXXX'
    bannerSlot: '',             // AdSense ad unit ID for the top banner (320×50)
    sideLeftSlot: '',           // desktop only: ad unit ID for the left side (300×600)
    sideRightSlot: '',          // desktop only: ad unit ID for the right side (300×600)
    testMode: true,             // set to false only when going live
  },
};
