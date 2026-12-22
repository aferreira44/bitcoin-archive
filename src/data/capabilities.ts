import { bipTitle, bipUrl } from "@/data/bips";

export type CapabilityGroup =
  "consensus" | "wallet" | "p2p" | "policy" | "rpc" | "gui" | "platform";

export type CapabilityChange = {
  /** Release id from `RELEASES` in which the capability changed. */
  release: string;
  note: string;
};

export type CapabilitySource = { label: string; url: string };

export type Capability = {
  id: string;
  label: string;
  group: CapabilityGroup;
  /** One-sentence description shown under the label in the comparison matrix. */
  description: string;
  /** Release id from `RELEASES` that first shipped the capability. */
  introduced: string;
  /** Release id from `RELEASES` in which the capability was removed, if it was. */
  removed?: string;
  /** BIPs that define or extended the capability (numbers present in `src/data/bips.ts`). */
  bips: number[];
  /** Subsequent milestones that changed the capability. */
  changes: CapabilityChange[];
  sources: CapabilitySource[];
};

export const CAPABILITY_GROUPS: {
  id: CapabilityGroup;
  label: string;
  blurb: string;
}[] = [
  {
    id: "consensus",
    label: "Consensus",
    blurb: "Rules that change which blocks and transactions are valid.",
  },
  {
    id: "wallet",
    label: "Wallet",
    blurb: "How keys are derived, transactions are signed and wallets describe their outputs.",
  },
  { id: "p2p", label: "P2P", blurb: "Messages and transports between nodes." },
  { id: "policy", label: "Policy", blurb: "Mempool and relay rules that are not consensus." },
  { id: "rpc", label: "RPC", blurb: "Interfaces programs use to drive a node." },
  { id: "gui", label: "GUI", blurb: "The graphical interface that ships with the client." },
  {
    id: "platform",
    label: "Platform",
    blurb: "Node operation, test networks and deployment tooling.",
  },
];

export function capabilityGroup(id: CapabilityGroup) {
  return CAPABILITY_GROUPS.find((group) => group.id === id)!;
}

const releaseSource = (version: string): CapabilitySource => ({
  label: `Release ${version}`,
  url: `https://github.com/bitcoin/bitcoin/releases/tag/v${version}`,
});

const bipSource = (number: number): CapabilitySource => ({
  label: `BIP ${number} — ${bipTitle(number)}`,
  url: bipUrl(number),
});

/**
 * Curated feature matrix for the release comparator. Each entry points back to release ids in
 * `releases.ts` and BIP numbers in `bips.ts`; the comparator derives presence and changes from
 * those ids, so this file only describes the capability itself.
 */
export const CAPABILITIES: Capability[] = [
  // ── Consensus ─────────────────────────────────────────────────────────────
  {
    id: "p2sh",
    label: "P2SH",
    group: "consensus",
    description: "Pay to Script Hash addresses (starting with 3) and the rules that evaluate them.",
    introduced: "0.6.0",
    bips: [13, 16],
    changes: [
      { release: "0.6.0", note: "BIP 16 activates on mainnet at block 173,805 (April 1, 2012)." },
    ],
    sources: [bipSource(16), releaseSource("0.6.0")],
  },
  {
    id: "block-height-coinbase",
    label: "Block height in coinbase",
    group: "consensus",
    description: "Block version 2 requires the block height in the coinbase transaction (BIP 34).",
    introduced: "0.7.0",
    bips: [34],
    changes: [
      {
        release: "0.14.0",
        note: "Enforcement becomes a buried deployment at a fixed height (BIP 90).",
      },
    ],
    sources: [bipSource(34), releaseSource("0.7.0")],
  },
  {
    id: "strict-der",
    label: "Strict DER signatures",
    group: "consensus",
    description: "Only strictly DER-encoded ECDSA signatures are accepted (BIP 66).",
    introduced: "0.10.0",
    bips: [66],
    changes: [
      {
        release: "0.14.0",
        note: "Enforcement becomes a buried deployment at a fixed height (BIP 90).",
      },
    ],
    sources: [bipSource(66), releaseSource("0.10.0")],
  },
  {
    id: "cltv",
    label: "CHECKLOCKTIMEVERIFY",
    group: "consensus",
    description:
      "OP_CHECKLOCKTIMEVERIFY locks an output until an absolute height or time (BIP 65).",
    introduced: "0.12.0",
    bips: [65],
    changes: [
      {
        release: "0.14.0",
        note: "Enforcement becomes a buried deployment at a fixed height (BIP 90).",
      },
    ],
    sources: [bipSource(65), releaseSource("0.12.0")],
  },
  {
    id: "csv",
    label: "Relative lock-time (CSV)",
    group: "consensus",
    description:
      "CHECKSEQUENCEVERIFY and relative lock-time measured from an output’s confirmation.",
    introduced: "0.12.0",
    bips: [68, 112, 113],
    changes: [{ release: "0.12.0", note: "BIPs 68, 112 and 113 land together in patch 0.12.1." }],
    sources: [bipSource(68), bipSource(112), releaseSource("0.12.0")],
  },
  {
    id: "segwit",
    label: "Segregated Witness",
    group: "consensus",
    description:
      "Witness data separated from the txid, block weight and the SegWit rules (BIPs 141, 143, 144, 147).",
    introduced: "0.13.0",
    bips: [141, 143, 144, 147],
    changes: [
      {
        release: "0.13.1",
        note: "Mainnet parameters are defined (BIPs 141, 143, 144, 145); NULLDUMMY (BIP 147) becomes mandatory.",
      },
      { release: "0.15.0", note: "Active on mainnet since block 481,824 (August 24, 2017)." },
    ],
    sources: [bipSource(141), bipSource(147), releaseSource("0.13.0"), releaseSource("0.13.1")],
  },
  {
    id: "taproot",
    label: "Taproot",
    group: "consensus",
    description:
      "Schnorr signatures, Tapscript and key-path spending hidden as an ordinary public key (BIPs 340–342).",
    introduced: "0.21.0",
    bips: [340, 341, 342],
    changes: [
      {
        release: "0.21.1",
        note: "Speedy Trial signalling begins; Bech32m arrives for v1+ addresses (BIP 350).",
      },
      {
        release: "24.0",
        note: "Taproot is always active; validation no longer depends on deployment state.",
      },
    ],
    sources: [bipSource(341), releaseSource("0.21.0")],
  },

  // ── Wallet ────────────────────────────────────────────────────────────────
  {
    id: "hd-wallets",
    label: "HD wallets",
    group: "wallet",
    description: "Hierarchical deterministic wallets: one seed restores every address (BIP 32).",
    introduced: "0.13.0",
    bips: [32],
    changes: [
      {
        release: "0.21.0",
        note: "Descriptor wallets use the purpose and account fields of BIPs 43 and 44.",
      },
    ],
    sources: [bipSource(32), releaseSource("0.13.0")],
  },
  {
    id: "segwit-wallet",
    label: "Native SegWit wallet (bech32)",
    group: "wallet",
    description: "The bundled wallet sends and receives to bc1 Bech32 addresses (BIP 173).",
    introduced: "0.16.0",
    bips: [173],
    changes: [
      { release: "0.19.0", note: "bech32 becomes the default address type in the GUI." },
      { release: "0.20.0", note: "bech32 becomes the default in RPC as well." },
    ],
    sources: [bipSource(173), releaseSource("0.16.0")],
  },
  {
    id: "bech32m",
    label: "Bech32m addresses",
    group: "wallet",
    description:
      "The updated checksum for witness v1+ outputs, used by Taproot addresses (BIP 350).",
    introduced: "0.21.1",
    bips: [350],
    changes: [
      {
        release: "22.0",
        note: "The 32.1 doc/bips.md assigns BIP 350 to 22.0, though 0.21.1 notes already include it.",
      },
    ],
    sources: [bipSource(350), releaseSource("0.21.1")],
  },
  {
    id: "psbt",
    label: "PSBT",
    group: "wallet",
    description:
      "Partially Signed Bitcoin Transactions that can move between wallets, signers and hardware (BIP 174).",
    introduced: "0.17.0",
    bips: [174],
    changes: [
      {
        release: "0.18.0",
        note: "PSBT RPCs such as joinpsbts, analyzepsbt and finalizepsbt are added.",
      },
      { release: "24.0", note: "Taproot fields are added to PSBTs (BIP 371)." },
      { release: "30.0", note: "MuSig2 fields are added to PSBTs (BIP 373)." },
      { release: "32.1", note: "PSBT version 2 (BIP 370) is created by default by PSBT RPCs." },
    ],
    sources: [bipSource(174), releaseSource("0.17.0")],
  },
  {
    id: "output-descriptors",
    label: "Output script descriptors",
    group: "wallet",
    description:
      "A precise language for wallet scripts, derivation paths and key origins (BIPs 380–387, 390).",
    introduced: "0.17.0",
    bips: [380, 381, 382, 383, 384, 385, 386, 387, 390],
    changes: [
      { release: "22.0", note: "tr() descriptors for Taproot outputs arrive (BIP 386)." },
      { release: "24.0", note: "Tapscript multisig descriptors are added (BIP 387)." },
      { release: "30.0", note: "The musig() descriptor arrives (BIP 390)." },
    ],
    sources: [bipSource(380), releaseSource("0.17.0")],
  },
  {
    id: "miniscript",
    label: "Miniscript",
    group: "wallet",
    description: "Machine-analysable spending policies inside wallet descriptors (BIP 379).",
    introduced: "24.0",
    bips: [379],
    changes: [
      { release: "25.0", note: "Miniscript is available in wallet descriptors, including P2WSH." },
      { release: "26.0", note: "Complete Miniscript, including Tapscript leaves." },
    ],
    sources: [bipSource(379), releaseSource("24.0")],
  },
  {
    id: "descriptor-wallets",
    label: "Descriptor wallets",
    group: "wallet",
    description: "Wallets backed by output script descriptors and the BIP 43/44 derivation scheme.",
    introduced: "0.21.0",
    bips: [43, 44],
    changes: [
      { release: "23.0", note: "Descriptor wallets become the default for new wallets." },
      { release: "24.0", note: "migratewallet converts legacy wallets to descriptor wallets." },
      { release: "26.0", note: "Legacy wallet creation leaves the GUI." },
      { release: "30.0", note: "Legacy BDB wallets are no longer loaded." },
    ],
    sources: [bipSource(43), bipSource(44), releaseSource("23.0")],
  },
  {
    id: "musig2",
    label: "MuSig2",
    group: "wallet",
    description:
      "Schnorr multi-signatures through musig() descriptors and PSBT fields (BIPs 327, 328, 373, 390).",
    introduced: "30.0",
    bips: [327, 328, 373, 390],
    changes: [{ release: "31.0", note: "MuSig2 signing becomes complete (BIPs 327 and 390)." }],
    sources: [bipSource(327), releaseSource("30.0")],
  },
  {
    id: "payment-protocol",
    label: "Payment Protocol",
    group: "wallet",
    description:
      "BIP 70/71/72 payment requests signed by the merchant, with the bitcoin: URI of BIP 21.",
    introduced: "0.9.0",
    removed: "0.20.0",
    bips: [70, 71, 72],
    changes: [
      { release: "0.18.0", note: "Can be disabled at compile time." },
      { release: "0.19.0", note: "Leaves the default build; removed for good in 0.20.0." },
    ],
    sources: [bipSource(70), releaseSource("0.9.0"), releaseSource("0.20.0")],
  },

  // ── P2P ───────────────────────────────────────────────────────────────────
  {
    id: "sendheaders",
    label: "sendheaders",
    group: "p2p",
    description:
      "Peers can ask to be sent new block headers directly instead of block inventory announcements (BIP 130).",
    introduced: "0.12.0",
    bips: [130],
    changes: [],
    sources: [bipSource(130), releaseSource("0.12.0")],
  },
  {
    id: "compact-blocks",
    label: "Compact block relay",
    group: "p2p",
    description:
      "Announce new blocks by short transaction ids so peers rebuild them from their mempool (BIP 152).",
    introduced: "0.13.0",
    bips: [152],
    changes: [],
    sources: [bipSource(152), releaseSource("0.13.0")],
  },
  {
    id: "addrv2",
    label: "addrv2",
    group: "p2p",
    description: "Longer address records for Tor v3, I2P and other networks (BIP 155).",
    introduced: "0.21.0",
    bips: [155],
    changes: [
      { release: "22.0", note: "Tor v2 is removed; I2P addresses are supported through addrv2." },
    ],
    sources: [bipSource(155), releaseSource("0.21.0")],
  },
  {
    id: "encrypted-transport",
    label: "Encrypted P2P transport (v2)",
    group: "p2p",
    description: "Encrypted peer connections that also hide that the traffic is Bitcoin (BIP 324).",
    introduced: "26.0",
    bips: [324],
    changes: [{ release: "27.0", note: "v2 transport becomes on by default." }],
    sources: [bipSource(324), releaseSource("26.0")],
  },
  {
    id: "reject-message",
    label: "“reject” message",
    group: "p2p",
    description: "The BIP 61 message with which peers reported rejected transactions and blocks.",
    introduced: "0.9.0",
    removed: "0.20.0",
    bips: [61],
    changes: [
      { release: "0.18.0", note: "Configurable with -enablebip61 and deprecated." },
      { release: "0.19.0", note: "Off by default." },
    ],
    sources: [bipSource(61), releaseSource("0.9.0"), releaseSource("0.20.0")],
  },

  // ── Policy ────────────────────────────────────────────────────────────────
  {
    id: "bloom-filters",
    label: "Bloom filters",
    group: "policy",
    description: "BIP 37 filters that let light wallets ask peers for matching transactions.",
    introduced: "0.8.0",
    removed: "0.19.0",
    bips: [37],
    changes: [{ release: "0.19.0", note: "Off by default; -peerbloomfilters turns it back on." }],
    sources: [bipSource(37), releaseSource("0.8.0"), releaseSource("0.19.0")],
  },
  {
    id: "rbf",
    label: "Replace-by-fee",
    group: "policy",
    description:
      "Replace an unconfirmed transaction with one that spends the same inputs: opt-in (BIP 125), then full-RBF.",
    introduced: "0.12.0",
    bips: [125],
    changes: [
      { release: "0.16.0", note: "RBF is accessible from the graphical interface." },
      { release: "24.0", note: "-mempoolfullrbf appears, off by default." },
      { release: "28.0", note: "mempoolfullrbf becomes the default." },
      { release: "29.0", note: "The -mempoolfullrbf option is removed; full-RBF is the policy." },
    ],
    sources: [bipSource(125), releaseSource("0.12.0"), releaseSource("29.0")],
  },
  {
    id: "truc",
    label: "TRUC (v3 transactions)",
    group: "policy",
    description:
      "Topology restrictions that cap unconfirmed ancestors and descendants to make fee bumping reliable (BIP 431).",
    introduced: "27.0",
    bips: [431],
    changes: [{ release: "28.0", note: "TRUC becomes standard policy on mainnet." }],
    sources: [bipSource(431), releaseSource("27.0")],
  },
  {
    id: "p2a",
    label: "Pay to Anchor (P2A)",
    group: "policy",
    description:
      "A small anyone-can-spend output that gives a stable anchor for fee bumping (BIP 433).",
    introduced: "28.0",
    bips: [433],
    changes: [],
    sources: [bipSource(433), releaseSource("28.0")],
  },

  // ── RPC ───────────────────────────────────────────────────────────────────
  {
    id: "raw-transactions",
    label: "Raw transaction RPCs",
    group: "rpc",
    description:
      "createrawtransaction, signrawtransaction and sendrawtransaction for building transactions by hand.",
    introduced: "0.7.0",
    bips: [],
    changes: [
      {
        release: "0.18.0",
        note: "signrawtransaction is removed; createrawtransaction and sendrawtransaction remain.",
      },
    ],
    sources: [releaseSource("0.7.0"), releaseSource("0.18.0")],
  },
  {
    id: "getblocktemplate",
    label: "getblocktemplate",
    group: "rpc",
    description:
      "The RPC that lets mining software build block templates from a node (BIPs 22, 23, 145).",
    introduced: "0.7.0",
    bips: [22, 23, 145],
    changes: [
      { release: "0.10.0", note: "BIP 23 extensions arrive: long polling and block proposals." },
      { release: "0.13.0", note: "Extended for SegWit (BIP 145)." },
    ],
    sources: [bipSource(22), bipSource(23), releaseSource("0.7.0")],
  },
  {
    id: "psbt-rpc",
    label: "PSBT RPC suite",
    group: "rpc",
    description:
      "joinpsbts, analyzepsbt, utxoupdatepsbt and finalizepsbt for working with PSBTs over RPC.",
    introduced: "0.18.0",
    bips: [174],
    changes: [{ release: "32.1", note: "PSBT RPCs create version 2 PSBTs by default (BIP 370)." }],
    sources: [bipSource(174), releaseSource("0.18.0")],
  },

  // ── GUI ───────────────────────────────────────────────────────────────────
  {
    id: "qt-interface",
    label: "Bitcoin-Qt interface",
    group: "gui",
    description: "The Qt graphical interface that ships alongside the daemon.",
    introduced: "0.5.0",
    bips: [],
    changes: [
      { release: "0.6.0", note: "Bitcoin-Qt becomes the default interface." },
      { release: "30.0", note: "Moves to Qt 6, with dark mode on Windows." },
    ],
    sources: [releaseSource("0.5.0"), releaseSource("30.0")],
  },
  {
    id: "bits-display",
    label: "Bits denomination",
    group: "gui",
    description: "Display amounts in bits (100 sats) in the Qt interface (BIP 176).",
    introduced: "0.16.0",
    bips: [176],
    changes: [],
    sources: [bipSource(176), releaseSource("0.16.0")],
  },

  // ── Platform ──────────────────────────────────────────────────────────────
  {
    id: "pruning",
    label: "Pruning",
    group: "platform",
    description: "Fully validate the chain while discarding old block files.",
    introduced: "0.11.0",
    bips: [159],
    changes: [
      {
        release: "0.16.0",
        note: "Pruned nodes advertise NODE_NETWORK_LIMITED (BIP 159); 0.17.0 starts connecting to them.",
      },
    ],
    sources: [bipSource(159), releaseSource("0.11.0")],
  },
  {
    id: "asmap",
    label: "Asmap",
    group: "platform",
    description:
      "Map IP ranges to autonomous systems so outbound peers come from diverse networks.",
    introduced: "0.20.0",
    bips: [],
    changes: [],
    sources: [releaseSource("0.20.0")],
  },
  {
    id: "signet",
    label: "Signet",
    group: "platform",
    description: "A predictable test network where blocks are signed by a trusted party (BIP 325).",
    introduced: "0.21.0",
    bips: [325],
    changes: [],
    sources: [bipSource(325), releaseSource("0.21.0")],
  },
  {
    id: "testnet4",
    label: "Testnet4",
    group: "platform",
    description: "The replacement test network with fixed difficulty rules (BIP 94).",
    introduced: "28.0",
    bips: [94],
    changes: [],
    sources: [bipSource(94), releaseSource("28.0")],
  },
  {
    id: "assumeutxo",
    label: "assumeUTXO",
    group: "platform",
    description:
      "Load a UTXO set snapshot at height 840,000 while the full chain validates in the background.",
    introduced: "28.0",
    bips: [],
    changes: [],
    sources: [releaseSource("28.0")],
  },
];
