import { useState } from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { useStore } from '../store';
import { s, Btn, Field, Cover, money, C } from '../ui';

export function Cart({ navigation }) {
  const { cart, total, setQty } = useStore();
  return (
    <ScrollView style={s.page} contentContainerStyle={s.pad}>
      {cart.map((i) => (
        <View key={i.id} style={[s.card, s.row]}>
          <Cover uri={i.imageUrl} w={44} />
          <View style={{ flex: 1 }}>
            <Text style={s.bold}>{i.title}</Text>
            <Text style={s.muted}>{money(i.price)} x {i.qty}</Text>
          </View>
          <Btn title="−" onPress={() => setQty(i.id, i.qty - 1)} />
          <Btn title="+" disabled={i.qty >= i.stock} onPress={() => setQty(i.id, i.qty + 1)} />
          <Btn title="✕" color={C.danger} onPress={() => setQty(i.id, 0)} />
        </View>
      ))}
      <Text style={s.title}>{cart.length ? `Total: ${money(total)}` : 'Your cart is empty.'}</Text>
      <Btn title="Checkout" disabled={!cart.length} onPress={() => navigation.navigate('Checkout')} />
    </ScrollView>
  );
}

export function Checkout({ navigation }) {
  const { user, profile, cart, total, clearCart } = useStore();
  const [address, setAddress] = useState(profile?.address || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [busy, setBusy] = useState(false);

  const place = async () => {
    if (!address.trim() || !/^0\d{9}$/.test(phone)) return Alert.alert('Enter an address and a 10-digit phone number');
    setBusy(true);
    try {
      await addDoc(collection(db, 'orders'), {
        userId: user.uid, total, status: 'pending', paymentMethod: 'Cash on delivery',
        deliveryAddress: address.trim(), phone, createdAt: serverTimestamp(),
        items: cart.map((i) => ({ bookId: i.id, title: i.title, price: i.price, quantity: i.qty })),
      });
      clearCart();
      Alert.alert('Order placed');
      navigation.popToTop();
    } catch (e) { Alert.alert('Order failed', e.message); setBusy(false); }
  };

  return (
    <ScrollView style={s.page} contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
      <Field placeholder="Delivery address" value={address} onChangeText={setAddress} multiline />
      <Field placeholder="Phone (07XXXXXXXX)" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      <Text style={s.title}>{money(total)}</Text>
      <Text style={s.muted}>Payment: cash on delivery</Text>
      <Btn title="Place order" disabled={busy || !cart.length} onPress={place} />
    </ScrollView>
  );
}
