import type { EventTone } from "@/data/events";

export type GlossaryCategory =
  "consensus" | "transactions" | "network" | "policy" | "lightning" | "ordinals" | "economics";

export type GlossaryTerm = {
  id: string;
  /** Canonical display name. */
  term: string;
  /** Other spellings picked up by `GlossaryText`, longest first at match time. */
  aliases?: string[];
  category: GlossaryCategory;
  /** One-sentence definition shown in tooltips. */
  short: string;
  /** Full definition shown on the glossary page. */
  definition: string;
  /** Related term ids. */
  related?: string[];
  /** BIPs that define or discuss the term (numbers present in `src/data/bips.ts`). */
  bips?: number[];
  /** Archive release ids that first brought the term into Bitcoin Core, when relevant. */
  releaseId?: string;
};

export const GLOSSARY_CATEGORIES: {
  id: GlossaryCategory;
  label: string;
  plural: string;
  tone: EventTone;
  blurb: string;
}[] = [
  {
    id: "consensus",
    label: "Consensus",
    plural: "Consensus",
    tone: "protocol",
    blurb:
      "The rules every node checks before accepting a block, and how changes to them are deployed.",
  },
  {
    id: "transactions",
    label: "Transactions",
    plural: "Transactions & wallets",
    tone: "tx",
    blurb:
      "How value moves: script, addresses, signatures, descriptors and the formats wallets exchange.",
  },
  {
    id: "network",
    label: "Network",
    plural: "Network",
    tone: "protocol",
    blurb:
      "The peer-to-peer layer: how nodes find each other, exchange blocks and serve light clients.",
  },
  {
    id: "policy",
    label: "Policy",
    plural: "Policy & mempool",
    tone: "tx",
    blurb:
      "Relay rules that are not consensus: what a node accepts into its mempool and how fees are bumped.",
  },
  {
    id: "lightning",
    label: "Lightning",
    plural: "Lightning",
    tone: "protocol",
    blurb: "Payment channels and the second-layer network built on top of Bitcoin transactions.",
  },
  {
    id: "ordinals",
    label: "Ordinals",
    plural: "Ordinals & inscriptions",
    tone: "tx",
    blurb:
      "Inscriptions, the Ordinals numbering scheme and token protocols built on Bitcoin blockspace.",
  },
  {
    id: "economics",
    label: "Economics",
    plural: "Running & economics",
    tone: "muted",
    blurb: "Mining, the issuance schedule and the incentives that secure the chain.",
  },
];

export const GLOSSARY: GlossaryTerm[] = [
  // ── Consensus ─────────────────────────────────────────────────────────────
  {
    id: "utxo",
    term: "UTXO",
    aliases: ["UTXOs", "unspent transaction output", "unspent transaction outputs"],
    category: "consensus",
    short:
      "An unspent transaction output: the discrete chunk of bitcoin that a transaction can spend.",
    definition:
      "Unspent Transaction Output. Bitcoin does not keep account balances; it keeps a set of outputs created by earlier transactions and not yet spent. Every transaction consumes some UTXOs and creates new ones, and a wallet’s balance is simply the sum of the UTXOs it can unlock. The UTXO set is what a node must keep to validate new blocks.",
    related: ["transaction", "dust", "p2sh"],
  },
  {
    id: "segwit",
    term: "SegWit",
    aliases: ["Segregated Witness", "segregated witness"],
    category: "consensus",
    short:
      "Segregated Witness: the 2017 upgrade that moved signature data out of the transaction hash, fixing malleability.",
    definition:
      "Segregated Witness, introduced by BIP 141 and activated on the network on August 24, 2017. It separates (“segregates”) the witness — signatures and scripts — from the transaction data that is hashed for the txid. That removed third-party malleability, made block weight replace block size as the limit, and opened the door to version 1 witness programs such as Taproot.",
    related: ["taproot", "bech32", "soft-fork"],
    bips: [141, 143, 144, 147],
    releaseId: "0.13.0",
  },
  {
    id: "taproot",
    term: "Taproot",
    category: "consensus",
    short:
      "The 2021 soft fork (BIPs 340–342) that added Schnorr signatures, Tapscript and key-path spending.",
    definition:
      "A soft fork specified by BIPs 340 (Schnorr signatures), 341 (Taproot) and 342 (Tapscript), activated on the network in November 2021 at block 709,632. Taproot lets a multisig or a complex script be spent as a single ordinary-looking Schnorr public key, while still allowing the script path to be revealed if needed. It improved privacy, efficiency and the flexibility of Bitcoin scripts.",
    related: ["schnorr", "musig2", "bech32m", "miniscript"],
    bips: [340, 341, 342, 350],
    releaseId: "0.21.0",
  },
  {
    id: "soft-fork",
    term: "Soft fork",
    aliases: ["soft forks", "softfork"],
    category: "consensus",
    short: "A backward-compatible rule tightening: old nodes still accept the new blocks as valid.",
    definition:
      "A change that restricts what blocks are valid, so nodes running the old rules keep accepting the chain — they just see some previously valid blocks as invalid. SegWit and Taproot are soft forks. They can be deployed by miners signalling readiness, by a fixed activation height, or by users enforcing the new rules themselves.",
    related: ["hard-fork", "uasf", "bip-9", "speedy-trial"],
  },
  {
    id: "hard-fork",
    term: "Hard fork",
    aliases: ["hard forks", "hardfork"],
    category: "consensus",
    short:
      "A rule change that breaks compatibility, so old and new nodes reject each other’s blocks.",
    definition:
      "A change that loosens or alters the rules so that blocks valid under the new rules are invalid under the old ones. Unless essentially every node upgrades, a hard fork splits the network into two chains with two assets. Bitcoin’s contested hard forks — Bitcoin XT, Bitcoin Cash, Bitcoin Gold and Bitcoin SV — each produced a separate coin.",
    related: ["soft-fork"],
  },
  {
    id: "bip",
    term: "BIP",
    aliases: ["BIPs", "Bitcoin Improvement Proposal", "Bitcoin Improvement Proposals"],
    category: "consensus",
    short:
      "Bitcoin Improvement Proposal: the numbered design document for a change to the protocol or its standards.",
    definition:
      "Bitcoin Improvement Proposal. The process, formalised in 2011, by which changes to Bitcoin are specified and discussed in public. Each proposal has a number, a title, an author list, a layer (Consensus, Peer Services, Applications or API/RPC), a status and a text. Not every BIP ships, and not everything that ships has a BIP.",
    related: ["bip-9"],
  },
  {
    id: "bip-9",
    term: "BIP 9",
    aliases: ["version bits", "versionbits"],
    category: "consensus",
    short:
      "Version bits: lets several soft forks be signalled at once using bits in the block header’s version field.",
    definition:
      "Version bits with timeout and delay (BIP 9) lets miners signal readiness for several soft forks in parallel using bits in the block version field. Each deployment has a start time, a timeout and a threshold; if enough blocks signal within a retarget period, the fork locks in. SegWit and Taproot both used version-bits deployments, and BIP 323 later retired the older bits.",
    related: ["soft-fork", "uasf", "speedy-trial"],
    bips: [9, 323],
  },
  {
    id: "uasf",
    term: "UASF",
    aliases: ["User-Activated Soft Fork", "user-activated soft fork", "user activated soft fork"],
    category: "consensus",
    short:
      "User-Activated Soft Fork: users, through the nodes they run, enforce activation on a chosen date.",
    definition:
      "User-Activated Soft Fork. Instead of waiting for miners to signal readiness, users running their own nodes enforce the new rules from a fixed date. BIP 148 called for exactly that for SegWit on August 1, 2017; the pressure of that proposal was part of the path that led miners to activate SegWit through BIP 91 and the speedy trial of BIP 141.",
    related: ["soft-fork", "bip-9", "segwit"],
    bips: [148, 91],
  },
  {
    id: "speedy-trial",
    term: "Speedy Trial",
    aliases: ["speedy trial"],
    category: "consensus",
    short:
      "The short, miner-signalled activation window BIP 8 was adapted into for Taproot in 2021.",
    definition:
      "The Taproot activation mechanism: a limited version-bits window (roughly three months of signalling) followed by the option for users to enforce activation after a further delay. It began signalling in Bitcoin Core 0.21.1, locked in on June 12, 2021 and activated Taproot at block 709,632 on November 14, 2021.",
    related: ["taproot", "bip-9", "uasf"],
    bips: [341],
    releaseId: "0.21.1",
  },
  {
    id: "halving",
    term: "Halving",
    aliases: ["halvings"],
    category: "economics",
    short: "The scheduled cut in the block subsidy every 210,000 blocks, roughly every four years.",
    definition:
      "Every 210,000 blocks — about four years — the reward a miner may claim in the coinbase transaction is halved: 50 BTC at launch, 25 in 2012, 12.5 in 2016, 6.25 in 2020 and 3.125 in 2024. The schedule is set in consensus and gives Bitcoin a finite supply of 21 million coins. The next halving is expected around block 1,050,000, in 2028.",
    related: ["proof-of-work", "hash-rate"],
  },
  {
    id: "proof-of-work",
    term: "Proof of work",
    aliases: ["proof-of-work", "PoW"],
    category: "consensus",
    short:
      "The mechanism that makes rewriting history expensive: blocks must carry a hash below a target.",
    definition:
      "Miners repeatedly hash a block header with different nonce values until the result falls below a target set by the network’s difficulty. Finding such a hash costs energy and is verifiable by anyone in one operation. A chain’s cumulative proof of work is what makes a reorganization impractical, and what decides which valid chain is the real one.",
    related: ["hash-rate", "halving", "genesis-block"],
  },
  {
    id: "genesis-block",
    term: "Genesis block",
    aliases: ["genesis"],
    category: "consensus",
    short: "Block 0, mined by Satoshi on January 3, 2009, with the Times headline in its coinbase.",
    definition:
      "The first block of the Bitcoin chain, mined on January 3, 2009. It contains a single coinbase transaction with the text “The Times 03/Jan/2009 Chancellor on brink of second bailout for banks”, and its 50 BTC output is unspendable by design. Every node starts validating from this block.",
    related: ["proof-of-work", "halving"],
  },

  // ── Transactions & wallets ───────────────────────────────────────────────
  {
    id: "transaction",
    term: "Transaction",
    aliases: ["transactions", "tx"],
    category: "transactions",
    short: "A signed message that spends existing UTXOs and creates new ones.",
    definition:
      "The only way to move bitcoin: a data structure listing the existing UTXOs it spends as inputs, the new outputs it creates with their script and amount, and the witnesses or script signatures proving the inputs may be spent. A transaction is valid only if every input exists, is unspent and unlocks correctly, and if outputs do not exceed inputs (the difference is the fee).",
    related: ["utxo", "psbt", "opcode"],
  },
  {
    id: "p2sh",
    term: "P2SH",
    aliases: ["Pay to Script Hash", "pay-to-script-hash"],
    category: "transactions",
    short:
      "Pay to Script Hash: addresses starting with 3 that commit to a script instead of revealing it on receipt.",
    definition:
      "Pay to Script Hash, defined by BIPs 13 and 16 and activated in 2012. The sender pays to the hash of a redeem script; the receiver reveals that script only when spending, and must satisfy it. P2SH made multisig and later wrapped SegWit practical, because the sender does not need to know the spending conditions in advance.",
    related: ["utxo", "segwit", "multisig"],
    bips: [13, 16],
    releaseId: "0.6.0",
  },
  {
    id: "opcode",
    term: "Opcode",
    aliases: ["opcodes"],
    category: "transactions",
    short: "A one-byte instruction in Bitcoin Script, such as CHECKSIG or OP_RETURN.",
    definition:
      "Bitcoin Script is a small stack-based language, and each opcode is an instruction it can execute. Some opcodes control spending conditions (OP_CHECKSIG, OP_CHECKLOCKTIMEVERIFY), others were disabled after bugs (OP_CAT, OP_MUL). The set of active opcodes is a consensus rule: adding one requires a soft fork.",
    related: ["op-return", "cltv", "csv"],
  },
  {
    id: "op-return",
    term: "OP_RETURN",
    category: "transactions",
    short: "An opcode that marks an output as provably unspendable and embeds data in the chain.",
    definition:
      "A script opcode that immediately fails, marking an output as unspendable. It is used to store data on-chain — timestamps, commitments, protocol messages — without inflating the UTXO set. Since Bitcoin Core 0.9 it was the standard way to carry data, with a relay limit that changed over releases: 40 bytes, later 80, and a much larger aggregate cap introduced as standard policy in 30.0.",
    related: ["opcode", "utxo"],
    releaseId: "0.9.0",
  },
  {
    id: "cltv",
    term: "CLTV",
    aliases: ["OP_CHECKLOCKTIMEVERIFY", "CHECKLOCKTIMEVERIFY", "BIP 65"],
    category: "transactions",
    short:
      "OP_CHECKLOCKTIMEVERIFY: makes an output spendable only after an absolute block height or time.",
    definition:
      "OP_CHECKLOCKTIMEVERIFY, defined by BIP 65 and activated in December 2015. It checks that a transaction’s nLockTime is at least a given block height or timestamp, so funds can be locked until a known point in the future. It is the absolute counterpart of CSV’s relative lock-time, and a building block of payment channels.",
    related: ["csv", "lock-time", "lightning"],
    bips: [65],
    releaseId: "0.12.0",
  },
  {
    id: "csv",
    term: "CSV",
    aliases: ["CHECKSEQUENCEVERIFY", "CheckSequenceVerify", "CheckSequenceVerify (CSV)"],
    category: "transactions",
    short:
      "CHECKSEQUENCEVERIFY: locks a spend for a number of blocks relative to when the output confirmed.",
    definition:
      "CHECKSEQUENCEVERIFY, defined by BIPs 68, 112 and 113 and activated in July 2016. It lets a script require a relative delay — measured in blocks or in units of 512 seconds — between the confirmation of the output and the spending transaction. That relative lock-time is what makes revocable and time-locked contracts such as Lightning channels possible.",
    related: ["cltv", "lock-time", "lightning"],
    bips: [68, 112, 113],
    releaseId: "0.12.0",
  },
  {
    id: "lock-time",
    term: "Lock-time",
    aliases: ["locktime", "nLockTime", "lock time"],
    category: "transactions",
    short:
      "A transaction field that prevents it from being mined before a height or timestamp (or makes it replaceable).",
    definition:
      "The nLockTime field of a transaction. A non-zero value below 500 million is a block height; above, a Unix timestamp. Until the chain reaches that point, the transaction cannot be mined, and a node will not relay it as final. Since BIP 125 it is also used to signal opt-in replace-by-fee.",
    related: ["cltv", "csv", "rbf"],
    bips: [113, 125],
  },
  {
    id: "bech32",
    term: "Bech32",
    category: "transactions",
    short:
      "The address format for SegWit outputs, starting with bc1, with a built-in error-detecting checksum.",
    definition:
      "The address encoding introduced by BIP 173 for witness v0 outputs: native SegWit addresses starting with bc1, using a BCH code that detects up to four character errors and a prefix that carries the chain. Bech32 addresses are cheaper to spend and less prone to typos than base58. Version 1+ outputs use the updated Bech32m encoding of BIP 350.",
    related: ["bech32m", "segwit", "taproot"],
    bips: [173, 350],
    releaseId: "0.16.0",
  },
  {
    id: "bech32m",
    term: "Bech32m",
    category: "transactions",
    short:
      "The checksum variant (BIP 350) used by encoded v1+ witness outputs, including Taproot addresses.",
    definition:
      "A small change to the Bech32 checksum constant, specified in BIP 350. Bech32 was found to have a length-changing weakness for witness versions above 0, so a new constant was defined for v1+ addresses. Taproot addresses — bc1p… — are Bech32m strings. The change first shipped in Bitcoin Core 0.21.1, though the 32.1 doc/bips.md lists it under 22.0.",
    related: ["bech32", "taproot"],
    bips: [350],
    releaseId: "0.21.1",
  },
  {
    id: "schnorr",
    term: "Schnorr signature",
    aliases: ["Schnorr signatures", "Schnorr"],
    category: "transactions",
    short:
      "The simple, provably secure signature scheme added by Taproot (BIP 340) alongside ECDSA.",
    definition:
      "A digital signature scheme over secp256k1 defined for Bitcoin by BIP 340. Unlike ECDSA, Schnorr signatures are linear, so several keys can be combined into one aggregate key and signature (MuSig2), and they are always fixed-size. Taproot spends use Schnorr signatures; ECDSA remains valid for older outputs.",
    related: ["taproot", "musig2"],
    bips: [340],
    releaseId: "0.21.0",
  },
  {
    id: "musig2",
    term: "MuSig2",
    category: "transactions",
    short:
      "A two-round protocol (BIP 327) for several signers to produce one Schnorr signature for a combined key.",
    definition:
      "A multi-signature scheme for BIP 340 Schnorr signatures, specified in BIP 327. Each signer holds a share of one aggregated public key; the final signature is indistinguishable from a single-party signature on-chain. Bitcoin Core added the musig() descriptor and PSBT fields in 30.0 and completed signing in 31.0.",
    related: ["schnorr", "taproot", "psbt"],
    bips: [327, 328, 373, 390],
    releaseId: "30.0",
  },
  {
    id: "miniscript",
    term: "Miniscript",
    category: "transactions",
    short:
      "A structured language (BIP 379) that describes spending policies wallets can analyze, sign and fee-estimate.",
    definition:
      "A language for describing Bitcoin Script policies in a form software can reason about. A Miniscript expression maps to a valid script while exposing its spending conditions, timelocks and why a spend failed. It sits inside output script descriptors, became available for P2WSH in Bitcoin Core 25.0 and complete for Tapscript in 26.0.",
    related: ["descriptor", "taproot", "psbt"],
    bips: [379],
    releaseId: "26.0",
  },
  {
    id: "descriptor",
    term: "Descriptor",
    aliases: ["descriptors", "output script descriptors", "output script descriptor"],
    category: "transactions",
    short:
      "A precise text expression for the scripts a wallet controls and how to derive the keys for them.",
    definition:
      "Output script descriptors, specified across BIPs 380–387 (general operation, non-SegWit, SegWit, multisig, combo and raw/addr, tr() and Tapscript multisig), describe exactly how to derive addresses and scripts from a wallet. Unlike legacy xpub-based imports, they state the derivation path, the script type and the key origins. Descriptor wallets became the default in Bitcoin Core 23.0.",
    related: ["hd-wallet", "miniscript", "psbt"],
    bips: [380, 381, 382, 383, 384, 385, 386, 387],
    releaseId: "0.17.0",
  },
  {
    id: "psbt",
    term: "PSBT",
    aliases: [
      "PSBTs",
      "Partially Signed Bitcoin Transaction",
      "Partially Signed Bitcoin Transactions",
    ],
    category: "transactions",
    short:
      "Partially Signed Bitcoin Transaction (BIP 174): a standard for passing an unsigned or half-signed transaction between tools.",
    definition:
      "Partially Signed Bitcoin Transaction, defined by BIP 174 with Taproot fields added in BIP 371 and version 2 in BIP 370. A PSBT bundles the unsigned transaction with the UTXO data, scripts and signatures needed to sign it, so online and offline tools can collaborate without sharing private keys. PSBTs became the basis for hardware wallets, multisig coordination and the fundrawtransaction/joinpsbts RPCs.",
    related: ["multisig", "descriptor", "musig2"],
    bips: [174, 371],
    releaseId: "0.17.0",
  },
  {
    id: "multisig",
    term: "Multisig",
    aliases: ["multi-signature", "multisignature", "MultiSig"],
    category: "transactions",
    short: "A spending condition that requires signatures from several keys, often M-of-N.",
    definition:
      "A script that demands more than one signature to spend. Classic m-of-n multisig checks n public keys and requires m valid signatures; with Taproot, multisig can be hidden inside a single aggregated key via MuSig2. Multisig has been part of standard transactions since BIP 11 in 0.6.0 and became practical with P2SH.",
    related: ["p2sh", "musig2", "descriptor"],
    bips: [11, 13],
    releaseId: "0.6.0",
  },
  {
    id: "hd-wallet",
    term: "HD wallet",
    aliases: [
      "HD wallets",
      "hierarchical deterministic wallet",
      "hierarchical deterministic wallets",
      "hierarchical deterministic",
      "deterministic wallet",
      "deterministic wallets",
    ],
    category: "transactions",
    short:
      "A wallet that derives all its keys from one seed, so a single backup recovers every address.",
    definition:
      "Hierarchical Deterministic wallet, introduced by BIP 32 and built on by BIPs 43, 44, 49 and 84. One master seed generates a tree of child keys through derivation paths; a single backup phrase restores every past and future address. BIP 32 became the default for new wallets in Bitcoin Core 0.13.0.",
    related: ["descriptor", "multisig"],
    bips: [32, 43, 44, 49, 84],
    releaseId: "0.13.0",
  },
  {
    id: "dust",
    term: "Dust",
    short: "An output whose value is too small to be worth spending under the node’s relay fee.",
    definition:
      "When an output’s value is below the cost of spending it at the minimum relay fee, it is “dust”. Standard policy does not relay transactions creating dust outputs, and ephemeral dust rules introduced around Bitcoin Core 29.0 allow a zero-fee dust output only when the same transaction’s child spends it. Ephemeral dust is a building block for protocols that need temporary anchors.",
    related: ["utxo", "p2a", "transaction"],
    category: "transactions",
  },
  {
    id: "sat",
    term: "sat",
    aliases: ["sats"],
    category: "transactions",
    short: "The smallest unit of bitcoin: one hundred millionth of a coin (0.00000001 BTC).",
    definition:
      "The base unit of bitcoin in the protocol’s integer arithmetic: 1 BTC equals 100,000,000 satoshis. Blocks, fees, ordinals and payment channels are all counted in satoshis. The satoshi is named after Satoshi Nakamoto; BIP 176 proposed displaying “bits” (100 sats), but the unit did not catch on.",
    related: ["utxo", "ordinals", "halving"],
    bips: [176],
  },

  // ── Network ───────────────────────────────────────────────────────────────
  {
    id: "p2p",
    term: "P2P",
    aliases: ["peer-to-peer", "peer to peer"],
    category: "network",
    short:
      "The peer-to-peer network through which nodes gossip blocks, transactions and addresses.",
    definition:
      "Bitcoin’s gossip network. Nodes open TCP connections to peers and exchange messages: version and verack to handshake, inv/getdata to announce and request transactions and blocks, addr/getaddr for addresses, ping/pong to keep the link alive. The protocol has grown over time — compact blocks, sendheaders, addrv2, and the encrypted v2 transport — but peers still validate everything themselves.",
    related: ["encrypted-transport", "compact-block-relay", "full-node"],
  },
  {
    id: "full-node",
    term: "Full node",
    aliases: ["full nodes"],
    category: "network",
    short:
      "A program that downloads and independently validates every block and transaction under the consensus rules.",
    definition:
      "A node that verifies the whole chain from genesis: proof of work, block structure, every transaction and every spent input. Running one is how a user enforces the rules without trusting a third party. Bitcoin Core is the reference implementation; Pruned nodes, the same validation with old blocks discarded, arrived in 0.11.0.",
    related: ["p2p", "pruning", "spv"],
  },
  {
    id: "spv",
    term: "SPV",
    aliases: ["Simplified Payment Verification"],
    category: "network",
    short:
      "Simplified Payment Verification: checking a payment against block headers instead of the whole chain.",
    definition:
      "Simplified Payment Verification, described in the white paper: a light client downloads only block headers and asks full nodes for the merkle proofs linking a transaction to a block. It is fast and needs little storage, but it trusts peers to return the right proofs and to be on the most-work chain. Client-side filtering and compact block filters are a more private alternative to Bloom filters.",
    related: ["bloom-filter", "full-node", "compact-block-relay"],
  },
  {
    id: "compact-block-relay",
    term: "Compact block relay",
    aliases: ["compact blocks", "compact block", "BIP 152"],
    category: "network",
    short:
      "BIP 152: announce a new block by short transaction ids, so peers rebuild it from their mempool.",
    definition:
      "A faster block propagation scheme specified in BIP 152 and shipped in Bitcoin Core 0.13.0. A node sends only a small header and short transaction identifiers; peers reconstruct the block from transactions already in their mempool and request only what is missing. That cuts the bandwidth and time a block takes to reach the network, which reduces stale blocks and improves mining decentralisation.",
    related: ["p2p", "mempool"],
    bips: [152],
    releaseId: "0.13.0",
  },
  {
    id: "bloom-filter",
    term: "Bloom filter",
    aliases: ["Bloom filters", "bloom filters"],
    category: "network",
    short:
      "A probabilistic filter (BIP 37) that let light clients ask nodes for only the transactions matching their wallets.",
    definition:
      "A compact probabilistic data structure sent by a light wallet to full nodes so they can return only transactions that might involve its addresses. Defined in BIP 37 and shipped in Bitcoin Core 0.8.0, Bloom filters were turned off by default in 0.19.0 because they leak the client’s addresses to peers and let them be abused for resource exhaustion. Client-side block filtering replaced them.",
    related: ["spv", "bip"],
    bips: [37, 157, 158],
    releaseId: "0.8.0",
  },
  {
    id: "pruning",
    term: "Pruning",
    aliases: ["pruned node", "pruned nodes", "pruned"],
    category: "network",
    short:
      "Validating the entire chain while discarding old blocks, keeping only what is needed to relay and verify new ones.",
    definition:
      "A mode introduced in Bitcoin Core 0.11.0: the node downloads and fully validates every block, then deletes old block files once they are buried under the chain tip, keeping only recent blocks and the UTXO set. A pruned node still enforces all consensus rules; it just cannot serve historical blocks to other peers. NODE_NETWORK_LIMITED (BIP 159) lets such nodes advertise how far back they can serve.",
    related: ["full-node", "p2p"],
    bips: [159],
    releaseId: "0.11.0",
  },
  {
    id: "assumeutxo",
    term: "assumeUTXO",
    category: "network",
    short:
      "A snapshot of the UTXO set at a known height that lets a node reach the tip quickly while it validates the past in the background.",
    definition:
      "An optimisation shipped on mainnet in Bitcoin Core 28.0. A node loads a UTXO set snapshot taken at a recognized block height (840,000 for mainnet) so it can sync and serve the chain while a background validation re-checks the full history up to that snapshot. Until that background validation finishes, the snapshot is assumed valid, which is why it is a trade-off the user chooses explicitly.",
    related: ["utxo", "full-node"],
    releaseId: "28.0",
  },
  {
    id: "signet",
    term: "Signet",
    aliases: ["BIP 325"],
    category: "network",
    short:
      "BIP 325: a test network whose blocks are signed by a trusted party, making it predictable and stable.",
    definition:
      "A public test network where a trusted entity signs valid blocks, so testers get a stable chain that does not reorganise wildly or suffer huge difficulty swings the way testnet3 did. Signet was specified in BIP 325 and included in Bitcoin Core 0.21.0.",
    related: ["testnet", "testnet4"],
    bips: [325],
    releaseId: "0.21.0",
  },
  {
    id: "testnet",
    term: "Testnet",
    aliases: ["testnet3"],
    category: "network",
    short:
      "The long-running public network used to test Bitcoin software with coins that have no value.",
    definition:
      "A parallel chain with the same rules (and its own address prefixes and magic bytes) so developers can try wallets, scripts and upgrades without risking real funds. Testnet3 ran from 2011 and was retired in favour of testnet4, because by 2024 its difficulty swings, frequent reorgs and mined-out coins made it unreliable.",
    related: ["testnet4", "signet"],
  },
  {
    id: "testnet4",
    term: "Testnet4",
    aliases: ["testnet 4", "BIP 94"],
    category: "network",
    short:
      "BIP 94: the test network introduced in Bitcoin Core 28.0 to replace the ageing testnet3.",
    definition:
      "A fresh test network specified in BIP 94 and shipped in Bitcoin Core 28.0. It resets the old testnet, changes the difficulty rules so blocks do not stall, and adds a 20-minute block-time cap to fix time-warp bugs. Testnet4 coins remain worthless, which is the point.",
    related: ["testnet", "signet"],
    bips: [94],
    releaseId: "28.0",
  },
  {
    id: "encrypted-transport",
    term: "Encrypted P2P transport",
    aliases: ["v2 transport", "BIP 324", "version 2 P2P encrypted transport", "BIP324"],
    category: "network",
    short: "BIP 324: encrypts connections between nodes and hides that the traffic is Bitcoin.",
    definition:
      "Version 2 of Bitcoin’s peer-to-peer transport, specified in BIP 324. It uses an ElligatorSwift-encoded ephemeral key exchange and encryption so that passive observers cannot read the stream or fingerprint it as Bitcoin traffic. It protects connections between nodes, not the contents of the chain; it shipped opt-in in Bitcoin Core 26.0 and became the default in 27.0.",
    related: ["p2p"],
    bips: [324],
    releaseId: "26.0",
  },
  {
    id: "addrv2",
    term: "addrv2",
    aliases: ["sendaddrv2", "BIP 155"],
    category: "network",
    short:
      "BIP 155: the address-gossip message that carries longer addresses such as Tor v3 and I2P.",
    definition:
      "The address message introduced by BIP 155 to support longer network addresses than the original 16-byte addr message allowed — Tor v3 onion services, I2P and others. Nodes send sendaddrv2 during the handshake to announce support, and addrv2 messages carry the actual addresses. It shipped in Bitcoin Core 0.21.0 and enabled the move away from Tor v2 in 22.0.",
    related: ["p2p"],
    bips: [155],
    releaseId: "0.21.0",
  },
  {
    id: "asmap",
    term: "Asmap",
    category: "network",
    short:
      "A map of IP ranges to autonomous systems, used to diversify peers and resist eclipse attacks.",
    definition:
      "A table that maps blocks of IP addresses to the autonomous system (network operator) that announces them. Bitcoin Core uses it to make sure it does not fill all its outbound peer slots with addresses from the same network, which makes it much harder for a single operator to isolate a node. The -asmap option arrived in Bitcoin Core 0.20.0.",
    related: ["p2p", "full-node"],
    releaseId: "0.20.0",
  },
  {
    id: "getblocktemplate",
    term: "getblocktemplate",
    aliases: ["getblocktemplate (BIP 22)"],
    category: "network",
    short: "The RPC/BIP (22 and 23) that lets a mining pool build block templates for its miners.",
    definition:
      "The remote procedure call, specified in BIPs 22 and 23, by which mining software asks a node for the data needed to construct a new block: transactions, the previous block, the target and the coinbase rules. getblocktemplate shipped in Bitcoin Core 0.7.0 and replaced getwork; BIP 23 added long polling and block proposals, and BIP 145 extended it for SegWit.",
    related: ["mining-pool", "proof-of-work"],
    bips: [22, 23, 145],
    releaseId: "0.7.0",
  },

  // ── Policy & mempool ─────────────────────────────────────────────────────
  {
    id: "mempool",
    term: "Mempool",
    aliases: ["mempools", "memory pool"],
    category: "policy",
    short:
      "The set of valid, unconfirmed transactions a node keeps and relays, waiting to be mined.",
    definition:
      "Each node keeps its own in-memory pool of transactions that pass its policy checks but are not yet in a block. Miners pick from theirs when building a template, usually by fee rate. Mempools are local and can differ; limits on size and eviction rules are policy, not consensus. A full mempool and a rising fee estimate are how demand for block space shows up.",
    related: ["rbf", "cpfp", "full-rbf"],
  },
  {
    id: "rbf",
    term: "RBF",
    aliases: ["replace-by-fee", "Replace-by-Fee", "opt-in RBF", "opt-in full replace-by-fee"],
    category: "policy",
    short:
      "Replace-by-fee: allowing an unconfirmed transaction to be replaced by another that spends the same inputs.",
    definition:
      "Replace-by-fee lets a sender bump the fee (or otherwise change an unconfirmed transaction) by broadcasting a replacement that conflicts with it. BIP 125 introduced opt-in replace-by-fee in Bitcoin Core 0.12.0: a transaction signals replaceability in its sequence numbers and the replacement must pay a higher absolute fee and fee rate. Full-RBF later dropped the opt-in requirement.",
    related: ["mempool", "full-rbf", "cpfp"],
    bips: [125],
    releaseId: "0.12.0",
  },
  {
    id: "full-rbf",
    term: "Full-RBF",
    aliases: ["full-RBF", "full RBF", "mempoolfullrbf"],
    category: "policy",
    short:
      "Replacing any unconfirmed transaction, whether or not it opted in — the default policy since Bitcoin Core 29.0.",
    definition:
      "The policy under which any unconfirmed transaction can be replaced, not just those that signal opt-in RBF. It first appeared as the off-by-default -mempoolfullrbf option in Bitcoin Core 24.0, became the default in 28.0, and the option itself was removed in 29.0. Full-RBF makes zero-confirmation acceptance unsafe to rely on and is the basis for protocols that rely on fee bumping, like package relay and P2A anchors.",
    related: ["rbf", "mempool", "cpfp"],
    releaseId: "29.0",
  },
  {
    id: "cpfp",
    term: "CPFP",
    aliases: ["child-pays-for-parent"],
    category: "policy",
    short:
      "Child-pays-for-parent: raising the effective fee of a stuck transaction by spending its output in a high-fee child.",
    definition:
      "A fee-bumping technique: a sender worried that a parent transaction is underpaid creates a child that spends one of its outputs with a high fee. Miners evaluating the package will include both, so the parent’s effective fee rate rises to the average of the two. With cluster mempool policy it is one of the standard ways to bump fees alongside RBF.",
    related: ["rbf", "mempool", "p2a"],
    bips: [125],
  },
  {
    id: "truc",
    term: "TRUC",
    aliases: ["v3 transactions", "v3 transaction", "topology restrictions for pinning"],
    category: "policy",
    short:
      "Topology restrictions until confirmation: v3 transactions that limit size and descendants to make fee bumping reliable.",
    definition:
      "Topology Restrictions Until Confirmation, defined in BIP 431 and known as v3 transactions. A TRUC transaction is limited in size and may have at most one unconfirmed parent and one unconfirmed child, which caps how much a counterparty can “pin” by attaching many descendants. It makes fee bumping with a fixed anchor output predictable. Available on test networks in 27.0 and standard policy in 28.0.",
    related: ["p2a", "cpfp", "rbf"],
    bips: [431],
    releaseId: "28.0",
  },
  {
    id: "p2a",
    term: "P2A",
    aliases: ["Pay to Anchor", "pay-to-anchor", "pay to anchor"],
    category: "policy",
    short:
      "Pay to Anchor (BIP 433): a small, anyone-can-spend output that provides a stable anchor for fee bumping.",
    definition:
      "Pay to Anchor, defined in BIP 433. It is a witness v1 output with a fixed tiny script, so its address and size are the same in every wallet. A transaction can attach one at low cost and later bump fees through it with a child, without needing a key. P2A became standard policy in Bitcoin Core 28.0 and works with TRUC.",
    related: ["truc", "cpfp", "full-rbf"],
    bips: [433],
    releaseId: "28.0",
  },
  {
    id: "rpc",
    term: "RPC",
    aliases: ["RPCs", "JSON-RPC"],
    category: "policy",
    short:
      "The JSON-RPC interface through which programs control and query a Bitcoin Core node and its wallet.",
    definition:
      "Bitcoin Core exposes a local JSON-RPC interface (and a REST one) for querying the chain, managing wallets, broadcasting transactions and inspecting the mempool. The set of calls changes between releases: raw transaction RPCs arrived in 0.7.0, PSBT and descriptor calls in 0.17.0, getbalances in 0.19.0, sendall in 24.0, and older calls are periodically removed.",
    related: ["full-node"],
  },

  // ── Lightning ────────────────────────────────────────────────────────────
  {
    id: "lightning",
    term: "Lightning Network",
    aliases: ["Lightning", "Lightning network"],
    category: "lightning",
    short:
      "A second-layer network of payment channels that settles bitcoin payments off-chain and on the base chain.",
    definition:
      "A protocol built on Bitcoin transactions, proposed in the 2015 white paper by Joseph Poon and Thaddeus Dryja. Two parties lock funds in a payment channel and exchange signed commitments off-chain, so payments are instant and cheap; only opening and closing touch the chain. Routes of channels let anyone pay anyone. Lightning depends on SegWit, CLTV and CSV, and on the base chain for final settlement.",
    related: ["payment-channel", "cltv", "csv", "segwit"],
  },
  {
    id: "payment-channel",
    term: "Payment channel",
    aliases: ["payment channels"],
    category: "lightning",
    short:
      "A funded multisig output whose balance is updated by exchanging off-chain transactions.",
    definition:
      "A channel is opened by a funding transaction that locks bitcoin in a 2-of-2 multisig output. The peers then trade signed commitment transactions that redistribute the balance without broadcasting them, with time-locks ensuring either side can reclaim funds if the other disappears. Closing the channel broadcasts the latest commitment. Lightning is a network of such channels.",
    related: ["lightning", "multisig", "csv"],
  },

  // ── Ordinals & inscriptions ──────────────────────────────────────────────
  {
    id: "ordinals",
    term: "Ordinals",
    category: "ordinals",
    short:
      "The 2023 numbering scheme that assigns every satoshi an ordinal, enabling inscriptions and Runes.",
    definition:
      "A protocol released by Casey Rodarmor in January 2023 that gives every satoshi in existence a sequential number based on the order it was mined, and tracks it through transactions. Ordinals made satoshis individually identifiable and allowed data to be inscribed on them. The scheme underlies inscriptions, BRC-20 tokens and the Runes protocol.",
    related: ["inscription", "rune", "brc-20", "sat"],
  },
  {
    id: "inscription",
    term: "Inscription",
    aliases: ["inscriptions", "inscribe", "inscribed"],
    category: "ordinals",
    short:
      "Data written into a Taproot script path on an individual satoshi, creating a digital artifact on Bitcoin.",
    definition:
      "An inscription embeds content — an image, text, audio or code — in a Taproot script-path spend of a particular satoshi, using OP_IF/OP_ENDIF in the witness. Ordinals theory then associates that content permanently with the sat. Inscriptions arrived in January 2023 and drove major fee surges, including the record fees at block 840,000 in April 2024.",
    related: ["ordinals", "taproot", "op-return"],
  },
  {
    id: "brc-20",
    term: "BRC-20",
    aliases: ["BRC20"],
    category: "ordinals",
    short:
      "A 2023 standard for fungible tokens that stores deploy, mint and transfer instructions as JSON inscriptions.",
    definition:
      "A token standard proposed by an anonymous developer in March 2023. It uses JSON text inscribed on satoshis to record deploy, mint and transfer operations, so the token state is derived off-chain by indexers reading those inscriptions. BRC-20 activity drove a fee surge in May 2023 and prompted work on more efficient token protocols such as Runes.",
    related: ["inscription", "ordinals", "rune"],
  },
  {
    id: "rune",
    term: "Rune",
    aliases: ["Runes", "Runes protocol"],
    category: "ordinals",
    short:
      "The Runes protocol (April 2024): a UTXO-based fungible token scheme that stores its rules in OP_RETURN.",
    definition:
      "A fungible-token protocol launched by Casey Rodarmor at the April 2024 halving, intended as a more efficient successor to BRC-20. A rune is a ticker whose balances move with transactions, with etching and minting encoded in OP_RETURN outputs. Runes spread token balances across UTXOs rather than inscriptions, avoiding some of the fee and indexer overhead of BRC-20. The first halving after its launch, block 840,000, became the most expensive block ever.",
    related: ["ordinals", "brc-20", "op-return"],
  },

  // ── Economics / mining ───────────────────────────────────────────────────
  {
    id: "hash-rate",
    term: "Hash rate",
    aliases: ["hashrate", "hash power"],
    category: "economics",
    short:
      "The number of hashes the mining network computes per second — the measure of its security budget.",
    definition:
      "The total rate at which the network attempts block header hashes, usually expressed in hashes per second (EH/s). It rises with more efficient machines and higher coin value, and adjusts through the difficulty retarget every 2,016 blocks so that blocks keep arriving about every ten minutes. A higher hash rate makes reorgs and double-spends more expensive.",
    related: ["proof-of-work", "mining-pool", "halving"],
  },
  {
    id: "mining-pool",
    term: "Mining pool",
    aliases: ["mining pools"],
    category: "economics",
    short:
      "A group of miners that splits work and shares rewards, smoothing out the variance of finding blocks.",
    definition:
      "Miners connect to a pool that hands out block templates and shares, and pays participants in proportion to the work they contribute. Pools reduce income variance for small miners but centralise block construction and transaction selection. getblocktemplate (BIP 22) was designed to let miners build their own blocks while still being paid by a pool.",
    related: ["getblocktemplate", "hash-rate", "proof-of-work"],
  },
];

export const GLOSSARY_BY_ID = new Map(GLOSSARY.map((term) => [term.id, term]));

export function glossaryCategory(id: GlossaryCategory) {
  return GLOSSARY_CATEGORIES.find((category) => category.id === id)!;
}

/** Every spelling that `GlossaryText` may annotate, mapped back to its term id. */
export const GLOSSARY_ALIAS_MAP = new Map<string, string>();
for (const entry of GLOSSARY) {
  for (const spelling of [entry.term, ...(entry.aliases ?? [])]) {
    const key = spelling.trim().toLowerCase();
    if (key && !GLOSSARY_ALIAS_MAP.has(key)) GLOSSARY_ALIAS_MAP.set(key, entry.id);
  }
}
