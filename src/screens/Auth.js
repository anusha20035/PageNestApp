import { useState } from 'react';
import { Text, ScrollView, Alert } from 'react-native';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { s, Btn, Field, C } from '../ui';

export default function Auth() {
  const [isNew, setNew] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');

  const submit = async () => {
    try {
      if (!isNew) return await signInWithEmailAndPassword(auth, email.trim(), pass);
      if (!name.trim()) return Alert.alert('Enter your name');
      const { user } = await createUserWithEmailAndPassword(auth, email.trim(), pass);
      await setDoc(doc(db, 'users', user.uid), {
        name: name.trim(), email: user.email, phone: '', address: '', role: 'customer', createdAt: serverTimestamp(),
      });
    } catch (e) { Alert.alert('Could not sign in', e.message); }
  };

  return (
    <ScrollView style={s.page} contentContainerStyle={[s.pad, { flexGrow: 1, justifyContent: 'center' }]} keyboardShouldPersistTaps="handled">
      <Text style={s.title}>PageNest</Text>
      {isNew && <Field placeholder="Name" value={name} onChangeText={setName} />}
      <Field placeholder="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <Field placeholder="Password (6+ characters)" value={pass} onChangeText={setPass} secureTextEntry />
      <Btn title={isNew ? 'Create account' : 'Log in'} onPress={submit} />
      <Btn color={C.ink} title={isNew ? 'I have an account' : 'Register'} onPress={() => setNew(!isNew)} />
    </ScrollView>
  );
}
