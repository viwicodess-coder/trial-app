import React, { useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import strings from '@/constants/i18n';
import { formatCurrency } from '@/utils';

const TAB_H = Platform.OS === 'web' ? 84 : 80;

function SettingsRow({ icon, label, value, onPress, destructive, colors }: any) {
  return (
    <TouchableOpacity style={[s.row, { borderColor: colors.border }]} onPress={onPress} activeOpacity={0.7}>
      <View style={[s.rowIcon, { backgroundColor: destructive ? '#FEE2E2' : colors.surface }]}>
        <Feather name={icon} size={17} color={destructive ? colors.danger : colors.primary} />
      </View>
      <Text style={[s.rowLabel, { color: destructive ? colors.danger : colors.foreground }]}>{label}</Text>
      <View style={s.rowRight}>
        {value ? <Text style={[s.rowValue, { color: colors.mutedForeground }]}>{value}</Text> : null}
        <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
      </View>
    </TouchableOpacity>
  );
}

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { language, monthlyIncome, setMonthlyIncome, setLanguage, clearAllData, debts, expenses } = useApp();
  const t = strings[language];

  const topPad = insets.top + (Platform.OS === 'web' ? 67 : 0);
  const [editingIncome, setEditingIncome] = useState(false);
  const [incomeInput, setIncomeInput] = useState(String(monthlyIncome || ''));

  const handleSaveIncome = async () => {
    const val = parseInt(incomeInput.replace(/[^0-9]/g, ''), 10);
    if (!isNaN(val) && val >= 0) {
      await setMonthlyIncome(val);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    setEditingIncome(false);
  };

  const handleLanguageToggle = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await setLanguage(language === 'en' ? 'ml' : 'en');
  };

  const handleExport = () => {
    const rows = ['Date,Category,Amount,Note'];
    expenses.forEach(e => rows.push(`${e.date},${e.categoryId},${e.amount},"${e.note || ''}"`));
    const csv = rows.join('\n');
    Alert.alert(language === 'ml' ? 'ഡാറ്റ' : 'Export', csv.length > 200 ? `${csv.substring(0, 200)}...` : csv, [
      { text: language === 'ml' ? 'ശരി' : 'OK' },
    ]);
  };

  const handleDeleteAll = () => {
    Alert.alert(
      t.deleteAll,
      t.confirmDelete,
      [
        { text: t.cancel, style: 'cancel' },
        {
          text: t.confirm,
          style: 'destructive',
          onPress: async () => {
            await clearAllData();
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          },
        },
      ]
    );
  };

  return (
    <View style={[s.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[s.scroll, { paddingTop: topPad, paddingBottom: TAB_H + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[s.title, { color: colors.foreground }]}>{t.settings}</Text>

        {/* Profile */}
        <Text style={[s.sectionLabel, { color: colors.mutedForeground }]}>{t.profileSection}</Text>
        <View style={[s.section, { backgroundColor: colors.card }]}>
          {editingIncome ? (
            <View style={s.incomeEdit}>
              <Text style={[s.incomeEditLabel, { color: colors.mutedForeground }]}>₹</Text>
              <TextInput
                style={[s.incomeInput, { color: colors.foreground, borderColor: colors.primary }]}
                value={incomeInput}
                onChangeText={setIncomeInput}
                keyboardType="numeric"
                autoFocus
                returnKeyType="done"
                onSubmitEditing={handleSaveIncome}
                placeholder="0"
                placeholderTextColor={colors.mutedForeground}
              />
              <TouchableOpacity style={[s.saveIncomeBtn, { backgroundColor: colors.primary }]} onPress={handleSaveIncome}>
                <Feather name="check" size={18} color="#fff" />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={[s.row, { borderColor: 'transparent' }]}
              onPress={() => { setIncomeInput(String(monthlyIncome || '')); setEditingIncome(true); }}
              activeOpacity={0.7}
            >
              <View style={[s.rowIcon, { backgroundColor: colors.surface }]}>
                <Feather name="trending-up" size={17} color={colors.primary} />
              </View>
              <View style={s.incomeInfo}>
                <Text style={[s.rowLabel, { color: colors.foreground }]}>{t.monthlyIncome}</Text>
                <Text style={[s.incomeVal, { color: colors.primary }]}>{monthlyIncome > 0 ? formatCurrency(monthlyIncome) : (language === 'ml' ? 'ചേർക്കണം' : 'Not set')}</Text>
              </View>
              <Feather name="edit-2" size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
          )}
        </View>

        {/* Stats */}
        <View style={[s.statsRow, { backgroundColor: colors.surface }]}>
          <View style={s.statItem}>
            <Text style={[s.statNum, { color: colors.primary }]}>{debts.length}</Text>
            <Text style={[s.statLabel, { color: colors.mutedForeground }]}>{language === 'ml' ? 'കടങ്ങൾ' : 'Debts'}</Text>
          </View>
          <View style={[s.statDivider, { backgroundColor: colors.border }]} />
          <View style={s.statItem}>
            <Text style={[s.statNum, { color: colors.primary }]}>{expenses.length}</Text>
            <Text style={[s.statLabel, { color: colors.mutedForeground }]}>{language === 'ml' ? 'ചെലവുകൾ' : 'Expenses'}</Text>
          </View>
        </View>

        {/* Preferences */}
        <Text style={[s.sectionLabel, { color: colors.mutedForeground }]}>{t.preferencesSection}</Text>
        <View style={[s.section, { backgroundColor: colors.card }]}>
          <TouchableOpacity style={[s.row, { borderColor: 'transparent' }]} onPress={handleLanguageToggle} activeOpacity={0.7}>
            <View style={[s.rowIcon, { backgroundColor: colors.surface }]}>
              <Feather name="globe" size={17} color={colors.primary} />
            </View>
            <Text style={[s.rowLabel, { color: colors.foreground }]}>{t.languagePref}</Text>
            <View style={s.rowRight}>
              <View style={[s.langPill, { backgroundColor: colors.primary }]}>
                <Text style={s.langPillText}>{language === 'en' ? 'English' : 'മലയാളം'}</Text>
              </View>
              <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
            </View>
          </TouchableOpacity>
        </View>

        {/* Data */}
        <Text style={[s.sectionLabel, { color: colors.mutedForeground }]}>{t.dataSection}</Text>
        <View style={[s.section, { backgroundColor: colors.card }]}>
          <SettingsRow
            icon="download"
            label={t.exportData}
            onPress={handleExport}
            colors={colors}
          />
          <View style={[s.divider, { backgroundColor: colors.border }]} />
          <SettingsRow
            icon="trash-2"
            label={t.deleteAll}
            onPress={handleDeleteAll}
            destructive
            colors={colors}
          />
        </View>

        <Text style={[s.footer, { color: colors.mutedForeground }]}>Kadam v1.0 · Made for Kerala</Text>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 20 },
  title: { fontFamily: 'Inter_700Bold', fontSize: 28, letterSpacing: -0.5, marginBottom: 24 },
  sectionLabel: { fontFamily: 'Inter_500Medium', fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8, marginLeft: 4 },
  section: {
    borderRadius: 16, marginBottom: 20, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
  },
  row: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: StyleSheet.hairlineWidth },
  rowIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  rowLabel: { fontFamily: 'Inter_500Medium', fontSize: 15, flex: 1 },
  rowRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  rowValue: { fontFamily: 'Inter_400Regular', fontSize: 14 },
  incomeEdit: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 8 },
  incomeEditLabel: { fontFamily: 'Inter_700Bold', fontSize: 22 },
  incomeInput: {
    flex: 1, fontFamily: 'Inter_700Bold', fontSize: 22, borderBottomWidth: 2, paddingBottom: 4,
  },
  saveIncomeBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  incomeInfo: { flex: 1 },
  incomeVal: { fontFamily: 'Inter_700Bold', fontSize: 18, marginTop: 2 },
  statsRow: { flexDirection: 'row', borderRadius: 16, padding: 16, marginBottom: 20 },
  statItem: { flex: 1, alignItems: 'center' },
  statNum: { fontFamily: 'Inter_700Bold', fontSize: 28 },
  statLabel: { fontFamily: 'Inter_400Regular', fontSize: 12, marginTop: 4 },
  statDivider: { width: 1, marginVertical: 4 },
  langPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  langPillText: { fontFamily: 'Inter_600SemiBold', fontSize: 12, color: '#fff' },
  divider: { height: StyleSheet.hairlineWidth, marginHorizontal: 16 },
  footer: { fontFamily: 'Inter_400Regular', fontSize: 12, textAlign: 'center', paddingVertical: 20 },
});
