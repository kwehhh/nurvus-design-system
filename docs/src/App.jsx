import React from 'react';
import { themes } from '@nurvus/ui';
import { components } from 'virtual:nurvus-docs';
import { useRoute, href } from './router';
import { useFramework, setFramework } from './framework';
import Header from './components/Header';
import PageAnchor from './components/PageAnchor';
import Footer from './components/Footer';
import useScrollBoxes from './components/scrollBoxes';
import { restoreScroll } from './scrollKeep';
import Sidebar from './components/Sidebar';
import NotFound from './pages/NotFound';
import Home from './pages/Home';
import AddComponent from './pages/AddComponent';
import ApplyingTheme from './pages/ApplyingTheme';
import Spacing from './pages/Spacing';
import SpacingSizes from './pages/SpacingSizes';
import Corners from './pages/Corners';
import Writing from './pages/Writing';
import Actions from './pages/Actions';
import AddSlot from './pages/AddSlot';
import PickList from './pages/PickList';
import PressHold from './pages/PressHold';
import { CopyFieldPattern, ExpandFromOrigin, FloatUpPattern, PopFromButton } from './pages/MotionPatterns';
import ChooseTheme from './pages/ChooseTheme';
import AccountPanel from './pages/AccountPanel';
import SignIn from './pages/SignIn';
import ShotList from './pages/ShotList';
import ReportsPage from './pages/ReportsPage';
import Loading from './pages/Loading';
import Typography from './pages/Typography';
import Proportion from './pages/Proportion';
import CardGrid from './pages/CardGrid';
import AnimatedType from './pages/AnimatedType';
import Motion from './pages/Motion';
import Brand from './pages/Brand';
import Icons from './pages/Icons';
import ThemeStudio from './pages/ThemeStudio';
import ColorContrast from './pages/ColorContrast';
import AccessibilityReport from './pages/AccessibilityReport';
import RespawnGuide from './pages/RespawnGuide';
import ReactGuide from './pages/ReactGuide';
import NativeGuide from './pages/NativeGuide';
import BundleSize from './pages/BundleSize';
// The Changelog carries every release's changes (changelog.json): loaded when it is opened, not with every page.
const Changelog = React.lazy(() => import('./pages/Changelog'));
import RespawnComponent from './pages/RespawnComponent';
import { getLang, scrollAtChange, t } from './i18n';
import Compatibility from './pages/Compatibility';
import Privacy from './pages/Privacy';
import AiAgents from './pages/AiAgents';
import ComponentsIndex from './pages/ComponentsIndex';
import ComponentPage, { IsolatedExample } from './pages/ComponentPage';
import ThemesOverview from './pages/ThemesOverview';
import ThemePage from './pages/ThemePage';

/**
 * Which page a route shows. Each theme and component page has its own key, so
 * moving between them builds a fresh page (no state or color transitions
 * carried over from the previous one). `anchor: false` marks a page with no
 * "On this page" column, so the layout centers it from its first frame.
 */
function resolve(route) {
  const [section, name, kind, index] = route;
  if (!section) return { page: <Home />, title: 'Overview', current: href(), anchor: false };
  // Guides that live under Themes. #/Guides/Applying a theme was the first address.
  if ((section === 'Themes' || section === 'Guides') && name === 'Applying a theme' && !kind) return { page: <ApplyingTheme />, title: 'Applying a Theme', current: href('Themes', name) };
  if (section === 'Themes' && name === 'Theme Studio' && !kind) return { page: <ThemeStudio />, title: name, current: href('Themes', name) };
  // #/Themes/Banner contrast was the page's first address (its banners section is still on it).
  if (section === 'Themes' && (name === 'Color contrast' || name === 'Banner contrast') && !kind) return { page: <ColorContrast />, title: 'Color Contrast', current: href('Themes', 'Color contrast'), anchor: false };
  if (section === 'Themes' && name === 'Accessibility report' && !kind) return { page: <AccessibilityReport />, title: 'Accessibility Report', current: href('Themes', name) };
  if (section === 'Patterns' && name === 'Writing' && !kind) return { page: <Writing />, title: name, current: href('Patterns', name) };
  if (section === 'Patterns' && name === 'Actions' && !kind) return { page: <Actions />, title: name, current: href('Patterns', name) };
  // Loading: the page skeleton, at once, at least 400 ms, a 300 ms fade (FieldRun's run page needs it).
  if (section === 'Patterns' && name === 'Loading' && !kind) return { page: <Loading />, title: name, current: href('Patterns', name) };
  if (section === 'Patterns' && name === 'Add slot' && !kind) return { page: <AddSlot />, title: 'Add Slot', current: href('Patterns', name) };
  if (section === 'Patterns' && name === 'Picking several from a list' && !kind) return { page: <PickList />, title: 'Picking Several from a List', current: href('Patterns', name) };
  if (section === 'Patterns' && name === 'Press and hold' && !kind) return { page: <PressHold />, title: 'Press and Hold', current: href('Patterns', name) };
  if (section === 'Patterns' && name === 'Copy field' && !kind) return { page: <CopyFieldPattern />, title: 'Copy Field', current: href('Patterns', name) };
  if (section === 'Patterns' && name === 'Expand from origin' && !kind) return { page: <ExpandFromOrigin />, title: 'Expand from Origin', current: href('Patterns', name) };
  if (section === 'Patterns' && name === 'Float up' && !kind) return { page: <FloatUpPattern />, title: 'Float Up', current: href('Patterns', name) };
  if (section === 'Patterns' && name === 'Grow from the button' && !kind) return { page: <PopFromButton />, title: 'Grow from the Button', current: href('Patterns', name) };
  if (section === 'Patterns' && name === 'Choose a theme' && !kind) return { page: <ChooseTheme />, title: 'Choose a Theme', current: href('Patterns', name) };
  if (section === 'Patterns' && name === 'Account panel' && !kind) return { page: <AccountPanel />, title: 'Account Panel', current: href('Patterns', name) };
  if (section === 'Patterns' && name === 'Sign in' && !kind) return { page: <SignIn />, title: 'Sign In', current: href('Patterns', name) };
  // Reports Page, and FieldRun's capture flows (#/Guides/Shot list works too).
  if (section === 'Patterns' && name === 'Reports page' && !kind) return { page: <ReportsPage />, title: 'Reports Page', current: href('Patterns', name) };
  if ((section === 'Patterns' || section === 'Guides') && name === 'Shot list' && !kind) return { page: <ShotList />, title: 'Shot List', current: href('Patterns', name) };
  if (section === 'Foundations' && name === 'Spacing' && !kind) return { page: <Spacing />, title: name, current: href('Foundations', name) };
  // Every part, measured, so spacing and sizes stay predictable.
  if (section === 'Foundations' && name === 'Spacing and sizes' && !kind) return { page: <SpacingSizes />, title: 'Spacing and Sizes', current: href('Foundations', name) };
  if (section === 'Foundations' && name === 'Corners' && !kind) return { page: <Corners />, title: name, current: href('Foundations', name) };
  if (section === 'Foundations' && name === 'Typography' && !kind) return { page: <Typography />, title: name, current: href('Foundations', name) };
  if (section === 'Foundations' && name === 'Proportion' && !kind) return { page: <Proportion />, title: name, current: href('Foundations', name) };
  if (section === 'Foundations' && name === 'Card grid' && !kind) return { page: <CardGrid />, title: 'Card Grid', current: href('Foundations', name) };
  if (section === 'Foundations' && name === 'Icons' && !kind) return { page: <Icons />, title: name, current: href('Foundations', name) };
  if (section === 'Foundations' && name === 'Brand' && !kind) return { page: <Brand />, title: name, current: href('Foundations', name) };
  // Every part that moves, drawn from src/styles/motion.json.
  if (section === 'Foundations' && name === 'Motion' && !kind) return { page: <Motion />, title: name, current: href('Foundations', name) };
  if (section === 'Foundations' && name === 'Animated type' && !kind) return { page: <AnimatedType />, title: 'Animated Type', current: href('Foundations', name) };
  if (section === 'Guides' && name === 'React' && !kind) return { page: <ReactGuide />, title: 'React', current: href('Guides', 'React') };
  if (section === 'Guides' && name === 'React Native' && !kind) return { page: <NativeGuide />, title: 'React Native', current: href('Guides', 'React Native') };
  // Bundle Size says how to ship NURVUS in pieces, and why. The old addresses of these two pages still open them.
  if (section === 'Guides' && (name === 'Bundle size' || name === 'Only what you import') && !kind) return { page: <BundleSize />, title: 'Bundle Size', current: href('Guides', 'Bundle size') };
  if (section === 'Guides' && (name === 'Compatibility' || name === 'Supported libraries') && !kind) return { page: <Compatibility />, title: 'Compatibility', current: href('Guides', 'Compatibility') };
  if (section === 'Guides' && name === 'AI agents' && !kind) return { page: <AiAgents />, title: 'AI Agents (MCP)', current: href('Guides', name) };
  // What the site counts about a visit: linked from the footer, not in the sidebar.
  if (section === 'Privacy' && !name) return { page: <Privacy />, title: 'Privacy', current: href('Privacy') };
  if (section === 'Changelog' && !name) return { page: <React.Suspense fallback={ null }><Changelog /></React.Suspense>, title: 'Changelog', current: href('Changelog') };
  // Respawn: the guide, then one page per component. #/Guides/Respawn was its first address.
  if ((section === 'Respawn' && !name) || (section === 'Guides' && name === 'Respawn' && !kind)) return { page: <RespawnGuide />, title: 'Respawn', current: href('Respawn') };
  if (section === 'Respawn' && name && !kind) {
    const component = components.find((c) => c.name === name);
    if (component) return { page: <RespawnComponent key={ `respawn-${name}` } component={ component } />, title: `${name} (Respawn)`, current: href('Respawn', name), framework: 'respawn' };
  }
  // Contributing (for people building the library). #/Guides/Add a component was its first address.
  if ((section === 'Contributing' || section === 'Guides') && name === 'Add a component' && !kind) {
    return { page: <AddComponent />, title: 'Add a Component', current: href('Contributing', name) };
  }
  if (section === 'Themes' && !name) return { page: <ThemesOverview />, title: 'Themes', current: href('Themes') };
  if (section === 'Themes' && name && !kind) {
    const theme = themes.find((t) => t.name === name);
    if (theme) return { page: <ThemePage key={ theme.id } id={ theme.id } />, title: theme.name, current: href('Themes', name) };
  }
  if (section === 'Components' && !name) return { page: <ComponentsIndex />, title: 'Components', current: href('Components'), anchor: false };
  // The charts have their own index and address: the Visualizations section.
  if (section === 'Visualizations' && !name) return { page: <ComponentsIndex section="Visualizations" />, title: 'Visualizations', current: href('Visualizations'), anchor: false };
  // A component's page is in its own section; a chart's first address (#/Components/ColumnChart) still opens it.
  if ((section === 'Components' || section === 'Visualizations') && name) {
    const component = components.find((c) => c.name === name && (c.category === section || section === 'Components'));
    if (component && !kind) return { page: <ComponentPage key={ component.name } component={ component } />, title: name, current: href(component.category, name), framework: 'react' };
    if (component && kind === 'example' && index !== undefined) return { isolated: <IsolatedExample component={ component } index={ Number(index) } />, title: `${name} example ${index}` };
  }
  return { page: <NotFound path={ route } />, title: 'Not Found', current: null, anchor: false };
}

const PHONE = '(max-width: 760px)';

/** True while the window is phone-width (the sidebar is a drawer). */
function usePhone() {
  const [phone, setPhone] = React.useState(() => window.matchMedia(PHONE).matches);
  React.useEffect(() => {
    const mq = window.matchMedia(PHONE);
    const onChange = () => setPhone(mq.matches);
    mq.addListener(onChange); // addListener: Safari < 14 has no addEventListener here
    return () => mq.removeListener(onChange);
  }, []);
  return phone;
}

export default function App() {
  const route = useRoute();
  const phone = usePhone();
  const [menuOpen, setMenuOpen] = React.useState(false);
  // Desktop: the sidebar can be collapsed so the page gets the full width.
  // The front page starts with it closed, docs pages with it shown: a landing
  // page reads better without one (those of shadcn/ui, Material UI and Animate
  // UI have no sidebar). Each keeps its
  // own state for the visit; arriving on the front page closes it again. Not
  // remembered between visits (index.html).
  // On a page change: arriving on the front page closes it, leaving the front
  // page for a docs page opens it, between docs pages it stays as it was. Worked
  // out during render (React's "state from the previous render" pattern), so
  // no frame is ever drawn with the old state. It slides only when the button
  // or ⌘B moves it, never on a page change (the page would re-wrap through it).
  const front = !route[0];
  const routeKey = route.join('/');
  const [nav, setNav] = React.useState({ key: routeKey, front, collapsed: front, slide: false });
  if (nav.key !== routeKey) {
    setNav({ key: routeKey, front, collapsed: front || (nav.front ? false : nav.collapsed), slide: false });
  }
  const { collapsed } = nav;
  const toggleNav = () => {
    if (phone) { setMenuOpen((open) => !open); return; }
    setNav((n) => ({ ...n, collapsed: !n.collapsed, slide: true }));
  };
  // ⌘B (Ctrl+B elsewhere) shows and hides the sidebar, as in VS Code; not
  // while typing (where it means bold). The Sidebar component does the rest:
  // Esc closes the phone drawer, and shut it is inert, with focus sent back
  // to the button.
  const mainRef = React.useRef(null);
  useScrollBoxes(mainRef);
  const toggleRef = React.useRef(toggleNav);
  toggleRef.current = toggleNav;
  React.useEffect(() => {
    const mac = /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent);
    const onKey = (event) => {
      const t = event.target;
      const typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
      if ((mac ? event.metaKey : event.ctrlKey) && !event.shiftKey && !event.altKey && event.key.toLowerCase() === 'b' && !typing) {
        event.preventDefault();
        toggleRef.current();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
  // What is typed in the header's search also filters the side menu (Sidebar.jsx): one field, two views of what it
  // found. On a phone the header has no search (it is at the drawer's top, over the menu), so nothing filters there.
  const [navQuery, setNavQuery] = React.useState('');
  const navShown = phone ? menuOpen : !collapsed;
  const { page, isolated, title, current, framework: pageFramework, anchor } = resolve(route);
  // The front page (Crown): the header goes see-through over it.
  const flow = current === href();
  // A component page in one framework makes it the reader's choice; the sidebar follows.
  const chosen = useFramework();
  const framework = pageFramework || chosen;
  React.useEffect(() => { if (pageFramework) setFramework(pageFramework); }, [pageFramework]);

  // A new page starts at its top; the first one after a reload, where the reader was
  // (scrollKeep.js). Before the frame is drawn (a layout effect): no frame of the old place.
  const firstPage = React.useRef(true);
  React.useLayoutEffect(() => {
    document.title = `${t(title)} · NURVUS UI`;
    if (firstPage.current) restoreScroll(); else window.scrollTo(0, 0);
    firstPage.current = false;
  }, [title]);

  // A change of language: the title in it, and the page kept where the reader was (everything is drawn again, below).
  const lang = getLang();
  const langWas = React.useRef(lang);
  React.useLayoutEffect(() => {
    if (langWas.current === lang) return undefined;
    langWas.current = lang;
    document.title = `${t(title)} · NURVUS UI`;
    const y = scrollAtChange();
    window.scrollTo(0, y);
    // Once more when the page has its full height again (its examples are drawn a frame later).
    const frame = requestAnimationFrame(() => window.scrollTo(0, y));
    return () => cancelAnimationFrame(frame);
  }, [lang]); // eslint-disable-line react-hooks/exhaustive-deps

  // "Open isolated": one example alone, no header or sidebar.
  if (isolated) return <main className="dx-isolated">{ isolated }</main>;

  // key: every part asks for its words as it is drawn (t), so a new language draws them all again.
  return (
    <React.Fragment key={ lang }>
      <Header navShown={ navShown } phone={ phone } onMenu={ toggleNav } flow={ flow } onQuery={ setNavQuery } />
      <div className="dx-layout">
        { /* The drawer always slides; on a desktop only when the button or ⌘B moves it, never on a page change. */ }
        <Sidebar current={ current } framework={ framework } open={ navShown } query={ phone ? '' : navQuery } animate={ phone || nav.slide } onClose={ () => setMenuOpen(false) } onNavigate={ () => setMenuOpen(false) } />
        <main className="dx-main" ref={ mainRef }>
          <div className="dx-main-grid" data-anchor={ anchor === false ? 'none' : undefined }>
            { page }
            <PageAnchor route={ title } />
          </div>
          <Footer />
        </main>
      </div>
    </React.Fragment>
  );
}
