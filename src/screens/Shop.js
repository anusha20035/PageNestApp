import { useState } from 'react';
import { View, Text, FlatList, Pressable, ScrollView, Alert } from 'react-native';
import { useStore } from '../store';
import { s, Btn, Field, Cover, money, C } from '../ui';

export function Home({ navigation }) {
  const { books } = useStore();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');
  const cats = ['All', ...new Set(books.map((b) => b.category))];
  const list = books.filter((b) => (cat === 'All' || b.category === cat) &&
    `${b.title} ${b.author}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <FlatList
      style={s.page} contentContainerStyle={s.pad} data={list} keyExtractor={(b) => b.id}
      ListHeaderComponent={
        <View style={{ gap: 10 }}>
          <Field placeholder="Search title or author" value={q} onChangeText={setQ} />
          <ScrollView horizontal contentContainerStyle={{ gap: 8 }}>
            {cats.map((c) => <Btn key={c} title={c} color={c === cat ? C.accent : C.muted} onPress={() => setCat(c)} />)}
          </ScrollView>
        </View>
      }
      ListEmptyComponent={<Text style={s.muted}>No books found.</Text>}
      renderItem={({ item }) => (
        <Pressable style={[s.card, s.row]} onPress={() => navigation.navigate('Details', { id: item.id })}>
          <Cover uri={item.imageUrl} />
          <View style={{ flex: 1 }}>
            <Text style={s.bold}>{item.title}</Text>
            <Text style={s.muted}>{item.author}</Text>
            <Text style={s.bold}>{money(item.price)}</Text>
          </View>
        </Pressable>
      )}
    />
  );
}

export function Details({ route }) {
  const { books, cart, wish, setQty, toggleWish } = useStore();
  const b = books.find((x) => x.id === route.params.id);
  if (!b) return <Text style={s.pad}>This book is no longer available.</Text>;
  const qty = cart.find((i) => i.id === b.id)?.qty || 0;

  return (
    <ScrollView style={s.page} contentContainerStyle={s.pad}>
      <View style={{ alignItems: 'center' }}><Cover uri={b.imageUrl} w={160} /></View>
      <Text style={s.title}>{b.title}</Text>
      <Text style={s.muted}>{b.author}, {b.category}</Text>
      <Text style={s.title}>{money(b.price)}</Text>
      <Text>{b.description}</Text>
      <Text style={s.muted}>{b.stock} in stock, {qty} in your cart</Text>
      <Btn title="Add to cart" disabled={qty >= b.stock} onPress={() => { setQty(b.id, qty + 1); Alert.alert('Added to cart'); }} />
      <Btn color={C.ink} title={wish.includes(b.id) ? 'Remove from wishlist' : 'Add to wishlist'} onPress={() => toggleWish(b.id)} />
    </ScrollView>
  );
}
