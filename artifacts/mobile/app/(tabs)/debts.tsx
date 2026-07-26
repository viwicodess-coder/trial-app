import React, { useState } from 'react';
import { FlatList, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import strings from '@/constants/i18n';
import { Debt, DebtType } from '@/types';
import { formatCurrency, getDebtTypeColor, getDebtTypeBg, getDebtTypeLabel, getDueDaysLabel, getUrgencyColor, getDaysUntilDue } from '@/utils';

const TAB_H = Platform.OS === 'web' ? 84 : 80;
type Filter = 'all' | DebtType;

function DebtCard({ debt, lang, onPress }: { debt: Debt; lang: string; onPress: () => void }) {
  const colors = useColors();
  const typeColor = getDebtTypeColor(debt.type);
  const typeBg = getDebtTypeBg(debt.type);
  const days = getDaysUntilDue(debt.dueDayOfMonth);
  const urgency = getUrgencyColor(days);
  const language = lang as 'en' | 'ml';

  const getSubtitle = () => {
    switch (debt.type) {
      case 'bank_emi': return `${(debt as any).interestRate}% — ${(debt as any).tenureRemainingMonths} ${language === 'ml' ? 'മാസം ബാക്കി' : 'months left'}`;
      case 'gold_loan': return `${(debt as any).interestRate}% — ${(debt as any).goldWeightGrams}g`;
      case 'chitty': return `${(debt as any).installmentsPaid}/${(debt as any).totalInstallments} ${language === 'ml' ? 'ഗഡു' : 'installments'}`;
      case 'personal': return (debt as any).repaymentDate ? `${language === 'ml' ? 'തിരിച്ചടവ്' : 'Due'}: ${(debt as any).repaymentDate}` : '';
    }
  };

  const getMainAmount = () => {
    switch (debt.type) {
      case 'bank_emi': return (debt as any).principalAmount;
      case 'gold_loan': return (debt as any).loanAmount;
      case 'chitty': return (debt as any).totalKuriValue;
      case 'personal': return (debt as any).borrowedAmount;
    }
  };

  return (
    <TouchableOpacity style={[s.card, { backgroundColor: colors.card }]} onPress={onPress} activeOpacity={0.75}>
      <View style={[s.cardAccent, { backgroundColor: typeColor }]} />
      <View style={s.cardBody}>
        <View style={s.cardTop}>
          <View style={s.cardNameRow}>
            <View style={[s.badge, { backgroundColor: typeBg }]}>
              <Text style={[s.badgeText, { color: typeColor }]}>{getDebtTypeLabel(debt.type, language)}</Text>
            </View>
            {debt.type === 'gold_loan' && (debt as any).auctionRiskDate && (
              <View style={[s.badge, { backgroundColor: '#FEE2E2' }]}>
                <Text style={[s.badgeText, { color: '#E63946' }]}>{language === 'ml' ? 'ലേലം' : 'Auction'}</Text>
              </View>
            )}
          </View>
          <View style={[s.urgencyPill, { backgroundColor: urgency + '22' }]}>
            <Text style={[s.urgencyText, { color: urgency }]}>{getDueDaysLabel(days, language)}</Text>
          </View>
        </View>

        <Text style={[s.lenderName, { color: colors.foreground }]}>{debt.lenderName}</Text>
        {getSubtitle() ? <Text style={[s.subtitle, { color: colors.mutedForeground }]}>{getSubtitle()}</Text> : null}

        <View style={s.cardBottom}>
          <View>
            <Text style={[s.amtLabel, { color: colors.mutedForeground }]}>{language === 'ml' ? 'കടം' : 'Principal'}</Text>
            <Text style={[s.mainAmt, { color: colors.foreground }]}>{formatCurrency(getMainAmount())}</Text>
          </View>
          <View style={s.emiBox}>
            <Text style={[s.amtLabel, { color: colors.mutedForeground }]}>{language === 'ml' ? 'മാസ അടവ്' : 'Monthly'}</Text>
            <Text style={[s.emiAmt, { color: typeColor }]}>{formatCurrency(debt.monthlyPayment)}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function DebtsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { language, debts } = useApp();
  const t = strings[language];
  const [filter, setFilter] = useState<Filter>('all');

  const topPad = insets.top + (Platform.OS === 'web' ? 67 : 0);

  const filters: { key: Filter; label: string }[] = [
    { key: 'all', label: t.all },
    { key: 'bank_emi', label: t.bank },
    { key: 'gold_loan', label: t.gold },
    { key: 'chitty', label: t.kuri },
    { key: 'personal', label: language === 'ml' ? 'വ്യക്തിഗത' : 'Personal' },
  ];

  const filtered = filter === 'all' ? debts : debts.filter(d => d.type === filter);

  return (
    <View style={[s.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[s.header, { paddingTop: topPad, backgroundColor: colors.background }]}>
        <Text style={[s.title, { color: colors.foreground }]}>{t.debts}</Text>
        <TouchableOpacity
          style={[s.addBtn, { backgroundColor: colors.primary }]}
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push('/add-debt'); }}
        >
          <Feather name="plus" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Filter bar */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.filterScroll} contentContainerStyle={s.filterRow}>
        {filters.map(f => (
          <TouchableOpacity
            key={f.key}
            style={[s.filterBtn, { backgroundColor: filter === f.key ? colors.primary : colors.card, borderColor: filter === f.key ? colors.primary : colors.border }]}
            onPress={() => setFilter(f.key)}
          >
            <Text style={[s.filterText, { color: filter === f.key ? '#fff' : colors.mutedForeground }]}>{f.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Summary */}
      {debts.length > 0 && (
        <View style={[s.summary, { backgroundColor: colors.surface }]}>
          <View style={s.summaryItem}>
            <Text style={[s.sumLabel, { color: colors.mutedForeground }]}>{language === 'ml' ? 'കടം' : 'Total Debt'}</Text>
            <Text style={[s.sumVal, { color: colors.foreground }]}>
              {formatCurrency(filtered.reduce((sum, d) => {
                const amt = d.type === 'bank_emi' ? (d as any).principalAmount : d.type === 'gold_loan' ? (d as any).loanAmount : d.type === 'chitty' ? (d as any).totalKuriValue : (d as any).borrowedAmount;
                return sum + (amt || 0);
              }, 0))}
            </Text>
          </View>
          <View style={[s.sumDivider, { backgroundColor: colors.border }]} />
          <View style={s.summaryItem}>
            <Text style={[s.sumLabel, { color: colors.mutedForeground }]}>{language === 'ml' ? 'മാസ അടവ്' : 'Monthly'}</Text>
            <Text style={[s.sumVal, { color: colors.primary }]}>
              {formatCurrency(filtered.reduce((sum, d) => sum + d.monthlyPayment, 0))}
            </Text>
          </View>
          <View style={[s.sumDivider, { backgroundColor: colors.border }]} />
          <View style={s.summaryItem}>
            <Text style={[s.sumLabel, { color: colors.mutedForeground }]}>{language === 'ml' ? 'എണ്ണം' : 'Count'}</Text>
            <Text style={[s.sumVal, { color: colors.foreground }]}>{filtered.length}</Text>
          </View>
        </View>
      )}

      {/* List */}
      <FlatList
        data={filtered}
        keyExtractor={d => d.id}
        renderItem={({ item }) => (
          <DebtCard debt={item} lang={language} onPress={() => router.push(`/debt/${item.id}`)} />
        )}
        contentContainerStyle={[s.list, { paddingBottom: TAB_H + 24 }]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={s.empty}>
            <Feather name="credit-card" size={48} color={colors.border} />
            <Text style={[s.emptyTitle, { color: colors.foreground }]}>{t.noDebts}</Text>
            <Text style={[s.emptyDesc, { color: colors.mutedForeground }]}>{t.addFirstDebt}</Text>
          </View>
        }
      />

      {/* FAB */}
      <TouchableOpacity
        style={[s.fab, { backgroundColor: colors.primary, bottom: TAB_H + 16 }]}
        onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); router.push('/add-debt'); }}
      >
        <Feather name="plus" size={26} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 12 },
  title: { fontFamily: 'Inter_700Bold', fontSize: 28, letterSpacing: -0.5 },
  addBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  filterScroll: { flexGrow: 0 },
  filterRow: { paddingHorizontal: 20, paddingBottom: 12, gap: 8 },
  filterBtn: { paddingHorizontal: 16, paddingVertical: 7, borderRadius: 20, borderWidth: 1 },
  filterText: { fontFamily: 'Inter_500Medium', fontSize: 13 },
  summary: { flexDirection: 'row', marginHorizontal: 20, borderRadius: 14, padding: 16, marginBottom: 12 },
  summaryItem: { flex: 1, alignItems: 'center' },
  sumLabel: { fontFamily: 'Inter_400Regular', fontSize: 11, marginBottom: 4 },
  sumVal: { fontFamily: 'Inter_600SemiBold', fontSize: 15 },
  sumDivider: { width: 1, marginVertical: 4 },
  list: { paddingHorizontal: 20, paddingTop: 4 },
  card: {
    borderRadius: 16, marginBottom: 12, flexDirection: 'row', overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 8, elevation: 3,
  },
  cardAccent: { width: 4 },
  cardBody: { flex: 1, padding: 16 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  cardNameRow: { flexDirection: 'row', gap: 6 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  badgeText: { fontFamily: 'Inter_600SemiBold', fontSize: 10 },
  urgencyPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  urgencyText: { fontFamily: 'Inter_600SemiBold', fontSize: 11 },
  lenderName: { fontFamily: 'Inter_700Bold', fontSize: 17, marginBottom: 3 },
  subtitle: { fontFamily: 'Inter_400Regular', fontSize: 13, marginBottom: 12 },
  cardBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  amtLabel: { fontFamily: 'Inter_400Regular', fontSize: 11, marginBottom: 2 },
  mainAmt: { fontFamily: 'Inter_600SemiBold', fontSize: 16 },
  emiBox: { alignItems: 'flex-end' },
  emiAmt: { fontFamily: 'Inter_700Bold', fontSize: 18 },
  empty: { alignItems: 'center', paddingVertical: 80 },
  emptyTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 18, marginTop: 16, marginBottom: 8 },
  emptyDesc: { fontFamily: 'Inter_400Regular', fontSize: 14, textAlign: 'center', color: '#6B7A8D' },
  fab: {
    position: 'absolute', right: 20, width: 56, height: 56, borderRadius: 28,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 10, elevation: 8,
  },
});
