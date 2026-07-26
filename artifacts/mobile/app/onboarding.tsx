import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import type { Language } from '@/constants/i18n';

export default function OnboardingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { completeOnboarding } = useApp();

  const [step, setStep] = useState<1 | 2>(1);
  const [lang, setLang] = useState<Language>('en');
  const [income, setIncome] = useState('');

  const isML = lang === 'ml';

  const handleLangSelect = (l: Language) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setLang(l);
  };

  const goToStep2 = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setStep(2);
  };

  const handleGetStarted = async () => {
    const val = parseInt(income.replace(/[^0-9]/g, ''), 10) || 0;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await completeOnboarding(val, lang);
  };

  const topPad = insets.top + (Platform.OS === 'web' ? 67 : 0);
  const botPad = insets.bottom + (Platform.OS === 'web' ? 34 : 0);

  if (step === 1) {
    return (
      <View style={[s.container, { backgroundColor: colors.primary }]}>
        <View style={[s.step1Content, { paddingTop: topPad + 40, paddingBottom: botPad + 30 }]}>
          {/* Logo area */}
          <View style={s.logoArea}>
            <View style={s.logoCircle}>
              <Feather name="trending-up" size={40} color={colors.primary} />
            </View>
            <Text style={s.appName}>Kadam</Text>
            <Text style={s.tagline}>
              {isML ? 'കേരള കുടുംബങ്ങൾക്കായുള്ള\nസമ്പൂർണ്ണ ധനകാര്യ സഹായി' : 'Your complete financial\ncompanion for Kerala'}
            </Text>
          </View>

          {/* Features */}
          <View style={s.features}>
            {[
              { icon: 'credit-card', en: 'Track all debts — EMI, Gold, Kuri', ml: 'EMI, സ്വർണ, കുറി — എല്ലാ കടവും' },
              { icon: 'dollar-sign', en: 'Log expenses in under 5 seconds', ml: '5 സെക്കൻഡിൽ ചെലവ് ചേർക്കുക' },
              { icon: 'shield', en: 'See exactly what you can afford', ml: 'ചെലവഴിക്കാം എന്ന് അറിയുക' },
            ].map((f) => (
              <View key={f.icon} style={s.featureRow}>
                <View style={s.featureIcon}>
                  <Feather name={f.icon as any} size={18} color={colors.primary} />
                </View>
                <Text style={s.featureText}>{isML ? f.ml : f.en}</Text>
              </View>
            ))}
          </View>

          {/* Language selection */}
          <Text style={s.chooseLang}>{isML ? 'ഭാഷ തിരഞ്ഞെടുക്കൂ' : 'Choose your language'}</Text>
          <View style={s.langRow}>
            <TouchableOpacity
              style={[s.langBtn, lang === 'en' && s.langBtnActive]}
              onPress={() => handleLangSelect('en')}
            >
              {lang === 'en' && <Feather name="check" size={14} color={colors.primary} style={s.langCheck} />}
              <Text style={[s.langBtnText, lang === 'en' && { color: colors.primary }]}>English</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[s.langBtn, lang === 'ml' && s.langBtnActive]}
              onPress={() => handleLangSelect('ml')}
            >
              {lang === 'ml' && <Feather name="check" size={14} color={colors.primary} style={s.langCheck} />}
              <Text style={[s.langBtnText, lang === 'ml' && { color: colors.primary }]}>മലയാളം</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={[s.continueBtn, { backgroundColor: colors.accent }]} onPress={goToStep2}>
            <Text style={[s.continueBtnText, { color: colors.foreground }]}>{isML ? 'തുടരുക' : 'Continue'}</Text>
            <Feather name="arrow-right" size={20} color={colors.foreground} />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[s.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={[s.step2Content, { paddingTop: topPad + 30, paddingBottom: botPad + 30 }]}
        keyboardShouldPersistTaps="handled"
      >
        <TouchableOpacity style={s.backBtn} onPress={() => setStep(1)}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </TouchableOpacity>

        <View style={s.step2Header}>
          <View style={[s.step2Icon, { backgroundColor: colors.surface }]}>
            <Feather name="trending-up" size={32} color={colors.primary} />
          </View>
          <Text style={[s.step2Title, { color: colors.foreground }]}>
            {isML ? 'മാസ വരുമാനം' : 'Monthly Income'}
          </Text>
          <Text style={[s.step2Subtitle, { color: colors.mutedForeground }]}>
            {isML
              ? 'ചെലവഴിക്കാവുന്ന തുക കണക്കാക്കാൻ ഇത് ഉപയോഗിക്കുന്നു. പിന്നീട് മാറ്റാം.'
              : 'Used to calculate your safe-to-spend amount. You can change this anytime.'}
          </Text>
        </View>

        <View style={[s.incomeCard, { backgroundColor: colors.card }]}>
          <Text style={[s.incomeLabel, { color: colors.mutedForeground }]}>
            {isML ? 'കൈയ്യിൽ കിട്ടുന്ന മാസ വരുമാനം' : 'Monthly take-home income'}
          </Text>
          <View style={[s.incomeInputRow, { borderColor: income ? colors.primary : colors.border }]}>
            <Text style={[s.currencySymbol, { color: colors.primary }]}>₹</Text>
            <TextInput
              style={[s.incomeInput, { color: colors.foreground }]}
              value={income}
              onChangeText={setIncome}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor={colors.mutedForeground}
              returnKeyType="done"
            />
          </View>
          {income ? (
            <Text style={[s.incomeParsed, { color: colors.primary }]}>
              {isML ? 'നിങ്ങളുടെ സുരക്ഷിത ചെലവ് ഇതിൽ നിന്ന് കണക്കാക്കും' : 'Your safe-to-spend will be calculated from this'}
            </Text>
          ) : null}
        </View>

        {/* Can skip */}
        <Text style={[s.skipNote, { color: colors.mutedForeground }]}>
          {isML ? 'ഒഴിവാക്കാം, പിന്നീട് ചേർക്കാം' : 'You can skip this and add it later'}
        </Text>

        <TouchableOpacity
          style={[s.startBtn, { backgroundColor: colors.primary }]}
          onPress={handleGetStarted}
        >
          <Text style={s.startBtnText}>{isML ? 'ആരംഭിക്കുക' : 'Get Started'}</Text>
          <Feather name="arrow-right" size={20} color="#fff" />
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  step1Content: { flex: 1, paddingHorizontal: 28 },
  logoArea: { alignItems: 'center', marginBottom: 40 },
  logoCircle: { width: 80, height: 80, borderRadius: 24, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  appName: { fontFamily: 'Inter_700Bold', fontSize: 36, color: '#fff', letterSpacing: -1, marginBottom: 10 },
  tagline: { fontFamily: 'Inter_400Regular', fontSize: 16, color: 'rgba(255,255,255,0.85)', textAlign: 'center', lineHeight: 24 },
  features: { marginBottom: 36 },
  featureRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  featureIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  featureText: { fontFamily: 'Inter_500Medium', fontSize: 15, color: 'rgba(255,255,255,0.95)', flex: 1, lineHeight: 20 },
  chooseLang: { fontFamily: 'Inter_600SemiBold', fontSize: 16, color: 'rgba(255,255,255,0.9)', textAlign: 'center', marginBottom: 14 },
  langRow: { flexDirection: 'row', gap: 12, marginBottom: 30 },
  langBtn: {
    flex: 1, paddingVertical: 16, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 6,
  },
  langBtnActive: { backgroundColor: '#fff' },
  langBtnText: { fontFamily: 'Inter_600SemiBold', fontSize: 16, color: 'rgba(255,255,255,0.9)' },
  langCheck: { marginRight: 2 },
  continueBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    paddingVertical: 18, borderRadius: 16,
  },
  continueBtnText: { fontFamily: 'Inter_700Bold', fontSize: 17 },
  step2Content: { paddingHorizontal: 24 },
  backBtn: { marginBottom: 24, alignSelf: 'flex-start', padding: 4 },
  step2Header: { alignItems: 'center', marginBottom: 32 },
  step2Icon: { width: 72, height: 72, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  step2Title: { fontFamily: 'Inter_700Bold', fontSize: 28, letterSpacing: -0.5, marginBottom: 10, textAlign: 'center' },
  step2Subtitle: { fontFamily: 'Inter_400Regular', fontSize: 15, textAlign: 'center', lineHeight: 22 },
  incomeCard: {
    borderRadius: 18, padding: 24, marginBottom: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 10, elevation: 4,
  },
  incomeLabel: { fontFamily: 'Inter_500Medium', fontSize: 13, marginBottom: 14 },
  incomeInputRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 2, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 12 },
  currencySymbol: { fontFamily: 'Inter_700Bold', fontSize: 24, marginRight: 8 },
  incomeInput: { flex: 1, fontFamily: 'Inter_700Bold', fontSize: 30, letterSpacing: -0.5 },
  incomeParsed: { fontFamily: 'Inter_400Regular', fontSize: 12, marginTop: 10 },
  skipNote: { fontFamily: 'Inter_400Regular', fontSize: 13, textAlign: 'center', marginBottom: 28 },
  startBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    paddingVertical: 18, borderRadius: 16,
  },
  startBtnText: { fontFamily: 'Inter_700Bold', fontSize: 17, color: '#fff' },
});
