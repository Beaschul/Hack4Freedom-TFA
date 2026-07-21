import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Clipboard,
  FlatList,
  Keyboard,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  connectWallet,
  createInvoice,
  disconnectWallet,
  getBalanceSats,
  getEnv,
  getNetwork,
  hasStoredMnemonic,
  isProd,
  isValidMnemonic,
  payInvoice,
  type WalletStatus,
} from "./src/breez";
import { LiquidNetwork } from "@breeztech/breez-sdk-liquid-react-native";
import {
  getPubkey,
  publishPost,
  subscribeFeed,
  type Post,
} from "./src/nostr";
import { QrCode } from "./src/QrCode";

type Tab = "wallet" | "nostr";

export default function App() {
  const [tab, setTab] = useState<Tab>("wallet");

  return (
    <View style={styles.screen}>
      <View style={styles.content}>
        {tab === "wallet" ? <WalletTab /> : <NostrTab />}
      </View>

      <View style={styles.tabBar}>
        <Pressable
          style={[styles.tab, tab === "wallet" && styles.tabActive]}
          onPress={() => setTab("wallet")}
        >
          <Text style={[styles.tabText, tab === "wallet" && styles.tabTextActive]}>⚡ Wallet</Text>
        </Pressable>
        <Pressable
          style={[styles.tab, tab === "nostr" && styles.tabActive]}
          onPress={() => setTab("nostr")}
        >
          <Text style={[styles.tabText, tab === "nostr" && styles.tabTextActive]}>💬 Nostr</Text>
        </Pressable>
      </View>
    </View>
  );
}

function WalletTab() {
  const [wallet, setWallet] = useState<WalletStatus>("idle");
  const [balance, setBalance] = useState<number | null>(null);
  const [walletError, setWalletError] = useState<string | null>(null);

  const [sendOpen, setSendOpen] = useState(false);
  const [invoice, setInvoice] = useState("");
  const [paying, setPaying] = useState(false);

  const [recvOpen, setRecvOpen] = useState(false);
  const [recvAmount, setRecvAmount] = useState("");
  const [recvInvoice, setRecvInvoice] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);

  const [restoreOpen, setRestoreOpen] = useState(false);
  const [restorePhrase, setRestorePhrase] = useState("");

  const [seedModalOpen, setSeedModalOpen] = useState(false);
  const [currentMnemonic, setCurrentMnemonic] = useState<string | null>(null);

  const connect = async (mnemonic?: string) => {
    setWallet("connecting");
    setWalletError(null);
    try {
      const { mnemonic: phrase, isNew } = await connectWallet(() => {}, mnemonic ? { mnemonic } : undefined);
      setWallet("connected");
      setBalance(await getBalanceSats());
      if (isNew) {
        setCurrentMnemonic(phrase);
        setSeedModalOpen(true);
      }
    } catch (e) {
      setWallet("error");
      setWalletError(e instanceof Error ? e.message : String(e));
    }
  };

  const doRestore = async () => {
    const phrase = restorePhrase.trim();
    if (!phrase) return;
    if (!isValidMnemonic(phrase)) {
      Alert.alert("Invalid recovery phrase", "Enter your 12 or 24 BIP-39 words, separated by spaces.");
      return;
    }
    setRestoreOpen(false);
    await connect(phrase);
    setRestorePhrase("");
  };

  const doPay = async () => {
    if (!invoice.trim()) return;
    setPaying(true);
    try {
      await payInvoice(invoice.trim());
      setBalance(await getBalanceSats());
      setSendOpen(false);
      setInvoice("");
      Alert.alert("Paid!");
    } catch (e) {
      Alert.alert("Payment failed", e instanceof Error ? e.message : String(e));
    } finally {
      setPaying(false);
    }
  };

  const doGenerate = async () => {
    const amt = parseInt(recvAmount, 10);
    if (!amt || amt <= 0) return;
    setGenerating(true);
    try {
      const bolt11 = await createInvoice(amt, "wallet-community");
      setRecvInvoice(bolt11);
    } catch (e) {
      Alert.alert("Invoice failed", e instanceof Error ? e.message : String(e));
    } finally {
      setGenerating(false);
    }
  };

  return (
    <View style={styles.tabContent}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>⚡ Wallet{getNetwork() === LiquidNetwork.Regtest ? "  ·  REGTEST" : ""}{getEnv() !== "prod" ? `  ·  ${getEnv().toUpperCase()}` : ""}</Text>
        {wallet === "connected" ? (
          <>
            <Text style={styles.balance}>{balance ?? 0} sats</Text>
            <View style={styles.row}>
              <Pressable style={[styles.btn, styles.btnPrimary]} onPress={() => setSendOpen(true)}>
                <Text style={styles.btnText}>Send</Text>
              </Pressable>
              <Pressable style={[styles.btn, styles.btnSecondary]} onPress={() => setRecvOpen(true)}>
                <Text style={styles.btnTextDark}>Receive</Text>
              </Pressable>
            </View>
          </>
        ) : (
          <>
            <Text style={styles.muted}>
              {wallet === "connecting" ? "Connecting…" : "Not connected"}
            </Text>
            {walletError && <Text style={styles.error}>{walletError}</Text>}
            <Pressable style={[styles.btn, styles.btnPrimary]} onPress={() => connect()} disabled={wallet === "connecting"}>
              {wallet === "connecting" ? <ActivityIndicator color="#1a1a1a" /> : <Text style={styles.btnText}>Create new wallet</Text>}
            </Pressable>
            <Pressable style={[styles.btn, styles.btnSecondary, { marginTop: 8 }]} onPress={() => setRestoreOpen(true)} disabled={wallet === "connecting"}>
              <Text style={styles.btnTextDark}>Restore from recovery phrase</Text>
            </Pressable>
            {!hasStoredMnemonic() && (
              <Text style={styles.hint}>No wallet yet. Create one to get a 12-word recovery phrase you can back up.</Text>
            )}
          </>
        )}
      </View>

      {/* Send modal */}
      <Modal visible={sendOpen} transparent animationType="slide" onRequestClose={() => setSendOpen(false)}>
        <View style={styles.modalWrap}>
          <View style={styles.modal}>
            <Text style={styles.cardTitle}>Pay invoice</Text>
            <TextInput
              style={styles.input}
              placeholder="BOLT11 invoice"
              placeholderTextColor="#666"
              value={invoice}
              onChangeText={setInvoice}
              multiline
              autoCapitalize="none"
            />
            <Pressable style={[styles.btn, styles.btnGhost]} onPress={async () => {
              const text = await Clipboard.getString();
              const trimmed = text.trim();
              if (trimmed) setInvoice(trimmed);
              else Alert.alert("Clipboard empty", "Copy a BOLT11 invoice first.");
            }}>
              <Text style={styles.btnTextDark}>Paste from clipboard</Text>
            </Pressable>
            <View style={styles.row}>
              <Pressable style={[styles.btn, styles.btnSecondary]} onPress={() => setSendOpen(false)}>
                <Text style={styles.btnTextDark}>Cancel</Text>
              </Pressable>
              <Pressable style={[styles.btn, styles.btnPrimary]} onPress={doPay} disabled={paying}>
                {paying ? <ActivityIndicator color="#1a1a1a" /> : <Text style={styles.btnText}>Pay</Text>}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Receive modal */}
      <Modal visible={recvOpen} transparent animationType="slide" onRequestClose={() => { setRecvOpen(false); setRecvInvoice(null); setRecvAmount(""); }}>
        <View style={styles.modalWrap}>
          <View style={styles.modal}>
            <Text style={styles.cardTitle}>Receive</Text>
            {!recvInvoice ? (
              <>
                <TextInput
                  style={styles.input}
                  placeholder="Amount in sats"
                  placeholderTextColor="#666"
                  value={recvAmount}
                  onChangeText={setRecvAmount}
                  keyboardType="numeric"
                />
                <Pressable style={[styles.btn, styles.btnPrimary]} onPress={doGenerate} disabled={generating}>
                  {generating ? <ActivityIndicator color="#1a1a1a" /> : <Text style={styles.btnText}>Generate</Text>}
                </Pressable>
              </>
            ) : (
              <>
                <QrCode value={recvInvoice ?? ""} size={240} />
                <Text selectable style={styles.invoice}>{recvInvoice}</Text>
                <Pressable style={[styles.btn, styles.btnGhost]} onPress={() => {
                  Clipboard.setString(recvInvoice ?? "");
                  Alert.alert("Copied", "Invoice copied to clipboard.");
                }}>
                  <Text style={styles.btnTextDark}>Copy invoice</Text>
                </Pressable>
                <Pressable style={[styles.btn, styles.btnSecondary]} onPress={() => { setRecvInvoice(null); setRecvAmount(""); }}>
                  <Text style={styles.btnTextDark}>Done</Text>
                </Pressable>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* Restore modal */}
      <Modal visible={restoreOpen} transparent animationType="slide" onRequestClose={() => setRestoreOpen(false)}>
        <View style={styles.modalWrap}>
          <View style={styles.modal}>
            <Text style={styles.cardTitle}>Restore wallet</Text>
            <Text style={styles.muted}>Enter your 12 or 24 BIP-39 recovery words, separated by spaces.</Text>
            <TextInput
              style={[styles.input, { minHeight: 88 }]}
              placeholder="abandon ability able about …"
              placeholderTextColor="#666"
              value={restorePhrase}
              onChangeText={setRestorePhrase}
              multiline
              autoCapitalize="none"
              autoCorrect={false}
            />
            <View style={styles.row}>
              <Pressable style={[styles.btn, styles.btnSecondary]} onPress={() => { setRestoreOpen(false); setRestorePhrase(""); }}>
                <Text style={styles.btnTextDark}>Cancel</Text>
              </Pressable>
              <Pressable style={[styles.btn, styles.btnPrimary]} onPress={doRestore}>
                <Text style={styles.btnText}>Restore</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Recovery-phrase reveal modal — shown once after a new wallet is created */}
      <Modal visible={seedModalOpen} transparent animationType="slide" onRequestClose={() => setSeedModalOpen(false)}>
        <View style={styles.modalWrap}>
          <View style={styles.modal}>
            <Text style={styles.cardTitle}>Save your recovery phrase</Text>
            <Text style={styles.warn}>
              These 12 words are the only way to recover your wallet if this device is lost or the app is uninstalled.
              Write them down offline and keep them secret. They are NOT stored on Breez's servers.
            </Text>
            <Text selectable style={styles.mnemonic}>{currentMnemonic}</Text>
            <Pressable style={[styles.btn, styles.btnPrimary]} onPress={() => setSeedModalOpen(false)}>
              <Text style={styles.btnText}>I've saved it</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function NostrTab() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [draft, setDraft] = useState("");
  const [posting, setPosting] = useState(false);
  const [pk] = useState(getPubkey);

  // Only subscribe to the Nostr feed while this tab is mounted (i.e. in view).
  // Switching away unmounts NostrTab and closes the relay subscriptions.
  useEffect(() => {
    const unsub = subscribeFeed((p) =>
      setPosts((cur) => (cur.some((x) => x.id === p.id) ? cur : [p, ...cur].slice(0, 200)))
    );
    return unsub;
  }, []);

  const doPost = async () => {
    const text = draft.trim();
    if (!text) return;
    setPosting(true);
    Keyboard.dismiss();
    try {
      await publishPost(text);
      setDraft("");
    } catch (e) {
      Alert.alert("Post failed", e instanceof Error ? e.message : String(e));
    } finally {
      setPosting(false);
    }
  };

  return (
    <View style={styles.tabContent}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>💬 Post to community</Text>
        <Text style={styles.mono}>you: {pk.slice(0, 16)}…</Text>
        <TextInput
          style={styles.input}
          placeholder="What's on your mind?"
          placeholderTextColor="#666"
          value={draft}
          onChangeText={setDraft}
          multiline
        />
        <Pressable style={[styles.btn, styles.btnPrimary]} onPress={doPost} disabled={posting}>
          {posting ? <ActivityIndicator color="#1a1a1a" /> : <Text style={styles.btnText}>Post</Text>}
        </Pressable>
      </View>

      <Text style={styles.feedTitle}>Community feed</Text>
      <FlatList
        data={posts}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => (
          <View style={styles.post}>
            <Text style={styles.postMeta}>{item.pubkey.slice(0, 12)}… · {timeAgo(item.created_at)}</Text>
            <Text style={styles.postContent}>{item.content}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>Waiting for notes…</Text>}
        contentContainerStyle={{ paddingBottom: 24 }}
      />
    </View>
  );
}

function timeAgo(ts: number): string {
  const s = Math.floor(Date.now() / 1000) - ts;
  if (s < 60) return `${s}s`;
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  return `${Math.floor(s / 86400)}d`;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#0a0a0a" },
  content: { flex: 1, padding: 16 },
  tabContent: { flex: 1 },
  card: { backgroundColor: "#141414", borderRadius: 12, padding: 14, marginBottom: 12 },
  cardTitle: { color: "#f7931a", fontWeight: "700", fontSize: 15, marginBottom: 8 },
  balance: { color: "#fff", fontSize: 28, fontWeight: "700", marginBottom: 10 },
  muted: { color: "#888", marginBottom: 8 },
  error: { color: "#ff6b6b", marginBottom: 8, fontSize: 12 },
  mono: { color: "#9bd", fontFamily: "monospace", fontSize: 11, marginBottom: 8 },
  row: { flexDirection: "row", gap: 8 },
  btn: { flex: 1, paddingVertical: 12, borderRadius: 8, alignItems: "center" },
  btnPrimary: { backgroundColor: "#f7931a" },
  btnSecondary: { backgroundColor: "#222" },
  btnGhost: { backgroundColor: "transparent", borderWidth: 1, borderColor: "#444", marginBottom: 8 },
  btnText: { color: "#1a1a1a", fontWeight: "700" },
  btnTextDark: { color: "#fff", fontWeight: "700" },
  input: {
    color: "#fff",
    backgroundColor: "#1f1f1f",
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
    minHeight: 44,
  },
  feedTitle: { color: "#ddd", fontWeight: "700", fontSize: 15, marginBottom: 8 },
  post: { backgroundColor: "#141414", borderRadius: 10, padding: 10, marginBottom: 8 },
  postMeta: { color: "#9bd", fontSize: 11, marginBottom: 4, fontFamily: "monospace" },
  postContent: { color: "#eee" },
  empty: { color: "#666", fontStyle: "italic", textAlign: "center", marginTop: 20 },
  modalWrap: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.5)" },
  modal: { backgroundColor: "#141414", borderTopLeftRadius: 16, borderTopRightRadius: 16, padding: 16 },
  invoice: { color: "#9bd", fontFamily: "monospace", fontSize: 10, marginBottom: 10, flexWrap: "wrap" },
  hint: { color: "#666", fontSize: 11, marginTop: 10, lineHeight: 16 },
  warn: { color: "#ffb454", fontSize: 12, marginBottom: 12, lineHeight: 18 },
  mnemonic: { color: "#9bd", fontFamily: "monospace", fontSize: 14, marginBottom: 14, flexWrap: "wrap", lineHeight: 22 },
  tabBar: {
    flexDirection: "row",
    backgroundColor: "#111",
    borderTopWidth: 1,
    borderTopColor: "#222",
    paddingBottom: 4,
  },
  tab: { flex: 1, paddingVertical: 14, alignItems: "center" },
  tabActive: { borderTopWidth: 2, borderTopColor: "#f7931a" },
  tabText: { color: "#666", fontWeight: "700", fontSize: 14 },
  tabTextActive: { color: "#f7931a" },
});
