// Where the camera looks in each scene of a film (src/components/ProductFilm.jsx), as rectangles
// [x, y, width, height] on the 1280 by 720 screen drawing. `wide` is for a landscape stage, `tall`
// for a phone held upright.

export const SCREEN_SIZE = [1280, 720];

const AGENTOPS_PANEL = [840, 48, 440, 360];
const AGENTOPS_BOARD = [168, 48, 672, 440];

export const AGENTOPS_SHOTS = [
  { wide: AGENTOPS_BOARD, tall: [178, 164, 652, 316] },
  { wide: [420, 60, 860, 350], tall: [470, 60, 640, 470] },
  { wide: AGENTOPS_PANEL },
  { wide: [168, 60, 1112, 450], tall: [470, 60, 640, 470] },
  { wide: AGENTOPS_PANEL },
  { wide: AGENTOPS_PANEL },
  { wide: [820, 96, 460, 330], tall: AGENTOPS_PANEL },
  { wide: [240, 96, 1040, 480], tall: AGENTOPS_PANEL },
  { wide: AGENTOPS_BOARD, tall: [178, 164, 652, 316] },
  { wide: [0, 0, 1280, 720], tall: AGENTOPS_PANEL },
];

const CASEPILOT_PANEL = [850, 48, 430, 380];
const CASEPILOT_RECORD = [290, 96, 560, 400];

export const CASEPILOT_SHOTS = [
  { wide: [0, 48, 850, 440], tall: [0, 48, 430, 420] },
  { wide: [290, 48, 990, 500], tall: CASEPILOT_PANEL },
  { wide: CASEPILOT_PANEL },
  { wide: CASEPILOT_PANEL },
  { wide: CASEPILOT_PANEL },
  { wide: CASEPILOT_PANEL },
  { wide: [850, 96, 430, 420], tall: [850, 110, 430, 420] },
  { wide: [830, 96, 450, 340], tall: CASEPILOT_PANEL },
  { wide: CASEPILOT_RECORD },
  { wide: [0, 0, 1280, 720], tall: CASEPILOT_PANEL },
];
