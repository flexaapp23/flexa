import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, SafeAreaView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../context/AuthContext';

export default function SignInScreen() {
  const { signInWithEmail, signInWithGoogle } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');

  const onEmail = async () => {
    if (!email || !email.includes('@')) {
      Alert.alert('ایمیل نامعتبر', 'لطفاً یک ایمیل معتبر وارد کنید.');
      return;
    }
    try {
      await signInWithEmail(email);
      Alert.alert('لینک ارسال شد', 'لطفاً صندوق ورودی ایمیل خود را بررسی کنید.');
      router.replace('/');
    } catch (e) {
      Alert.alert('خطا', 'ارسال ایمیل موفق نبود.');
    }
  };

  const onGoogle = async () => {
    await signInWithGoogle();
    router.replace('/');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>ورود به Flexa</Text>
        <TextInput value={email} onChangeText={setEmail} placeholder="ایمیل شما" style={styles.input} keyboardType="email-address" autoCapitalize="none" />
        <TouchableOpacity style={[styles.button, styles.primary]} onPress={onEmail}>
          <Text style={styles.buttonText}>ورود با ایمیل (ارسال لینک)</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.button, styles.google]} onPress={onGoogle}>
          <Text style={styles.buttonText}>ورود با Google</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f5f7fb' },
  card: { width: '90%', backgroundColor: '#fff', padding: 20, borderRadius: 12, shadowColor: '#000', shadowOpacity: 0.05, shadowOffset: { width: 0, height: 6 }, elevation: 3 },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 8, textAlign: 'center' },
  input: { width: '100%', paddingVertical: 10, paddingHorizontal: 12, borderRadius: 8, borderWidth: 1, borderColor: '#e5e7eb', marginBottom: 12 },
  button: { paddingVertical: 12, paddingHorizontal: 14, borderRadius: 8, marginBottom: 12, alignItems: 'center' },
  primary: { backgroundColor: '#2563EB' },
  google: { backgroundColor: '#4285F4' },
  buttonText: { color: '#fff', fontWeight: '700' },
});