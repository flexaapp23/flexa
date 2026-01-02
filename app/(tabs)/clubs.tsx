import React from 'react';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';

export default function ClubsScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>clubs</Text>
        <Text style={styles.subtitle}>Discover and join groups</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212' },
  header: { padding: 16 },
  title: { fontSize: 20, color: '#fff', fontWeight: '700' },
  subtitle: { color: '#c7b9ff', marginTop: 4 },
});
