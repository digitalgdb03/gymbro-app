import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Animated, PanResponder, Platform, StyleSheet, View } from 'react-native';

type Props<T> = {
  items: T[];
  keyOf: (item: T) => string | number;
  renderItem: (item: T, index: number) => ReactNode;
  /** Página visible. Es la única fuente de verdad: flechas, select y gesto la cambian. */
  index: number;
  onIndexChange: (index: number) => void;
};

const SWIPE_DISTANCE = 0.2; // fracción del ancho para pasar de página
const SWIPE_VELOCITY = 0.4;
const useNativeDriver = Platform.OS !== 'web';

/**
 * Zona deslizable: una página a la vez. Se mueve arrastrando (dedo o mouse) o
 * cambiando `index`. No usa scroll del navegador, así no "pelea" con las flechas.
 * Solo dibuja la página visible y sus vecinas.
 */
export function Carousel<T>({ items, keyOf, renderItem, index, onIndexChange }: Props<T>) {
  const [width, setWidth] = useState(0);
  const translate = useRef(new Animated.Value(0)).current;
  const state = useRef({ index, width, count: items.length });
  state.current = { index, width, count: items.length };

  // Al cambiar la página o el ancho, se anima a su posición.
  useEffect(() => {
    if (!width) return;
    Animated.spring(translate, {
      toValue: -index * width,
      useNativeDriver,
      speed: 18,
      bounciness: 4,
    }).start();
  }, [index, width, translate]);

  const responder = useMemo(
    () =>
      PanResponder.create({
        // Solo toma el gesto si es claramente horizontal (el scroll vertical sigue funcionando).
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
        onPanResponderTerminationRequest: () => false,
        onPanResponderMove: (_, g) => {
          const { index: i, width: w, count } = state.current;
          const atEdge = (i === 0 && g.dx > 0) || (i === count - 1 && g.dx < 0);
          translate.setValue(-i * w + (atEdge ? g.dx * 0.3 : g.dx));
        },
        onPanResponderRelease: (_, g) => {
          const { index: i, width: w, count } = state.current;
          let next = i;
          if (g.dx < -w * SWIPE_DISTANCE || g.vx < -SWIPE_VELOCITY) next = i + 1;
          else if (g.dx > w * SWIPE_DISTANCE || g.vx > SWIPE_VELOCITY) next = i - 1;
          next = Math.min(count - 1, Math.max(0, next));
          if (next !== i) onIndexChange(next);
          else Animated.spring(translate, { toValue: -i * w, useNativeDriver, speed: 18, bounciness: 4 }).start();
        },
        onPanResponderTerminate: () => {
          const { index: i, width: w } = state.current;
          Animated.spring(translate, { toValue: -i * w, useNativeDriver }).start();
        },
      }),
    [translate, onIndexChange],
  );

  return (
    <View style={styles.viewport} onLayout={(e) => setWidth(e.nativeEvent.layout.width)} {...responder.panHandlers}>
      {width > 0 ? (
        <Animated.View
          style={[styles.track, { width: width * items.length, transform: [{ translateX: translate }] }]}>
          {items.map((item, i) => (
            <View key={keyOf(item)} style={{ width }}>
              {Math.abs(i - index) <= 1 ? renderItem(item, i) : null}
            </View>
          ))}
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  viewport: { overflow: 'hidden' },
  track: { flexDirection: 'row', alignItems: 'flex-start' },
});
