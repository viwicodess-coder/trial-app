import React, { useMemo } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import strings from '@/constants/i18n';
import { Debt, DebtType } from '@/types';
import { formatCurrency, formatCurrencyCompact, getDebtTypeColor, getDebtTypeLabel, getDaysUntilDue, getDueDaysLabel, getUrgencyColor, getPriorityLabel } from '@/utils';

const TAB_H = Platform.OS === 'web' ? 84 : 80;

function FlowBar({ label, amount, maxAmount, color, isNeg }: { label: string; amount: number; maxAmount: number; color: string; isNeg?: boolean }) {
  const colors = useColors();
  const pct = maxAmount > 0 ? Math.min((Math.abs(amount) / maxAmount) * 100, 100) : 0;
  return (
    <View style={fb.row}>
      <Text style={[fb.label, { color: colors.mutedForeground }]}>{label}</Text>
      <View style={[fb.track, { backgroundColor: colors.muted }]}>
        <View style={[fb.fill, { width: `${pct}%` as any, backgroundColor: color }]} />
      </View>
      <Text style={[fb.val, { color: isNeg ? colors.danger : colors.foreground }]}>{formatCurrencyCompact(amount)}</Text>
    </View>
  );
}
const fb = StyleSheet.create({
  row: { marginBottom: 14 },
  label: { fontFamily: 'Inter_500Medium', fontSize: 13, marginBottom: 6 },
  track: { height: 8, borderRadius: 4, overflow: 'hidden', marginBottom: 4 },
  fill: { height: '100%', borderRadius: 4 },
  val: { fontFamily: 'Inter_600SemiBold', fontSize: 14 },
});

function TypeBar({ type, amount, total, lang }: { type: DebtType; amount: number; total: number; lang: 'en' | 'ml' }) {
  const colors = useColors();
  const color = getDebtTypeColor(type);
  const pct = total > 0 ? Math.round((amount / total) * 100) : 0;
  return (
    <View style={tb.row}>
      <View style={[tb.dot, { backgroundColor: color }]} />
      <View style={tb.info}>
        <Text style={[tb.label, { color: colors.foreground }]}>{getDebtTypeLabel(type, lang)}</Text>
        <View style={[tb.track, { backgroundColor: colors.muted }]}>
          <View style={[tb.fill, { width: `${pct}%` as any, backgroundColor: color }]} />
        </View>
      </View>
      <View style={tb.vals}>
        <Text style={[tb.pct, { color: colors.foreground }]}>{pct}%</Text>
        <Text style={[tb.amt, { color: colors.mutedForeground }]}>{formatCurrencyCompact(amount)}</Text>
      </View>
    </View>
  );
}
const tb = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: 10, marginTop: 2 },
  info: { flex: 1, marginRight: 12 },
  label: { fontFamily: 'Inter_500Medium', fontSize: 13, marginBottom: 6 },
  track: { height: 7, borderRadius: 4, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4 },
  vals: { alignItems: 'flex-end' },
  pct: { fontFamily: 'Inter_700Bold', fontSize: 15 },
  amt: { fontFamily: 'Inter_400Regular', fontSize: 11 },
});

export default function InsightsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { language, monthlyIncome, totalMonthlyObligations, totalExpensesThisMonth, safeToSpend, debts, prioritizedDebts } = useApp();
  const t = strings[language];
  const topPad = insets.top + (Platform.OS === 'web' ? 67 : 0);

  const maxFlow = monthlyIncome || 1;

  const debtByType = useMemo(() => {
    const map: Partial<Record<DebtType, number>> = {};
    debts.forEach(d => {
      const amt = d.type === 'bank_emi' ? (d as any).principalAmount : d.type === 'gold_loan' ? (d as any).loanAmount : d.type === 'chitty' ? (d as any).totalKuriValue : (d as any).borrowedAmount;
      map[d.type] = (map[d.type] || 0) + (amt || 0);
    });
    return map;
  }, [debts]);

  const totalDebt = Object.values(debtByType).reduce((s, v) => s + (v || 0), 0);
  const debtTypes = Object.keys(debtByType) as DebtType[];

  const hasData = debts.length > 0 || monthlyIncome > 0;

  return (
    <View style={[s.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[s.scroll, { paddingTop: topPad, paddingBottom: TAB_H + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[s.title, { color: colors.foreground }]}>{t.insights}</Text>

        {!hasData ? (
          <View style={s.empty}>
            <Feather name="bar-chart-2" size={52} color={colors.border} />
            <Text style={[s.emptyTitle, { color: colors.foreground }]}>{t.noData}</Text>
            <Text style={[s.emptyDesc, { color: colors.mutedForeground }]}>
              {language === 'ml' ? 'കടം ചേർക്കൂ, ഡാഷ്ബോർഡ് ഉടൻ തയ്യാർ' : 'Add debts and expenses to see your financial insights'}
            </Text>
          </View>
        ) : (
          <>
            {/* Monthly Flow */}
            {monthlyIncome > 0 && (
              <View style={[s.card, { backgroundColor: colors.card }]}>
                <Text style={[s.cardTitle, { color: colors.foreground }]}>{t.monthlyFlow}</Text>
                <FlowBar label={language === 'ml' ? 'വരുമാനം' : 'Income'} amount={monthlyIncome} maxAmount={maxFlow} color={colors.success} />
                {totalMonthlyObligations > 0 && (
                  <FlowBar label={t.obligations} amount={totalMonthlyObligations} maxAmount={maxFlow} color={colors.bankColor} />
                )}
                {totalExpensesThisMonth > 0 && (
                  <FlowBar label={t.spent} amount={totalExpensesThisMonth} maxAmount={maxFlow} color={colors.warning} />
                )}
                <View style={[s.divider, { backgroundColor: colors.border }]} />
                <View style={s.remainingRow}>
                  <Text style={[s.remainingLabel, { color: colors.mutedForeground }]}>
                    {safeToSpend >= 0 ? (language === 'ml' ? 'ബാക്കി' : 'Remaining') : (language === 'ml' ? 'കഷ്ടി' : 'Shortfall')}
                  </Text>
                  <Text style={[s.remainingAmt, { color: safeToSpend >= 0 ? colors.success : colors.danger }]}>
                    {formatCurrency(Math.abs(safeToSpend))}
                  </Text>
                </View>
                <View style={[s.safeBar, { backgroundColor: colors.muted }]}>
                  <View style={[
                    s.safeFill,
                    {
                      width: `${Math.min(Math.abs(safeToSpend) / monthlyIncome * 100, 100)}%` as any,
                      backgroundColor: safeToSpend >= 0 ? colors.success : colors.danger,
                    }
                  ]} />
                </View>
                <Text style={[s.safePct, { color: safeToSpend >= 0 ? colors.success : colors.danger }]}>
                  {monthlyIncome > 0 ? `${Math.round(Math.abs(safeToSpend) / monthlyIncome * 100)}%` : '—'}
                  {' '}{safeToSpend >= 0 ? (language === 'ml' ? 'ബാക്കി' : 'of income remaining') : (language === 'ml' ? 'കഷ്ടി' : 'over budget')}
                </Text>
              </View>
            )}

            {/* Debt Breakdown */}
            {debtTypes.length > 0 && (
              <View style={[s.card, { backgroundColor: colors.card }]}>
                <View style={s.cardHeader}>
                  <Text style={[s.cardTitle, { color: colors.foreground }]}>{t.debtBreakdown}</Text>
                  <Text style={[s.totalDebtAmt, { color: colors.primary }]}>{formatCurrencyCompact(totalDebt)}</Text>
                </View>
                {debtTypes.map(type => (
                  <TypeBar key={type} type={type} amount={debtByType[type] || 0} total={totalDebt} lang={language} />
                ))}
              </View>
            )}

            {/* Repayment Priority */}
            {prioritizedDebts.length > 0 && (
              <View style={[s.card, { backgroundColor: colors.card }]}>
                <Text style={[s.cardTitle, { color: colors.foreground }]}>{t.priorityTitle}</Text>
                <Text style={[s.priorityDesc, { color: colors.mutedForeground }]}>
                  {language === 'ml'
                    ? 'ലേലം റിസ്ക് → ഉയർന്ന പലിശ → ഉടൻ അടക്കേണ്ടത്'
                    : 'Ranked by: auction risk → high interest → due date'}
                </Text>
                {prioritizedDebts.map((debt, i) => {
                  const days = getDaysUntilDue(debt.dueDayOfMonth);
                  const urgency = getUrgencyColor(days);
                  const typeColor = getDebtTypeColor(debt.type);
                  const priorityLabel = getPriorityLabel(debt, language);
                  return (
                    <View key={debt.id} style={[s.priorityRow, { borderColor: colors.border }]}>
                      <View style={[s.rankBadge, { backgroundColor: i === 0 ? colors.danger : i === 1 ? colors.warning : colors.muted }]}>
                        <Text style={[s.rankNum, { color: i < 2 ? '#fff' : colors.mutedForeground }]}>{i + 1}</Text>
                      </View>
                      <View style={[s.priorityTypeDot, { backgroundColor: typeColor }]} />
                      <View style={s.priorityInfo}>
                        <Text style={[s.priorityName, { color: colors.foreground }]}>{debt.lenderName}</Text>
                        <Text style={[s.priorityType, { color: colors.mutedForeground }]}>{getDebtTypeLabel(debt.type, language)}</Text>
                      </View>
                      <View style={s.priorityRight}>
                        <Text style={[s.priorityDue, { color: urgency }]}>{getDueDaysLabel(days, language)}</Text>
                        {priorityLabel ? (
                          <View style={[s.priorityTag, { backgroundColor: urgency + '22' }]}>
                            <Text style={[s.priorityTagText, { color: urgency }]}>{priorityLabel}</Text>
                          </View>
                        ) : null}
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 20 },
  title: { fontFamily: 'Inter_700Bold', fontSize: 28, letterSpacing: -0.5, marginBottom: 20 },
  card: {
    borderRadius: 18, padding: 20, marginBottom: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  cardTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 16, marginBottom: 16 },
  totalDebtAmt: { fontFamily: 'Inter_700Bold', fontSize: 17 },
  divider: { height: 1, marginVertical: 16 },
  remainingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  remainingLabel: { fontFamily: 'Inter_500Medium', fontSize: 14 },
  remainingAmt: { fontFamily: 'Inter_700Bold', fontSize: 22 },
  safeBar: { height: 8, borderRadius: 4, overflow: 'hidden', marginBottom: 8 },
  safeFill: { height: '100%', borderRadius: 4 },
  safePct: { fontFamily: 'Inter_500Medium', fontSize: 12 },
  priorityDesc: { fontFamily: 'Inter_400Regular', fontSize: 12, marginTop: -10, marginBottom: 16, lineHeight: 18 },
  priorityRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1 },
  rankBadge: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  rankNum: { fontFamily: 'Inter_700Bold', fontSize: 13 },
  priorityTypeDot: { width: 8, height: 8, borderRadius: 4, marginRight: 10 },
  priorityInfo: { flex: 1 },
  priorityName: { fontFamily: 'Inter_600SemiBold', fontSize: 14 },
  priorityType: { fontFamily: 'Inter_400Regular', fontSize: 12, marginTop: 1 },
  priorityRight: { alignItems: 'flex-end', gap: 4 },
  priorityDue: { fontFamily: 'Inter_500Medium', fontSize: 12 },
  priorityTag: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 },
  priorityTagText: { fontFamily: 'Inter_600SemiBold', fontSize: 10 },
  empty: { alignItems: 'center', paddingVertical: 80 },
  emptyTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 20, marginTop: 18, marginBottom: 10 },
  emptyDesc: { fontFamily: 'Inter_400Regular', fontSize: 14, textAlign: 'center', lineHeight: 22 },
});
