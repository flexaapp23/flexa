import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, SafeAreaView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useAuth } from './context/AuthContext';

export default function LoginScreen() {
  const { signInAsGuest, signInWithGoogle, signInWithEmail, user } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');

  useEffect(() => {
    if (user) {
      router.replace('/');
    }
  }, [user]);

  const handleGuest = async () => {
    await signInAsGuest();
    // will be redirected by user change effect
  };

  const handleGoogle = async () => {
    await signInWithGoogle();
    // will be redirected when auth state changes
  };

  const handleEmail = async () => {
    if (!email || !email.includes('@')) {
      Alert.alert('ایمیل نامعتبر', 'لطفاً یک ایمیل معتبر وارد کنید.');
      return;
    }
    try {
      await signInWithEmail(email);
      Alert.alert('ایمیل فرستاده شد', 'لطفاً صندوق ورودی ایمیل خود را چک کنید و روی لینک ورود کلیک کنید.');
    } catch (e) {
      Alert.alert('خطا', 'در ارسال ایمیل مشکلی پیش آمد. دوباره تلاش کنید.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>به Flexa خوش آمدید</Text>
        <Text style={styles.subtitle}>برای ادامه وارد شوید یا به‌عنوان مهمان ادامه دهید.</Text>

        <TextInput value={email} onChangeText={setEmail} placeholder="ایمیل شما" style={styles.input} keyboardType="email-address" autoCapitalize="none" />

        <TouchableOpacity style={[styles.button, styles.primary]} onPress={handleEmail}>
          <Text style={styles.buttonText}>ورود با ایمیل (ارسال لینک)</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.button, styles.google]} onPress={() => router.push('/auth/SignIn')}>
          <Text style={styles.buttonText}>صفحهٔ ورود</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.button, styles.guest]} onPress={handleGuest}>
          <Text style={[styles.buttonText, { color: '#333' }]}>ادامه به‌صورت مهمان</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.push('/auth/SignUp')}>
          <Text style={[styles.note, { textDecorationLine: 'underline' }]}>حساب ندارید؟ ثبت‌نام</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f7fb',
  },
  card: {
    width: '90%',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 8, textAlign: 'center' },
  subtitle: { fontSize: 14, color: '#666', marginBottom: 16, textAlign: 'center' },
  input: { width: '100%', paddingVertical: 10, paddingHorizontal: 12, borderRadius: 8, borderWidth: 1, borderColor: '#e5e7eb', marginBottom: 12 },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 8,
    marginBottom: 12,
    alignItems: 'center',
  },
  primary: { backgroundColor: '#2563EB' },
  google: { backgroundColor: '#4285F4' },
  guest: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#e5e7eb' },
  buttonText: { color: '#fff', fontWeight: '700' },
  note: { marginTop: 10, fontSize: 12, color: '#999', textAlign: 'center' },
});