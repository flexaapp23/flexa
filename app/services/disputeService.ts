import AsyncStorage from '@react-native-async-storage/async-storage';
import { v4 as uuidv4 } from 'uuid';
import { appendEntry } from './ledgerService';

const KEY = 'flexa:disputes';

export type DisputeStatus = 'open' | 'resolved' | 'rejected';

export interface Dispute {
  id: string;
  entityType: 'tournament' | 'shop.order' | 'settlement';
  entityId: string;
  reason: string;
  raisedBy: string; // userId
  status: DisputeStatus;
  createdAt: string;
  resolvedAt?: string;
  resolution?: string;
}

export async function listDisputes(): Promise<Dispute[]> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as Dispute[];
  } catch (e) {
    console.warn('failed to parse disputes', e);
    return [];
  }
}

async function saveDisputes(list: Dispute[]) {
  await AsyncStorage.setItem(KEY, JSON.stringify(list));
}

export async function createDispute(entityType: Dispute['entityType'], entityId: string, reason: string, raisedBy: string) {
  const d: Dispute = { id: uuidv4(), entityType, entityId, reason, raisedBy, status: 'open', createdAt: new Date().toISOString() };
  const list = await listDisputes();
  list.unshift(d);
  await saveDisputes(list);
  await appendEntry('dispute.created', d);
  return d;
}

export async function resolveDispute(id: string, resolution: string, resolvedBy: string, status: DisputeStatus = 'resolved') {
  const list = await listDisputes();
  const idx = list.findIndex((d) => d.id === id);
  if (idx < 0) throw new Error('not_found');
  list[idx].status = status;
  list[idx].resolvedAt = new Date().toISOString();
  list[idx].resolution = resolution;
  await saveDisputes(list);
  await appendEntry('dispute.resolved', { id, resolution, resolvedBy, status });
  return list[idx];
}
