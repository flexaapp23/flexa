import LottieView from '@/app/components/LottieShim';
import HStack from '@/app/components/ui/HStack';
import { ThreeDPlaceholder } from '@/components/three-d-placeholder';
import ThreeSceneExpo from '@/components/ThreeSceneExpo';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import {
    Alert,
    FlatList,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  isLoading?: boolean;
}

export default function ChatScreen() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Hi! I\'m Flexa. How can I help you today?',
      sender: 'bot',
      timestamp: new Date(),
    },
  ]);

  const [inputText, setInputText] = useState('');
  const flatListRef = useRef<FlatList>(null);
  const animationRef = useRef<any>(null);

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages((prev: Message[]) => [...prev, userMessage]);
    setInputText('');

    // Show loading indicator
    const loadingMessage: Message = {
      id: Date.now().toString() + '_loading',
      text: '',
      sender: 'bot',
      timestamp: new Date(),
      isLoading: true,
    };

    setMessages((prev: Message[]) => [...prev, loadingMessage]);

    // Simulate bot response delay
    setTimeout(() => {
      setMessages((prev: Message[]) => {
        const filtered = prev.filter((m: Message) => !m.isLoading);
        const botMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: 'این یک پاسخ خودکار است. به زودی هوش مصنوعی را برای پاسخ‌های بهتر اضافه می‌کنم!',
          sender: 'bot',
          timestamp: new Date(),
        };
        return [...filtered, botMessage];
      });
    }, 2000);

    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 300);
  };

  useEffect(() => {
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 500);
  }, [messages]);

  const renderMessage = ({ item }: { item: Message }) => {
    if (item.isLoading) {
      return (
        <View style={styles.botMessageContainer}>
          <View style={styles.botBubble}>
            <LottieView
              ref={animationRef}
              source={require('../assets/animations/loading.json')}
              autoPlay
              loop
              style={styles.lottie}
            />
          </View>
        </View>
      );
    }

    if (item.sender === 'user') {
      return (
        <Animated.View
          entering={FadeInUp.duration(300)}
          style={styles.userMessageContainer}
        >
          <View style={styles.userBubble}>
            <Text style={styles.userText}>{item.text}</Text>
          </View>
        </Animated.View>
      );
    }

    return (
      <Animated.View
        entering={FadeInUp.duration(300)}
        style={styles.botMessageContainer}
      >
        <View style={styles.botAvatar}>
          <ThreeDPlaceholder size={32} />
        </View>
        <View style={styles.botBubble}>
          <Text style={styles.botText}>{item.text}</Text>
          <Text style={styles.timestamp}>
            {item.timestamp.toLocaleTimeString('fa-IR', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
        </View>
      </Animated.View>
    );
  };

  const [show3D, setShow3D] = useState(false);
  const [toolboxVisible, setToolboxVisible] = useState(false);
  const [toolDetail, setToolDetail] = useState<null | { id: string; name: string; category: string; locked?: boolean; desc?: string }>(null);

  const tools = [
    { id: 'rewrite', name: 'بازنویسی متن', category: 'Text Tools', desc: 'بازنویسی متن به زبان ساده‌تر یا دقیق‌تر' },
    { id: 'summarize', name: 'خلاصه‌سازی', category: 'Text Tools', desc: 'خلاصهٔ کوتاه از متن' },
    { id: 'translate', name: 'ترجمه', category: 'Text Tools', desc: 'ترجمه به زبان دلخواه' },
    { id: 'tone', name: 'تغییر لحن', category: 'Text Tools', locked: true, desc: 'تبدیل متن به لحن رسمی، خودمونی یا طنز' },
  ];

  const [paywallVisible, setPaywallVisible] = useState(false);
  const [paywallTool, setPaywallTool] = useState<any>(null);
  const [usageVisible, setUsageVisible] = useState(false);
  const [analyticsState, setAnalyticsState] = useState<any>(null);

  const openTool = async (t: any) => {
    try { await (await import('@/app/services/analyticsService')).logToolOpen(t.id); } catch (e) { console.warn(e); }
    setToolDetail(t);
    setToolboxVisible(false);
  };

  const showPaywallFor = async (t: any) => {
    try { await (await import('@/app/services/analyticsService')).logLockedClick(t.id); } catch (e) { console.warn(e); }
    try {
      const unlocked = await (await import('@/app/services/analyticsService')).isPremiumUnlocked();
      if (unlocked) {
        // bypass paywall for dev testing
        openTool(t);
        return;
      }
    } catch (e) { console.warn(e); }

    setPaywallTool(t);
    setPaywallVisible(true);
  };

  const openUsage = async () => {
    const a = await (await import('@/app/services/analyticsService')).getAnalytics();
    setAnalyticsState(a);
    setUsageVisible(true);
  };

  const applyTool = (t: any) => {
    // choose input source: inputText or last user message
    const lastUser = [...messages].reverse().find((m) => m.sender === 'user');
    const source = inputText.trim() ? inputText : lastUser?.text ?? '';

    // add a user action message if there was selected text (simulate)
    if (inputText.trim()) {
      const actMsg: Message = { id: Date.now().toString() + '_tool_in', text: source, sender: 'user', timestamp: new Date() };
      setMessages((prev) => [...prev, actMsg]);
      setInputText('');
    }

    const loadingMessage: Message = {
      id: Date.now().toString() + '_tool_loading',
      text: '',
      sender: 'bot',
      timestamp: new Date(),
      isLoading: true,
    };
    setMessages((prev) => [...prev, loadingMessage]);

    setToolDetail(null);

    setTimeout(() => {
      setMessages((prev) => {
        const filtered = prev.filter((m) => !m.isLoading);
        const botMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: `🔧 ${t.name} — یک پاسخ نمایشی برای متن شما تولید شد.\n\nاین ابزار به‌زودی هوشمند می‌شود.`,
          sender: 'bot',
          timestamp: new Date(),
        };
        return [...filtered, botMessage];
      });
    }, 1200);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <View style={styles.header}>
        <View style={{ flexDirection: 'column' }}>
          <Text style={styles.headerTitle}>Flexa Chat</Text>
          <View style={styles.ribbon}>
            <Text style={styles.ribbonText}>🦊 <Text style={{ fontWeight: '700' }}>Fox Mode:</Text> Smart</Text>
            <View style={{ width: 12 }} />
            <Text style={styles.ribbonText}>⚙️ AI Tools</Text>
            <View style={{ width: 6 }} />
            <Text style={styles.ribbonLocked}>🔒 Premium</Text>
          </View>
        </View>

        <HStack spacing={12}>
          <TouchableOpacity onPress={() => setShow3D(true)}>
            <Ionicons name="cube" size={22} color="#333" />
          </TouchableOpacity>
          <Ionicons name="settings" size={24} color="#333" />
        </HStack>
      </View>

      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.messagesContainer}
        onEndReachedThreshold={0.3}
        scrollEnabled
        showsVerticalScrollIndicator={false}
      />

      <View style={styles.inputContainer}>
        <TouchableOpacity style={styles.toolsButton} onPress={() => setToolboxVisible(true)}>
          <Text style={{ fontSize: 20 }}>＋</Text>
        </TouchableOpacity>

        <TextInput
          style={styles.input}
          placeholder="پیام را تایپ کنید..."
          placeholderTextColor="#999"
          value={inputText}
          onChangeText={setInputText}
          multiline
          maxLength={500}
        />

        <TouchableOpacity
          style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
          onPress={handleSendMessage}
          disabled={!inputText.trim()}
        >
          <Ionicons
            name="send"
            size={20}
            color={inputText.trim() ? '#fff' : '#ccc'}
          />
        </TouchableOpacity>
      </View>

      {/* AI Toolbox bottom sheet */}
      {toolboxVisible && (
        <View style={styles.bottomOverlay}>
          <View style={styles.bottomSheet}>
            <View style={styles.sheetHeader}>
              <Text style={{ fontWeight: '700', fontSize: 16 }}>AI Toolbox</Text>
              <TouchableOpacity onPress={() => setToolboxVisible(false)}>
                <Text style={{ color: '#666' }}>بستن</Text>
              </TouchableOpacity>
            </View>

            <Text style={{ marginTop: 8, color: '#6b7280' }}>Text Tools</Text>
            <View style={{ marginTop: 8 }}>
              {tools.filter((t) => t.category === 'Text Tools').map((t) => (
                <TouchableOpacity
                  key={t.id}
                  style={styles.toolRow}
                  onPress={() => t.locked ? showPaywallFor(t) : openTool(t)}
                >
                  <View>
                    <Text style={{ fontWeight: '700' }}>{t.name}</Text>
                    <Text style={{ color: '#6b7280', fontSize: 12 }}>{t.desc}</Text>
                  </View>

                  {t.locked ? (
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={{ color: '#ef4444' }}>🔒</Text>
                      <Text style={{ color: '#ef4444', fontSize: 11 }}>Premium</Text>
                    </View>
                  ) : (
                    <Text style={{ color: '#10b981' }}>انتخاب</Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>

            <Text style={{ marginTop: 12, color: '#6b7280', fontSize: 12 }}>تذکر: این ابزارها فعلاً نمایشی هستند.</Text>

            <TouchableOpacity onPress={openUsage} style={{ marginTop: 8 }}>
              <Text style={{ color: '#374151', fontWeight: '700' }}>نمایش لاگ ابزارها</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Tool detail modal */}
      {toolDetail && (
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { width: '92%' }]}>
            <TouchableOpacity style={styles.modalClose} onPress={() => setToolDetail(null)}>
              <Text style={{ fontSize: 16 }}>بستن</Text>
            </TouchableOpacity>
            <Text style={{ fontWeight: '800', fontSize: 18 }}>{toolDetail.name}</Text>
            <Text style={{ color: '#6b7280', marginTop: 8 }}>{toolDetail.desc}</Text>

            <View style={{ marginTop: 12 }}>
              <Text style={{ fontWeight: '700' }}>ورودی:</Text>
              <Text style={{ color: '#333', marginTop: 6 }}>{inputText.trim() ? inputText : 'متن آخر ارسال شده / متن نمونه'}</Text>
            </View>

            <TouchableOpacity onPress={() => applyTool(toolDetail)} style={[styles.sendButton, { marginTop: 12, alignSelf: 'flex-start' }]}>
              <Text style={{ color: '#fff' }}>اعمال ابزار</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Paywall modal for locked tools */}
      {paywallVisible && paywallTool && (
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { width: '92%' }]}>
            <TouchableOpacity style={styles.modalClose} onPress={() => setPaywallVisible(false)}>
              <Text style={{ fontSize: 16 }}>بستن</Text>
            </TouchableOpacity>
            <Text style={{ fontWeight: '800', fontSize: 18 }}>💠 اشتراک پریمیوم</Text>
            <Text style={{ color: '#6b7280', marginTop: 8 }}>{paywallTool.name}</Text>
            <Text style={{ marginTop: 12 }}>این ابزار در نسخهٔ پریمیوم موجود است. پرداخت در نسخهٔ آزمایشی غیرفعال است؛ این یک Paywall نمایشی است.</Text>
            <TouchableOpacity onPress={() => { setPaywallVisible(false); Alert.alert('به‌زودی', 'این قابلیت در آینده فعال می‌شود'); }} style={[styles.sendButton, { marginTop: 12, alignSelf: 'flex-start' }]}>
              <Text style={{ color: '#fff' }}>به‌زودی</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Usage modal */}
      {usageVisible && (
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { width: '92%' }]}>
            <TouchableOpacity style={styles.modalClose} onPress={() => setUsageVisible(false)}>
              <Text style={{ fontSize: 16 }}>بستن</Text>
            </TouchableOpacity>
            <Text style={{ fontWeight: '800', fontSize: 18 }}>لاگ استفاده از ابزارها</Text>
            <View style={{ marginTop: 12 }}>
              <Text style={{ fontWeight: '700' }}>باز شده‌ها:</Text>
              {analyticsState?.opened && Object.keys(analyticsState.opened).length ? (
                Object.entries(analyticsState.opened).map(([k, v]) => (
                  <Text key={k}>{k}: {String(v)}</Text>
                ))
              ) : (
                <Text style={{ color: '#6b7280' }}>هنوز هیچ ابزاری باز نشده است.</Text>
              )}

              <Text style={{ fontWeight: '700', marginTop: 8 }}>کلیک روی قفل‌شده‌ها:</Text>
              {analyticsState?.lockedClicked && Object.keys(analyticsState.lockedClicked).length ? (
                Object.entries(analyticsState.lockedClicked).map(([k, v]) => (
                  <Text key={k}>{k}: {String(v)}</Text>
                ))
              ) : (
                <Text style={{ color: '#6b7280' }}>هیچ کلیک قفلی ثبت نشده است.</Text>
              )}
            </View>
          </View>
        </View>
      )}

      {/* 3D modal viewer */}
      {show3D && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <TouchableOpacity style={styles.modalClose} onPress={() => setShow3D(false)}>
              <Text style={{ fontSize: 16 }}>بستن</Text>
            </TouchableOpacity>
            {/* load a sample glb from the Khronos sample models repo */}
            <ThreeSceneExpo modelUrl={"https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/Avocado/glTF-Binary/Avocado.glb"} />
          </View>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create<any>({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    marginTop: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
  },
  messagesContainer: {
    paddingHorizontal: 12,
    paddingVertical: 16,
    flexGrow: 1,
    justifyContent: 'flex-end',
  },
  userMessageContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 12,
  },
  userBubble: {
    backgroundColor: '#667eea',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 10,
    maxWidth: '80%',
  },
  userText: {
    color: '#fff',
    fontSize: 14,
    lineHeight: 20,
  },
  botMessageContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: 12,
  },
  botAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#e0e0ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  botBubble: {
    backgroundColor: '#fff',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 10,
    maxWidth: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  botText: {
    color: '#333',
    fontSize: 14,
    lineHeight: 20,
  },
  timestamp: {
    fontSize: 11,
    color: '#999',
    marginTop: 4,
  },
  lottie: {
    width: 40,
    height: 40,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    marginBottom: 8,
  },
  modalOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  modalCard: {
    width: '92%',
    maxWidth: 920,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
  },
  modalClose: {
    alignSelf: 'flex-end',
    padding: 8,
  },
  input: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 8,
    maxHeight: 100,
    fontSize: 14,
    color: '#333',
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#667eea',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#e0e0e0',
  },
  ribbon: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  ribbonText: { fontSize: 12, color: '#374151' },
  ribbonLocked: { fontSize: 12, color: '#ef4444', fontWeight: '700' },
  toolsButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', marginRight: 8, borderWidth: 1, borderColor: '#eee' },
  bottomOverlay: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.3)' },
  bottomSheet: { backgroundColor: '#fff', padding: 12, borderTopLeftRadius: 12, borderTopRightRadius: 12 },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  toolRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f3f3f3' },
});
