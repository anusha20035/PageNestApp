import { useState } from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import { addDoc, updateDoc, deleteDoc, collection, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { useStore } from '../store';
import { s, Btn, Field, money, C } from '../ui';

const blank = { title: '', author: '', category: '', price: '', stock: '', imageUrl: '', description: '' };

export default function Admin() {
  const { books } = useStore();
  const [f, setF] = useState(blank);
  const [id, setId] = useState(null);
  const reset = () => { setF(blank); setId(null); };
  const fail = (e) => Alert.alert('Failed', e.message);

  const save = async () => {
    const price = Number(f.price), stock = Number(f.stock);
    if (!f.title.trim() || !f.category.trim() || !(price > 0) || !Number.isInteger(stock) || stock < 0)
      return Alert.alert('Check title, category, price and stock');
    const data = Object.fromEntries(Object.keys(blank).map((k) => [k, String(f[k]).trim()]));
    Object.assign(data, { price, stock });
    try {
      if (id) await updateDoc(doc(db, 'books', id), data);
      else await addDoc(collection(db, 'books'), { ...data, createdAt: serverTimestamp() });
      reset();
    } catch (e) { fail(e); }
  };

  const remove = (b) => Alert.alert('Delete book?', b.title, [
    { text: 'Keep' },
    { text: 'Delete', style: 'destructive', onPress: () => deleteDoc(doc(db, 'books', b.id)).then(reset).catch(fail) },
  ]);

  return (
    <ScrollView style={s.page} contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
      {Object.keys(blank).map((k) => (
        <Field key={k} placeholder={k} value={String(f[k] ?? '')} onChangeText={(v) => setF({ ...f, [k]: v })}
          keyboardType={k === 'price' || k === 'stock' ? 'numeric' : 'default'} />
      ))}
      <Btn title={id ? 'Update book' : 'Add book'} onPress={save} />
      {id && <Btn title="Stop editing" color={C.muted} onPress={reset} />}
      {books.map((b) => (
        <View key={b.id} style={s.card}>
          <Text style={s.bold}>{b.title}</Text>
          <Text style={s.muted}>{money(b.price)}, stock {b.stock}</Text>
          <View style={s.row}>
            <Btn title="Edit" onPress={() => { setF({ ...blank, ...b }); setId(b.id); }} />
            <Btn title="Delete" color={C.danger} onPress={() => remove(b)} />
          </View>
        </View>
      ))}
    </ScrollView>
  );
}
