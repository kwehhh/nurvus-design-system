// Runs an example's Respawn code (tools/respawn-code.mjs, or the .md's hand-written ```js respawn block) in its
// preview box: `import … from '@nurvus/ui/respawn'` gets the package from source, and
// `document.getElementById('app')`, where the code puts what it makes, is the box. Everything else on `document`
// is the page's own.
import { transform } from 'sucrase';
import * as Respawn from '@nurvus/ui/respawn';

const MODULE = { __esModule: true, ...Respawn };

export function runRespawn(code, box) {
  box.replaceChildren();
  const { code: compiled } = transform(code, { transforms: ['imports'], production: true });
  const require = (spec) => {
    if (spec === '@nurvus/ui/respawn') return MODULE;
    throw new Error(`Can't import "${spec}" here: Respawn code imports from '@nurvus/ui/respawn'.`);
  };
  const doc = new Proxy(document, {
    get(target, key) {
      if (key === 'getElementById') return (id) => (id === 'app' ? box : document.getElementById(id));
      const value = target[key];
      return typeof value === 'function' ? value.bind(target) : value;
    },
  });
  // eslint-disable-next-line no-new-func
  new Function('require', 'exports', 'document', compiled)(require, {}, doc);
}

// Which code the examples show, React or Respawn: one choice for every example, kept while the page is open (not
// saved). The switch sits in each example's bar.
let language = 'react';
const listeners = new Set();
export const codeLanguage = {
  get: () => language,
  set: (next) => { language = next; listeners.forEach((fn) => fn()); },
  subscribe: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
};
