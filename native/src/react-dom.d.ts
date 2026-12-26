// react-dom's one function onTop.web.tsx uses, so this package builds without react-dom's types (a phone has no react-dom).
declare module 'react-dom' {
  import type { ReactNode, ReactPortal } from 'react';
  export function createPortal(children: ReactNode, container: unknown): ReactPortal;
}
