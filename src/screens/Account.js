import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import { collection, query, where, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { auth, db } from '../firebase';
import { useStore } from '../store';
import { s, Btn, Field, money, C } from '../ui';

export function Profile({ navigation }) {
  const { user, profile, books, wish } = useStore();
  const [f, setF] = useState({});
  useEffect(() => { if (profile) setF(profile); }, [profile]);

  const save = () => updateDoc(doc(db, 'users', user.uid), { name: f.name || '', phone: f.phone || '', address: f.address || '' })
    .then(() => Alert.alert('Profile saved')).catch((e) => Alert.alert('Not saved', e.message));

  return (
    <ScrollView style={s.page} contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
      <Text style={s.muted}>{user.email}</Text>
      {['name', 'phone', 'address'].map((k) => (
        <Field key={k} placeholder={k} value={f[k] || ''} onChangeText={(v) => setF({ ...f, [k]: v })} />
      ))}
      <Btn title="Save profile" onPress={save} />
      <Btn title="My orders" color={C.ink} onPress={() => navigation.navigate('Orders')} />
      {profile?.role === 'admin' && <Btn title="Manage books" color={C.ink} onPress={() => navigation.navigate('Admin')} />}
      <Text style={s.title}>Wishlist</Text>
      {books.filter((b) => wish.includes(b.id)).map((b) => (
        <Btn key={b.id} title={b.title} color={C.muted} onPress={() => navigation.navigate('Details', { id: b.id })} />
      ))}
      <Btn title="Log out" color={C.danger} onPress={() => signOut(auth)} />
    </ScrollView>
  );
}

export function Orders() {
  const { user } = useStore();
  const [orders, setOrders] = useState([]);
  useEffect(() => onSnapshot(query(collection(db, 'orders'), where('userId', '==', user.uid)), (q) =>
    setOrders(q.docs.map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)))), []);

  return (
    <ScrollView style={s.page} contentContainerStyle={s.pad}>
      {!orders.length && <Text style={s.muted}>No orders yet.</Text>}
      {orders.map((o) => (
        <View key={o.id} style={s.card}>
          <Text style={s.bold}>Order {o.id.slice(0, 6)}: {o.status}</Text>
          {o.items.map((i) => <Text key={i.bookId}>{i.title} x {i.quantity}</Text>)}
          <Text style={s.bold}>{money(o.total)}</Text>
          {o.status === 'pending' && (
            <Btn title="Cancel order" color={C.danger} onPress={() => updateDoc(doc(db, 'orders', o.id), { status: 'cancelled' })} />
          )}
        </View>
      ))}
    </ScrollView>
  );
}
