import { STREAM_API_KEY } from '@/secrets/stream';
import { StreamChat, type StreamChat as StreamChatType } from 'stream-chat';

// Singleton client
export const client: StreamChatType = StreamChat.getInstance(STREAM_API_KEY);

export async function connectUserDev(userId: string, name?: string) {
  // development token - suitable only for dev/testing
  try {
    await client.connectUser({ id: userId, name: name ?? userId }, client.devToken(userId));
    return client;
  } catch (e) {
    console.warn('Stream connect error', e);
    throw e;
  }
}

export async function disconnect() {
  try {
    await client.disconnectUser();
  } catch (e) {
    // ignore
  }
}
