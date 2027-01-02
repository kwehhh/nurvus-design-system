// @nurvus/ui/respawn: the NURVUS components as plain DOM, for Respawn and any
// page without React. Each component is a function that takes the same props
// as the React one and returns a real element with the same markup, so the
// same CSS and themes style it:
//
//   import { Button, setTheme } from '@nurvus/ui/respawn';
//   document.body.append(Button({ children: 'Save', onClick: () => save() }));
//
// Every element has update(changes): it rebuilds the element with the changes,
// swaps it into the page and returns it (see ./update.ts).
//
// Core CSS: the primitives, the type roles and the default theme (Apollo
// White), then every component's styles, injected once, in the same order as
// the React entry (src/index.ts). Other themes are opt-in files:
//   import '@nurvus/ui/themes/tokyo-neon.css';   (or themes/all.css)
import '../styles/theme.scss';

export {
  themes, DEFAULT_THEME, THEME_STORAGE_KEY, THEME_CHANGE_EVENT,
  getTheme, currentTheme, setTheme, initTheme, followsSystem, SYSTEM_THEMES,
} from '../theme';
export type { SetThemeOptions } from '../theme';
export { roles as themeRoles } from '../themes';
export type { Theme, ThemeRole, ThemeRoleInfo } from '../themes';

// Building blocks: Respawn-style element building, and the update() contract.
export { spawn } from './spawn';
export type { Child, ElementProps, Events, Listener, SpawnProps, Style } from './spawn';
export type { NurvusElement } from './update';

// Components, and the types of their props (same order as src/index.ts, so the CSS lands in the same order).
export { default as Button } from './Button';
export type { ButtonProps, ButtonShape, ButtonSize, ButtonTone, ButtonType } from './Button';
// Press and hold on an app's own element (Patterns › Press and Hold): Button's onHold and a Menu row's are this helper.
export { watchHold } from './hold';
export { HOLD_TIME } from '../hold';
export type { HoldOptions } from '../hold';
export { default as ButtonGroup } from './ButtonGroup';
export type { ButtonGroupProps } from './ButtonGroup';
export { default as Badge } from './Badge';
export type { BadgeProps, BadgeTone } from './Badge';
export { default as Link } from './Link';
export type { LinkProps } from './Link';
export { default as LinkButton } from './LinkButton';
export type { LinkButtonProps } from './LinkButton';
export { default as Progress } from './Progress';
export type { ProgressProps, ProgressSize, ProgressFill, ProgressStatus } from './Progress';
export { default as Layout } from './Layout';
export type { LayoutProps, Spacing, LegacySpacing } from './Layout';
export { default as Icon } from './Icon';
export type { IconProps, IconElement } from './Icon';
export { ICONS, ICON_NAMES, ICON_WEIGHTS, iconWeight } from '../icons';
export type { IconName, IconNode } from '../icons';
export { CAP_HEIGHT, ICON_BESIDE_WORDS, ICON_DEFAULT_SIZE, iconBesideWords } from '../iconSize';
export { default as Stack } from './Stack';
export type { StackProps, StackDirection } from './Stack';
export { default as Grid } from './Grid';
export type { GridProps, GridColumns, GridWeights } from './Grid';
export { BREAKPOINTS, isAtLeast } from '../breakpoints';
export type { Breakpoint, Responsive } from '../breakpoints';
export { default as Loader } from './Loader';
export type { LoaderProps } from './Loader';
export { default as Anchor } from './Anchor';
export type { AnchorProps, AnchorItem } from './Anchor';
export { default as Dropdown } from './Dropdown';
export type { DropdownProps } from './Dropdown';
export { default as Kbd } from './Kbd';
export type { KbdProps } from './Kbd';
export { default as ImageViewer } from './ImageViewer';
export type { ImageViewerProps, ImageViewerImage, ImageViewerAction, ImageViewerKey, ImageViewerClickZoom, ImageViewerPress, ImageViewerView, ImageViewerGuides } from './ImageViewer';
export { blankPicture, picturePoint, fitPicture, zoomAt, clampView, stepZoom, zoomLimits, clickZoomTo, wheelScale, pictureScaleOf, zoomPercentText, MIN_ZOOM, MAX_ZOOM, ZOOM_STEPS, pinchOf, pinchView, pictureViewOf, zoomSliderRange, zoomSliderAt, zoomOfSlider, percentOf, parseZoomPercent, zoomReadoutText, realScaleOf } from '../imageViewer';
export type { ImageView, ZoomLimits, Pinch, PictureView, ZoomSliderRange } from '../imageViewer';
export type { ViewerOpenFrom as ImageViewerOpenFrom } from '../imageViewerOpen';
export { default as ImageFallback } from './ImageFallback';
export type { ImageFallbackProps, ImageFallbackSize } from './ImageFallback';
export { default as Island } from './Island';
export type { IslandProps } from './Island';
export { default as Tooltip } from './Tooltip';
export type { TooltipProps } from './Tooltip';
export { default as NavToggle } from './NavToggle';
export type { NavToggleProps, NavToggleMorph } from './NavToggle';
export { default as ThemeToggle } from './ThemeToggle';
export type { ThemeToggleProps } from './ThemeToggle';
export { modKey } from '../tooltip';
export { default as Menu } from './Menu';
export type { MenuProps, MenuListProps, MenuTreeProps, MenuTreeItem, MenuItem, MenuSection, MenuKind, MenuSize } from './Menu';
export { default as Select } from './Select';
export type { SelectProps, SelectOption, SelectOptionState } from './Select';
export { default as FullPageModal } from './FullPageModal';
export type { FullPageModalProps } from './FullPageModal';
export { default as HistoryList } from './HistoryList';
export type { HistoryListProps, HistoryStep } from './HistoryList';
export { default as Panel } from './Panel';
export type { PanelProps, PanelPadding, PanelTitleLevel, PanelTitleSize } from './Panel';
export { default as Table } from './Table';
export type { TableProps, TableColumn, TableRow, TableSort } from './Table';
export { default as Tag } from './Tag';
export type { TagProps, TagSize, TagTone, TagVariant } from './Tag';
export { default as Text } from './Text';
export type { TextProps, TextVariant, TextTone, TextWeight } from './Text';
export { default as Title } from './Title';
export type { TitleProps, TitleLevel, TitleType } from './Title';
export { default as TextField } from './TextField';
export type { TextFieldProps, TextFieldSize, TextFieldShape, TextFieldVariant, TextFieldAction } from './TextField';
export { default as Checkbox } from './Checkbox';
export type { CheckboxProps, CheckboxSize } from './Checkbox';
export { default as Switch } from './Switch';
export type { SwitchProps } from './Switch';
export { default as Callout } from './Callout';
export type { CalloutProps } from './Callout';
export { default as Timeline } from './Timeline';
export type { TimelineProps, TimelineEntry } from './Timeline';
export { default as Avatar } from './Avatar';
export type { AvatarProps, AvatarSize } from './Avatar';
export { default as EmptyState } from './EmptyState';
export type { EmptyStateProps } from './EmptyState';
export { default as Sidebar } from './Sidebar';
export type { SidebarProps } from './Sidebar';
export { default as Divider } from './Divider';
export type { DividerProps } from './Divider';
export { default as Skeleton } from './Skeleton';
export type { SkeletonProps, SkeletonKind, SkeletonLook } from './Skeleton';
export { default as SummaryRow } from './SummaryRow';
export type { SummaryRowProps } from './SummaryRow';
export { addRecentColor, colorSwatchHex, COLOR_SWATCH_RECENT } from '../colorSwatch';
export { expandFrom, showOrigin, EXPAND_MS, SHRINK_MS } from '../expandFrom';
export type { ExpandAnchor, ExpandOrigin, ExpandOptions, ExpandFlight } from '../expandFrom';
export { WINDOW_SWAP } from '../windowSwap';
export type { SwapMotion, SwapFrom } from '../windowSwap';
export { default as CopyField } from './CopyField';
export type { CopyFieldProps } from './CopyField';
export { copyText, COPIED_MS } from '../copyField';
export { cardGridColumns, cardGridPlaces, cardGridRange, cardGridGoldenMax, CARD_GRID, GOLDEN_RATIO } from '../cardGrid';
export type { CardGridOptions, CardGridColumns, CardPlace } from '../cardGrid';
export { PHONE, isPhone, phoneSpace, pageFrame } from '../phone';
export { PICK_LIST, pickListOrder, pickListShown } from '../pickList';
export { pickListStops, pickListKey } from '../pickListKeys';
export { CARD_STRIP, cardStripStep, cardStripMove, cardStripStops, cardStripControl, cardStripPinned, cardStripPage, cardStripPad } from '../cardStrip';
export { NODE_MAP, NODE_MAP_MOTION, nodeMapFitPads, nodeMapLinked, nodeMapCanLink, nodeMapMiddle, nodeMapLoose, nodeMapLinkMarch, nodeMapBoxTouches, nodeMapTitleBox, nodeMapPullIn, nodeMapLinkLong, nodeMapLinkChanges, nodeMapLinkSaid, nodeMapLinkKeys, nodeMapHints, nodeMapCardIn, nodeMapGrow, nodeMapLayout, nodeMapSettle, nodeMapDegrees, nodeMapIsland, nodeMapNeighbours, nodeMapDepth, nodeMapWhere } from '../nodeMap';
export type { NodeMapLayout, NodeMapLayoutOptions } from '../nodeMap';
export { floatUp, floatUpStep, FLOAT_UP } from '../floatUp';
export type { FloatUpOptions } from '../floatUp';
export { default as RollingNumber } from './RollingNumber';
export type { RollingNumberProps } from './RollingNumber';
export { default as TransferCard } from './TransferCard';
export type { TransferCardProps, TransferCardKind, TransferCardStatus, TransferCardBarMotion } from './TransferCard';
export { TRANSFER_STALL_MS, transferStalled } from '../transfer';
export { default as UploadCard } from './UploadCard';
export type { UploadCardProps } from './UploadCard';
export { default as DownloadCard } from './DownloadCard';
export type { DownloadCardProps } from './DownloadCard';
export { default as DropZone } from './DropZone';
export type { DropZoneProps } from './DropZone';
export { default as OptionCard } from './OptionCard';
export type { OptionCardProps } from './OptionCard';
export { default as DateField } from './DateField';
export type { DateFieldProps } from './DateField';
export { default as TimeField } from './TimeField';
export type { TimeFieldProps } from './TimeField';
export { default as Calendar } from './Calendar';
export type { CalendarProps, CalendarMark, CalendarLegend } from './Calendar';
export { default as Heatmap } from './Heatmap';
export type { HeatmapProps, HeatmapMark, HeatmapLegend } from './Heatmap';
export { default as ColumnChart } from './ColumnChart';
export type { ColumnChartProps, ColumnChartDatum, ColumnChartKeyForm } from './ColumnChart';
export { default as BarList } from './BarList';
export type { BarListProps, BarListDatum, BarListSort } from './BarList';
export { default as ThemeSwatch } from './ThemeSwatch';
export type { ThemeSwatchProps, ThemeSwatchSize } from './ThemeSwatch';
export { default as ColorSwatch } from './ColorSwatch';
export type { ColorSwatchProps, ColorSwatchOption } from './ColorSwatch';
export { default as CardStrip } from './CardStrip';
export type { CardStripProps, CardStripItem, CardStripAction } from './CardStrip';
export { default as NodeMap } from './NodeMap';
export type { NodeMapProps, NodeMapNode, NodeMapLink, NodeMapPlace, NodeMapPlaces, NodeMapNodeStyle, NodeMapDotSizes, NodeMapBallDots, NodeMapUnravelTiming, NodeMapOpening, NodeMapRect, NodeMapMotionName, NodeMapHint } from './NodeMap';
export { default as StatTile } from './StatTile';
export type { StatTileProps, StatTileUpIs, StatTileVariant } from './StatTile';
export { default as LineChart } from './LineChart';
export type { LineChartProps, LineChartDatum, LineChartKeyForm, LineChartRow, LineChartSeries } from './LineChart';
export { default as SunburstChart } from './SunburstChart';
export type { SunburstChartProps, SunburstChartDatum, SunburstChartSort } from './SunburstChart';
export { default as WorldMap } from './WorldMap';
export type { WorldMapProps, WorldMapDatum, WorldMapShapes, WorldMapShape } from './WorldMap';
export { worldMap } from '../worldMapShapes';
export { default as RadarChart } from './RadarChart';
export type { RadarChartProps, RadarChartDatum, RadarChartHighlight } from './RadarChart';
export { default as PageHeader } from './PageHeader';
export type { PageHeaderProps, PageHeaderLevel, PageHeaderDescriptionSize } from './PageHeader';
export { default as SegmentedControl } from './SegmentedControl';
export type { SegmentedControlProps, SegmentedControlOption, SegmentedControlSize } from './SegmentedControl';
export { default as Slider } from './Slider';
export type { SliderProps, SliderSize, SliderLabelPlacement, SliderMark } from './Slider';
export { default as ToastHost, toast, TOAST_MS, TOAST_MS_PER_WORD, TOAST_ACTION_MS, TOAST_CAP, toastMsFor } from './ToastHost';
export type { ToastHostProps, ToastPlacement, ToastTone, ToastAction, ToastOptions } from './ToastHost';
export { default as Sheet } from './Sheet';
export type { SheetProps } from './Sheet';
export { default as Modal } from './Modal';
export type { ModalProps } from './Modal';
export { default as LanguageSwitcher } from './LanguageSwitcher';
export type { LanguageSwitcherProps, LanguageSwitcherLanguage } from './LanguageSwitcher';
