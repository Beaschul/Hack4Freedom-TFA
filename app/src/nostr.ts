import Constants from "expo-constants";
import { Buffer } from "buffer";
import {
  finalizeEvent,
  generateSecretKey,
  getPublicKey,
  type Event,
} from "nostr-tools";
import {
  Relay,
  useWebSocketImplementation,
  type Subscription,
} from "nostr-tools/relay";

// Make Buffer available globally for nostr-tools in RN.
if (!(globalThis as unknown as { Buffer?: unknown }).Buffer) {
  (globalThis as unknown as { Buffer: typeof Buffer }).Buffer = Buffer;
}

// Use the React Native built-in WebSocket implementation.
useWebSocketImplementation(WebSocket);

// In-memory identity. Persist the secret key in SecureStorage for a real app.
const sk = generateSecretKey();
const pk = getPublicKey(sk);

export function getPubkey(): string {
  return pk;
}

function relays(): string[] {
  const raw = (Constants.expoConfig?.extra?.nostrRelays as string) ||
    "wss://relay.damus.io,wss://nos.lol";
  return raw.split(",").map((s) => s.trim()).filter(Boolean);
}

export type Post = {
  id: string;
  pubkey: string;
  content: string;
  created_at: number;
};

export type PostHandler = (post: Post) => void;

// Publish a text note (kind 1) to all configured relays.
export async function publishPost(content: string): Promise<void> {
  const event = finalizeEvent(
    {
      kind: 1,
      created_at: Math.floor(Date.now() / 1000),
      tags: [],
      content,
    },
    sk
  );

  await Promise.all(
    relays().map(async (url) => {
      const relay = new Relay(url);
      try {
        await relay.connect();
        await relay.publish(event);
      } catch (e) {
        console.warn("publish failed on", url, e);
      } finally {
        relay.close();
      }
    })
  );
}

// Subscribe to global text-note feed across all configured relays.
export function subscribeFeed(onPost: PostHandler): () => void {
  const relaysConnected: Relay[] = [];
  const subs: Subscription[] = [];
  const seen = new Set<string>();

  for (const url of relays()) {
    const relay = new Relay(url);
    relaysConnected.push(relay);
    relay.connect().catch((e) => console.warn("connect failed", url, e));

    const sub = relay.subscribe([{ kinds: [1], limit: 50 }], {
      onevent: (event: Event) => {
        if (seen.has(event.id)) return;
        seen.add(event.id);
        onPost({
          id: event.id,
          pubkey: event.pubkey,
          content: event.content,
          created_at: event.created_at,
        });
      },
    });
    subs.push(sub);
  }

  return () => {
    subs.forEach((s) => s.close());
    relaysConnected.forEach((r) => r.close());
  };
}
