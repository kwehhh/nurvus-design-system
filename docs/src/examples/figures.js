// The docs' own drawings that a part's .md places among its words, by name: a line `<!-- figure <name> -->` in its
// prose (markdown.js, proseChunks). Each is a React component of the docs, not of @nurvus/ui: a drawing measured from
// the parts as this site renders them, which an example's code could not show. The line is an HTML comment, so the
// .md still reads as plain markdown wherever else it goes (@nurvus/mcp hands it to agents as it is).
import { ButtonSizesSideBySide, ButtonSizesOnTop, ButtonWidthParts } from '../components/ButtonSizes';

const FIGURES = {
  'button-sizes-side-by-side': ButtonSizesSideBySide,
  'button-sizes-on-top': ButtonSizesOnTop,
  'button-width-parts': ButtonWidthParts,
};

export default FIGURES;
