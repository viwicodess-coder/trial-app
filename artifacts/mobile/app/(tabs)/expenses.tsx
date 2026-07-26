import React, { useMemo } from 'react';
import { FlatList, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import strings from '@/constants/i18n';
import CATEGORIES from '@/constants/categories';
import { formatCurrency, getStartOfMonth, formatDateDisplay } from '@/utils';

const TAB_H = Platform.OS === 'web' ? 84 : 80;

export default function ExpensesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { language, expenses, totalExpensesThisMonth, deleteExpense } = useApp();
  const t = strings[language];

  const topPad = insets.top + (Platform.OS === 'web' ? 67 : 0);
  const startOfMonth = getStartOfMonth();

  const thisMonthExpenses = useMemo(() =>
    [...expenses]
      .filter(e => e.date >= startOfMonth)
      .sort((a, b) => b.date.localeCompare(a.date)),
    [expenses, startOfMonth]
  );

  const categoryTotals = useMemo(() => {
    const totals: Record<string, number> = {};
    thisMonthExpenses.forEach(e => {
      totals[e.categoryId] = (totals[e.categoryId] || 0) + e.amount;
    });
    return Object.entries(totals)
      .sort((a, b) => b[1] - a[1])
      .map(([id, amount]) => ({ id, amount, cat: CATEGORIES.find(c => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1] }));
  }, [thisMonthExpenses]);

  // Group by date
  const grouped = useMemo(() => {
    const map: Record<string, typeof thisMonthExpenses> = {};
    thisMonthExpenses.forEach(e => {
      if (!map[e.date]) map[e.date] = [];
      map[e.date].push(e);
    });
    return Object.entries(map).sort((a, b) => b[0].localeCompare(a[0]));
  }, [thisMonthExpenses]);

  const todayStr = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

  function dateLabel(date: string) {
    if (date === todayStr) return language === 'ml' ? 'ഇന്ന്' : 'Today';
    if (date === yesterday) return language === 'ml' ? 'ഇന്നലെ' : 'Yesterday';
    return formatDateDisplay(date);
  }

  return (
    <View style={[s.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[s.header, { paddingTop: topPad, backgroundColor: colors.background }]}>
        <Text style={[s.title, { color: colors.foreground }]}>{t.expenses}</Text>
        <TouchableOpacity
          style={[s.addBtn, { backgroundColor: colors.accent }]}
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push('/add-expense'); }}
        >
          <Feather name="plus" size={20} color={colors.foreground} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={grouped}
        keyExtractor={([date]) => date}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[s.list, { paddingBottom: TAB_H + 24 }]}
        ListHeaderComponent={() => (
          <>
            {/* Month total */}
            <View style={[s.monthCard, { backgroundColor: colors.primary }]}>
              <Text style={s.monthLabel}>{language === 'ml' ? 'ഈ മാസം ചെലവ്' : 'Spent this month'}</Text>
              <Text style={s.monthAmt}>{formatCurrency(totalExpensesThisMonth)}</Text>
              <Text style={s.monthCount}>{thisMonthExpenses.length} {language === 'ml' ? 'ഇടപാടുകൾ' : 'transactions'}</Text>
            </View>

            {/* Category breakdown */}
            {categoryTotals.length > 0 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.catScroll} contentContainerStyle={s.catRow}>
                {categoryTotals.map(({ id, amount, cat }) => (
                  <View key={id} style={[s.catChip, { backgroundColor: colors.card }]}>
                    <View style={[s.catDot, { backgroundColor: cat.color + '33' }]}>
                      <Feather name={cat.icon as any} size={14} color={cat.color} />
                    </View>
                    <Text style={[s.catChipName, { color: colors.foreground }]}>{language === 'ml' ? cat.nameMl : cat.nameEn}</Text>
                    <Text style={[s.catChipAmt, { color: colors.primary }]}>{formatCurrency(amount)}</Text>
                  </View>
                ))}
              </ScrollView>
            )}
          </>
        )}
        ListEmptyComponent={
          <View style={s.empty}>
            <Feather name="shopping-bag" size={48} color={colors.border} />
            <Text style={[s.emptyTitle, { color: colors.foreground }]}>{t.noExpenses}</Text>
            <Text style={[s.emptyDesc, { color: colors.mutedForeground }]}>{t.addFirstExpense}</Text>
          </View>
        }
        renderItem={({ item: [date, dayExpenses] }) => (
          <View style={s.dayGroup}>
            <View style={s.dateRow}>
              <Text style={[s.dateLabel, { color: colors.mutedForeground }]}>{dateLabel(date)}</Text>
              <Text style={[s.dateTotalAmt, { color: colors.mutedForeground }]}>
                {formatCurrency(dayExpenses.reduce((s, e) => s + e.amount, 0))}
              </Text>
            </View>
            {dayExpenses.map(expense => {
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
                  <View style={s.expRight}>
                    <Text style={[s.expAmt, { color: colors.foreground }]}>{formatCurrency(expense.amount)}</Text>
                    <TouchableOpacity
                      style={s.deleteBtn}
                      onPress={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        deleteExpense(expense.id);
                      }}
                    >
                      <Feather name="trash-2" size={14} color={colors.mutedForeground} />
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      />

      {/* FAB */}
      <TouchableOpacity
        style={[s.fab, { backgroundColor: colors.accent, bottom: TAB_H + 16 }]}
        onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); router.push('/add-expense'); }}
      >
        <Feather name="plus" size={26} color={colors.foreground} />
      </TouchableOpacity>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 12 },
  title: { fontFamily: 'Inter_700Bold', fontSize: 28, letterSpacing: -0.5 },
  addBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  list: { paddingHorizontal: 20 },
  monthCard: { borderRadius: 20, padding: 22, marginBottom: 16 },
  monthLabel: { fontFamily: 'Inter_500Medium', fontSize: 13, color: 'rgba(255,255,255,0.8)', marginBottom: 4 },
  monthAmt: { fontFamily: 'Inter_700Bold', fontSize: 36, color: '#fff', letterSpacing: -0.5, marginBottom: 4 },
  monthCount: { fontFamily: 'Inter_400Regular', fontSize: 13, color: 'rgba(255,255,255,0.7)' },
  catScroll: { flexGrow: 0, marginBottom: 20 },
  catRow: { gap: 10, paddingBottom: 4 },
  catChip: {
    borderRadius: 14, padding: 12, alignItems: 'center', minWidth: 90,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
  catDot: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  catChipName: { fontFamily: 'Inter_500Medium', fontSize: 11, marginBottom: 2, textAlign: 'center' },
  catChipAmt: { fontFamily: 'Inter_700Bold', fontSize: 13, textAlign: 'center' },
  dayGroup: { marginBottom: 16 },
  dateRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  dateLabel: { fontFamily: 'Inter_600SemiBold', fontSize: 13 },
  dateTotalAmt: { fontFamily: 'Inter_500Medium', fontSize: 13 },
  expRow: {
    flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 14, marginBottom: 8,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
  },
  catIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  expInfo: { flex: 1 },
  expCat: { fontFamily: 'Inter_500Medium', fontSize: 14 },
  expNote: { fontFamily: 'Inter_400Regular', fontSize: 12, marginTop: 1 },
  expRight: { alignItems: 'flex-end', gap: 4 },
  expAmt: { fontFamily: 'Inter_600SemiBold', fontSize: 15 },
  deleteBtn: { padding: 4 },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 18, marginTop: 16, marginBottom: 8 },
  emptyDesc: { fontFamily: 'Inter_400Regular', fontSize: 14, textAlign: 'center' },
  fab: {
    position: 'absolute', right: 20, width: 56, height: 56, borderRadius: 28,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 10, elevation: 8,
  },
});
