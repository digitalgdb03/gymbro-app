import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { ColorValue } from 'react-native';

type Props = {
  name: SymbolViewProps['name'];
  color: ColorValue;
};

/** Ícono de la barra de pestañas (SF Symbols en iOS, Material Symbols en Android). */
export function TabIcon({ name, color }: Props) {
  return <SymbolView name={name} tintColor={color} size={26} />;
}
