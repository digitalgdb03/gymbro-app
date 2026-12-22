import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { ColorValue } from 'react-native';

/** Íconos de la app: SF Symbols en iOS, Material Symbols en Android y web. */
const ICONS = {
  add: { ios: 'plus', android: 'add', web: 'add' },
  remove: { ios: 'minus', android: 'remove', web: 'remove' },
  close: { ios: 'xmark', android: 'close', web: 'close' },
  check: { ios: 'checkmark', android: 'check', web: 'check' },
  chevronRight: { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' },
  chevronLeft: { ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' },
  chevronDown: { ios: 'chevron.down', android: 'expand_more', web: 'expand_more' },
  trash: { ios: 'trash', android: 'delete', web: 'delete' },
  edit: { ios: 'pencil', android: 'edit', web: 'edit' },
  timer: { ios: 'timer', android: 'timer', web: 'timer' },
  play: { ios: 'play.fill', android: 'play_arrow', web: 'play_arrow' },
  pause: { ios: 'pause.fill', android: 'pause', web: 'pause' },
  reset: { ios: 'arrow.counterclockwise', android: 'restart_alt', web: 'restart_alt' },
  up: { ios: 'arrow.up', android: 'arrow_upward', web: 'arrow_upward' },
  down: { ios: 'arrow.down', android: 'arrow_downward', web: 'arrow_downward' },
  search: { ios: 'magnifyingglass', android: 'search', web: 'search' },
  note: { ios: 'note.text', android: 'sticky_note_2', web: 'sticky_note_2' },
  trendingUp: { ios: 'chart.line.uptrend.xyaxis', android: 'trending_up', web: 'trending_up' },
  upload: { ios: 'square.and.arrow.up', android: 'upload', web: 'upload' },
  download: { ios: 'square.and.arrow.down', android: 'download', web: 'download' },
  calendar: { ios: 'calendar', android: 'calendar_today', web: 'calendar_today' },
  dumbbell: { ios: 'dumbbell', android: 'fitness_center', web: 'fitness_center' },
  merge: { ios: 'arrow.triangle.merge', android: 'call_merge', web: 'call_merge' },
  archive: { ios: 'archivebox', android: 'archive', web: 'archive' },
  trophy: { ios: 'trophy', android: 'emoji_events', web: 'emoji_events' },
  info: { ios: 'info.circle', android: 'info', web: 'info' },
} satisfies Record<string, SymbolViewProps['name']>;

export type IconName = keyof typeof ICONS;

type Props = { name: IconName; color: ColorValue; size?: number };

export function Icon({ name, color, size = 20 }: Props) {
  return <SymbolView name={ICONS[name]} tintColor={color} size={size} />;
}
