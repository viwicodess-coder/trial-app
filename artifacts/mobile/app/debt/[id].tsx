import React from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import strings from '@/constants/i18n';
import { Debt, BankEmiDebt, GoldLoanDebt, ChittyDebt, PersonalDebt } from '@/types';
import { formatCurrency, getDebtTypeColor, getDebtTypeBg, getDebtTypeLabel, getDaysUntilDue, getDueDaysLabel, getUrgencyColor } from '@/utils';

function InfoRow({ label, value, colors }: { label: string; value: string; colors: any }) {
  return (
    <View style={r.infoRow}>
      <Text style={[r.infoLabel, { color: colors.mutedForeground }]}>{label}</Text>
      <Text style={[r.infoValue, { color: colors.foreground }]}>{value}</Text>
    </View>
  );
}
const r = StyleSheet.create({
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12 },
  infoLabel: { fontFamily: 'Inter_400Regular', fontSize: 14, flex: 1 },
  infoValue: { fontFamily: 'Inter_600SemiBold', fontSize: 14, textAlign: 'right', flex: 1 },
});

export default function DebtDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { language, debts, deleteDebt } = useApp();
  const t = strings[language];

  const debt = debts.find(d => d.id === id);

  if (!debt) {
    return (
      <View style={[s.container, { backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }]}>
        <Feather name="alert-circle" size={40} color={colors.mutedForeground} />
        <Text style={[s.notFound, { color: colors.foreground }]}>{language === 'ml' ? 'കിട്ടിയില്ല' : 'Not found'}</Text>
      </View>
    );
  }

  const typeColor = getDebtTypeColor(debt.type);
  const typeBg = getDebtTypeBg(debt.type);
  const days = getDaysUntilDue(debt.dueDayOfMonth);
  const urgency = getUrgencyColor(days);

  const handleDelete = () => {
    Alert.alert(
      language === 'ml' ? 'ഇല്ലാതാക്കണോ?' : 'Delete this debt?',
      language === 'ml' ? 'ഈ കടം ഇല്ലാതാക്കുമോ?' : 'This action cannot be undone.',
      [
        { text: t.cancel, style: 'cancel' },
        {
          text: t.delete,
          style: 'destructive',
          onPress: async () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            await deleteDebt(debt.id);
            router.back();
          },
        },
      ]
    );
  };

  const getMainAmount = (d: Debt): number => {
    switch (d.type) {
      case 'bank_emi': return (d as BankEmiDebt).principalAmount;
      case 'gold_loan': return (d as GoldLoanDebt).loanAmount;
      case 'chitty': return (d as ChittyDebt).totalKuriValue;
      case 'personal': return (d as PersonalDebt).borrowedAmount;
    }
  };

  const renderTypeDetails = () => {
    switch (debt.type) {
      case 'bank_emi': {
        const d = debt as BankEmiDebt;
        return (
          <>
            <InfoRow label={language === 'ml' ? 'മൂലധനം' : 'Principal'} value={formatCurrency(d.principalAmount)} colors={colors} />
            <View style={[s.divider, { backgroundColor: colors.border }]} />
            <InfoRow label={language === 'ml' ? 'പലിശ നിരക്ക്' : 'Interest Rate'} value={`${d.interestRate}% p.a.`} colors={colors} />
            <View style={[s.divider, { backgroundColor: colors.border }]} />
            <InfoRow label={language === 'ml' ? 'ബാക്കി കാലാവധി' : 'Tenure Remaining'} value={`${d.tenureRemainingMonths} ${language === 'ml' ? 'മാസം' : 'months'}`} colors={colors} />
          </>
        );
      }
      case 'gold_loan': {
        const d = debt as GoldLoanDebt;
        return (
          <>
            <InfoRow label={language === 'ml' ? 'വായ്പ തുക' : 'Loan Amount'} value={formatCurrency(d.loanAmount)} colors={colors} />
            <View style={[s.divider, { backgroundColor: colors.border }]} />
            <InfoRow label={language === 'ml' ? 'സ്വർണ്ണ ഭാരം' : 'Gold Weight'} value={`${d.goldWeightGrams} grams`} colors={colors} />
            <View style={[s.divider, { backgroundColor: colors.border }]} />
            <InfoRow label={language === 'ml' ? 'പലിശ നിരക്ക്' : 'Interest Rate'} value={`${d.interestRate}% p.a.`} colors={colors} />
            <View style={[s.divider, { backgroundColor: colors.border }]} />
            <InfoRow label={language === 'ml' ? 'വിതരണ തീയതി' : 'Disbursal Date'} value={d.disbursalDate} colors={colors} />
            <View style={[s.divider, { backgroundColor: colors.border }]} />
            <InfoRow label={language === 'ml' ? 'കാലാവധി' : 'Tenure'} value={`${d.tenureMonths} ${language === 'ml' ? 'മാസം' : 'months'}`} colors={colors} />
            {d.auctionRiskDate && (
              <>
                <View style={[s.divider, { backgroundColor: colors.border }]} />
                <View style={[s.auctionAlert, { backgroundColor: '#FEE2E2' }]}>
                  <Feather name="alert-triangle" size={16} color={colors.danger} />
                  <Text style={[s.auctionText, { color: colors.danger }]}>
                    {language === 'ml' ? 'ലേലം തീയതി: ' : 'Auction Risk: '}{d.auctionRiskDate}
                  </Text>
                </View>
              </>
            )}
          </>
        );
      }
      case 'chitty': {
        const d = debt as ChittyDebt;
        const progress = d.totalInstallments > 0 ? d.installmentsPaid / d.totalInstallments : 0;
        return (
          <>
            <InfoRow label={language === 'ml' ? 'കുറി മൊത്ത മൂല്യം' : 'Total Kuri Value'} value={formatCurrency(d.totalKuriValue)} colors={colors} />
            <View style={[s.divider, { backgroundColor: colors.border }]} />
            <InfoRow label={language === 'ml' ? 'ഗഡു' : 'Installments'} value={`${d.installmentsPaid} / ${d.totalInstallments}`} colors={colors} />
            <View style={[s.progressBar, { backgroundColor: colors.muted }]}>
              <View style={[s.progressFill, { width: `${progress * 100}%` as any, backgroundColor: typeColor }]} />
            </View>
            <InfoRow label={language === 'ml' ? 'കിട്ടൽ മാസം' : 'Expected Payout'} value={d.expectedPayoutMonth} colors={colors} />
          </>
        );
      }
      case 'personal': {
        const d = debt as PersonalDebt;
        return (
          <>
            <InfoRow label={language === 'ml' ? 'കടമെടുത്ത തുക' : 'Borrowed Amount'} value={formatCurrency(d.borrowedAmount)} colors={colors} />
            <View style={[s.divider, { backgroundColor: colors.border }]} />
            <InfoRow label={language === 'ml' ? 'തിരിച്ചടവ് തീയതി' : 'Repayment Date'} value={d.repaymentDate} colors={colors} />
          </>
        );
      }
    }
  };

  return (
    <View style={[s.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={[s.scroll, { paddingBottom: insets.bottom + (Platform.OS === 'web' ? 34 : 0) + 30 }]} showsVerticalScrollIndicator={false}>

        {/* Hero */}
        <View style={[s.hero, { backgroundColor: typeColor }]}>
          <View style={[s.typeBadge, { backgroundColor: 'rgba(255,255,255,0.25)' }]}>
            <Text style={s.typeBadgeText}>{getDebtTypeLabel(debt.type, language)}</Text>
          </View>
          <Text style={s.heroName}>{debt.lenderName}</Text>
          <Text style={s.heroAmt}>{formatCurrency(getMainAmount(debt))}</Text>
          <View style={s.heroMeta}>
            <View style={s.heroMetaItem}>
              <Text style={s.heroMetaLabel}>{language === 'ml' ? 'മാസ അടവ്' : 'Monthly'}</Text>
              <Text style={s.heroMetaVal}>{formatCurrency(debt.monthlyPayment)}</Text>
            </View>
            <View style={s.heroMetaDivider} />
            <View style={s.heroMetaItem}>
              <Text style={s.heroMetaLabel}>{language === 'ml' ? 'അടക്കേണ്ടത്' : 'Due'}</Text>
              <Text style={[s.heroMetaVal, { color: urgency === colors.success ? '#fff' : '#FFE4E4' }]}>{getDueDaysLabel(days, language)}</Text>
            </View>
            <View style={s.heroMetaDivider} />
            <View style={s.heroMetaItem}>
              <Text style={s.heroMetaLabel}>{language === 'ml' ? 'തീയതി' : 'Day'}</Text>
              <Text style={s.heroMetaVal}>{debt.dueDayOfMonth}</Text>
            </View>
          </View>
        </View>

        {/* Details */}
        <View style={[s.card, { backgroundColor: colors.card }]}>
          <Text style={[s.cardTitle, { color: colors.foreground }]}>
            {language === 'ml' ? 'വിവരങ്ങൾ' : 'Details'}
          </Text>
          {renderTypeDetails()}
          {debt.notes && (
            <>
              <View style={[s.divider, { backgroundColor: colors.border }]} />
              <View style={s.notesRow}>
                <Text style={[s.notesLabel, { color: colors.mutedForeground }]}>{language === 'ml' ? 'കുറിപ്പ്' : 'Notes'}</Text>
                <Text style={[s.notesText, { color: colors.foreground }]}>{debt.notes}</Text>
              </View>
            </>
          )}
        </View>

        {/* Delete */}
        <TouchableOpacity style={[s.deleteBtn, { backgroundColor: '#FEE2E2' }]} onPress={handleDelete}>
          <Feather name="trash-2" size={18} color={colors.danger} />
          <Text style={[s.deleteBtnText, { color: colors.danger }]}>{t.delete}</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingBottom: 30 },
  hero: { padding: 28, paddingBottom: 32 },
  typeBadge: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20, marginBottom: 12 },
  typeBadgeText: { fontFamily: 'Inter_600SemiBold', fontSize: 13, color: '#fff' },
  heroName: { fontFamily: 'Inter_700Bold', fontSize: 24, color: '#fff', marginBottom: 6, letterSpacing: -0.3 },
  heroAmt: { fontFamily: 'Inter_700Bold', fontSize: 38, color: '#fff', letterSpacing: -1, marginBottom: 20 },
  heroMeta: { flexDirection: 'row' },
  heroMetaItem: { flex: 1, alignItems: 'center' },
  heroMetaLabel: { fontFamily: 'Inter_400Regular', fontSize: 12, color: 'rgba(255,255,255,0.75)', marginBottom: 4 },
  heroMetaVal: { fontFamily: 'Inter_600SemiBold', fontSize: 15, color: '#fff' },
  heroMetaDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.2)' },
  card: {
    margin: 20, borderRadius: 18, padding: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 10, elevation: 3,
  },
  cardTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 16, marginBottom: 4 },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: 2 },
  auctionAlert: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 10, marginVertical: 8 },
  auctionText: { fontFamily: 'Inter_600SemiBold', fontSize: 13 },
  progressBar: { height: 6, borderRadius: 3, marginVertical: 8, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3 },
  notesRow: { paddingVertical: 12 },
  notesLabel: { fontFamily: 'Inter_500Medium', fontSize: 13, marginBottom: 4 },
  notesText: { fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20 },
  deleteBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    marginHorizontal: 20, paddingVertical: 16, borderRadius: 16,
  },
  deleteBtnText: { fontFamily: 'Inter_600SemiBold', fontSize: 16 },
  notFound: { fontFamily: 'Inter_500Medium', fontSize: 16, marginTop: 12 },
});
