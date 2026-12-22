import { useState } from 'react';
import { View } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';

import { formatDate } from '@/lib/dates';
import { formatNumber } from '@/lib/progression';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  points: { date: string; value: number }[];
  /** Versión pequeña: sin números en los puntos ni fechas. */
  compact?: boolean;
  /** Texto de cada punto (por defecto el número con coma decimal). */
  formatValue?: (value: number) => string;
  /** Valor que siempre debe quedar visible en el eje (por ejemplo 100 % = inicio). */
  reference?: number;
  /** Ajusta todos los puntos al ancho, sin scroll propio (para usarla dentro de un slider). */
  fit?: boolean;
};

const Y_AXIS_WIDTH = 34;
const MIN_SPACING = 46;

/** Gráfica de línea en el tiempo con los colores del tema. */
export function TrendChart({ points, compact, formatValue = formatNumber, reference, fit }: Props) {
  const theme = useTheme();
  const [width, setWidth] = useState(0);

  const values = points.map((p) => p.value).concat(reference !== undefined ? [reference] : []);
  const max = Math.max(...values);
  const min = Math.min(...values);
  // El eje empieza un poco por debajo del mínimo para que se note el cambio.
  const offset = Math.max(0, Math.floor((min - (max - min) * 0.3 - 1) / 5) * 5);
  const plotWidth = Math.max(0, width - Y_AXIS_WIDTH - 24);
  const minSpacing = compact || fit ? 8 : MIN_SPACING;
  const edge = compact ? 6 : 14;
  const usable = plotWidth - (fit ? edge * 2 : 0);
  const spacing = points.length > 1 ? Math.max(minSpacing, usable / (points.length - 1)) : minSpacing;
  const height = compact ? 90 : 190;
  // Si los puntos quedan muy juntos, se muestra solo una de cada N fechas/valores.
  const every = fit ? Math.max(1, Math.ceil(44 / spacing)) : 1;

  const data = points.map((p, i) => {
    const show = !compact && (i % every === 0 || i === points.length - 1);
    return {
      value: p.value,
      label: show ? formatDate(p.date, false) : undefined,
      dataPointText: show ? formatValue(p.value) : undefined,
    };
  });

  return (
    <View style={{ minHeight: height + (compact ? 16 : 40) }} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {width > 0 ? (
        <LineChart
          data={data}
          width={plotWidth}
          height={height}
          spacing={spacing}
          initialSpacing={edge}
          endSpacing={edge}
          yAxisOffset={offset}
          maxValue={Math.max(5, max - offset + Math.max(2, (max - min) * 0.15))}
          noOfSections={compact ? 2 : 4}
          yAxisLabelWidth={Y_AXIS_WIDTH}
          color={theme.primary}
          thickness={compact ? 2 : 3}
          dataPointsColor={theme.primary}
          dataPointsRadius={compact ? 2.5 : 4}
          textColor={theme.text}
          textFontSize={11}
          textShiftY={-8}
          areaChart
          startFillColor={theme.primary}
          endFillColor={theme.primary}
          startOpacity={0.3}
          endOpacity={0.02}
          rulesColor={theme.border}
          rulesType="solid"
          yAxisColor={theme.border}
          xAxisColor={theme.border}
          yAxisTextStyle={{ color: theme.textMuted, fontSize: 10 }}
          xAxisLabelTextStyle={{ color: theme.textMuted, fontSize: 10, width: 44 }}
          disableScroll={compact || fit}
          scrollToEnd={!compact && !fit}
        />
      ) : null}
    </View>
  );
}
