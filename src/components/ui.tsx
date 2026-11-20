import { type ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextProps,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { C, F, type Weight } from '@/lib/theme';

export function Txt({
  w = 'r',
  size = 15,
  color = C.ink,
  style,
  ...p
}: TextProps & { w?: Weight; size?: number; color?: string }) {
  return <Text {...p} style={[{ fontFamily: F[w], fontSize: size, color }, style]} />;
}

/** Sekme ekranları için kaydırılabilir sayfa. */
export function Screen({ children, bottom = 36 }: { children: ReactNode; bottom?: number }) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: C.bg }}
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 22, paddingBottom: bottom }}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  );
}

export function Title({ children }: { children: ReactNode }) {
  return (
    <Txt w="s" size={32} style={{ letterSpacing: -0.8 }}>
      {children}
    </Txt>
  );
}

export function Card({ style, children }: { style?: StyleProp<ViewStyle>; children: ReactNode }) {
  return <View style={[{ backgroundColor: C.card, borderRadius: 22 }, style]}>{children}</View>;
}

export function SectionLabel({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 26, marginBottom: 10, marginHorizontal: 4 }}>
      <Txt w="m" size={13} color={C.muted}>
        {children}
      </Txt>
      {right}
    </View>
  );
}

export function LinkButton({ label, onPress, color = C.link }: { label: string; onPress: () => void; color?: string }) {
  return (
    <Pressable onPress={onPress} hitSlop={8}>
      <Txt w="m" size={13} color={color}>
        {label}
      </Txt>
    </Pressable>
  );
}

export function PillButton({ label, onPress, icon }: { label: string; onPress: () => void; icon?: ReactNode }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        height: 36,
        paddingHorizontal: 14,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: C.line,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: pressed ? C.track : 'transparent',
      })}
    >
      {icon}
      <Txt size={14}>{label}</Txt>
    </Pressable>
  );
}

export function RoundAdd({ onPress, label }: { onPress: () => void; label: string }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel={label}
      style={({ pressed }) => ({
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: pressed ? '#3a3835' : C.ink,
        alignItems: 'center',
        justifyContent: 'center',
      })}
    >
      <PlusIcon color={C.white} size={20} />
    </Pressable>
  );
}

export function PrimaryButton({
  label,
  onPress,
  enabled = true,
  bg = C.ink,
  color = C.white,
  style,
}: {
  label: string;
  onPress: () => void;
  enabled?: boolean;
  bg?: string;
  color?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        {
          height: 54,
          borderRadius: 16,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: enabled ? bg : C.disabled,
          opacity: pressed ? 0.85 : 1,
        },
        style,
      ]}
    >
      <Txt w="s" size={15.5} color={color}>
        {label}
      </Txt>
    </Pressable>
  );
}

export function Switch({ on }: { on: boolean }) {
  return (
    <View style={{ width: 44, height: 26, borderRadius: 13, backgroundColor: on ? C.accent : C.switchOff, padding: 3 }}>
      <View
        style={{
          width: 20,
          height: 20,
          borderRadius: 10,
          backgroundColor: C.white,
          transform: [{ translateX: on ? 18 : 0 }],
          shadowColor: '#000',
          shadowOpacity: 0.15,
          shadowRadius: 2,
          shadowOffset: { width: 0, height: 1 },
          elevation: 1,
        }}
      />
    </View>
  );
}

export function SwitchRow({
  label,
  sub,
  on,
  onPress,
  last = true,
}: {
  label: string;
  sub?: string;
  on: boolean;
  onPress: () => void;
  last?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, borderBottomWidth: last ? 0 : 1, borderBottomColor: C.lineSoft }}
    >
      <View style={{ flex: 1 }}>
        <Txt w="m">{label}</Txt>
        {sub ? (
          <Txt size={12.5} color={C.muted} style={{ marginTop: 1 }}>
            {sub}
          </Txt>
        ) : null}
      </View>
      <Switch on={on} />
    </Pressable>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: [T, string][];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <View style={{ flexDirection: 'row', backgroundColor: C.track, borderRadius: 12, padding: 3 }}>
      {options.map(([id, label]) => {
        const on = id === value;
        return (
          <Pressable
            key={id}
            onPress={() => onChange(id)}
            style={{
              flex: 1,
              height: 34,
              borderRadius: 9,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: on ? C.white : 'transparent',
              shadowColor: '#000',
              shadowOpacity: on ? 0.08 : 0,
              shadowRadius: 2,
              shadowOffset: { width: 0, height: 1 },
              elevation: on ? 1 : 0,
            }}
          >
            <Txt w="m" size={13.5} color={on ? C.ink : C.muted}>
              {label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Chip({ label, on, onPress, style }: { label: string; on: boolean; onPress: () => void; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        {
          height: 34,
          paddingHorizontal: 12,
          borderRadius: 17,
          borderWidth: 1,
          borderColor: on ? C.ink : C.line,
          backgroundColor: on ? C.ink : C.white,
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
    >
      <Txt w="m" size={13} color={on ? C.white : C.ink} style={{ fontVariant: ['tabular-nums'] }}>
        {label}
      </Txt>
    </Pressable>
  );
}

export function FieldLabel({ children, optional }: { children: ReactNode; optional?: boolean }) {
  return (
    <Txt w="m" size={13} color={C.muted} style={{ marginTop: 18, marginBottom: 8, marginLeft: 2 }}>
      {children}
      {optional ? (
        <Txt size={13} color={C.subtle}>
          {' '}
          (isteğe bağlı)
        </Txt>
      ) : null}
    </Txt>
  );
}

export function Input({ error, style, ...p }: TextInputProps & { error?: boolean }) {
  return (
    <TextInput
      placeholderTextColor={C.subtle}
      selectionColor={C.accent}
      {...p}
      style={[
        {
          height: 50,
          borderRadius: 14,
          borderWidth: 1.5,
          borderColor: error ? C.danger : C.line,
          backgroundColor: C.white,
          paddingHorizontal: 14,
          fontSize: 16,
          fontFamily: F.r,
          color: C.ink,
        },
        style,
      ]}
    />
  );
}

export function ErrorText({ children }: { children: ReactNode }) {
  return (
    <Txt size={12.5} color={C.danger} style={{ marginTop: 6, marginLeft: 2 }}>
      {children}
    </Txt>
  );
}

export function ProgressBar({ pct, color = C.accent, height = 6 }: { pct: number; color?: string; height?: number }) {
  return (
    <View style={{ height, borderRadius: height / 2, backgroundColor: C.ringBg, overflow: 'hidden' }}>
      <View style={{ height: '100%', width: `${Math.max(0, Math.min(100, pct))}%`, backgroundColor: color, borderRadius: height / 2 }} />
    </View>
  );
}

export function EmptyBox({ children }: { children: ReactNode }) {
  return (
    <View style={{ borderWidth: 1, borderStyle: 'dashed', borderColor: '#D8D2C9', borderRadius: 18, padding: 22 }}>
      <Txt size={14} color={C.muted} style={{ textAlign: 'center', lineHeight: 20 }}>
        {children}
      </Txt>
    </View>
  );
}

export function Dot({ color, size = 8 }: { color: string; size?: number }) {
  return <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color }} />;
}

/* — ikonlar — */

export function CheckIcon({ color, size = 14 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M20 6 9 17l-5-5" />
    </Svg>
  );
}

export function ChevronIcon({ color = C.chev, size = 18, dir = 'right' }: { color?: string; size?: number; dir?: 'right' | 'left' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      <Path d={dir === 'right' ? 'm9 18 6-6-6-6' : 'm15 18-6-6 6-6'} />
    </Svg>
  );
}

export function PlusIcon({ color, size = 20 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round">
      <Path d="M5 12h14" />
      <Path d="M12 5v14" />
    </Svg>
  );
}

export function PencilIcon({ color = C.ink, size = 14 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M12 20h9" />
      <Path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </Svg>
  );
}

/** Yuvarlak onay kutusu. */
export function CheckCircle({ done, color, size = 28, onColor }: { done: boolean; color: string; size?: number; onColor?: boolean }) {
  // onColor: renkli zemin üzerinde (ızgara hücresi tamamlandığında)
  const border = onColor ? C.white : done ? color : C.disabled;
  const bg = onColor ? C.white : done ? color : 'transparent';
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: 1.5,
        borderColor: border,
        backgroundColor: bg,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {done ? <CheckIcon color={onColor ? color : C.white} size={size * 0.55} /> : null}
    </View>
  );
}
