// COPIED by native/build.mjs from NURVUS's src/icons.ts, as it is. Do not edit: change src/icons.ts, then `npm run copy` in native/.
// The NURVUS icons, drawn for this library (no icon font), and one small set
// that is not: the tab bar's, from Ionicons (MIT, see the end of this file).
// Shared by the React and the Respawn Icon (no React here).
//
// The grid: a 24 x 24 artboard with 2 units of padding (a 20 x 20 live area),
// 2-unit strokes with round caps and joins, corners of radius 2, circles of
// radius 9. Every shape is a stroke in currentColor unless it says otherwise,
// so an icon takes the color of the text around it. With no size an icon fits the
// words beside it: drawn as tall as a capital letter (src/iconSize.ts).

/** One SVG element of an icon: its tag and attributes. */
export type IconNode = [tag: 'path' | 'circle' | 'rect', attrs: Record<string, string | number>];
// A shape may fill (fill: 'currentColor'): only `contrast` does, for its filled half.

const path = (d: string): IconNode => ['path', { d }];
const circle = (cx: number, cy: number, r: number): IconNode => ['circle', { cx, cy, r }];
const rect = (x: number, y: number, width: number, height: number, rx = 2): IconNode => ['rect', { x, y, width, height, rx }];
const ring = circle(12, 12, 9);
const dot = (x: number, y: number) => path(`M${x} ${y}h.01`);
const bead = (x: number, y: number) => circle(x, y, 1); // a bigger dot: r 1 + the 2-unit line = 4 across

const DEFS = {
  // Navigation
  menu: [path('M4 6h16M4 12h16M4 18h16')],
  close: [path('M6 6l12 12M18 6L6 18')],
  'chevron-down': [path('M6 9l6 6 6-6')],
  'chevron-up': [path('M6 15l6-6 6 6')],
  'chevron-left': [path('M15 6l-6 6 6 6')],
  'chevron-right': [path('M9 6l6 6-6 6')],
  'arrow-left': [path('M19 12H5M11 6l-6 6 6 6')],
  'arrow-right': [path('M5 12h14M13 6l6 6-6 6')],
  'arrow-up': [path('M12 19V5M6 11l6-6 6 6')],
  'arrow-down': [path('M12 5v14M6 13l6 6 6-6')],
  'chevron-up-down': [path('M7 9l5-5 5 5M7 15l5 5 5-5')], // a column that sorts, before it is sorted
  navigate: [path('M20 4L4 11l7 2 2 7z')],
  'external-link': [path('M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4')],
  home: [path('M4 11l8-7 8 7v8a2 2 0 0 1-2 2h-3v-6H9v6H6a2 2 0 0 1-2-2z')],
  'panel-left': [rect(3, 4, 18, 16), path('M9 4v16')],
  'more-horizontal': [bead(5, 12), bead(12, 12), bead(19, 12)],
  'more-vertical': [bead(12, 5), bead(12, 12), bead(12, 19)],
  maximize: [path('M14 4h6v6M10 20H4v-6M20 4l-6 6M4 20l6-6')],
  minimize: [path('M4 14h6v6M20 10h-6V4M14 10l6-6M4 20l6-6')],
  // Actions
  add: [path('M12 5v14M5 12h14')],
  remove: [path('M5 12h14')],
  edit: [path('M4 20h4L19 9a2.83 2.83 0 0 0-4-4L4 16v4z'), path('M13.5 6.5l4 4')],
  copy: [rect(8, 8, 12, 12), path('M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2')],
  delete: [path('M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M10 11v6M14 11v6')],
  download: [path('M12 4v11M7 10l5 5 5-5M4 20h16')],
  upload: [path('M12 15V4M7 9l5-5 5 5M4 20h16')],
  search: [circle(11, 11, 6.5), path('M16 16l4 4')],
  // The search lens with a plus or a minus (drawn for Image Slicer's zoom, 6 Dec 2026).
  'zoom-in': [circle(11, 11, 6.5), path('M16 16l4 4M8 11h6M11 8v6')],
  'zoom-out': [circle(11, 11, 6.5), path('M16 16l4 4M8 11h6')],
  save: [path('M6 4h10l4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z'), path('M8 4v4h7M8 20v-6h8v6')],
  // Cutting and arranging (drawn for Image Slicer, 6 Dec 2026): scissors cut, crop marks out a
  // region, move drags something about, flip and rotate turn a picture.
  scissors: [circle(6, 6, 3), circle(6, 18, 3), path('M8.44 7.74L20 16M8.44 16.26L20 8')],
  crop: [path('M7 3v12a2 2 0 0 0 2 2h12M3 7h12a2 2 0 0 1 2 2v12')],
  move: [path('M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3')],
  // A drag handle: two columns of three beads, 6 apart each way (20 Dec 2026, WordMe.sh's list rows, to reorder them).
  grip: [bead(9, 6), bead(15, 6), bead(9, 12), bead(15, 12), bead(9, 18), bead(15, 18)],
  'flip-horizontal': [path('M12 3v18'), path('M9 7l-5 10h5zM15 7l5 10h-5z')],
  'flip-vertical': [path('M3 12h18'), path('M7 9l10-5v5zM7 15l10 5v-5z')],
  'rotate-cw': [path('M19 12a7 7 0 1 1-7-7'), path('M9.5 2.5L12 5l-2.5 2.5')],
  'rotate-ccw': [path('M5 12a7 7 0 1 0 7-7'), path('M14.5 2.5L12 5l2.5 2.5')],
  filter: [path('M4 5h16l-6 7.5V19l-4 2v-8.5z')],
  sliders: [path('M4 7h10M18 7h2M4 17h4M12 17h8'), circle(16, 7, 2), circle(10, 17, 2)],
  refresh: [path('M19 12a7 7 0 1 1-7-7'), path('M9.5 2.5L12 5l-2.5 2.5')],
  undo: [path('M9 14L4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11')],
  redo: [path('M15 14l5-5-5-5M20 9H9.5a5.5 5.5 0 0 0 0 11H13')],
  settings: [path('M10.01 5.29L10.51 2.62L13.49 2.62L13.99 5.29L15.34 5.85L17.58 4.31L19.69 6.42L18.15 8.66L18.71 10.01L21.38 10.51L21.38 13.49L18.71 13.99L18.15 15.34L19.69 17.58L17.58 19.69L15.34 18.15L13.99 18.71L13.49 21.38L10.51 21.38L10.01 18.71L8.66 18.15L6.42 19.69L4.31 17.58L5.85 15.34L5.29 13.99L2.62 13.49L2.62 10.51L5.29 10.01L5.85 8.66L4.31 6.42L6.42 4.31L8.66 5.85z'), circle(12, 12, 3)],
  share: [circle(18, 5, 2.5), circle(6, 12, 2.5), circle(18, 19, 2.5), path('M8.2 13.3l7.6 4.4M15.8 6.3l-7.6 4.4')],
  play: [path('M7 4.5l12.5 7.5L7 19.5z')],
  pause: [path('M8 5v14M16 5v14')],
  'sign-out': [path('M10 20H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h4M15 16l4-4-4-4M19 12H9')],
  // Status
  check: [path('M5 12.5l4.5 4.5L19 7.5')],
  info: [ring, path('M12 11v5'), dot(12, 8)],
  warning: [path('M10.27 4.3L2.6 18a2 2 0 0 0 1.73 3h15.34a2 2 0 0 0 1.73-3L13.73 4.3a2 2 0 0 0-3.46 0z'), path('M12 9.5v4'), dot(12, 17)],
  error: [ring, path('M15 9l-6 6M9 9l6 6')],
  help: [ring, path('M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.5v.4'), dot(12, 17)],
  circle: [ring], // a step not done yet; check-circle when it is
  'check-circle': [ring, path('M8 12.5l2.5 2.5L16 9.5')],
  'add-circle': [ring, path('M12 8v8M8 12h8')],
  'alert-circle': [ring, path('M12 7.5v5'), dot(12, 16.5)],
  'shield-check': [path('M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6z'), path('M9 12l2 2 4-4')],
  // Things
  file: [path('M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z'), path('M14 3v5h5')],
  folder: [path('M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z')],
  // A note: the file with three lines of writing (19 Dec 2026, WordMe.sh's Notes).
  note: [path('M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z'), path('M14 3v5h5M9 9h2M9 13h6M9 17h6')],
  // An archive box: a lid, the box under it, a handle slot (19 Dec 2026, WordMe.sh's Archive).
  archive: [rect(3, 4, 18, 5), path('M5 9v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9M10 13h4')],
  image: [rect(3, 4, 18, 16), circle(9, 10, 1.5), path('M21 15l-5-5L6 20')],
  // A picture that can't be shown (17 Dec 2026, for ImageFallback, from WordMe.sh): image with eye-off's slash. The frame's
  // ends meet the slash where it crosses the corner curves; the hill breaks around it; no sun (a smudge by the slash at 16-20).
  'image-off': [path('M3 3l18 18'), path('M9 4h10a2 2 0 0 1 2 2v9'), path('M4.18 4.18A2 2 0 0 0 3 6v12a2 2 0 0 0 2 2h14a2 2 0 0 0 .82-.18'), path('M13 13l-7 7'), path('M17 11l4 4')],
  layers: [path('M12 3l9 5-9 5-9-5z'), path('M3 13l9 5 9-5')],
  eye: [path('M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12z'), circle(12, 12, 3)],
  'eye-off': [path('M3 3l18 18'), path('M10.6 6.1A9.7 9.7 0 0 1 12 6c6.4 0 10 6 10 6a17 17 0 0 1-2.6 3.4M6.6 6.6C3.9 8.4 2 12 2 12s3.6 6 10 6a9.7 9.7 0 0 0 5.4-1.6'), path('M9.9 9.9a3 3 0 0 0 4.2 4.2')],
  lock: [rect(5, 11, 14, 10), path('M8 11V8a4 4 0 0 1 8 0v3')],
  unlock: [rect(5, 11, 14, 10), path('M8 11V8a4 4 0 0 1 7.75-1.4')],
  user: [circle(12, 8, 4), path('M4 21a8 8 0 0 1 16 0')],
  users: [circle(9, 8, 3.5), path('M2 20a7 7 0 0 1 14 0'), path('M15.5 4.6a3.5 3.5 0 0 1 0 6.8M18 13.6a7 7 0 0 1 4 6.4')],
  mail: [rect(3, 5, 18, 14), path('M3 7.5l9 6 9-6')],
  // Centred on its grid, 3 to 21 (John, 8 Dec 2026, of the header's bell: "the bell is misaligned can you center it"): it sat 2 low, its clapper at 23.
  bell: [path('M18 14v-5a6 6 0 0 0-12 0v5l-2 2h16z'), path('M10 19a2 2 0 0 0 4 0')],
  calendar: [rect(3, 5, 18, 16), path('M3 10h18M8 3v4M16 3v4')],
  clock: [ring, path('M12 7v5l3 2')],
  // An alarm clock: a smaller face with two bells and two feet (19 Dec 2026, WordMe.sh's Reminders).
  alarm: [circle(12, 13, 7), path('M12 10v3l2 2M4 5l3-2M20 5l-3-2M7 19l-2 2M17 19l2 2')],
  // Again and again: two runs round a loop of corners 3, an arrow at each end, right along the top and left along the
  // foot (20 Dec 2026, WordMe.sh's reminder that repeats).
  repeat: [path('M4 12v-2a3 3 0 0 1 3-3h12M16 4l3 3-3 3'), path('M20 12v2a3 3 0 0 1-3 3H5M8 14l-3 3 3 3')],
  globe: [ring, path('M3 12h18'), path('M12 3c-2.5 2.5-3.8 5.5-3.8 9s1.3 6.5 3.8 9c2.5-2.5 3.8-5.5 3.8-9S14.5 5.5 12 3z')],
  'map-pin': [path('M12 21s-7-6-7-11.5a7 7 0 0 1 14 0C19 15 12 21 12 21z'), circle(12, 9.5, 2.5)],
  tag: [path('M3 12V5a2 2 0 0 1 2-2h7l9 9-9 9z'), dot(8, 8)],
  bookmark: [path('M6 5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16l-6-4-6 4z')],
  // A push pin, upright: its head, a stem that flares to the rim, the point under it (20 Dec 2026, WordMe.sh's pinned
  // notes).
  pin: [path('M7 3h10'), path('M9 3v5.5L5.5 14h13L15 8.5V3'), path('M12 14v7')],
  star: [path('M12 3.3L14.47 9.4L21.04 9.86L15.99 14.1L17.58 20.49L12 17L6.42 20.49L8.01 14.1L2.96 9.86L9.53 9.4z')],
  heart: [path('M12 20s-8-4.6-8-10.2A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 8 2.4C20 15.4 12 20 12 20z')],
  grid: [rect(4, 4, 6, 6, 1), rect(14, 4, 6, 6, 1), rect(4, 14, 6, 6, 1), rect(14, 14, 6, 6, 1)],
  list: [path('M9 6h11M9 12h11M9 18h11'), dot(4.5, 6), dot(4.5, 12), dot(4.5, 18)],
  'align-left': [path('M4 6h16M4 12h10M4 18h13')],
  camera: [path('M3 8.5a2 2 0 0 1 2-2h2.5L9 4h6l1.5 2.5H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'), circle(12, 13, 3.5)],
  video: [rect(2.5, 6, 13, 12), path('M15.5 10.5l6-3.5v10l-6-3.5')],
  chat: [path('M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 4z')],
  'chat-filled': [['path', { d: 'M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 4z', fill: 'currentColor' }] as IconNode], // unread
  chats: [path('M3 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H8l-5 4z'), path('M17 8h2a2 2 0 0 1 2 2v11l-4-3h-6a2 2 0 0 1-2-2v-2')],
  phone: [path('M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z')],
  smartphone: [rect(7, 2.5, 10, 19), path('M11 18h2')],
  radio: [circle(12, 12, 2), path('M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4M4.9 4.9a10 10 0 0 0 0 14.2M19.1 4.9a10 10 0 0 1 0 14.2')],
  briefcase: [rect(3, 7, 18, 13), path('M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18')],
  building: [path('M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M16 9h2a2 2 0 0 1 2 2v10M2.5 21h19M8 7.5h4M8 11.5h4M8 15.5h4')],
  storefront: [path('M4 9l1.5-5h13L20 9'), path('M4 9a2.67 2.67 0 0 0 5.33 0 2.67 2.67 0 0 0 5.34 0A2.67 2.67 0 0 0 20 9'), path('M5 11.5V20h14v-8.5M10 20v-5h4v5')],
  hammer: [path('M14 3.5l6.5 6.5-3 3L11 6.5z'), path('M12.5 11.5L4 20')],
  compass: [ring, path('M15.5 8.5l-2 5-5 2 2-5z')],
  link: [path('M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1'), path('M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1')],
  // Theme
  sun: [circle(12, 12, 4), path('M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41')],
  moon: [path('M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z')],
  contrast: [ring, ['path', { d: 'M12 3a9 9 0 0 1 0 18z', fill: 'currentColor' }] as IconNode],
  palette: [path('M12 3a9 9 0 0 0 0 18c1.1 0 1.6-.8 1.6-1.6 0-1-.9-1.4-.9-2.4 0-.9.7-1.5 1.6-1.5H16a5 5 0 0 0 5-5C21 6.4 17 3 12 3z'), dot(7.5, 11.5), dot(9.5, 7.5), dot(14.5, 7.5)],
  sparkles: [path('M10 4l1.6 4.4L16 10l-4.4 1.6L10 16l-1.6-4.4L4 10l4.4-1.6z'), path('M18 14l.8 2.2L21 17l-2.2.8L18 20l-.8-2.2L15 17l2.2-.8z')],
  zap: [path('M13 2.5L4.5 13.5H11l-1 8 8.5-11H12z')],
  // Code
  code: [path('M8 7l-5 5 5 5M16 7l5 5-5 5')],
  terminal: [path('M4 17l6-5-6-5M12 19h8')],
  // Tab bar: Ionicons 7.2.2's outline icons (today, add-circle, briefcase,
  // chatbubbles, settings, compass), moved from its 512 grid onto this one by
  // scaling alone (they draw the same, pixel for pixel), at Ionicons' own
  // weight (ICON_WEIGHTS). Kept for the bottom tab bar, where they were first
  // (John, 5 Dec 2026: "I like the old icons better… especially the settings
  // gear, it is cleaner and not so noisy"); inside a page use the drawn ones.
  'tab-today': [rect(2.25, 3.75, 19.5, 18, 2.25), path('M6 2.25v1.5M18 2.25v1.5'), rect(5.25, 10.5, 4.5, 4.5, 0.609), path('M21.75 7.5H2.25')],
  'tab-add': [path('M21 12c0-4.969-4.031-9-9-9S3 7.031 3 12s4.031 9 9 9 9-4.031 9-9z'), path('M12 8.25v7.5M15.75 12H8.25')],
  'tab-briefcase': [rect(1.5, 6, 21, 15, 2.25), path('M6.75 6V4.5a1.5 1.5 0 0 1 1.5-1.5h7.5a1.5 1.5 0 0 1 1.5 1.5v1.5M22.5 11.25H1.5M15 11.25v1.125a0.375 0.375 0 0 1-0.375 0.375H9.375a0.375 0.375 0 0 1-0.375-0.375v-1.125')],
  'tab-chats': [path('M20.203 15.028c-0.047-0.169 0.056-0.403 0.155-0.572a1.579 1.579 0 0 1 0.098-0.145A7.594 7.594 0 0 0 21.75 10.078c0.014-4.322-3.633-7.828-8.142-7.828-3.933 0-7.214 2.677-7.983 6.23a7.533 7.533 0 0 0-0.173 1.603c0 4.327 3.506 7.927 8.016 7.927 0.717 0 1.683-0.216 2.213-0.361s1.055-0.337 1.191-0.389a1.239 1.239 0 0 1 0.436-0.08 1.219 1.219 0 0 1 0.473 0.094l2.658 0.942a0.634 0.634 0 0 0 0.183 0.047 0.375 0.375 0 0 0 0.375-0.375 0.602 0.602 0 0 0-0.023-0.127z'), path('M3.115 10.875a6.855 6.855 0 0 0 0.3 7.156c0.108 0.164 0.169 0.29 0.15 0.375s-0.559 2.9-0.559 2.9a0.375 0.375 0 0 0 0.127 0.36A0.383 0.383 0 0 0 3.375 21.75a0.34 0.34 0 0 0 0.136-0.028l2.635-1.031a0.736 0.736 0 0 1 0.563 0.009c0.888 0.346 1.869 0.563 2.851 0.563A7.463 7.463 0 0 0 13.313 20.255')],
  'tab-settings': [path('M12.295 9.015a3 3 0 1 0 2.691 2.691 3.006 3.006 0 0 0-2.691-2.691zM19.518 12a7.235 7.235 0 0 1-0.072 0.975l2.119 1.662a0.507 0.507 0 0 1 0.115 0.645l-2.005 3.469a0.507 0.507 0 0 1-0.616 0.215l-2.105-0.847a0.755 0.755 0 0 0-0.711 0.082A7.71 7.71 0 0 1 15.234 18.788a0.747 0.747 0 0 0-0.413 0.569l-0.315 2.245a0.519 0.519 0 0 1-0.501 0.43h-4.01a0.521 0.521 0 0 1-0.501-0.416l-0.315-2.242a0.753 0.753 0 0 0-0.422-0.573 7.28 7.28 0 0 1-1.006-0.589 0.75 0.75 0 0 0-0.708-0.08l-2.104 0.847a0.507 0.507 0 0 1-0.616-0.215l-2.005-3.469a0.506 0.506 0 0 1 0.115-0.645l1.791-1.406a0.752 0.752 0 0 0 0.281-0.66c-0.017-0.195-0.027-0.39-0.027-0.586s0.01-0.388 0.027-0.579a0.75 0.75 0 0 0-0.285-0.653l-1.79-1.406A0.507 0.507 0 0 1 2.319 8.719l2.005-3.469a0.507 0.507 0 0 1 0.616-0.215l2.105 0.847a0.755 0.755 0 0 0 0.711-0.082A7.71 7.71 0 0 1 8.766 5.213a0.747 0.747 0 0 0 0.413-0.569l0.315-2.245A0.519 0.519 0 0 1 9.995 1.969h4.01a0.521 0.521 0 0 1 0.501 0.416l0.315 2.242a0.753 0.753 0 0 0 0.422 0.573 7.28 7.28 0 0 1 1.006 0.589 0.75 0.75 0 0 0 0.708 0.08l2.104-0.847a0.507 0.507 0 0 1 0.616 0.215l2.005 3.469a0.506 0.506 0 0 1-0.115 0.645l-1.791 1.406a0.752 0.752 0 0 0-0.284 0.66c0.015 0.194 0.026 0.389 0.026 0.585z')],
  'tab-compass': [path('M21 12c0-4.969-4.031-9-9-9S3 7.031 3 12s4.031 9 9 9 9-4.031 9-9z'), ['path', { d: 'M16.438 7.075l-5.494 2.198a3 3 0 0 0-1.672 1.672l-2.198 5.494a0.375 0.375 0 0 0 0.488 0.488l5.494-2.198a3 3 0 0 0 1.672-1.672l2.198-5.494a0.375 0.375 0 0 0-0.488-0.488zM12 13.125a1.125 1.125 0 1 1 1.125-1.125 1.125 1.125 0 0 1-1.125 1.125z', fill: 'currentColor', stroke: 'none' }] as IconNode],
};

/**
 * Line weight in grid units, where it is not the 2 every drawn icon uses:
 * the tab set keeps Ionicons' 32 on 512, which is 1.5 here. An Icon's
 * strokeWidth prop still wins.
 */
export const ICON_WEIGHTS: Partial<Record<keyof typeof DEFS, number>> = {
  'tab-today': 1.5,
  'tab-add': 1.5,
  'tab-briefcase': 1.5,
  'tab-chats': 1.5,
  'tab-settings': 1.5,
  'tab-compass': 1.5,
};

/** The weight an icon is drawn at: 2, or its own (ICON_WEIGHTS). */
export function iconWeight(name: string): number {
  return (ICON_WEIGHTS as Record<string, number | undefined>)[name] ?? 2;
}

/** Every icon's name. */
export type IconName = keyof typeof DEFS;

/** Every icon: its name and the shapes it is drawn with. */
export const ICONS: Record<IconName, IconNode[]> = DEFS;

/** The names, in the order above (groups: navigation, actions, status, things, theme, code, tab bar). */
export const ICON_NAMES = Object.keys(DEFS) as IconName[];

let warned = '';
/** An unknown name draws an empty icon and says so once. */
export function iconNodes(name: string): IconNode[] {
  const nodes = (ICONS as Record<string, IconNode[]>)[name];
  if (!nodes && warned !== name && typeof console !== 'undefined') {
    warned = name;
    console.warn(`[@nurvus/ui] Icon: there is no icon named "${name}". The names: ${ICON_NAMES.join(', ')}.`);
  }
  return nodes || [];
}

/*
 * The tab-* icons are from Ionicons (https://ionic.io/ionicons), under the MIT
 * License:
 *
 * Copyright (c) 2015-present Ionic (http://ionic.io/)
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in
 * all copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
 * THE SOFTWARE.
 */
