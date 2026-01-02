import supabase from '@/app/services/supabase';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, SafeAreaView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function SignUpScreen() {
  const [email, setEmail] = useState('');
  const router = useRouter();

  const onSignUp = async () => {
    if (!email || !email.includes('@')) {
      Alert.alert('ایمیل نامعتبر', 'لطفاً یک ایمیل معتبر وارد کنید.');
      return;
    }
    try {
      // For demo we reuse OTP (magic link) flow to create or invite user
      await supabase.auth.signInWithOtp({ email });
      Alert.alert('لینک ارسال شد', 'لطفاً صندوق ورودی ایمیل خود را بررسی کنید.');
      router.replace('/');
    } catch (e) {
      Alert.alert('خطا', 'ثبت‌نام با مشکل مواجه شد.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>ثبت‌نام در Flexa</Text>
        <TextInput value={email} onChangeText={setEmail} placeholder="ایمیل شما" style={styles.input} keyboardType="email-address" autoCapitalize="none" />
        <TouchableOpacity style={[styles.button, styles.primary]} onPress={onSignUp}>
          <Text style={styles.buttonText}>ارسال لینک ورود / ثبت‌نام</Text>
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
  primary: { backgroundColor: '#10B981' },
  buttonText: { color: '#fff', fontWeight: '700' },
});