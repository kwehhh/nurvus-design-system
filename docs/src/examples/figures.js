// The docs' own drawings that a part's .md places among its words, by name: a line `<!-- figure <name> -->` in its
// prose (markdown.js, proseChunks). Each is a React component of the docs, not of @nurvus/ui: a drawing measured from
// the parts as this site renders them, which an example's code could not show. The line is an HTML comment, so the
// .md still reads as plain markdown wherever else it goes (@nurvus/mcp hands it to agents as it is).
import ButtonGhost from '../components/ButtonGhost';
import { ButtonSizesSideBySide, ButtonSizesOnTop, ButtonWidthParts } from '../components/ButtonSizes';

const FIGURES = {
  'button-sizes-side-by-side': ButtonSizesSideBySide,
  'button-sizes-on-top': ButtonSizesOnTop,
  'button-width-parts': ButtonWidthParts,
};

// A drawing of the docs' own laid over a part's first example, by the part's name: drawn by the page beside the
// example, so the example's code, which readers copy and edit, has none of it.
export const HERO_EXTRAS = {
  Button: ButtonGhost,
};

export default FIGURES;
