import { Text, TextInput, Pressable, Image, View, StyleSheet } from 'react-native';

export const C = { ink: '#1E2A4A', accent: '#0F766E', bg: '#F5F7FB', muted: '#667085', danger: '#B42318' };

export const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: C.bg },
  pad: { padding: 16, gap: 10 },
  title: { fontSize: 22, fontWeight: '700', color: C.ink },
  bold: { fontSize: 16, fontWeight: '600', color: C.ink },
  muted: { color: C.muted },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 12, gap: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#D0D5DD', borderRadius: 8, padding: 12 },
  btn: { backgroundColor: C.accent, borderRadius: 8, padding: 12, alignItems: 'center' },
});

export const Btn = ({ title, onPress, color = C.accent, disabled }) => (
  <Pressable onPress={onPress} disabled={disabled} style={[s.btn, { backgroundColor: color, opacity: disabled ? 0.5 : 1 }]}>
    <Text style={{ color: '#fff', fontWeight: '600' }}>{title}</Text>
  </Pressable>
);

export const Field = (p) => <TextInput placeholderTextColor={C.muted} style={s.input} {...p} />;

export const Cover = ({ uri, w = 60 }) =>
  uri ? <Image source={{ uri }} style={{ width: w, height: w * 1.5, borderRadius: 6 }} />
      : <View style={{ width: w, height: w * 1.5, borderRadius: 6, backgroundColor: C.ink }} />;

export const money = (n) => `Rs. ${Number(n).toFixed(2)}`;
