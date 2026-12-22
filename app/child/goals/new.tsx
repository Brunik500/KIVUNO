import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, BackHandler, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { KButton } from '@/components/ui/KButton';
import { loadChildState, saveChildState } from '@/lib/storage';
import { colors, spacing } from '@/theme/tokens';
import { childRoutes } from '@/navigation/routes';

export default function NewGoalScreen() {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [saving, setSaving] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const focusedInputRef = useRef<'name' | 'price' | null>(null);
  const numericPrice = Number(price);
  const kivunos = useMemo(() => numericPrice > 0 ? Math.max(1, Math.round(numericPrice / 1000)) : 0, [numericPrice]);
  const valid = name.trim().length >= 2 && numericPrice > 0;

  useFocusEffect(
    useCallback(() => {
      setName('');
      setPrice('');
      setSaving(false);
      if (Platform.OS !== 'android') return undefined;
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        router.replace(childRoutes.goals);
        return true;
      });
      return () => subscription.remove();
    }, [])
  );

  useEffect(() => {
    const subscription = Keyboard.addListener('keyboardDidShow', () => {
      if (focusedInputRef.current === 'price') {
        scrollRef.current?.scrollToEnd({ animated: true });
      } else if (focusedInputRef.current === 'name') {
        scrollRef.current?.scrollTo({ y: 0, animated: true });
      }
    });
    return () => subscription.remove();
  }, []);

  const save = async () => {
    if (!valid || saving) return;
    setSaving(true);
    try {
      const child = await loadChildState();
      if (!child?.onboardingCompleted) throw new Error('No existe un perfil activo.');
      await saveChildState({ ...child, goal: 'custom', goalName: name.trim(), goalPrice: numericPrice, goalKivunos: kivunos, goalCompleted: false });
      router.replace(childRoutes.goals);
    } catch (error) {
      console.error('Error creando meta KIVUNO:', error);
      Alert.alert('No pudimos guardar la meta', 'Inténtalo nuevamente.');
    } finally {
      setSaving(false);
    }
  };

  return <SafeAreaView style={styles.screen}><KeyboardAvoidingView style={styles.keyboardAvoiding} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}><ScrollView ref={scrollRef} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" showsVerticalScrollIndicator={false}>
    <Pressable accessibilityRole="button" accessibilityLabel="Volver a Meta" onPress={() => router.replace(childRoutes.goals)} style={({ pressed }) => [styles.backButton, pressed && styles.backPressed]}><Text style={styles.backIcon}>←</Text><Text style={styles.backText}>Meta</Text></Pressable>
    <Text style={styles.kicker}>NUEVA META</Text><Text style={styles.title}>¿Qué quieres conseguir?</Text><Text style={styles.subtitle}>Tu ahorro actual se reservará automáticamente, sin descontarse hasta que completes la meta.</Text>
    <Text style={styles.label}>Nombre de la meta</Text><TextInput value={name} onChangeText={setName} onFocus={() => { focusedInputRef.current = 'name'; requestAnimationFrame(() => scrollRef.current?.scrollTo({ y: 0, animated: true })); }} onBlur={() => { focusedInputRef.current = null; }} placeholder="Ej. Una bicicleta" placeholderTextColor={colors.textMuted} maxLength={40} style={styles.input} />
    <Text style={styles.label}>Precio aproximado</Text><View style={styles.priceRow}><Text style={styles.currency}>$</Text><TextInput value={price} onChangeText={(value) => setPrice(value.replace(/[^0-9]/g, ''))} onFocus={() => { focusedInputRef.current = 'price'; requestAnimationFrame(() => scrollRef.current?.scrollToEnd({ animated: true })); }} onBlur={() => { focusedInputRef.current = null; }} placeholder="Ej. 40000" placeholderTextColor={colors.textMuted} keyboardType="number-pad" maxLength={9} style={styles.priceInput} /><Text style={styles.currencyCode}>CLP</Text></View>
    {kivunos > 0 && <View style={styles.conversion}><Text style={styles.coin}>K</Text><View><Text style={styles.conversionLabel}>Objetivo educativo</Text><Text style={styles.conversionValue}>{kivunos} K</Text><Text style={styles.hint}>1 Kivuno ≈ $1.000 CLP</Text></View></View>}
    <Text style={styles.disclaimer}>Los Kivunos son una moneda educativa y no tienen valor real.</Text>
    <KButton label={saving ? 'Guardando...' : 'Crear nueva meta'} disabled={!valid || saving} style={!valid ? styles.disabled : undefined} onPress={save} />
  </ScrollView></KeyboardAvoidingView></SafeAreaView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background }, keyboardAvoiding: { flex: 1 }, content: { flexGrow: 1, padding: spacing.md, paddingBottom: spacing.xl }, backButton: { minHeight: 44, alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', paddingRight: 12 }, backPressed: { opacity: 0.65 }, backIcon: { color: colors.actionBlue, fontSize: 26, fontWeight: '900', marginRight: 6 }, backText: { color: colors.actionBlue, fontSize: 15, fontWeight: '900' }, kicker: { color: colors.green, fontSize: 12, fontWeight: '900', textAlign: 'center' }, title: { color: colors.text, fontSize: 28, fontWeight: '900', textAlign: 'center', marginTop: 6 }, subtitle: { color: colors.textMuted, fontSize: 15, lineHeight: 22, textAlign: 'center', marginTop: 8, marginBottom: spacing.lg }, label: { color: colors.text, fontSize: 15, fontWeight: '800', marginBottom: 8, marginTop: 12 }, input: { minHeight: 56, backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.border, borderRadius: 18, paddingHorizontal: 16, color: colors.text, fontSize: 16 }, priceRow: { flexDirection: 'row', alignItems: 'center', minHeight: 56, backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.border, borderRadius: 18, paddingHorizontal: 16 }, currency: { color: colors.text, fontSize: 20, fontWeight: '900' }, priceInput: { flex: 1, color: colors.text, fontSize: 18, paddingHorizontal: 10 }, currencyCode: { color: colors.textMuted, fontWeight: '800' }, conversion: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF8DB', borderRadius: 20, padding: spacing.md, marginTop: spacing.lg }, coin: { width: 46, height: 46, borderRadius: 23, textAlign: 'center', textAlignVertical: 'center', backgroundColor: colors.yellow, color: colors.navy, fontSize: 22, fontWeight: '900', marginRight: 12 }, conversionLabel: { color: colors.textMuted, fontSize: 12, fontWeight: '800' }, conversionValue: { color: colors.navy, fontSize: 24, fontWeight: '900' }, hint: { color: colors.textMuted, fontSize: 12 }, disclaimer: { color: colors.textMuted, fontSize: 12, lineHeight: 18, textAlign: 'center', marginVertical: spacing.lg }, disabled: { opacity: 0.45 },
});
