import { useState } from 'react';
import { Pressable, Text as RNText, View, useWindowDimensions, type StyleProp, type TextStyle, type ViewProps, type ViewStyle } from 'react-native';
import Svg, { Circle, Line, Polygon } from 'react-native-svg';
import Wings from './Wings';
import {
  RADAR_CHART, radarChartAt, radarChartFrame, radarChartModel, radarChartPolygon, type RadarChartDatum, type RadarChartHighlight,
} from './shared/radarChart';
import { corner, face, typeStyle, useNurvusFonts, useNurvusTheme } from './theme';
import { byKeys } from './byKeys';

export type { RadarChartDatum, RadarChartHighlight };

export interface RadarChartProps extends Omit<ViewProps, 'children'> {
  /** The axes, clockwise from the top: a `label` and a `value` each (0 to `max`). Three or more make a shape. */
  data: RadarChartDatum[];
  /** What the chart shows, in a few words ("Skills"): it names the chart for a screen reader, which hears every point after it. */
  label: string;
  /** The value the outer ring stands for: a value past it is drawn on the ring, its number still its own. 100 if you leave it out. */
  max?: number;
  /** How many rings, evenly apart, the outer one included. 4 if you leave it out: a quarter, a half, three quarters, the whole. */
  rings?: number;
  /** 'max' (the default): the highest point stands out, its dot bigger in the warning colour and its label bold with a star. 'none': no point does. */
  highlight?: RadarChartHighlight;
  /** The number, written your way, in the table: (n) => `${n}%`. The number in the phone's language if you leave it out. */
  format?: (value: number) => string;
  /** The number in words, for a screen reader: (n) => `${n} out of 100`. What `format` writes if you leave it out. */
  valueLabel?: (value: number) => string;
  /** How wide the chart grows, in points (it shrinks to fit a narrower column). 480 if you leave it out. */
  size?: number;
  /**
   * Every number in a table under the chart, folded away behind these words ("Show as a table" if you give true or
   * leave it out). false leaves the table out: then give the numbers on the screen some other way.
   */
  table?: boolean | string;
  /** The table's first column heading. "Name" if you leave it out. */
  keyName?: string;
  /** The table's second column heading. "Value" if you leave it out. */
  valueName?: string;
  /** What the chart says when there are no axes. "Nothing to show" if you leave it out. */
  emptyLabel?: string;
  /**
   * What a screen reader hears after the highest point's value, punctuation and all: ", the highest" if you leave it
   * out. In the app's language: '（最高）' in Japanese, ', en yüksek' in Turkish.
   */
  highestLabel?: string;
  /** The language of the numbers. The phone's if you leave it out. */
  locale?: string;
  /** React Native styles for the whole, after NURVUS's. */
  style?: StyleProp<ViewStyle>;
}

// RadarChart.scss, drawn here with the same numbers (src/radarChart.ts, copied as it is: RADAR_CHART): the chart as wide
// as its column up to `size`; the plot's square in the middle, as big as the labels beside it let it be (the same sum as
// the web's, radarChartFrame, from the caption's size), the rest of the width beside it for them, a caption line above
// and below (and on a small chart the slanted labels moved out, clear of the one level with the middle, the top and
// bottom ones past them, the frame taller by as much); the rings and the axes 1 wide in the text colour at 12% and
// 16%, the shape's line 2.5 in chart-1, round at its joins, over chart-area at 28%; dots 7 across in the text colour,
// the highest 12 in warning with an 8 glow; the labels the caption size in muted text (the highest bold, warning, with
// a star), each pinned at 118% of its axis and running away from the middle, wrapping within its room. The table: a
// toggle in muted caption type with a chevron, 8 under the chart; its rows under a header row on the surface, in a
// 12-round frame with hairlines.
const RADIUS = 12;

/**
 * Several scores of one thing, each on its own axis out from the middle, joined
 * into a shape (johnyagiz.dev's skills radar). The highest point stands out, never
 * by colour alone. A screen reader hears the chart as one image named by `label`
 * with every point and its value; "Show as a table" lists every number.
 */
export default function RadarChart({
  data,
  label,
  max = 100,
  rings = 4,
  highlight = 'max',
  format,
  valueLabel,
  size = 480,
  table = true,
  keyName = 'Name',
  valueName = 'Value',
  emptyLabel = 'Nothing to show',
  highestLabel = ', the highest',
  locale,
  style,
  ...restProps
}: RadarChartProps) {
  const { colors, look: themeLook } = useNurvusTheme();
  const fonts = useNurvusFonts();
  const window = useWindowDimensions();
  const caption = typeStyle('caption', window.width, fonts);
  const line = typeof caption.lineHeight === 'number' ? caption.lineHeight : 20;
  // The column's width, from its layout: nothing is drawn until it is known (one frame).
  const [column, setColumn] = useState(0);
  const [open, setOpen] = useState(false);
  const model = radarChartModel({ data, lang: locale, max, rings, highlight, format, valueLabel, highestLabel });
  const em = typeof caption.fontSize === 'number' ? caption.fontSize : 14;
  const frame = radarChartFrame(Math.min(column, size), line, model.points, em);
  const half = frame.plot / 2;
  const radius = half / RADAR_CHART.reach;
  const n = model.points.length;
  const muted: TextStyle = { ...caption, color: colors['text-muted'] };

  const labelBox = (p: (typeof model.points)[number], i: number): ViewStyle => {
    const x = frame.side + radarChartAt(p.labelX, frame.plot);
    // A slanted label moves out by its own (frame.out), clear of the one level with the middle; the label straight
    // above (below) the middle by the frame's push, clear of the slanted ones.
    const move = p.align !== 'middle' ? frame.out[i] : p.place === 'above' ? frame.pushTop : p.place === 'below' ? frame.pushBottom : 0;
    const push = p.place === 'above' ? -move : p.place === 'below' ? move : 0;
    const y = frame.top + radarChartAt(p.labelY, frame.plot) + push;
    const across: ViewStyle = p.align === 'start' ? { left: x, width: frame.width - x, alignItems: 'flex-start' }
      : p.align === 'end' ? { left: 0, width: x, alignItems: 'flex-end' }
        : { left: 0, width: frame.width, alignItems: 'center' };
    const down: ViewStyle = p.place === 'above' ? { top: y - line * 3, height: line * 3, justifyContent: 'flex-end' }
      : p.place === 'below' ? { top: y, height: line * 3, justifyContent: 'flex-start' }
        : { top: y - line * 1.5, height: line * 3, justifyContent: 'center' };
    return { position: 'absolute', ...across, ...down };
  };

  if (!n) {
    return (
      <View style={ [{ alignSelf: 'stretch', paddingVertical: 24 }, style] } { ...restProps }>
        <RNText style={ [muted, { textAlign: 'center' }] }>{ emptyLabel }</RNText>
      </View>
    );
  }

  return (
    <View style={ [{ alignSelf: 'stretch' }, style] } { ...restProps } onLayout={ (e) => { setColumn(e.nativeEvent.layout.width); restProps.onLayout?.(e); } }>
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={ `${label}: ${model.points.map((p) => p.say).join('; ')}` }
        style={ { width: frame.width, height: column ? frame.height : 0 } }
      >
        { column ? (
          <>
            <View style={ { position: 'absolute', left: frame.side, top: frame.top, width: frame.plot, height: frame.plot } }>
              <Svg width={ frame.plot } height={ frame.plot }>
                { model.rings.map((r) => (n > 2 ? (
                  <Polygon
                    key={ r }
                    points={ radarChartPolygon(model.points.map((p) => ({ x: p.axisX * r, y: p.axisY * r })), radius, half) }
                    fill="none"
                    stroke={ colors.text }
                    strokeOpacity={ RADAR_CHART.ringOpacity }
                    strokeWidth={ 1 }
                  />
                ) : (
                  <Circle key={ r } cx={ half } cy={ half } r={ r * radius } fill="none" stroke={ colors.text } strokeOpacity={ RADAR_CHART.ringOpacity } strokeWidth={ 1 } />
                ))) }
                { model.points.map((p, i) => (
                  // eslint-disable-next-line react/no-array-index-key
                  <Line key={ `${p.key}-${i}` } x1={ half } y1={ half } x2={ half + p.axisX * radius } y2={ half + p.axisY * radius } stroke={ colors.text } strokeOpacity={ RADAR_CHART.axisOpacity } strokeWidth={ 1 } />
                )) }
                <Polygon
                  points={ radarChartPolygon(model.points, radius, half) }
                  fill={ colors['chart-area'] }
                  fillOpacity={ RADAR_CHART.fillOpacity }
                  stroke={ colors['chart-1'] }
                  strokeWidth={ RADAR_CHART.stroke }
                  strokeLinejoin="round"
                />
              </Svg>
              { model.points.map((p, i) => {
                const d = p.peak ? RADAR_CHART.peak : RADAR_CHART.dot;
                return (
                  <View
                    // eslint-disable-next-line react/no-array-index-key
                    key={ `${p.key}-${i}` }
                    style={ {
                      position: 'absolute',
                      left: radarChartAt(p.x, frame.plot) - d / 2,
                      top: radarChartAt(p.y, frame.plot) - d / 2,
                      width: d,
                      height: d,
                      borderRadius: d / 2,
                      backgroundColor: p.peak ? colors.warning : colors.text,
                      boxShadow: p.peak ? `0 0 ${RADAR_CHART.glow}px ${colors.warning}` : undefined,
                    } }
                  />
                );
              }) }
            </View>
            { model.points.map((p, i) => (
              // eslint-disable-next-line react/no-array-index-key
              <View key={ `${p.key}-${i}` } pointerEvents="none" style={ labelBox(p, i) }>
                <RNText
                  style={ [
                    p.peak ? { ...caption, ...face('sans', '600', fonts), color: colors.warning } : muted,
                    { maxWidth: '100%', textAlign: p.align === 'start' ? 'left' : p.align === 'end' ? 'right' : 'center' },
                  ] }
                >
                  { p.peak ? `${p.label} \u2605` : p.label }
                </RNText>
              </View>
            )) }
          </>
        ) : null }
      </View>
      { table !== false ? (
        <View style={ { marginTop: 8, alignItems: 'flex-start' } }>
          <Pressable
            role="button"
            aria-expanded={ open }
            onPress={ () => setOpen((was) => !was) }
            style={ (state) => {
              const { focused } = state as typeof state & { focused?: boolean };
              return [{ flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 24, borderRadius: corner(4, themeLook) }, byKeys(focused) ? { outlineColor: colors.accent, outlineStyle: 'solid', outlineWidth: 2, outlineOffset: 2 } as ViewStyle : null];
            } }
          >
            { (state) => {
              const { hovered } = state as typeof state & { hovered?: boolean };
              const tone = hovered || state.pressed ? colors.text : colors['text-muted'];
              return (
                <>
                  <View style={ { width: 12, alignItems: 'center' } }><Wings open={ open } color={ tone } /></View>
                  <RNText style={ [caption, { color: tone }] }>{ typeof table === 'string' ? table : 'Show as a table' }</RNText>
                </>
              );
            } }
          </Pressable>
          { open ? (
            <View style={ { alignSelf: 'stretch', marginTop: 8, borderWidth: 1, borderColor: colors.border, borderRadius: corner(RADIUS, themeLook), overflow: 'hidden' } }>
              <View style={ { flexDirection: 'row', gap: 12, paddingVertical: 8, paddingHorizontal: 12, backgroundColor: colors.surface } }>
                <RNText style={ [caption, face('sans', '600', fonts), { flex: 1, color: colors.text }] }>{ keyName }</RNText>
                <RNText style={ [caption, face('sans', '600', fonts), { color: colors.text, textAlign: 'right' }] }>{ valueName }</RNText>
              </View>
              { model.points.map((p, i) => (
                <View
                  // eslint-disable-next-line react/no-array-index-key
                  key={ `${p.key}-${i}` }
                  accessible
                  accessibilityLabel={ `${p.label}${p.peak ? highestLabel : ''}: ${p.text}` }
                  style={ { flexDirection: 'row', gap: 12, paddingVertical: 8, paddingHorizontal: 12, borderTopWidth: 1, borderTopColor: colors.border } }
                >
                  <RNText style={ [caption, p.peak ? face('sans', '600', fonts) : null, { flex: 1, color: colors.text }] }>{ p.peak ? `${p.label} \u2605` : p.label }</RNText>
                  <RNText style={ [caption, { color: colors.text, textAlign: 'right', fontVariant: ['tabular-nums'] }] }>{ p.text }</RNText>
                </View>
              )) }
            </View>
          ) : null }
        </View>
      ) : null }
    </View>
  );
}
