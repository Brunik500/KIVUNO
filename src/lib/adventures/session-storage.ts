import AsyncStorage from '@react-native-async-storage/async-storage';
import { createOperationQueue } from '@/lib/operation-queue';
import {
  deserializeAdventureSession,
  serializeAdventureSession,
  type AdventureSession,
} from '@/lib/adventures/finite-session';

import {
  createAdventureSessionStore,
  type AdventureSessionStorage,
} from './session-storage-core';

const storage = AsyncStorage as AdventureSessionStorage;
const adventureSessionStore = createAdventureSessionStore<AdventureSession>(
  storage,
  { serialize: serializeAdventureSession, deserialize: deserializeAdventureSession },
  createOperationQueue(),
);

export { createAdventureProfileKey } from './session-storage-core';
export const loadFiniteAdventureSession = adventureSessionStore.load;
export const saveFiniteAdventureSession = adventureSessionStore.save;
