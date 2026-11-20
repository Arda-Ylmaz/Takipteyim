import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C } from './theme';
import { Txt } from '@/components/ui';

type Show = (msg: string, undo?: () => void) => void;

const ToastCtx = createContext<Show>(() => {});

export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ msg: string; undo?: () => void } | null>(null);
  const anim = useRef(new Animated.Value(0)).current;
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const insets = useSafeAreaInsets();

  const hide = useCallback(() => {
    clearTimeout(timer.current);
    Animated.timing(anim, { toValue: 0, duration: 200, useNativeDriver: true }).start(({ finished }) => {
      if (finished) setToast(null);
    });
  }, [anim]);

  const show = useCallback<Show>(
    (msg, undo) => {
      clearTimeout(timer.current);
      setToast({ msg, undo });
      Animated.timing(anim, { toValue: 1, duration: 220, useNativeDriver: true }).start();
      timer.current = setTimeout(hide, undo ? 4500 : 2200);
    },
    [anim, hide],
  );

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <ToastCtx.Provider value={show}>
      {children}
      {toast && (
        <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { justifyContent: 'flex-end' }]}>
          <Animated.View
            style={[
              styles.toast,
              {
                marginBottom: insets.bottom + 84,
                opacity: anim,
                transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }],
              },
            ]}
          >
            <Txt color={C.white} size={14} style={{ flex: 1 }}>
              {toast.msg}
            </Txt>
            {toast.undo && (
              <Pressable
                hitSlop={8}
                onPress={() => {
                  toast.undo?.();
                  hide();
                }}
              >
                <Txt w="b" size={13} color="#E8B49A" style={{ letterSpacing: 0.6 }}>
                  GERİ AL
                </Txt>
              </Pressable>
            )}
          </Animated.View>
        </View>
      )}
    </ToastCtx.Provider>
  );
}

const styles = StyleSheet.create({
  toast: {
    marginHorizontal: 16,
    backgroundColor: C.ink,
    borderRadius: 14,
    paddingVertical: 13,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
});
