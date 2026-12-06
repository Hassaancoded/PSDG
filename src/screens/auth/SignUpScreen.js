import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  Image,
  StatusBar,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  Eye, EyeOff, Mail, Lock, User, Phone, ArrowLeft, ArrowRight, Check,
} from 'lucide-react-native';
import { validateEmail, validatePassword, validatePhone } from '../../utils/validation';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
const AUTH_BG = require('../../assets/images/signup_bg.jpg');
// ─── Theme ──────────────────────────────────────────────────────────────────
// 'forest' reproduces the reference design exactly.
// 'psdg'   swaps in the PSDG brand palette (navy / teal / soft white).
const THEME = 'forest';

const THEMES = {
  forest: {
    bg: '#1E4620',
    surface: '#F4F1E8',
    field: '#FBFAF5',
    border: '#1E4620',
    focus: '#1E4620',
    text: '#141414',
    label: '#111111',
    placeholder: '#6B6B6B',
    icon: '#111111',
    onBg: '#FFFFFF',
    button: '#1E4620',
    buttonText: '#FFFFFF',
    link: '#1E4620',
    muted: '#555555',
    spinner: '#1E4620',
    headingFont: Platform.select({ ios: 'Georgia', android: 'serif' }),
    strength: ['rgba(0,0,0,0.10)', '#8A9A8B', '#4C7A4E', '#1E4620', '#1E4620'],
  },
  psdg: {
    bg: '#071B2B',
    surface: '#F4F7FA',
    field: '#FFFFFF',
    border: '#071B2B',
    focus: '#19C7A0',
    text: '#071B2B',
    label: '#071B2B',
    placeholder: '#6B7782',
    icon: '#071B2B',
    onBg: '#F4F7FA',
    button: '#071B2B',
    buttonText: '#19C7A0',
    link: '#147D64',
    muted: '#4A5A68',
    spinner: '#19C7A0',
    headingFont: undefined,
    strength: ['rgba(7,27,43,0.10)', 'rgba(7,27,43,0.45)', '#147D64', '#19C7A0', '#19C7A0'],
  },
};

const P = THEMES[THEME];

// Illustration tuning (the artwork sits behind the title, right under the header).
const IMAGE_TOP = 96;        // distance from top of the screen content
const IMAGE_RATIO = 1.0;     // image height = screen width * ratio
const IMAGE_OPACITY = 1;     // lower if the artwork is too strong

// Slope of the cream sheet's diagonal edge (rise over screen width).
const WEDGE_SLOPE = 0.665;

const rgba = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

const LANGS = [
  { label: 'EN', code: 'en', a11y: 'English' },
  { label: 'RU', code: 'ru', a11y: 'Roman Urdu' },
  { label: 'اردو', code: 'ur', a11y: 'Urdu' },
];

const STRENGTH_LABELS = ['', 'Weak', 'Fair', 'Good', 'Strong'];

const getPasswordStrength = (pass) => {
  let score = 0;
  if (pass.length >= 8) score += 1;
  if (/[A-Z]/.test(pass) && /[a-z]/.test(pass)) score += 1;
  if (/\d/.test(pass)) score += 1;
  if ((pass.match(/[\W_]/g) || []).length >= 2) score += 1;
  return score;
};

// ─── Labelled, outlined field ───────────────────────────────────────────────
const Field = ({
  icon: Icon,
  label,
  focused,
  isRTL,
  inputRef,
  inputProps,
  accessory,
  below,
  success,
}) => (
  <View style={styles.group}>
    <Text
      maxFontSizeMultiplier={1.25}
          style={[
        styles.label,
        isRTL
          ? { textAlign: 'right', alignSelf: 'flex-end', marginRight: -8 }
          : { textAlign: 'left', alignSelf: 'flex-start', marginLeft: -8 },
      ]}
    >
      {label}
    </Text>

    <Pressable
      accessible={false}
      onPress={() => inputRef.current && inputRef.current.focus()}
      style={[
        styles.box,
        isRTL && styles.rowReverse,
        focused && styles.boxFocused,
        success && styles.boxSuccess,
      ]}
    >
      <Icon size={20} color={P.icon} strokeWidth={2} />
      <TextInput
        ref={inputRef}
        accessibilityLabel={label}
        placeholderTextColor={P.placeholder}
        selectionColor={P.focus}
        maxFontSizeMultiplier={1.3}
        {...inputProps}
        style={[styles.input, isRTL && { textAlign: 'right' }]}
      />
      {accessory}
    </Pressable>

    {below}
  </View>
);

const SignUpScreen = ({ navigation }) => {
  const { generateOTP } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const insets = useSafeAreaInsets();
  const { width: W } = useWindowDimensions();

  const [name, setName]                       = useState('');
  const [email, setEmail]                     = useState('');
  const [phone, setPhone]                     = useState('');
  const [password, setPassword]               = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword]       = useState(false);
  const [showConfirm, setShowConfirm]         = useState(false);
  const [focused, setFocused]                 = useState(null);
  const [loading, setLoading]                 = useState(false);
  const [headerBottom, setHeaderBottom]       = useState(205);

  const nameRef    = useRef(null);
  const emailRef   = useRef(null);
  const phoneRef   = useRef(null);
  const passRef    = useRef(null);
  const confirmRef = useRef(null);

  const isRTL           = language === 'ur';
  const writing         = isRTL ? 'rtl' : 'ltr';
  const passwordStrong  = validatePassword(password);
  const passwordsMatch  = password === confirmPassword && confirmPassword.length > 0;
  const isFocused       = (field) => focused === field;
  const strength        = getPasswordStrength(password);

  const namePlaceholder = language === 'ur' ? "احمد رضا" : language === 'ru' ? "Ali Khan" : "Ahmad Raza";
  const emailPlaceholder = language === 'ur' ? "آپکا@ای میل.کام" : language === 'ru' ? "aapka@example.com" : "you@example.com";
  const phonePlaceholder = language === 'ur' ? "‏+٩٢ ٣٠٠ ١٢٣٤٥٦٧" : language === 'ru' ? "+92 300 1234567" : "+92 300 1234567";
  const passPlaceholder = language === 'ur' ? "پاسورڈ درج کریں" : language === 'ru' ? "Password darj karein" : "Enter password";
  const passHint = language === 'ur' ? "کم از کم ۸ حروف، ۱ بڑا حرف، ۱ نمبر اور ۲ خاص حروف" : language === 'ru' ? "Kam az kam 8 huroof, 1 bada harf, 1 number, 2 special" : "Min 8 chars, 1 uppercase, 1 num, 2 special";
  const confirmPlaceholder = language === 'ur' ? "پاسورڈ دوبارہ لکھیں" : language === 'ru' ? "Password dobara likhein" : "Re-enter password";

  const handleSignUp = async () => {
    if (loading) return;
    if (name.trim().length < 2) {
      Alert.alert('Invalid Name', 'Please enter your full name.');
      return;
    }
    if (!validateEmail(email)) {
      Alert.alert('Invalid Email', 'Please enter a valid email address.');
      return;
    }

    // Format Phone
    let digits = phone.replace(/\D/g, '');
    if (digits.startsWith('92')) {
      // already has country code
    } else if (digits.startsWith('0')) {
      digits = '92' + digits.substring(1);
    } else {
      digits = '92' + digits;
    }
    const formattedPhone = '+' + digits;

    if (formattedPhone.length < 13) {
      Alert.alert('Invalid Phone', 'Please enter a valid Pakistani phone number (e.g. 300 1234567).');
      return;
    }
    if (!passwordStrong) {
      Alert.alert('Weak Password', 'Password must be at least 8 characters long, with an uppercase letter, lowercase letter, a number, and 2 special characters.');
      return;
    }
    if (!passwordsMatch) {
      Alert.alert("Passwords Don't Match", 'Please make sure both passwords are identical.');
      return;
    }

    setLoading(true);

    // Fallback: Simulate SMS since Firebase Phone Auth may throw Error 39 (quota/Play Integrity issues)
    const code = await generateOTP(email);
    setLoading(false);

    const params = {
      email: email.trim(),
      flow: 'signup',
      name: name.trim(),
      phone: formattedPhone,
      password,
      simulatedCode: code,
    };

    navigation.navigate('OTPVerification', params);
  };

  const BackIcon = isRTL ? ArrowRight : ArrowLeft;

  // Cream sheet with a diagonal top edge, built from a border-triangle plus a
  // rectangle (no rotation, no SVG dependency).
  const rise = Math.round(W * WEDGE_SLOPE);
  const wedgeTop = headerBottom + 14;

  const eye = (visible, toggle, a11y) => (
    <Pressable
      onPress={toggle}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel={a11y}
    >
      {visible ? (
        <Eye size={20} color={P.icon} strokeWidth={2} />
      ) : (
        <EyeOff size={20} color={P.icon} strokeWidth={2} />
      )}
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.root} edges={['top', 'left', 'right']}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={P.bg}
        translucent={false}
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[
            styles.content,
            { paddingBottom: Math.max(insets.bottom, 12) + 28 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ── Decorative layers (scroll with the content) ── */}
          <View pointerEvents="none" style={styles.layers}>
            <Image
              source={AUTH_BG}
              resizeMode="cover"
              style={{
                position: 'absolute',
                top: IMAGE_TOP,
                left: 0,
                width: W,
                height: Math.round(W * IMAGE_RATIO),
                opacity: IMAGE_OPACITY,
              }}
            />
            {/* soft blend where the artwork meets the solid header colour */}
            {Array.from({ length: 12 }, (_, i) => (
              <View
                key={i}
                style={{
                  position: 'absolute',
                  top: IMAGE_TOP + i * 5,
                  left: 0,
                  right: 0,
                  height: 5,
                  backgroundColor: rgba(P.bg, 1 - i / 11),
                }}
              />
            ))}
            <View
              style={{
                position: 'absolute',
                top: wedgeTop,
                left: 0,
                width: 0,
                height: 0,
                borderBottomWidth: rise,
                borderRightWidth: W,
                borderBottomColor: P.surface,
                borderRightColor: 'transparent',
              }}
            />
            <View
              style={{
                position: 'absolute',
                top: wedgeTop + rise - 1,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: P.surface,
              }}
            />
          </View>

          {/* ── Header ── */}
          <View
            style={styles.header}
            onLayout={(e) =>
              setHeaderBottom(e.nativeEvent.layout.y + e.nativeEvent.layout.height)
            }
          >
            <View style={[styles.topRow, isRTL && styles.rowReverse]}>
              <Pressable
                onPress={() => navigation.goBack()}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Back"
                style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.75 }]}
              >
                <BackIcon size={22} color={P.onBg} strokeWidth={2.5} />
              </Pressable>

              <View style={[styles.langPill, isRTL && styles.rowReverse]}>
                {LANGS.map((l, i) => {
                  const active = language === l.code;
                  return (
                    <React.Fragment key={l.code}>
                      {i > 0 ? <View style={styles.langDivider} /> : null}
                      <Pressable
                        onPress={() => setLanguage(l.code)}
                        hitSlop={6}
                        accessibilityRole="button"
                        accessibilityLabel={l.a11y}
                        accessibilityState={{ selected: active }}
                        style={styles.langChip}
                      >
                        <Text
                          maxFontSizeMultiplier={1.2}
                          style={[styles.langText, active && styles.langTextActive]}
                        >
                          {l.label}
                        </Text>
                      </Pressable>
                    </React.Fragment>
                  );
                })}
              </View>
            </View>

            <Text
              maxFontSizeMultiplier={1.25}
              style={[
                styles.heading,
                { textAlign: isRTL ? 'right' : 'left', writingDirection: writing },
                isRTL && styles.headingUrdu,
              ]}
            >
              {t('createAccountTitle')}
            </Text>
            <Text
              maxFontSizeMultiplier={1.35}
              style={[
                styles.subheading,
                { textAlign: isRTL ? 'right' : 'left', writingDirection: writing },
                isRTL && styles.subheadingUrdu,
              ]}
            >
              {t('signUpSubtitle')}
            </Text>
          </View>

          {/* ── Form ── */}
          <View style={styles.form}>
            <Field
              icon={User}
              label={t('fullName')}
              focused={isFocused('name')}
              isRTL={isRTL}
              inputRef={nameRef}
              inputProps={{
                placeholder: namePlaceholder,
                autoCapitalize: 'words',
                autoCorrect: false,
                value: name,
                onChangeText: setName,
                onFocus: () => setFocused('name'),
                onBlur: () => setFocused(null),
                returnKeyType: 'next',
                onSubmitEditing: () => emailRef.current && emailRef.current.focus(),
              }}
            />

            <Field
              icon={Mail}
              label={t('emailAddress')}
              focused={isFocused('email')}
              isRTL={isRTL}
              inputRef={emailRef}
              inputProps={{
                placeholder: emailPlaceholder,
                keyboardType: 'email-address',
                autoCapitalize: 'none',
                autoCorrect: false,
                value: email,
                onChangeText: setEmail,
                onFocus: () => setFocused('email'),
                onBlur: () => setFocused(null),
                returnKeyType: 'next',
                onSubmitEditing: () => phoneRef.current && phoneRef.current.focus(),
              }}
            />

            <Field
              icon={Phone}
              label={t('phoneNumber')}
              focused={isFocused('phone')}
              isRTL={isRTL}
              inputRef={phoneRef}
              inputProps={{
                placeholder: phonePlaceholder,
                keyboardType: 'phone-pad',
                value: phone,
                onChangeText: setPhone,
                onFocus: () => setFocused('phone'),
                onBlur: () => setFocused(null),
              }}
            />

            <Field
              icon={Lock}
              label={t('password')}
              focused={isFocused('password')}
              isRTL={isRTL}
              inputRef={passRef}
              inputProps={{
                placeholder: passPlaceholder,
                secureTextEntry: !showPassword,
                value: password,
                onChangeText: setPassword,
                onFocus: () => setFocused('password'),
                onBlur: () => setFocused(null),
                returnKeyType: 'next',
                onSubmitEditing: () => confirmRef.current && confirmRef.current.focus(),
              }}
              accessory={eye(
                showPassword,
                () => setShowPassword((p) => !p),
                showPassword ? 'Hide password' : 'Show password'
              )}
              below={
                isFocused('password') || password.length > 0 ? (
                  <View>
                    {password.length > 0 ? (
                      <View style={styles.strengthWrap}>
                        <View style={[styles.strengthBars, isRTL && styles.rowReverse]}>
                          {[1, 2, 3, 4].map((level) => (
                            <View
                              key={level}
                              style={[
                                styles.strengthBar,
                                {
                                  backgroundColor:
                                    level <= strength ? P.strength[strength] : P.strength[0],
                                },
                              ]}
                            />
                          ))}
                        </View>
                        <Text
                          maxFontSizeMultiplier={1.2}
                          style={[
                            styles.strengthLabel,
                            { color: P.strength[strength] === P.strength[0] ? P.muted : P.strength[strength] },
                            { alignSelf: isRTL ? 'flex-end' : 'flex-start' },
                          ]}
                        >
                          {STRENGTH_LABELS[strength]}
                        </Text>
                      </View>
                    ) : null}
                    <Text
                      maxFontSizeMultiplier={1.3}
                      style={[
                        styles.hint,
                        { textAlign: isRTL ? 'right' : 'left', writingDirection: writing },
                      ]}
                    >
                      {passHint}
                    </Text>
                  </View>
                ) : null
              }
            />

            <Field
              icon={Lock}
              label={t('confirmPassword')}
              focused={isFocused('confirm')}
              success={passwordsMatch}
              isRTL={isRTL}
              inputRef={confirmRef}
              inputProps={{
                placeholder: confirmPlaceholder,
                secureTextEntry: !showConfirm,
                value: confirmPassword,
                onChangeText: setConfirmPassword,
                onFocus: () => setFocused('confirm'),
                onBlur: () => setFocused(null),
                returnKeyType: 'done',
                onSubmitEditing: handleSignUp,
              }}
              accessory={
                passwordsMatch ? (
                  <Check size={20} color={P.strength[3]} strokeWidth={2.5} />
                ) : (
                  eye(
                    showConfirm,
                    () => setShowConfirm((p) => !p),
                    showConfirm ? 'Hide password' : 'Show password'
                  )
                )
              }
            />

            <Pressable
              onPress={handleSignUp}
              disabled={loading}
              accessibilityRole="button"
              accessibilityLabel={t('createAccount')}
              accessibilityState={{ busy: loading, disabled: loading }}
              style={({ pressed }) => [
                styles.primaryBtn,
                loading && { opacity: 0.8 },
                pressed && { transform: [{ scale: 0.98 }], opacity: 0.92 },
              ]}
            >
              {loading ? (
                <ActivityIndicator color={P.buttonText} />
              ) : (
                <Text maxFontSizeMultiplier={1.3} style={styles.primaryBtnText}>
                  {t('createAccount')}
                </Text>
              )}
            </Pressable>

            <View style={[styles.footerRow, isRTL && styles.rowReverse]}>
              <Text maxFontSizeMultiplier={1.3} style={styles.footerText}>
                {t('alreadyHaveAccount')}
              </Text>
              <Pressable
                onPress={() => navigation.navigate('Login')}
                hitSlop={10}
                accessibilityRole="button"
              >
                <Text maxFontSizeMultiplier={1.3} style={styles.footerLink}>
                  {t('login')}
                </Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={P.spinner} />
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  root: {
    flex: 1,
    backgroundColor: P.bg,
  },
  rowReverse: {
    flexDirection: 'row-reverse',
  },
  content: {
    flexGrow: 1,
    backgroundColor: P.bg,
  },
  layers: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },

  // Header
  header: {
    paddingHorizontal: 18,
    paddingTop: 18,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 28,
  },
  backBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  langPill: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 36,
    paddingHorizontal: 8,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    backgroundColor: rgba(P.bg, 0.55),
  },
  langChip: {
    minHeight: 34,
    paddingHorizontal: 9,
    justifyContent: 'center',
    alignItems: 'center',
  },
  langDivider: {
    width: 1,
    height: 14,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  langText: {
    color: 'rgba(255,255,255,0.78)',
    fontSize: 12,
    fontWeight: '600',
  },
  langTextActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  heading: {
    color: P.onBg,
    fontFamily: P.headingFont,
    fontSize: 32,
    fontWeight: 'bold',
    lineHeight: 40,
    textShadowColor: 'rgba(0,0,0,0.25)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  headingUrdu: {
    fontSize: 30,
    lineHeight: 52,
  },
  subheading: {
    color: P.onBg,
    fontSize: 16,
    lineHeight: 22,
    marginTop: 6,
    paddingEnd: 36,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  subheadingUrdu: {
    fontSize: 16,
    lineHeight: 28,
  },

  // Form
  form: {
    paddingHorizontal: 22,
    paddingTop: 22,
  },
  group: {
    marginBottom: 18,
  },
    label: {
    color: P.label,
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 6,
    backgroundColor: P.surface,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    overflow: 'hidden',
  },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    height: 56,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: P.border,
    backgroundColor: P.field,
  },
  boxFocused: {
    borderWidth: 2.5,
    borderColor: P.focus,
    paddingHorizontal: 15,
  },
  boxSuccess: {
    borderColor: P.strength[3],
  },
  input: {
    flex: 1,
    color: P.text,
    fontSize: 17,
    paddingVertical: 0,
    paddingHorizontal: 0,
    height: '100%',
  },

  strengthWrap: {
    marginTop: 10,
  },
  strengthBars: {
    flexDirection: 'row',
    gap: 6,
  },
  strengthBar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  strengthLabel: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 4,
  },
  hint: {
    color: P.muted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 6,
    paddingHorizontal: 4,
  },

  // Actions
  primaryBtn: {
    height: 54,
    borderRadius: 27,
    backgroundColor: P.button,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  primaryBtnText: {
    color: P.buttonText,
    fontSize: 17,
    fontWeight: '700',
  },
  footerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 18,
  },
  footerText: {
    color: P.muted,
    fontSize: 14,
  },
  footerLink: {
    color: P.link,
    fontSize: 14,
    fontWeight: '800',
  },

  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default SignUpScreen;