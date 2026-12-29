export const ADVENTURE_SESSION_STORAGE_VERSION = 1 as const;
export const ADVENTURE_ACTIVITY_ID = 'E1-C05' as const;

export type AdventureProfileIdentity = {
  alias: string;
  age: number;
  level: string;
  avatar: string;
};

export type AdventureSessionStorage = {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
};
export type AdventureSessionCodec<T extends { activityId: typeof ADVENTURE_ACTIVITY_ID }> = {
  serialize: (session: T) => string;
  deserialize: (serialized: string) => T;
};
export type EnqueueOperation = <T>(operation: () => Promise<T>) => Promise<T>;

type StoredAdventureSession = {
  storageVersion: typeof ADVENTURE_SESSION_STORAGE_VERSION;
  profileKey: string;
  activityId: typeof ADVENTURE_ACTIVITY_ID;
  session: string;
};

export function createAdventureProfileKey(profile: AdventureProfileIdentity): string {
  const identity = [profile.alias.trim().toLocaleLowerCase(), profile.age, profile.level, profile.avatar];
  return encodeURIComponent(JSON.stringify(identity));
}

export function createAdventureSessionStore<T extends { activityId: typeof ADVENTURE_ACTIVITY_ID }>(
  storage: AdventureSessionStorage,
  codec: AdventureSessionCodec<T>,
  enqueue: EnqueueOperation,
) {
  const keyFor = (profileKey: string, activityId: string) =>
    `@kivuno/finite-session-v1/${encodeURIComponent(profileKey)}/${encodeURIComponent(activityId)}`;

  return {
    load(profileKey: string, activityId: typeof ADVENTURE_ACTIVITY_ID = ADVENTURE_ACTIVITY_ID): Promise<T | null> {
      return enqueue(async () => {
        const serialized = await storage.getItem(keyFor(profileKey, activityId));
        if (!serialized) return null;
        try {
          const stored = JSON.parse(serialized) as Partial<StoredAdventureSession>;
          if (
            stored.storageVersion !== ADVENTURE_SESSION_STORAGE_VERSION ||
            stored.profileKey !== profileKey || stored.activityId !== activityId || typeof stored.session !== 'string'
          ) return null;
          const session = codec.deserialize(stored.session);
          return session.activityId === activityId ? session : null;
        } catch {
          return null;
        }
      });
    },
    save(profileKey: string, session: T): Promise<void> {
      return enqueue(async () => {
        const stored: StoredAdventureSession = {
          storageVersion: ADVENTURE_SESSION_STORAGE_VERSION,
          profileKey,
          activityId: session.activityId,
          session: codec.serialize(session),
        };
        await storage.setItem(keyFor(profileKey, session.activityId), JSON.stringify(stored));
      });
    },
  };
}
