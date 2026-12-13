import { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, doc, onSnapshot } from 'firebase/firestore';
import { auth, db } from './firebase';

const Ctx = createContext();
export const useStore = () => useContext(Ctx);
const empty = { cart: [], wish: [] };

export function StoreProvider({ children }) {
  const [user, setUser] = useState(undefined);
  const [profile, setProfile] = useState(null);
  const [books, setBooks] = useState([]);
  const [local, setLocal] = useState({ owner: null, ...empty });

  useEffect(() => onAuthStateChanged(auth, setUser), []);

  useEffect(() => {
    if (!user) { setProfile(null); setBooks([]); setLocal({ owner: null, ...empty }); return; }
    AsyncStorage.getItem(`shop_${user.uid}`)
      .then((v) => setLocal({ ...empty, ...JSON.parse(v || '{}'), owner: user.uid }))
      .catch(() => setLocal({ ...empty, owner: user.uid }));
    const a = onSnapshot(doc(db, 'users', user.uid), (d) => setProfile(d.data() || null));
    const b = onSnapshot(collection(db, 'books'), (q) => setBooks(q.docs.map((d) => ({ id: d.id, ...d.data() }))));
    return () => { a(); b(); };
  }, [user]);

  useEffect(() => {
    if (user && local.owner === user.uid) AsyncStorage.setItem(`shop_${user.uid}`, JSON.stringify(local));
  }, [local]);

  const setQty = (id, qty) => setLocal((l) => ({
    ...l,
    cart: qty < 1 ? l.cart.filter((i) => i.id !== id)
      : l.cart.some((i) => i.id === id) ? l.cart.map((i) => (i.id === id ? { id, qty } : i))
      : [...l.cart, { id, qty }],
  }));
  const toggleWish = (id) => setLocal((l) => ({
    ...l, wish: l.wish.includes(id) ? l.wish.filter((x) => x !== id) : [...l.wish, id],
  }));
  const clearCart = () => setLocal((l) => ({ ...l, cart: [] }));

  // Join saved ids with live book data, so prices are always current
  const cart = local.cart
    .map((i) => ({ ...books.find((b) => b.id === i.id), qty: i.qty }))
    .filter((i) => i.title);
  const total = cart.reduce((t, i) => t + i.price * i.qty, 0);

  return (
    <Ctx.Provider value={{ user, profile, books, cart, total, wish: local.wish, setQty, toggleWish, clearCart }}>
      {children}
    </Ctx.Provider>
  );
}
