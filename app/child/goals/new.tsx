import { useCallback, useMemo, useState } from 'react';
import { Alert, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { KButton } from '@/components/ui/KButton';
import { loadChildState, saveChildState } from '@/lib/storage';
import { colors, spacing } from '@/theme/tokens';

export default function NewGoalScreen() {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [saving, setSaving] = useState(false);
  const numericPrice = Number(price);
  const kivunos = useMemo(() => numericPrice > 0 ? Math.max(1, Math.round(numericPrice / 1000)) : 0, [numericPrice]);
  const valid = name.trim().length >= 2 && numericPrice > 0;

  useFocusEffect(
    useCallback(() => {
      setName('');
      setPrice('');
      setSaving(false);
    }, [])
  );

  const save = async () => {
    if (!valid || saving) return;
    setSaving(true);
    try {
      const child = await loadChildState();
      if (!child?.onboardingCompleted) throw new Error('No existe un perfil activo.');
      await saveChildState({ ...child, goal: 'custom', goalName: name.trim(), goalPrice: numericPrice, goalKivunos: kivunos, goalCompleted: false });
      router.replace('/child/goals');
    } catch (error) {
      console.error('Error creando meta KIVUNO:', error);
      Alert.alert('No pudimos guardar la meta', 'Inténtalo nuevamente.');
    } finally {
      setSaving(false);
    }
  };

  return <SafeAreaView style={styles.screen}><ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
    <Text style={styles.kicker}>NUEVA META</Text><Text style={styles.title}>¿Qué quieres conseguir?</Text><Text style={styles.subtitle}>Tu ahorro actual se reservará automáticamente, sin descontarse hasta que completes la meta.</Text>
    <Text style={styles.label}>Nombre de la meta</Text><TextInput value={name} onChangeText={setName} placeholder="Ej. Una bicicleta" placeholderTextColor={colors.textMuted} maxLength={40} style={styles.input} />
    <Text style={styles.label}>Precio aproximado</Text><View style={styles.priceRow}><Text style={styles.currency}>$</Text><TextInput value={price} onChangeText={(value) => setPrice(value.replace(/[^0-9]/g, ''))} placeholder="Ej. 40000" placeholderTextColor={colors.textMuted} keyboardType="number-pad" maxLength={9} style={styles.priceInput} /><Text style={styles.currencyCode}>CLP</Text></View>
    {kivunos > 0 && <View style={styles.conversion}><Text style={styles.coin}>K</Text><View><Text style={styles.conversionLabel}>Objetivo educativo</Text><Text style={styles.conversionValue}>{kivunos} K</Text><Text style={styles.hint}>1 Kivuno ≈ $1.000 CLP</Text></View></View>}
    <Text style={styles.disclaimer}>Los Kivunos son una moneda educativa y no tienen valor real.</Text>
    <KButton label={saving ? 'Guardando...' : 'Crear nueva meta'} disabled={!valid || saving} style={!valid ? styles.disabled : undefined} onPress={save} />
  </ScrollView></SafeAreaView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background }, content: { padding: spacing.md, paddingBottom: spacing.xl }, kicker: { color: colors.green, fontSize: 12, fontWeight: '900', textAlign: 'center' }, title: { color: colors.text, fontSize: 28, fontWeight: '900', textAlign: 'center', marginTop: 6 }, subtitle: { color: colors.textMuted, fontSize: 15, lineHeight: 22, textAlign: 'center', marginTop: 8, marginBottom: spacing.lg }, label: { color: colors.text, fontSize: 15, fontWeight: '800', marginBottom: 8, marginTop: 12 }, input: { minHeight: 56, backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.border, borderRadius: 18, paddingHorizontal: 16, color: colors.text, fontSize: 16 }, priceRow: { flexDirection: 'row', alignItems: 'center', minHeight: 56, backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.border, borderRadius: 18, paddingHorizontal: 16 }, currency: { color: colors.text, fontSize: 20, fontWeight: '900' }, priceInput: { flex: 1, color: colors.text, fontSize: 18, paddingHorizontal: 10 }, currencyCode: { color: colors.textMuted, fontWeight: '800' }, conversion: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF8DB', borderRadius: 20, padding: spacing.md, marginTop: spacing.lg }, coin: { width: 46, height: 46, borderRadius: 23, textAlign: 'center', textAlignVertical: 'center', backgroundColor: colors.yellow, color: colors.navy, fontSize: 22, fontWeight: '900', marginRight: 12 }, conversionLabel: { color: colors.textMuted, fontSize: 12, fontWeight: '800' }, conversionValue: { color: colors.navy, fontSize: 24, fontWeight: '900' }, hint: { color: colors.textMuted, fontSize: 12 }, disclaimer: { color: colors.textMuted, fontSize: 12, lineHeight: 18, textAlign: 'center', marginVertical: spacing.lg }, disabled: { opacity: 0.45 },
});
