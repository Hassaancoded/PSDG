import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  ImageBackground,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowRight, Globe } from 'lucide-react-native';
import { useLanguage } from '../context/LanguageContext';

const AUTH_BG = require('../assets/images/auth_bg_2.jpg');

// ─── Design tokens ──────────────────────────────────────────────────────────
const COLORS = {
  navy: '#071B2B',
  teal: '#19C7A0',
  white: '#F4F7FA',
  green: '#147D64',
};

const rgba = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

const SPACE = { xs: 6, sm: 12, md: 20, lg: 28, xl: 40 };
const RADIUS = { chip: 18, button: 14 };

// Soft navy halo so text stays legible over any part of the artwork.
const TEXT_SHADOW = {
  textShadowColor: rgba(COLORS.navy, 0.9),
  textShadowOffset: { width: 0, height: 1 },
  textShadowRadius: 8,
};

const LANGS = [
  { label: 'EN', code: 'en', a11y: 'English' },
  { label: 'RU', code: 'ru', a11y: 'Roman Urdu' },
  { label: 'اردو', code: 'ur', a11y: 'Urdu' },
];

// ─── Gradient scrims (stacked thin strips: no extra dependency) ─────────────
const buildStrips = (steps, from, to, power) =>
  Array.from({ length: steps }, (_, i) => {
    const t = i / (steps - 1);
    return +(from + (to - from) * Math.pow(t, power)).toFixed(3);
  });

// Brand lockup sits on a dark fade at the top, the artwork stays open in the
// middle, and the message + actions sit on a dark fade at the bottom.
const TOP_STRIPS = buildStrips(40, 0.88, 0, 1.2);
const BOTTOM_STRIPS = buildStrips(72, 0, 0.97, 0.75);

const Scrim = ({ strips, style }) => (
  <View pointerEvents="none" style={[styles.scrim, style]}>
    {strips.map((a, i) => (
      <View
        key={i}
        style={{ flex: 1, backgroundColor: rgba(COLORS.navy, a) }}
      />
    ))}
  </View>
);

// ─── Pressable with a restrained press response ─────────────────────────────
const PressableScale = ({ style, children, ...rest }) => (
  <Pressable
    {...rest}
    style={({ pressed }) => [
      style,
      pressed && { transform: [{ scale: 0.98 }], opacity: 0.92 },
    ]}
  >
    {children}
  </Pressable>
);

const WelcomeScreen = ({ navigation }) => {
  const { language, setLanguage, t } = useLanguage();
  const insets = useSafeAreaInsets();
  const isRTL = language === 'ur';

  // Entrance: one gentle fade + rise, native-driven.
  const enter = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(enter, {
      toValue: 1,
      duration: 650,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [enter]);

  const enterStyle = {
    opacity: enter,
    transform: [
      {
        translateY: enter.interpolate({
          inputRange: [0, 1],
          outputRange: [18, 0],
        }),
      },
    ],
  };

  // Urdu script must not receive letter-spacing or uppercase (breaks joining).
  const writing = isRTL ? 'rtl' : 'ltr';
  const latinOnly = (style) => (isRTL ? null : style);

  return (
    <SafeAreaView style={styles.root} edges={['top', 'left', 'right']}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={COLORS.navy}
        translucent={false}
      />

      <ImageBackground
        source={AUTH_BG}
        style={styles.bg}
        resizeMode="cover"
      >
        {/* Brand tint keeps the artwork recognisable but on-palette */}
        <View pointerEvents="none" style={styles.tint} />
        <Scrim strips={TOP_STRIPS} style={styles.scrimTop} />
        <Scrim strips={BOTTOM_STRIPS} style={styles.scrimBottom} />

        {/* Language selector, centred */}
        <View style={styles.topBar}>
          <View style={[styles.langGroup, isRTL && styles.rowReverse]}>
            <Globe size={15} color={COLORS.teal} strokeWidth={2} />
            {LANGS.map((item) => {
              const active = language === item.code;
              return (
                <Pressable
                  key={item.code}
                  onPress={() => setLanguage(item.code)}
                  hitSlop={6}
                  accessibilityRole="button"
                  accessibilityLabel={item.a11y}
                  accessibilityState={{ selected: active }}
                  style={[styles.langChip, active && styles.langChipActive]}
                >
                  <Text
                    maxFontSizeMultiplier={1.2}
                    style={[
                      styles.langChipText,
                      active && styles.langChipTextActive,
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Lockup at the top, message + actions at the bottom; scrolls if cramped */}
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, SPACE.sm) + SPACE.md },
          ]}
          showsVerticalScrollIndicator={false}
          bounces={false}
          overScrollMode="never"
        >
          <Animated.View style={[styles.stage, enterStyle]}>
            {/* ── Brand lockup ── */}
            <View style={styles.lockup}>
              <Text maxFontSizeMultiplier={1.15} style={styles.brandMark}>
                PSDG
              </Text>
              <View style={styles.brandRule} />
              <Text maxFontSizeMultiplier={1.2} style={styles.brandName}>
                PUBLIC SERVICE & DIGITAL GOVERNANCE
              </Text>
            </View>

            {/* ── Message + actions ── */}
            <View>
              <View style={styles.message}>
                <Text
                  maxFontSizeMultiplier={1.3}
                  style={[
                    styles.eyebrow,
                    { writingDirection: writing },
                    latinOnly(styles.eyebrowLatin),
                  ]}
                >
                  {t('welcomePill')}
                </Text>

                <Text
                  maxFontSizeMultiplier={1.25}
                  style={[
                    styles.title,
                    { writingDirection: writing },
                    isRTL && styles.titleUrdu,
                  ]}
                >
                  {t('welcomeTitle')}
                </Text>

                <Text
                  maxFontSizeMultiplier={1.4}
                  style={[
                    styles.subtitle,
                    { writingDirection: writing },
                    isRTL && styles.subtitleUrdu,
                  ]}
                >
                  {t('welcomeSubtitle')}
                </Text>
              </View>

              <View style={styles.actions}>
                <PressableScale
                  onPress={() => navigation.navigate('SignUp')}
                  accessibilityRole="button"
                  accessibilityLabel={t('createAccount')}
                  style={[styles.primaryBtn, isRTL && styles.rowReverse]}
                >
                  <Text
                    maxFontSizeMultiplier={1.3}
                    style={styles.primaryBtnText}
                  >
                    {t('createAccount')}
                  </Text>
                  <View
                    style={[
                      styles.primaryBtnArrow,
                      isRTL && { transform: [{ scaleX: -1 }] },
                    ]}
                  >
                    <ArrowRight
                      size={18}
                      color={COLORS.white}
                      strokeWidth={2.4}
                    />
                  </View>
                </PressableScale>

                <PressableScale
                  onPress={() => navigation.navigate('Login')}
                  accessibilityRole="button"
                  accessibilityLabel={t('login')}
                  style={styles.secondaryBtn}
                >
                  <Text
                    maxFontSizeMultiplier={1.3}
                    style={styles.secondaryBtnText}
                  >
                    {t('login')}
                  </Text>
                </PressableScale>

                <Text
                  maxFontSizeMultiplier={1.3}
                  style={[styles.termsText, { writingDirection: writing }]}
                >
                  {t('termsText')}{' '}
                  <Text style={styles.termsLink}>{t('terms')}</Text>
                  {' & '}
                  <Text style={styles.termsLink}>{t('privacyPolicy')}</Text>
                </Text>
              </View>
            </View>
          </Animated.View>
        </ScrollView>
      </ImageBackground>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.navy,
  },
  bg: {
    flex: 1,
    backgroundColor: COLORS.navy,
  },
  tint: {
    ...StyleSheet.absoluteFillObject,
    // Navy wash: turns the light-grey artwork into a deep blue-grey duotone
    // while keeping every landmark recognisable.
    backgroundColor: rgba(COLORS.navy, 0.34),
  },
  scrim: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
  scrimTop: {
    top: 0,
    height: '36%',
  },
  scrimBottom: {
    bottom: 0,
    height: '64%',
  },
  rowReverse: {
    flexDirection: 'row-reverse',
  },

  // Language selector
  topBar: {
    alignItems: 'center',
    paddingTop: SPACE.sm,
  },
  langGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 24,
    backgroundColor: rgba(COLORS.navy, 0.72),
    borderWidth: 1,
    borderColor: rgba(COLORS.teal, 0.35),
  },
  langChip: {
    minWidth: 38,
    minHeight: 34,
    paddingHorizontal: 10,
    borderRadius: RADIUS.chip,
    justifyContent: 'center',
    alignItems: 'center',
  },
  langChipActive: {
    backgroundColor: COLORS.teal,
  },
  langChipText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
  },
  langChipTextActive: {
    color: COLORS.navy,
  },

  // Scroll area
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: SPACE.lg - 4,
    paddingTop: SPACE.lg,
  },
  stage: {
    flexGrow: 1,
    justifyContent: 'space-between',
    gap: SPACE.lg,
  },

  // Brand lockup
  lockup: {
    alignItems: 'center',
  },
  brandMark: {
    color: COLORS.white,
    fontSize: 40,
    fontWeight: '900',
    letterSpacing: 10,
    paddingLeft: 10, // balances trailing letter-spacing so it centres optically
    ...TEXT_SHADOW,
  },
  brandRule: {
    width: 44,
    height: 3,
    borderRadius: 2,
    backgroundColor: COLORS.teal,
    marginVertical: SPACE.sm,
  },
  brandName: {
    color: rgba(COLORS.white, 0.9),
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 2.4,
    textAlign: 'center',
    ...TEXT_SHADOW,
  },

  // Message
  message: {
    alignItems: 'center',
    marginBottom: SPACE.lg,
  },
  eyebrow: {
    color: COLORS.teal,
    fontSize: 12.5,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: SPACE.sm,
    ...TEXT_SHADOW,
  },
  eyebrowLatin: {
    letterSpacing: 1.8,
    textTransform: 'uppercase',
  },
  title: {
    color: COLORS.white,
    fontSize: 36,
    fontWeight: '900',
    lineHeight: 42,
    letterSpacing: -0.8,
    textAlign: 'center',
    marginBottom: SPACE.sm,
    ...TEXT_SHADOW,
  },
  titleUrdu: {
    fontSize: 32,
    lineHeight: 54,
    letterSpacing: 0,
  },
  subtitle: {
    color: COLORS.white,
    fontSize: 15,
    lineHeight: 23,
    fontWeight: '500',
    textAlign: 'center',
    paddingHorizontal: SPACE.xs,
    ...TEXT_SHADOW,
  },
  subtitleUrdu: {
    fontSize: 16,
    lineHeight: 30,
  },

  // Actions
  actions: {
    gap: SPACE.sm,
  },
  primaryBtn: {
    minHeight: 58,
    borderRadius: RADIUS.button,
    backgroundColor: COLORS.teal,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.xs,
  },
  primaryBtnText: {
    flexShrink: 1,
    color: COLORS.navy,
    fontSize: 16.5,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  primaryBtnArrow: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtn: {
    minHeight: 54,
    borderRadius: RADIUS.button,
    backgroundColor: rgba(COLORS.navy, 0.55),
    borderWidth: 1.5,
    borderColor: COLORS.green,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.xs,
  },
  secondaryBtnText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
  },
  termsText: {
    color: rgba(COLORS.white, 0.75),
    textAlign: 'center',
    fontSize: 11.5,
    lineHeight: 18,
    marginTop: SPACE.xs,
    paddingHorizontal: SPACE.xs,
  },
  termsLink: {
    color: COLORS.teal,
    fontWeight: '800',
  },
});

export default WelcomeScreen;
