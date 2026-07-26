import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import strings from '@/constants/i18n';
import { DebtType } from '@/types';
import { getDebtTypeColor } from '@/utils';

function Field({ label, value, onChangeText, keyboardType, placeholder, colors, multiline }: any) {
  return (
    <View style={f.field}>
      <Text style={[f.label, { color: colors.mutedForeground }]}>{label}</Text>
      <TextInput
        style={[f.input, { borderColor: value ? colors.primary : colors.border, color: colors.foreground, backgroundColor: colors.card }]}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType || 'default'}
        placeholder={placeholder || ''}
        placeholderTextColor={colors.mutedForeground}
        multiline={multiline}
      />
    </View>
  );
}
const f = StyleSheet.create({
  field: { marginBottom: 16 },
  label: { fontFamily: 'Inter_500Medium', fontSize: 13, marginBottom: 8 },
  input: { borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontFamily: 'Inter_400Regular', fontSize: 15, minHeight: 48 },
});

const DEBT_TYPES: { key: DebtType; enLabel: string; mlLabel: string; icon: string }[] = [
  { key: 'bank_emi', enLabel: 'Bank / Card EMI', mlLabel: 'ബാങ്ക് / കാർഡ് EMI', icon: 'credit-card' },
  { key: 'gold_loan', enLabel: 'Gold Loan', mlLabel: 'സ്വർണ വായ്പ', icon: 'circle' },
  { key: 'chitty', enLabel: 'Chitty / Kuri', mlLabel: 'ചിട്ടി / കുറി', icon: 'users' },
  { key: 'personal', enLabel: 'Personal Loan', mlLabel: 'വ്യക്തിഗത വായ്പ', icon: 'user' },
];

export default function AddDebtScreen() {
  const colors = useColors();
  const router = useRouter();
  const { language, addDebt } = useApp();
  const t = strings[language];

  const [debtType, setDebtType] = useState<DebtType>('bank_emi');
  const [lenderName, setLenderName] = useState('');
  const [monthlyPayment, setMonthlyPayment] = useState('');
  const [dueDayOfMonth, setDueDayOfMonth] = useState('');
  const [notes, setNotes] = useState('');

  // Bank EMI
  const [principalAmount, setPrincipalAmount] = useState('');
  const [interestRate, setInterestRate] = useState('');
  const [tenureMonths, setTenureMonths] = useState('');

  // Gold Loan
  const [loanAmount, setLoanAmount] = useState('');
  const [goldWeight, setGoldWeight] = useState('');
  const [goldInterest, setGoldInterest] = useState('');
  const [disbursalDate, setDisbursalDate] = useState('');
  const [goldTenure, setGoldTenure] = useState('');
  const [auctionRiskDate, setAuctionRiskDate] = useState('');

  // Chitty
  const [totalKuriValue, setTotalKuriValue] = useState('');
  const [installmentsPaid, setInstallmentsPaid] = useState('');
  const [totalInstallments, setTotalInstallments] = useState('');
  const [expectedPayout, setExpectedPayout] = useState('');

  // Personal
  const [borrowedAmount, setBorrowedAmount] = useState('');
  const [repaymentDate, setRepaymentDate] = useState('');

  const n = (v: string) => parseFloat(v.replace(/[^0-9.]/g, '')) || 0;
  const ni = (v: string) => parseInt(v.replace(/[^0-9]/g, ''), 10) || 0;

  const isValid = () => lenderName.trim() && monthlyPayment && dueDayOfMonth;

  const handleSave = async () => {
    if (!isValid()) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const base = {
      type: debtType,
      lenderName: lenderName.trim(),
      monthlyPayment: n(monthlyPayment),
      dueDayOfMonth: ni(dueDayOfMonth),
      notes: notes.trim() || undefined,
    };

    if (debtType === 'bank_emi') {
      await addDebt({ ...base, type: 'bank_emi', principalAmount: n(principalAmount), interestRate: n(interestRate), tenureRemainingMonths: ni(tenureMonths) });
    } else if (debtType === 'gold_loan') {
      await addDebt({ ...base, type: 'gold_loan', loanAmount: n(loanAmount), goldWeightGrams: n(goldWeight), interestRate: n(goldInterest), disbursalDate, tenureMonths: ni(goldTenure), auctionRiskDate: auctionRiskDate || undefined });
    } else if (debtType === 'chitty') {
      await addDebt({ ...base, type: 'chitty', totalKuriValue: n(totalKuriValue), installmentsPaid: ni(installmentsPaid), totalInstallments: ni(totalInstallments), expectedPayoutMonth: expectedPayout });
    } else {
      await addDebt({ ...base, type: 'personal', borrowedAmount: n(borrowedAmount), repaymentDate });
    }

    router.back();
  };

  return (
    <KeyboardAvoidingView style={[s.container, { backgroundColor: colors.background }]} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

        {/* Type Selector */}
        <Text style={[s.sectionLabel, { color: colors.mutedForeground }]}>{t.debtType}</Text>
        <View style={s.typeGrid}>
          {DEBT_TYPES.map(dt => {
            const active = debtType === dt.key;
            const color = getDebtTypeColor(dt.key);
            return (
              <TouchableOpacity
                key={dt.key}
                style={[s.typeBtn, { backgroundColor: active ? color : colors.card, borderColor: active ? color : colors.border }]}
                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setDebtType(dt.key); }}
              >
                <Feather name={dt.icon as any} size={20} color={active ? '#fff' : color} />
                <Text style={[s.typeBtnText, { color: active ? '#fff' : colors.foreground }]}>
                  {language === 'ml' ? dt.mlLabel : dt.enLabel}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Common fields */}
        <Text style={[s.sectionLabel, { color: colors.mutedForeground }]}>{language === 'ml' ? 'പൊതു വിവരങ്ങൾ' : 'General'}</Text>
        <Field label={t.lenderName} value={lenderName} onChangeText={setLenderName} colors={colors} />
        <Field label={t.monthlyPayment} value={monthlyPayment} onChangeText={setMonthlyPayment} keyboardType="numeric" colors={colors} placeholder="e.g. 5000" />
        <Field label={t.dueDayOfMonth} value={dueDayOfMonth} onChangeText={setDueDayOfMonth} keyboardType="numeric" colors={colors} placeholder="e.g. 5" />

        {/* Type-specific fields */}
        {debtType === 'bank_emi' && (
          <>
            <Text style={[s.sectionLabel, { color: colors.mutedForeground }]}>{language === 'ml' ? 'EMI വിവരങ്ങൾ' : 'EMI Details'}</Text>
            <Field label={t.principalAmount} value={principalAmount} onChangeText={setPrincipalAmount} keyboardType="numeric" colors={colors} />
            <Field label={t.interestRate} value={interestRate} onChangeText={setInterestRate} keyboardType="numeric" colors={colors} placeholder="e.g. 10.5" />
            <Field label={t.tenureMonths} value={tenureMonths} onChangeText={setTenureMonths} keyboardType="numeric" colors={colors} placeholder="e.g. 24" />
          </>
        )}

        {debtType === 'gold_loan' && (
          <>
            <Text style={[s.sectionLabel, { color: colors.mutedForeground }]}>{language === 'ml' ? 'സ്വർണ വായ്പ വിവരങ്ങൾ' : 'Gold Loan Details'}</Text>
            <Field label={t.loanAmount} value={loanAmount} onChangeText={setLoanAmount} keyboardType="numeric" colors={colors} />
            <Field label={t.goldWeightGrams} value={goldWeight} onChangeText={setGoldWeight} keyboardType="numeric" colors={colors} placeholder="e.g. 20" />
            <Field label={t.interestRate} value={goldInterest} onChangeText={setGoldInterest} keyboardType="numeric" colors={colors} placeholder="e.g. 18" />
            <Field label={t.disbursalDate} value={disbursalDate} onChangeText={setDisbursalDate} colors={colors} placeholder="DD-MM-YYYY" />
            <Field label={t.tenureMonths} value={goldTenure} onChangeText={setGoldTenure} keyboardType="numeric" colors={colors} placeholder="e.g. 12" />
            <Field label={t.auctionRiskDate} value={auctionRiskDate} onChangeText={setAuctionRiskDate} colors={colors} placeholder="DD-MM-YYYY (optional)" />
          </>
        )}

        {debtType === 'chitty' && (
          <>
            <Text style={[s.sectionLabel, { color: colors.mutedForeground }]}>{language === 'ml' ? 'കുറി വിവരങ്ങൾ' : 'Chitty Details'}</Text>
            <Field label={t.totalKuriValue} value={totalKuriValue} onChangeText={setTotalKuriValue} keyboardType="numeric" colors={colors} />
            <Field label={t.installmentsPaid} value={installmentsPaid} onChangeText={setInstallmentsPaid} keyboardType="numeric" colors={colors} placeholder="e.g. 3" />
            <Field label={t.totalInstallments} value={totalInstallments} onChangeText={setTotalInstallments} keyboardType="numeric" colors={colors} placeholder="e.g. 20" />
            <Field label={t.expectedPayoutMonth} value={expectedPayout} onChangeText={setExpectedPayout} colors={colors} placeholder="MM-YYYY" />
          </>
        )}

        {debtType === 'personal' && (
          <>
            <Text style={[s.sectionLabel, { color: colors.mutedForeground }]}>{language === 'ml' ? 'വ്യക്തിഗത വായ്പ' : 'Personal Loan'}</Text>
            <Field label={t.borrowedAmount} value={borrowedAmount} onChangeText={setBorrowedAmount} keyboardType="numeric" colors={colors} />
            <Field label={t.repaymentDate} value={repaymentDate} onChangeText={setRepaymentDate} colors={colors} placeholder="DD-MM-YYYY" />
          </>
        )}

        <Field label={t.notes} value={notes} onChangeText={setNotes} colors={colors} multiline />

        {/* Save */}
        <TouchableOpacity
          style={[s.saveBtn, { backgroundColor: isValid() ? colors.primary : colors.muted }]}
          onPress={handleSave}
          disabled={!isValid()}
        >
          <Text style={[s.saveBtnText, { color: isValid() ? '#fff' : colors.mutedForeground }]}>{t.save}</Text>
        </TouchableOpacity>
        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 20 },
  sectionLabel: { fontFamily: 'Inter_500Medium', fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 12, marginTop: 4 },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
  typeBtn: {
    flexBasis: '47%', flexGrow: 1, padding: 14, borderRadius: 14, borderWidth: 1.5,
    alignItems: 'center', gap: 8,
  },
  typeBtnText: { fontFamily: 'Inter_600SemiBold', fontSize: 13, textAlign: 'center' },
  saveBtn: { paddingVertical: 18, borderRadius: 16, alignItems: 'center', marginTop: 8 },
  saveBtnText: { fontFamily: 'Inter_700Bold', fontSize: 17 },
});
