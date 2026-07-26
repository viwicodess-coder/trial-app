import React, { useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import strings from '@/constants/i18n';
import CATEGORIES from '@/constants/categories';
import { todayISO } from '@/utils';

export default function AddExpenseScreen() {
  const colors = useColors();
  const router = useRouter();
  const { language, addExpense } = useApp();
  const t = strings[language];

  const [amount, setAmount] = useState('');
  const [selectedCat, setSelectedCat] = useState(CATEGORIES[0].id);
  const [note, setNote] = useState('');
  const [date, setDate] = useState(todayISO());

  const isValid = amount && parseFloat(amount) > 0;

  const handleSave = async () => {
    if (!isValid) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await addExpense({
      amount: parseFloat(amount.replace(/[^0-9.]/g, '')),
      categoryId: selectedCat,
      note: note.trim() || undefined,
      date,
    });
    router.back();
  };

  const cat = CATEGORIES.find(c => c.id === selectedCat) ?? CATEGORIES[0];

  return (
    <KeyboardAvoidingView
      style={[s.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Amount Input - Hero */}
      <View style={[s.amtCard, { backgroundColor: colors.primary }]}>
        <Text style={s.amtLabel}>{language === 'ml' ? 'തുക' : 'Amount'}</Text>
        <View style={s.amtRow}>
          <Text style={s.currSymbol}>₹</Text>
          <TextInput
            style={s.amtInput}
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
            placeholder="0"
            placeholderTextColor="rgba(255,255,255,0.5)"
            autoFocus
            returnKeyType="done"
            selectionColor="rgba(255,255,255,0.6)"
          />
        </View>
        <Text style={s.selectedCatLabel}>
          {language === 'ml' ? cat.nameMl : cat.nameEn}
        </Text>
      </View>

      <View style={[s.body, { backgroundColor: colors.background }]}>
        {/* Category grid */}
        <Text style={[s.sectionLabel, { color: colors.mutedForeground }]}>{t.category}</Text>
        <FlatList
          data={CATEGORIES}
          keyExtractor={c => c.id}
          numColumns={5}
          scrollEnabled={false}
          columnWrapperStyle={s.catGrid}
          renderItem={({ item }) => {
            const active = selectedCat === item.id;
            return (
              <TouchableOpacity
                style={[s.catItem, { backgroundColor: active ? item.color + '33' : colors.card, borderColor: active ? item.color : 'transparent', borderWidth: 2 }]}
                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setSelectedCat(item.id); }}
              >
                <Feather name={item.icon as any} size={18} color={item.color} />
                <Text style={[s.catItemText, { color: active ? item.color : colors.mutedForeground }]} numberOfLines={1}>
                  {language === 'ml' ? item.nameMl : item.nameEn}
                </Text>
              </TouchableOpacity>
            );
          }}
        />

        {/* Note */}
        <Text style={[s.sectionLabel, { color: colors.mutedForeground }]}>{t.note}</Text>
        <TextInput
          style={[s.noteInput, { borderColor: note ? colors.primary : colors.border, color: colors.foreground, backgroundColor: colors.card }]}
          value={note}
          onChangeText={setNote}
          placeholder={language === 'ml' ? 'ഒരു കുറിപ്പ് ചേർക്കൂ...' : 'Add a note...'}
          placeholderTextColor={colors.mutedForeground}
          returnKeyType="done"
        />

        {/* Date */}
        <Text style={[s.sectionLabel, { color: colors.mutedForeground }]}>{t.date}</Text>
        <TextInput
          style={[s.dateInput, { borderColor: colors.border, color: colors.foreground, backgroundColor: colors.card }]}
          value={date}
          onChangeText={setDate}
          placeholder="YYYY-MM-DD"
          placeholderTextColor={colors.mutedForeground}
          returnKeyType="done"
        />

        {/* Save */}
        <TouchableOpacity
          style={[s.saveBtn, { backgroundColor: isValid ? colors.primary : colors.muted }]}
          onPress={handleSave}
          disabled={!isValid}
        >
          <Feather name="check" size={22} color={isValid ? '#fff' : colors.mutedForeground} />
          <Text style={[s.saveBtnText, { color: isValid ? '#fff' : colors.mutedForeground }]}>{t.save}</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  amtCard: { paddingHorizontal: 28, paddingTop: 28, paddingBottom: 24 },
  amtLabel: { fontFamily: 'Inter_500Medium', fontSize: 14, color: 'rgba(255,255,255,0.8)', marginBottom: 8 },
  amtRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  currSymbol: { fontFamily: 'Inter_700Bold', fontSize: 32, color: '#fff', marginRight: 4, marginTop: 4 },
  amtInput: { fontFamily: 'Inter_700Bold', fontSize: 52, color: '#fff', letterSpacing: -1, flex: 1 },
  selectedCatLabel: { fontFamily: 'Inter_500Medium', fontSize: 14, color: 'rgba(255,255,255,0.75)' },
  body: { flex: 1, padding: 20 },
  sectionLabel: { fontFamily: 'Inter_500Medium', fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 10, marginTop: 4 },
  catGrid: { marginBottom: 8, gap: 8 },
  catItem: { flex: 1, borderRadius: 12, padding: 10, alignItems: 'center', gap: 4, minWidth: 56 },
  catItemText: { fontFamily: 'Inter_400Regular', fontSize: 9, textAlign: 'center' },
  noteInput: { borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontFamily: 'Inter_400Regular', fontSize: 15, marginBottom: 16, minHeight: 48 },
  dateInput: { borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontFamily: 'Inter_400Regular', fontSize: 15, marginBottom: 24, minHeight: 48 },
  saveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingVertical: 18, borderRadius: 16 },
  saveBtnText: { fontFamily: 'Inter_700Bold', fontSize: 17 },
});
