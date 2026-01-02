import ChatScreen from '@/screens/ChatScreen';
import { StyleSheet, View } from 'react-native';

export default function ChatWrapper() {
  return (
    <View style={styles.container}>
      <ChatScreen />
    </View>
  );
}

const styles = StyleSheet.create({ container: { flex: 1 } });