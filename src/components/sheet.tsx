import { useRouter } from 'expo-router';
import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C } from '@/lib/theme';
import { Txt } from './ui';

/** Alttan açılan form paneli (şeffaf modal rota içinde kullanılır). */
export function Sheet({ title, children, footer }: { title: string; children: ReactNode; footer?: ReactNode }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, { toValue: 1, duration: 320, useNativeDriver: true }).start();
  }, [anim]);

  const close = () => {
    Animated.timing(anim, { toValue: 0, duration: 220, useNativeDriver: true }).start(() => {
      if (router.canGoBack()) router.back();
      else router.replace('/');
    });
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(28,27,25,0.38)', opacity: anim }]}>
        <Pressable style={{ flex: 1 }} onPress={close} accessibilityLabel="Kapat" />
      </Animated.View>
      <View style={{ flex: 1, justifyContent: 'flex-end' }} pointerEvents="box-none">
        <Animated.View
          style={{
            maxHeight: height * 0.9,
            backgroundColor: C.bg,
            borderTopLeftRadius: 30,
            borderTopRightRadius: 30,
            transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [height * 0.6, 0] }) }],
          }}
        >
          <View style={{ width: 38, height: 5, borderRadius: 3, backgroundColor: '#D8D2C9', alignSelf: 'center', marginTop: 10 }} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 22, marginTop: 14 }}>
            <Txt w="s" size={22} style={{ letterSpacing: -0.4 }}>
              {title}
            </Txt>
            <Pressable onPress={close} hitSlop={10}>
              <Txt size={14.5} color={C.muted}>
                Vazgeç
              </Txt>
            </Pressable>
          </View>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: insets.bottom + 24 }}
            showsVerticalScrollIndicator={false}
          >
            {children}
            {footer}
          </ScrollView>
        </Animated.View>
      </View>
    </KeyboardAvoidingView>
  );
}

/** Paneli animasyonla kapatmadan geri dönmek için (kaydetme sonrası). */
export function useCloseSheet() {
  const router = useRouter();
  return () => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };
}
