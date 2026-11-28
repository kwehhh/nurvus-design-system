// Things for reviewing choices with the owner (round 11: "I only want it
// temporary for our demo.. not for the live site"): the Review page, its
// sidebar link, and the choices it saves (the front page's top, the header
// button). They exist only on the local dev server (vite); a production build
// (the live site) leaves them out and always shows the defaults.
export const DEMO = import.meta.env.DEV;
