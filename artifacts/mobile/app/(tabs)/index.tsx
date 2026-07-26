import React from 'react';
import { Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import strings from '@/constants/i18n';
import CATEGORIES from '@/constants/categories';
import { formatCurrency, formatCurrencyCompact, getGreeting, getDueDaysLabel, getUrgencyColor, getDebtTypeColor, getDebtTypeLabel } from '@/utils';

const TAB_H = Platform.OS === 'web' ? 84 : 80;

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { language, monthlyIncome, totalMonthlyObligations, totalExpensesThisMonth, safeToSpend, upcomingDebts, recentExpenses } = useApp();
  const t = strings[language];

  const topPad = insets.top + (Platform.OS === 'web' ? 67 : 0);

  return (
    <View style={[s.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[s.scroll, { paddingTop: topPad, paddingBottom: TAB_H + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={s.header}>
          <View>
            <Text style={[s.greeting, { color: colors.mutedForeground }]}>{getGreeting(language)}</Text>
            <Text style={[s.appTitle, { color: colors.primary }]}>Kadam</Text>
          </View>
          <TouchableOpacity
            style={[s.addDebtBtn, { backgroundColor: colors.primary }]}
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push('/add-debt'); }}
          >
            <Feather name="plus" size={22} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Hero Safe-to-Spend Card */}
        <View style={[s.heroCard, { backgroundColor: safeToSpend >= 0 ? colors.primary : colors.danger }]}>
          <View style={s.heroTop}>
            <Text style={s.heroLabel}>{t.safeToSpend}</Text>
            <View style={[s.heroBadge, { backgroundColor: 'rgba(255,255,255,0.15)' }]}>
              <Text style={s.heroBadgeText}>{language === 'ml' ? 'ഈ മാസം' : 'This month'}</Text>
            </View>
          </View>
          <Text style={s.heroAmount}>{formatCurrency(Math.abs(safeToSpend))}</Text>
          <Text style={s.heroSub}>{safeToSpend < 0 ? (language === 'ml' ? 'ഈ മാസം കഷ്ടിയുണ്ട്' : 'Spending exceeds income this month') : t.safeToSpendDesc}</Text>

          <View style={s.heroRow}>
            {[
              { label: language === 'ml' ? 'വരുമാനം' : 'Income', val: monthlyIncome },
              { label: t.obligations, val: totalMonthlyObligations },
              { label: t.spent, val: totalExpensesThisMonth },
            ].map((item, i) => (
              <React.Fragment key={item.label}>
                {i > 0 && <View style={s.heroDivider} />}
                <View style={s.heroStat}>
                  <Text style={s.heroStatLabel}>{item.label}</Text>
                  <Text style={s.heroStatVal}>{formatCurrencyCompact(item.val)}</Text>
                </View>
              </React.Fragment>
            ))}
          </View>
        </View>

        {/* Upcoming Obligations */}
        {upcomingDebts.length > 0 && (
          <View style={s.section}>
            <Text style={[s.sectionTitle, { color: colors.foreground }]}>{t.upcoming}</Text>
            {upcomingDebts.slice(0, 5).map(debt => {
              const urgency = getUrgencyColor(debt.daysUntilDue);
              const typeColor = getDebtTypeColor(debt.type);
              return (
                <TouchableOpacity
                  key={debt.id}
                  style={[s.upCard, { backgroundColor: colors.card, borderLeftColor: urgency }]}
                  onPress={() => router.push(`/debt/${debt.id}`)}
                  activeOpacity={0.7}
                >
                  <View style={[s.typeDot, { backgroundColor: typeColor }]} />
                  <View style={s.upInfo}>
                    <Text style={[s.upName, { color: colors.foreground }]} numberOfLines={1}>{debt.lenderName}</Text>
                    <Text style={[s.upType, { color: colors.mutedForeground }]}>{getDebtTypeLabel(debt.type, language)}</Text>
                  </View>
                  <View style={s.upRight}>
                    <Text style={[s.upAmt, { color: colors.foreground }]}>{formatCurrency(debt.monthlyPayment)}</Text>
                    <Text style={[s.upDue, { color: urgency }]}>{getDueDaysLabel(debt.daysUntilDue, language)}</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* Recent Expenses */}
        {recentExpenses.length > 0 && (
          <View style={s.section}>
            <View style={s.sectionRow}>
              <Text style={[s.sectionTitle, { color: colors.foreground }]}>{t.recent}</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/expenses')}>
                <Text style={[s.seeAll, { color: colors.primary }]}>{language === 'ml' ? 'കൂടുതൽ' : 'See all'}</Text>
              </TouchableOpacity>
            </View>
            {recentExpenses.slice(0, 5).map(expense => {
              const cat = CATEGORIES.find(c => c.id === expense.categoryId) ?? CATEGORIES[CATEGORIES.length - 1];
              return (
                <View key={expense.id} style={[s.expRow, { backgroundColor: colors.card }]}>
                  <View style={[s.catIcon, { backgroundColor: cat.color + '22' }]}>
                    <Feather name={cat.icon as any} size={16} color={cat.color} />
                  </View>
                  <View style={s.expInfo}>
                    <Text style={[s.expCat, { color: colors.foreground }]}>{language === 'ml' ? cat.nameMl : cat.nameEn}</Text>
                    {expense.note ? <Text style={[s.expNote, { color: colors.mutedForeground }]} numberOfLines={1}>{expense.note}</Text> : null}
                  </View>
                  <Text style={[s.expAmt, { color: colors.foreground }]}>{formatCurrency(expense.amount)}</Text>
                </View>
              );
            })}
          </View>
        )}

        {/* Empty State */}
        {upcomingDebts.length === 0 && recentExpenses.length === 0 && (
          <View style={s.empty}>
            <Feather name="trending-up" size={52} color={colors.border} />
            <Text style={[s.emptyTitle, { color: colors.foreground }]}>
              {language === 'ml' ? 'ഇന്ന് ആരംഭിക്കൂ' : 'Start tracking today'}
            </Text>
            <Text style={[s.emptyDesc, { color: colors.mutedForeground }]}>
              {language === 'ml' ? 'കടം അല്ലെങ്കിൽ ചെലവ് ചേർക്കൂ' : 'Add your loans and expenses to see your financial picture'}
            </Text>
          </View>
        )}
      </ScrollView>

      {/* FAB - Add Expense */}
      <TouchableOpacity
        style={[s.fab, { backgroundColor: colors.accent, bottom: TAB_H + 16 }]}
        onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); router.push('/add-expense'); }}
        activeOpacity={0.85}
      >
        <Feather name="plus" size={26} color={colors.foreground} />
      </TouchableOpacity>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  greeting: { fontFamily: 'Inter_400Regular', fontSize: 13, marginBottom: 2 },
  appTitle: { fontFamily: 'Inter_700Bold', fontSize: 30, letterSpacing: -0.5 },
  addDebtBtn: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  heroCard: { borderRadius: 22, padding: 24, marginBottom: 28 },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  heroLabel: { fontFamily: 'Inter_500Medium', fontSize: 14, color: 'rgba(255,255,255,0.85)' },
  heroBadge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20 },
  heroBadgeText: { fontFamily: 'Inter_500Medium', fontSize: 11, color: 'rgba(255,255,255,0.9)' },
  heroAmount: { fontFamily: 'Inter_700Bold', fontSize: 44, color: '#fff', letterSpacing: -1, marginBottom: 6 },
  heroSub: { fontFamily: 'Inter_400Regular', fontSize: 13, color: 'rgba(255,255,255,0.7)', marginBottom: 22 },
  heroRow: { flexDirection: 'row' },
  heroStat: { flex: 1, alignItems: 'center' },
  heroStatLabel: { fontFamily: 'Inter_400Regular', fontSize: 11, color: 'rgba(255,255,255,0.7)', marginBottom: 4 },
  heroStatVal: { fontFamily: 'Inter_600SemiBold', fontSize: 15, color: '#fff' },
  heroDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.2)', marginVertical: 2 },
  section: { marginBottom: 24 },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 17 },
  seeAll: { fontFamily: 'Inter_500Medium', fontSize: 13 },
  upCard: {
    flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 14, marginBottom: 8,
    borderLeftWidth: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  typeDot: { width: 8, height: 8, borderRadius: 4, marginRight: 10 },
  upInfo: { flex: 1 },
  upName: { fontFamily: 'Inter_600SemiBold', fontSize: 14 },
  upType: { fontFamily: 'Inter_400Regular', fontSize: 12, marginTop: 2 },
  upRight: { alignItems: 'flex-end' },
  upAmt: { fontFamily: 'Inter_600SemiBold', fontSize: 15 },
  upDue: { fontFamily: 'Inter_500Medium', fontSize: 11, marginTop: 3 },
  expRow: {
    flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 14, marginBottom: 8,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
  },
  catIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  expInfo: { flex: 1 },
  expCat: { fontFamily: 'Inter_500Medium', fontSize: 14 },
  expNote: { fontFamily: 'Inter_400Regular', fontSize: 12, marginTop: 1 },
  expAmt: { fontFamily: 'Inter_600SemiBold', fontSize: 15 },
  empty: { alignItems: 'center', paddingVertical: 60, paddingHorizontal: 32 },
  emptyTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 20, marginTop: 18, marginBottom: 10 },
  emptyDesc: { fontFamily: 'Inter_400Regular', fontSize: 14, textAlign: 'center', lineHeight: 22 },
  fab: {
    position: 'absolute', right: 20, width: 56, height: 56, borderRadius: 28,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 10, elevation: 8,
  },
});
