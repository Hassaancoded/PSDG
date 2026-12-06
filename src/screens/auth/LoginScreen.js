import React, { useState, useRef, useCallback } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Image,
  useWindowDimensions,
  ActivityIndicator,
  Alert,
  Modal,
  StyleSheet,
  I18nManager,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Eye, EyeOff, Mail, Lock, ArrowLeft, ArrowRight, Phone, X, CheckCircle, Smartphone, AlertCircle } from 'lucide-react-native';
import { validateEmail } from '../../utils/validation';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
const AUTH_BG = require('../../assets/images/login_banner.jpg');02

// ─── Theme ────────────────────────────────────────────────────────────────────
// 'forest' reproduces the reference design (same as the Sign Up screen).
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
    placeholder: '#7A7A7A',
    icon: '#111111',
    onBg: '#FFFFFF',
    button: '#1E4620',
    buttonText: '#FFFFFF',
    link: '#1E4620',
    muted: '#555555',
    hairline: 'rgba(0,0,0,0.14)',
    spinner: '#1E4620',
    headingFont: Platform.select({ ios: 'Georgia', android: 'serif' }),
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
    hairline: 'rgba(7,27,43,0.16)',
    spinner: '#19C7A0',
    headingFont: undefined,
  },
};

const P = THEMES[THEME];

// Illustration strip + wavy edge tuning.
const BANNER_HEIGHT = 120; // height of the illustration strip under the top bar
const WAVE_HEIGHT = 36;    // height of the wavy edge under the green block

const rgba = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

const LANG_CHIPS = [
  { label: 'EN', code: 'en', a11y: 'English' },
  { label: 'RU', code: 'ru', a11y: 'Roman Urdu' },
  { label: 'اردو', code: 'ur', a11y: 'Urdu' },
];

// ─── Official Google "G" SVG Logo ────────────────────────────────────────────

const GoogleGLogo = ({ size = 24 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="#4285F4"
    />
    <Path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <Path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      fill="#FBBC05"
    />
    <Path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      fill="#EA4335"
    />
  </Svg>
);

// ─── Google Sign-In Demo Modal ────────────────────────────────────────────────

const GoogleModal = ({ visible, onClose }) => {
  const insets = useSafeAreaInsets();
  const { language } = useLanguage();
  const [step, setStep] = useState('idle'); // idle | loading | success

  const handleGoogleSignIn = useCallback(() => {
    setStep('loading');
    setTimeout(() => setStep('success'), 1600);
  }, []);

  const handleClose = useCallback(() => {
    onClose();
    // Reset after animation ends so user doesn't see state change while closing
    setTimeout(() => setStep('idle'), 400);
  }, [onClose]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={handleClose}
    >
      <View style={modal.overlay}>
        <TouchableOpacity style={modal.backdrop} activeOpacity={1} onPress={handleClose} />
        <View style={[modal.sheet, { paddingBottom: Math.max(insets.bottom, 16) + 20 }]}>
          <TouchableOpacity style={[modal.closeBtn, language === 'ur' ? { left: 20 } : { right: 20 }]} onPress={handleClose} activeOpacity={0.7}>
            <X size={24} color="#111" strokeWidth={2.5} />
          </TouchableOpacity>

          {step === 'success' ? (
            <View style={modal.centeredBlock}>
              <View style={modal.successCircle}>
                <CheckCircle size={44} color="#1A7F37" strokeWidth={2} />
              </View>
              <Text style={modal.successTitle}>{language === 'ur' ? 'گوگل منسلک ہو گیا!' : 'Google Connected!'}</Text>
              <Text style={modal.successSub}>
                {language === 'ur' ? 'پروڈکشن بلڈ میں، اب آپ اپنے گوگل اکاؤنٹ کے ذریعے سائن ان ہوں گے۔' : 'In the production build, you would now be signed in via your Google account.'}
                {'\n\n'}{language === 'ur' ? 'اگلی ریلیز میں OAuth 2.0 + Firebase Authentication شامل کیا جائے گا۔' : 'OAuth 2.0 + Firebase Authentication will be integrated in the next release.'}
              </Text>
              <View style={modal.infoBadge}>
                <Text style={modal.infoBadgeText}>{language === 'ur' ? '🔜 ورژن 2.0 میں آ رہا ہے' : '🔜  Coming in v2.0'}</Text>
              </View>
              <TouchableOpacity style={modal.actionBtn} onPress={handleClose} activeOpacity={0.8}>
                <Text style={modal.actionBtnText}>{language === 'ur' ? 'سمجھ گیا' : 'Got it'}</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={modal.centeredBlock}>
              {/* Google logo circle */}
              <View style={modal.googleLogoBox}>
                <GoogleGLogo size={40} />
              </View>
              <Text style={modal.modalTitle}>{language === 'ur' ? 'گوگل کے ساتھ سائن ان کریں' : 'Sign in with Google'}</Text>
              <Text style={modal.modalSub}>
                {language === 'ur' ? 'کراچی کمپلینٹ پورٹل میں تیزی سے سائن ان کرنے کے لیے اپنا گوگل اکاؤنٹ استعمال کریں۔' : 'Use your Google account to quickly sign in to Karachi Complaint Portal.'}
              </Text>

              {/* Fake account selector */}
              <View style={modal.accountRow}>
                <View style={modal.accountAvatar}>
                  <Text style={modal.accountAvatarTxt}>{language === 'ur' ? 'ڈ' : 'U'}</Text>
                </View>
                <View style={modal.accountInfo}>
                  <Text style={modal.accountName}>{language === 'ur' ? 'ڈیمو صارف' : 'Demo User'}</Text>
                  <Text style={modal.accountEmail}>demo@gmail.com</Text>
                </View>
                <View style={modal.accountCheck}>
                  <View style={modal.radioFill} />
                </View>
              </View>

              <TouchableOpacity
                style={[modal.actionBtn, step === 'loading' && { opacity: 0.7 }]}
                onPress={handleGoogleSignIn}
                disabled={step === 'loading'}
                activeOpacity={0.8}
              >
                {step === 'loading' ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={modal.actionBtnText}>{language === 'ur' ? 'بطور ڈیمو صارف جاری رکھیں' : 'Continue as Demo User'}</Text>
                )}
              </TouchableOpacity>

              <Text style={modal.modalDisclaimer}>
                {language === 'ur' ? 'جاری رکھ کر، گوگل آپ کا نام، ای میل اور پروفائل تصویر کراچی کمپلینٹ پورٹل کے ساتھ شیئر کرے گا۔' : 'By continuing, Google will share your name, email, and profile picture with Karachi Complaint Portal.'}
              </Text>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

// ─── Phone OTP Demo Modal ─────────────────────────────────────────────────────

const PhoneModal = ({ visible, onClose }) => {
  const insets = useSafeAreaInsets();
  const { language, toUrduNumerals } = useLanguage();
  const { signInWithPhone, verifyPhoneOTP } = useAuth();
  
  const [step, setStep]         = useState('phone'); // phone | otp | success
  const [phoneNum, setPhoneNum] = useState('');
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [sending, setSending]   = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const otpRefs = useRef([]);

  const handleSendOTP = useCallback(async () => {
    // Format Phone
    let digits = phoneNum.replace(/\D/g, '');
    if (digits.startsWith('92')) {
      // already has country code
    } else if (digits.startsWith('0')) {
      digits = '92' + digits.substring(1);
    } else {
      digits = '92' + digits;
    }
    const formattedPhone = '+' + digits;
    
    if (formattedPhone.length < 13) {
      Alert.alert(language === 'ur' ? 'غلط نمبر' : 'Invalid Number', language === 'ur' ? 'براہ کرم ایک درست فون نمبر درج کریں۔' : 'Please enter a valid 10-digit phone number (e.g. 300 1234567).');
      return;
    }
    setSending(true);
    const res = await signInWithPhone(formattedPhone);
    setSending(false);
    
    if (res.ok) {
      setConfirmation(res.confirmation);
      setStep('otp');
    } else {
      Alert.alert(language === 'ur' ? 'خرابی' : 'Error', res.error);
    }
  }, [phoneNum, language, signInWithPhone]);

  const handleOtpChange = useCallback((text, idx) => {
    setOtpDigits(prev => {
      const next = [...prev];
      next[idx] = text;
      return next;
    });
    if (text && idx < 5) otpRefs.current[idx + 1]?.focus();
  }, []);

  const handleVerify = useCallback(async () => {
    if (!confirmation) return;
    setSending(true);
    const code = otpDigits.join('');
    const res = await verifyPhoneOTP(confirmation, code);
    setSending(false);
    
    if (res.ok) {
      setStep('success');
      // RootNavigator will automatically pick up the login state
    } else {
      Alert.alert(language === 'ur' ? 'خرابی' : 'Error', res.error);
    }
  }, [confirmation, otpDigits, verifyPhoneOTP, language]);

  const handleClose = useCallback(() => {
    onClose();
    setTimeout(() => {
      setStep('phone');
      setPhoneNum('');
      setOtpDigits(['', '', '', '', '', '']);
      setSending(false);
      setConfirmation(null);
    }, 400);
  }, [onClose]);

  const isOtpComplete = otpDigits.every(d => d.length === 1);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={handleClose}
    >
      <View style={modal.overlay}>
        <TouchableOpacity style={modal.backdrop} activeOpacity={1} onPress={handleClose} />
        <View style={[modal.sheet, { paddingBottom: Math.max(insets.bottom, 16) + 20 }]}>
          <TouchableOpacity style={[modal.closeBtn, language === 'ur' ? { left: 20 } : { right: 20 }]} onPress={handleClose} activeOpacity={0.7}>
            <X size={24} color="#111" strokeWidth={2.5} />
          </TouchableOpacity>

          {step === 'success' ? (
            <View style={modal.centeredBlock}>
              <View style={modal.successCircle}>
                <CheckCircle size={44} color="#1A7F37" strokeWidth={2} />
              </View>
              <Text style={modal.successTitle}>{language === 'ur' ? 'فون کی تصدیق ہو گئی!' : 'Phone Verified!'}</Text>
              <Text style={modal.successSub}>
                {language === 'ur' ? 'پروڈکشن میں، ایس ایم ایس او ٹی پی ٹویلیو / فائر بیس فون آتھ کے ذریعے بھیجا جاتا ہے اور سرور پر اس کی تصدیق کی جاتی ہے۔' : 'In production, SMS OTP is sent via Twilio / Firebase Phone Auth and verified server-side.'}
                {'\n\n'}{language === 'ur' ? 'اگلی ریلیز میں مکمل فون لاگ ان دستیاب ہوگا۔' : 'Full phone login will be available in the next release.'}
              </Text>
              <View style={modal.infoBadge}>
                <Text style={modal.infoBadgeText}>{language === 'ur' ? '🔜 ورژن 2.0 میں آ رہا ہے' : '🔜  Coming in v2.0'}</Text>
              </View>
              <TouchableOpacity style={modal.actionBtn} onPress={handleClose} activeOpacity={0.8}>
                <Text style={modal.actionBtnText}>{language === 'ur' ? 'سمجھ گیا' : 'Got it'}</Text>
              </TouchableOpacity>
            </View>

          ) : step === 'otp' ? (
            <View style={modal.centeredBlock}>
              <View style={[modal.googleLogoBox, { backgroundColor: '#E8F5E9' }]}>
                <Smartphone size={32} color="#1e4620" />
              </View>
              <Text style={modal.modalTitle}>{language === 'ur' ? 'او ٹی پی درج کریں' : 'Enter OTP'}</Text>
              <Text style={modal.modalSub}>
                {language === 'ur' ? `ایک ${toUrduNumerals(6)} ہندسوں کا کوڈ بھیجا گیا ہے` : 'A 6-digit code was sent to'}{'\n'}
                <Text style={{ fontWeight: '800', color: '#000' }}>{language === 'ur' ? toUrduNumerals(phoneNum) : phoneNum}</Text>
              </Text>

              <View style={modal.otpRow}>
                {otpDigits.map((digit, i) => (
                  <TextInput
                    key={i}
                    ref={el => { otpRefs.current[i] = el; }}
                    style={[modal.otpBox, digit ? modal.otpBoxFilled : {}]}
                    maxLength={1}
                    keyboardType="number-pad"
                    value={language === 'ur' && digit ? toUrduNumerals(digit) : digit}
                    onChangeText={text => handleOtpChange(language === 'ur' ? text.replace(/[٠-٩]/g, d => '0123456789'['٠١٢٣٤٥٦٧٨٩'.indexOf(d)]) : text, i)}
                    selectTextOnFocus
                  />
                ))}
              </View>

              <Text style={modal.demoHint}>
                {language === 'ur' ? <Text>💡 ڈیمو: کوڈ <Text style={{ fontWeight: '800' }}>{toUrduNumerals('123456')}</Text> کے طور پر خودکار بھرا گیا ہے</Text> : <Text>💡 Demo: code auto-filled as <Text style={{ fontWeight: '800' }}>123456</Text></Text>}
              </Text>

              <TouchableOpacity
                style={[modal.actionBtn, (!isOtpComplete || sending) && { opacity: 0.6 }]}
                onPress={handleVerify}
                disabled={!isOtpComplete || sending}
                activeOpacity={0.8}
              >
                {sending ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={modal.actionBtnText}>{language === 'ur' ? 'تصدیق کریں اور سائن ان کریں' : 'Verify & Sign In'}</Text>
                )}
              </TouchableOpacity>
            </View>

          ) : (
            <View style={modal.centeredBlock}>
              <View style={[modal.googleLogoBox, { backgroundColor: '#E8F5E9' }]}>
                <Phone size={32} color="#1e4620" />
              </View>
              <Text style={modal.modalTitle}>{language === 'ur' ? 'فون سائن ان' : 'Phone Sign In'}</Text>
              <Text style={modal.modalSub}>
                {language === 'ur' ? 'اپنا پاکستانی موبائل نمبر درج کریں۔ ہم ایک بار کا تصدیقی کوڈ بھیجیں گے۔' : "Enter your Pakistani mobile number. We'll send a one-time verification code."}
              </Text>

              <View style={modal.phoneRow}>
                <View style={modal.countryCode}>
                  <Text style={modal.countryCodeTxt}>{language === 'ur' ? '🇵🇰 +۹۲' : '🇵🇰 +92'}</Text>
                </View>
                <TextInput
                  style={[modal.phoneInput, { textAlign: language === 'ur' ? 'right' : 'left' }]}
                  placeholder={language === 'ur' ? toUrduNumerals('300 1234567') : "300 1234567"}
                  placeholderTextColor="#aaa"
                  keyboardType="phone-pad"
                  value={language === 'ur' && phoneNum ? toUrduNumerals(phoneNum) : phoneNum}
                  onChangeText={text => {
                    const englishNumbers = text.replace(/[٠-٩]/g, d => '0123456789'['٠١٢٣٤٥٦٧٨٩'.indexOf(d)]);
                    setPhoneNum(englishNumbers);
                  }}
                  maxLength={11}
                />
              </View>

              <TouchableOpacity
                style={[modal.actionBtn, (!phoneNum || sending) && { opacity: 0.5 }]}
                onPress={handleSendOTP}
                disabled={!phoneNum || sending}
                activeOpacity={0.8}
              >
                {sending ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={modal.actionBtnText}>{language === 'ur' ? 'او ٹی پی بھیجیں' : 'Send OTP'}</Text>
                )}
              </TouchableOpacity>

              <Text style={modal.modalDisclaimer}>
                {language === 'ur' ? 'ایس ایم ایس کے معیاری چارجز لاگو ہو سکتے ہیں۔ پروڈکشن میں، او ٹی پی ٹویلیو ایس ایم ایس گیٹ وے کے ذریعے بھیجا جاتا ہے۔' : 'Standard SMS rates may apply. In production, OTP is delivered via Twilio SMS Gateway.'}
              </Text>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

// ─── Custom Error Modal ───────────────────────────────────────────────────────

const ErrorModal = ({ visible, title, message, onClose, language }) => {
  const insets = useSafeAreaInsets();
  
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={[modal.overlay, { justifyContent: 'center', alignItems: 'center' }]}>
        <TouchableOpacity style={modal.backdrop} activeOpacity={1} onPress={onClose} />
        <View style={[modal.sheet, { 
          paddingBottom: 24, 
          paddingTop: 24,
          minHeight: 280, 
          justifyContent: 'center',
          width: '85%',
          borderRadius: 28
        }]}>
          <View style={modal.centeredBlock}>
            <View style={[modal.successCircle, { backgroundColor: '#FEE2E2' }]}>
              <AlertCircle size={44} color="#DC2626" strokeWidth={2} />
            </View>
            <Text style={[modal.successTitle, { color: '#DC2626' }]}>{title}</Text>
            <Text style={modal.successSub}>{message}</Text>
            <TouchableOpacity style={[modal.actionBtn, { backgroundColor: '#DC2626', marginTop: 10 }]} onPress={onClose} activeOpacity={0.8}>
              <Text style={modal.actionBtnText}>
                {language === 'ur' ? 'ٹھیک ہے' : language === 'ru' ? 'Theek hai' : 'OK'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

// ─── Modal Styles ─────────────────────────────────────────────────────────────

const modal = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingBottom: 16, // overridden inline with safe-area insets
    paddingTop: 16,
    minHeight: 380,
  },
  closeBtn: {
    position: 'absolute',
    top: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  centeredBlock: {
    alignItems: 'center',
    paddingTop: 8,
  },
  // Logo circle
  googleLogoBox: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#111',
    marginBottom: 8,
    textAlign: 'center',
  },
  modalSub: {
    fontSize: 14,
    color: '#555',
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 24,
    fontWeight: '500',
  },
  // Account row
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F6F8FA',
    borderRadius: 16,
    padding: 14,
    width: '100%',
    marginBottom: 20,
    borderWidth: 1.5,
    borderColor: '#1e4620',
  },
  accountAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#4285F4',
    justifyContent: 'center',
    alignItems: 'center',
  },
  accountAvatarTxt: {
    color: '#fff',
    fontWeight: '900',
    fontSize: 18,
  },
  accountInfo: {
    flex: 1,
    marginStart: 12,
  },
  accountName: {
    fontWeight: '800',
    fontSize: 15,
    color: '#111',
  },
  accountEmail: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  accountCheck: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#1e4620',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioFill: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#1e4620',
  },
  // Main action button
  actionBtn: {
    width: '100%',
    height: 54,
    backgroundColor: '#1e4620',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
    elevation: 4,
    shadowColor: '#1e4620',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  actionBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  modalDisclaimer: {
    fontSize: 11,
    color: '#999',
    textAlign: 'center',
    lineHeight: 16,
    paddingHorizontal: 8,
  },
  // Success
  successCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#DAFBE1',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#111',
    marginBottom: 10,
  },
  successSub: {
    fontSize: 14,
    color: '#555',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 20,
    fontWeight: '500',
  },
  infoBadge: {
    backgroundColor: '#FFF8E1',
    borderRadius: 99,
    paddingHorizontal: 20,
    paddingVertical: 8,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#FFD54F',
  },
  infoBadgeText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#795548',
  },
  // Phone
  phoneRow: {
    flexDirection: 'row',
    width: '100%',
    marginBottom: 20,
    gap: 10,
  },
  countryCode: {
    height: 54,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: '#F6F8FA',
    borderWidth: 1,
    borderColor: '#ddd',
    justifyContent: 'center',
    alignItems: 'center',
  },
  countryCodeTxt: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111',
  },
  phoneInput: {
    flex: 1,
    height: 54,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    paddingHorizontal: 16,
    fontSize: 16,
    fontWeight: '600',
    color: '#111',
    backgroundColor: '#F6F8FA',
  },
  // OTP
  otpRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  otpBox: {
    width: 44,
    height: 52,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#ddd',
    backgroundColor: '#F6F8FA',
    textAlign: 'center',
    fontSize: 22,
    fontWeight: '800',
    color: '#111',
  },
  otpBoxFilled: {
    borderColor: '#1e4620',
    backgroundColor: '#E8F5E9',
  },
  demoHint: {
    fontSize: 12,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
  },
});

// ─── Main LoginScreen ─────────────────────────────────────────────────────────
const LoginScreen = ({ navigation }) => {
  const { login, signInWithGoogle } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const insets = useSafeAreaInsets();
  const { width: W } = useWindowDimensions();
  const passwordRef = useRef(null);
  const isRTL = language === 'ur';
  const TopIcon = isRTL ? ArrowLeft : ArrowRight;

  const [email, setEmail]                     = useState('');
  const [password, setPassword]               = useState('');
  const [showPassword, setShowPassword]       = useState(false);
  const [emailFocused, setEmailFocused]       = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [loading, setLoading]                 = useState(false);
  const [loginSuccess, setLoginSuccess]       = useState(false);
  const [googleLoading, setGoogleLoading]     = useState(false);
  const [phoneModalVisible, setPhoneModal]    = useState(false);
  const [errorModalVisible, setErrorModal]    = useState(false);
  const [errorContent, setErrorContent]       = useState({ title: '', message: '' });

  const showError = (title, message) => {
    setErrorContent({ title, message });
    setErrorModal(true);
  };

  const handleLogin = useCallback(async () => {
    if (loading) return;
    if (!validateEmail(email)) {
      showError(
        language === 'ur' ? 'غلط ای میل' : language === 'ru' ? 'Ghalat Email' : 'Invalid Email',
        language === 'ur' ? 'براہ کرم ایک درست ای میل ایڈریس درج کریں۔' : language === 'ru' ? 'Baraye meharbani durust email address darj karein.' : 'Please enter a valid email address.'
      );
      return;
    }
    if (password.length < 1) {
      showError(
        language === 'ur' ? 'پاسورڈ درکار ہے' : language === 'ru' ? 'Password Darkar Hai' : 'Password Required',
        language === 'ur' ? 'براہ کرم اپنا پاسورڈ درج کریں۔' : language === 'ru' ? 'Baraye meharbani apna password darj karein.' : 'Please enter your password.'
      );
      return;
    }

    setLoading(true);
    const result = await login(email.trim(), password);
    
    if (result.ok) {
      setLoginSuccess(true);
      // We do NOT set loading to false here. We let the button stay in the success
      // state while the RootNavigator cross-fades over 400ms to the MainTabNavigator.
    } else {
      setLoading(false);
      showError(
        language === 'ur' ? 'لاگ ان ناکام' : language === 'ru' ? 'Login Nakaam' : 'Login Failed',
        language === 'ur' ? 'براہ کرم اپنی اسناد چیک کریں اور دوبارہ کوشش کریں۔' : language === 'ru' ? 'Baraye meharbani apni tafseelaat check karein aur dobara koshish karein.' : result.error ?? 'Please check your credentials and try again.'
      );
    }
  }, [email, password, login, language, loading]);

  const handleGoogleAuth = useCallback(async () => {
    if (googleLoading) return;
    setGoogleLoading(true);
    const result = await signInWithGoogle();
    setGoogleLoading(false);
    
    if (!result.ok) {
      if (result.error !== 'Sign in action cancelled') { // ignore cancellation errors
        showError(
          language === 'ur' ? 'گوگل سائن ان ناکام' : 'Google Sign-In Failed',
          result.error
        );
      }
    }
  }, [signInWithGoogle, language, googleLoading]);

  const align = { textAlign: isRTL ? 'right' : 'left', writingDirection: isRTL ? 'rtl' : 'ltr' };
  const latinCaps = isRTL ? null : { textTransform: 'uppercase', letterSpacing: 1.2 };

  return (
    <>
      <SafeAreaView style={styles.root} edges={['top', 'left', 'right']}>
        <StatusBar barStyle="dark-content" backgroundColor={P.surface} translucent={false} />

        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            style={styles.flex}
            contentContainerStyle={[
              styles.content,
              { paddingBottom: Math.max(insets.bottom, 12) + 20 },
            ]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* ── Top bar: language pill + arrow ── */}
            <View style={[styles.topBar, isRTL && styles.rowReverse]}>
              <View style={[styles.langPill, isRTL && styles.rowReverse]}>
                {LANG_CHIPS.map((l) => {
                  const active = language === l.code;
                  return (
                    <TouchableOpacity
                      key={l.code}
                      style={[styles.langChip, active && styles.langChipActive]}
                      onPress={() => setLanguage(l.code)}
                      activeOpacity={0.7}
                      accessibilityRole="button"
                      accessibilityLabel={l.a11y}
                      accessibilityState={{ selected: active }}
                    >
                      <Text
                        maxFontSizeMultiplier={1.2}
                        style={[styles.langChipText, active && styles.langChipTextActive]}
                      >
                        {l.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <TouchableOpacity
                style={styles.topArrow}
                activeOpacity={0.7}
                onPress={() => navigation.goBack()}
                accessibilityRole="button"
                accessibilityLabel="Back"
              >
                <TopIcon size={24} color={P.border} strokeWidth={2.2} />
              </TouchableOpacity>
            </View>

            {/* ── Illustration strip ── */}
            <View style={{ width: W, height: BANNER_HEIGHT, backgroundColor: P.bg }}>
              <Image
                source={AUTH_BG}
                resizeMode="cover"
                style={{ width: W, height: BANNER_HEIGHT }}
              />
              {/* soft blend into the green block below */}
              <View pointerEvents="none" style={styles.bannerBlend}>
                {Array.from({ length: 8 }, (_, i) => (
                  <View
                    key={i}
                    style={{ flex: 1, backgroundColor: rgba(P.bg, (i + 1) / 8) }}
                  />
                ))}
              </View>
            </View>

            {/* ── Welcome block (green) with wavy bottom edge ── */}
            <View style={styles.welcome}>
              <Text
                maxFontSizeMultiplier={1.25}
                style={[styles.heading, align, isRTL && styles.headingUrdu]}
              >
                {t('welcomeBack')}
              </Text>
              <Text
                maxFontSizeMultiplier={1.35}
                style={[styles.subheading, align, isRTL && styles.subheadingUrdu]}
              >
                {t('loginSubtitle')}
              </Text>
            </View>
            <Svg
              width={W}
              height={WAVE_HEIGHT}
              viewBox="0 0 360 40"
              preserveAspectRatio="none"
              style={styles.wave}
            >
              <Path
                d="M0 0 H360 V6 C 335 2 315 8 285 18 C 245 32 205 30 165 24 C 125 18 90 20 60 30 C 40 36 18 38 0 34 Z"
                fill={P.bg}
              />
            </Svg>

            {/* ── Form ── */}
            <View style={styles.form}>
              {/* Email */}
              <View style={styles.group}>
                <Text maxFontSizeMultiplier={1.25} style={[styles.label, align]}>
                  {t('emailAddress')}
                </Text>
                <View
                  style={[
                    styles.box,
                    isRTL && styles.rowReverse,
                    emailFocused && styles.boxFocused,
                  ]}
                >
                  <Mail size={18} color={P.icon} strokeWidth={2} />
                  <TextInput
                    style={[styles.input, { textAlign: isRTL ? 'right' : 'left' }]}
                    accessibilityLabel={t('emailAddress')}
                    placeholder={language === 'ur' ? "آپکا@ای میل.کام" : "you@example.com"}
                    placeholderTextColor={P.placeholder}
                    selectionColor={P.focus}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    value={email}
                    onChangeText={setEmail}
                    onFocus={() => setEmailFocused(true)}
                    onBlur={() => setEmailFocused(false)}
                    returnKeyType="next"
                    onSubmitEditing={() => passwordRef.current && passwordRef.current.focus()}
                  />
                </View>
              </View>

              {/* Password */}
              <View style={styles.group}>
                <Text maxFontSizeMultiplier={1.25} style={[styles.label, align]}>
                  {t('password')}
                </Text>
                <View
                  style={[
                    styles.box,
                    isRTL && styles.rowReverse,
                    passwordFocused && styles.boxFocused,
                  ]}
                >
                  <Lock size={18} color={P.icon} strokeWidth={2} />
                  <TextInput
                    ref={passwordRef}
                    style={[styles.input, { textAlign: isRTL ? 'right' : 'left' }]}
                    accessibilityLabel={t('password')}
                    placeholder={language === 'ur' ? "آپ کا پاسورڈ" : "Your password"}
                    placeholderTextColor={P.placeholder}
                    selectionColor={P.focus}
                    secureTextEntry={!showPassword}
                    value={password}
                    onChangeText={setPassword}
                    onFocus={() => setPasswordFocused(true)}
                    onBlur={() => setPasswordFocused(false)}
                    returnKeyType="done"
                    onSubmitEditing={handleLogin}
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(p => !p)}
                    hitSlop={10}
                    accessibilityRole="button"
                    accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword
                      ? <Eye size={18} color={P.icon} strokeWidth={2} />
                      : <EyeOff size={18} color={P.icon} strokeWidth={2} />
                    }
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  style={[styles.forgot, { alignSelf: isRTL ? 'flex-start' : 'flex-end' }]}
                  onPress={() => navigation.navigate('ForgotPassword')}
                  hitSlop={8}
                  accessibilityRole="button"
                >
                  <Text maxFontSizeMultiplier={1.3} style={styles.forgotText}>
                    {t('forgotPassword')}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Login Button */}
              <TouchableOpacity
                style={[
                  styles.primaryBtn,
                  (loading || loginSuccess) && { opacity: 0.9 },
                  loginSuccess && { backgroundColor: '#10B981' },
                ]}
                activeOpacity={0.85}
                onPress={handleLogin}
                disabled={loading || loginSuccess}
                accessibilityRole="button"
                accessibilityState={{ busy: loading, disabled: loading || loginSuccess }}
              >
                {loginSuccess ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <CheckCircle size={20} color="#fff" />
                    <Text style={[styles.primaryBtnText, latinCaps]}>
                      {language === 'ur' ? 'خوش آمدید' : 'Welcome'}
                    </Text>
                  </View>
                ) : loading ? (
                  <ActivityIndicator color={P.buttonText} />
                ) : (
                  <Text maxFontSizeMultiplier={1.3} style={[styles.primaryBtnText, latinCaps]}>
                    {t('login')}
                  </Text>
                )}
              </TouchableOpacity>

              {/* Divider */}
              <View style={styles.dividerRow}>
                <View style={styles.dividerLine} />
                <Text maxFontSizeMultiplier={1.2} style={[styles.dividerText, latinCaps]}>
                  {t('orContinueWith')}
                </Text>
                <View style={styles.dividerLine} />
              </View>

              {/* Social Buttons */}
              <View style={[styles.socialRow, isRTL && styles.rowReverse]}>
                {/* Google */}
                <TouchableOpacity
                  style={[styles.socialBtn, googleLoading && { opacity: 0.7 }]}
                  activeOpacity={0.65}
                  onPress={handleGoogleAuth}
                  disabled={googleLoading}
                  accessibilityRole="button"
                >
                  {googleLoading ? (
                    <ActivityIndicator size="small" color="#4285F4" />
                  ) : (
                    <GoogleGLogo size={20} />
                  )}
                  <Text maxFontSizeMultiplier={1.3} style={styles.socialText}>
                    {language === 'ur' ? 'گوگل' : 'Google'}
                  </Text>
                </TouchableOpacity>

                {/* Phone */}
                <TouchableOpacity
                  style={styles.socialBtn}
                  activeOpacity={0.65}
                  onPress={() => setPhoneModal(true)}
                  accessibilityRole="button"
                >
                  <Phone size={18} color={P.border} strokeWidth={2} />
                  <Text maxFontSizeMultiplier={1.3} style={styles.socialText}>
                    {language === 'ur' ? 'فون' : 'Phone'}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Sign up link */}
              <View style={[styles.footerRow, isRTL && styles.rowReverse]}>
                <Text maxFontSizeMultiplier={1.3} style={styles.footerText}>
                  {t('dontHaveAccount')}
                </Text>
                <TouchableOpacity
                  onPress={() => navigation.navigate('SignUp')}
                  hitSlop={10}
                  accessibilityRole="button"
                >
                  <Text maxFontSizeMultiplier={1.3} style={styles.footerLink}>
                    {t('createOne')}
                  </Text>
                </TouchableOpacity>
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

      {/* Modals rendered outside the screen so they overlay correctly */}
      <PhoneModal  visible={phoneModalVisible}  onClose={() => setPhoneModal(false)} />
      <ErrorModal  visible={errorModalVisible}  onClose={() => setErrorModal(false)} language={language} title={errorContent.title} message={errorContent.message} />
    </>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  root: {
    flex: 1,
    backgroundColor: P.surface,
  },
  rowReverse: {
    flexDirection: 'row-reverse',
  },
  content: {
    flexGrow: 1,
    backgroundColor: P.surface,
  },

  // Top bar
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 12,
  },
  langPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 4,
    paddingVertical: 3,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: rgba(P.border, 0.35),
    backgroundColor: 'transparent',
  },
  langChip: {
    minWidth: 38,
    minHeight: 32,
    paddingHorizontal: 10,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  langChipActive: {
    backgroundColor: P.border,
  },
  langChipText: {
    fontSize: 12,
    fontWeight: '800',
    color: P.border,
  },
  langChipTextActive: {
    color: '#FFFFFF',
  },
  topArrow: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Banner + welcome block
  bannerBlend: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 24,
  },
  welcome: {
    backgroundColor: P.bg,
    paddingHorizontal: 24,
    paddingTop: 4,
    paddingBottom: 6,
  },
  heading: {
    color: P.onBg,
    fontFamily: P.headingFont,
    fontSize: 32,
    fontWeight: 'bold',
    lineHeight: 40,
  },
  headingUrdu: {
    fontSize: 30,
    lineHeight: 52,
  },
  subheading: {
    color: P.onBg,
    fontSize: 15,
    lineHeight: 21,
    marginTop: 2,
  },
  subheadingUrdu: {
    fontSize: 15,
    lineHeight: 28,
  },
  wave: {
    marginTop: -1,
  },

  // Form
  form: {
    paddingHorizontal: 24,
    paddingTop: 10,
  },
  group: {
    marginBottom: 14,
  },
  label: {
    color: P.label,
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 8,
  },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    height: 50,
    paddingHorizontal: 18,
    borderRadius: 25,
    borderWidth: 1.5,
    borderColor: P.border,
    backgroundColor: P.field,
  },
  boxFocused: {
    borderWidth: 2.5,
    borderColor: P.focus,
    paddingHorizontal: 17,
  },
  input: {
    flex: 1,
    color: P.text,
    fontSize: 15.5,
    paddingVertical: 0,
    paddingHorizontal: 0,
    height: '100%',
  },
  forgot: {
    marginTop: 8,
  },
  forgotText: {
    color: P.link,
    fontSize: 12.5,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },

  // Actions
  primaryBtn: {
    height: 52,
    borderRadius: 26,
    backgroundColor: P.button,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  primaryBtnText: {
    color: P.buttonText,
    fontSize: 15.5,
    fontWeight: '800',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 22,
    marginBottom: 18,
  },
  dividerLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth * 2,
    backgroundColor: P.hairline,
  },
  dividerText: {
    color: P.muted,
    fontSize: 11,
    fontWeight: '600',
  },
  socialRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 22,
  },
  socialBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 50,
    borderRadius: 25,
    borderWidth: 1.5,
    borderColor: P.border,
    backgroundColor: P.field,
  },
  socialText: {
    color: P.text,
    fontSize: 15,
    fontWeight: '600',
  },
  footerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  footerText: {
    color: P.text,
    fontSize: 14.5,
  },
  footerLink: {
    color: P.link,
    fontSize: 14.5,
    fontWeight: '800',
  },

  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default LoginScreen;