import type { EventTone } from "@/data/events";

export type BookmarkCategory =
  | "explorers"
  | "nodes"
  | "wallets"
  | "lightning"
  | "learn"
  | "privacy"
  | "developers"
  | "mining"
  | "data"
  | "community";

export type Bookmark = {
  id: string;
  name: string;
  url: string;
  category: BookmarkCategory;
  description: string;
  /** Short labels shown on the card and included in search. */
  tags: string[];
  /** Optional caution or usage note shown in a highlighted box. */
  note?: string;
};

export const BOOKMARK_CATEGORIES: {
  id: BookmarkCategory;
  label: string;
  blurb: string;
  tone: EventTone;
}[] = [
  {
    id: "explorers",
    label: "Explorers",
    blurb: "Look up blocks, transactions, addresses and the state of the mempool.",
    tone: "tx",
  },
  {
    id: "nodes",
    label: "Nodes",
    blurb: "Run and manage your own node, or check the one you already run.",
    tone: "protocol",
  },
  {
    id: "wallets",
    label: "Wallets & signing",
    blurb: "Self-custody software, hardware signers and tools for keys and multisig.",
    tone: "tx",
  },
  {
    id: "lightning",
    label: "Lightning",
    blurb: "Wallets, node managers and explorers for the second layer.",
    tone: "protocol",
  },
  {
    id: "learn",
    label: "Learning",
    blurb: "Books, guides, newsletters and research to understand how Bitcoin works.",
    tone: "muted",
  },
  {
    id: "privacy",
    label: "Privacy & payments",
    blurb: "Networks, VPNs, payment processors and tools for operating with less exposure.",
    tone: "muted",
  },
  {
    id: "developers",
    label: "Developers",
    blurb: "Specifications, libraries, documentation and mailing lists for building on Bitcoin.",
    tone: "protocol",
  },
  {
    id: "mining",
    label: "Mining & energy",
    blurb: "Hashrate, miner economics and electricity data for the network's base layer.",
    tone: "tx",
  },
  {
    id: "data",
    label: "Data & market",
    blurb: "Dashboards, market data and on-chain analytics for context and research.",
    tone: "tx",
  },
  {
    id: "community",
    label: "Community & news",
    blurb: "Forums, news and discussion sites where Bitcoiners gather.",
    tone: "muted",
  },
];

export function bookmarkCategory(id: BookmarkCategory) {
  return BOOKMARK_CATEGORIES.find((category) => category.id === id)!;
}

/**
 * Curated bookmarks for Bitcoiners: long-lived tools and websites, grouped by what you use them
 * for. No affiliate or referral links. External links open in a new tab; the archive does not
 * embed or track them, and they are separate from the citations audited on /sources.
 */
export const BOOKMARKS: Bookmark[] = [
  // ── Explorers ─────────────────────────────────────────────────────────────
  {
    id: "mempool-space",
    name: "mempool.space",
    url: "https://mempool.space",
    category: "explorers",
    description:
      "Open-source explorer with a live mempool view, fee estimates, block visualisations and an API. You can use the public instance or point it at your own node.",
    tags: ["Explorer", "Fees", "Open source"],
  },
  {
    id: "blockstream-explorer",
    name: "Blockstream Explorer",
    url: "https://blockstream.info",
    category: "explorers",
    description:
      "Fast explorer and API for mainnet, testnet, signet and Liquid. Handy for checking confirmations, raw transactions and test-network activity.",
    tags: ["Explorer", "API", "Testnets"],
  },
  {
    id: "blockchair",
    name: "Blockchair",
    url: "https://blockchair.com/bitcoin",
    category: "explorers",
    description:
      "Explorer with advanced filters, address views and data exports. Useful when you need to query blocks and transactions rather than just look at them.",
    tags: ["Explorer", "Data", "CSV exports"],
  },

  // ── Nodes ─────────────────────────────────────────────────────────────────
  {
    id: "bitcoin-core",
    name: "Bitcoin Core",
    url: "https://bitcoincore.org",
    category: "nodes",
    description:
      "Official site for the reference implementation: downloads, release notes, lifecycle calendar and documentation. The place to start when running a node.",
    tags: ["Node", "Reference client"],
    note: "Verify the signatures and checksums of every binary you install.",
  },
  {
    id: "bitcoin-core-rpc-docs",
    name: "Bitcoin Core RPC documentation",
    url: "https://bitcoincore.org/en/doc/",
    category: "nodes",
    description:
      "Reference for every RPC, configuration option and REST endpoint, generated from the current Core source. Keep it open when scripting against bitcoind.",
    tags: ["Documentation", "RPC"],
  },
  {
    id: "raspibolt",
    name: "RaspiBolt",
    url: "https://raspibolt.org",
    category: "nodes",
    description:
      "Step-by-step guide to setting up a Bitcoin node and Lightning stack on a Raspberry Pi, from the operating system to backups and Tor.",
    tags: ["Guide", "Self-hosted", "Raspberry Pi"],
  },
  {
    id: "umbrel",
    name: "Umbrel",
    url: "https://umbrel.com",
    category: "nodes",
    description:
      "Personal server platform that installs a full node, Lightning apps and other self-hosted services through an app store.",
    tags: ["Self-hosted", "Node", "Apps"],
  },
  {
    id: "start9",
    name: "Start9",
    url: "https://start9.com",
    category: "nodes",
    description:
      "StartOS turns a mini PC into a sovereign server with a Bitcoin node, Lightning and privacy tools. Focused on local control and backups.",
    tags: ["Self-hosted", "Node", "Apps"],
  },
  {
    id: "bitnodes",
    name: "Bitnodes",
    url: "https://bitnodes.io",
    category: "nodes",
    description:
      "Live map and count of reachable Bitcoin nodes, with breakdowns by country, client version and network. An easy way to see the network's shape.",
    tags: ["Network", "Stats"],
  },

  // ── Wallets & signing ─────────────────────────────────────────────────────
  {
    id: "sparrow-wallet",
    name: "Sparrow Wallet",
    url: "https://sparrowwallet.com",
    category: "wallets",
    description:
      "Desktop wallet built around PSBTs, output descriptors and coin control. Connects to Bitcoin Core or Electrum servers and handles multisig setups well.",
    tags: ["Desktop", "PSBT", "Multisig", "Open source"],
  },
  {
    id: "electrum",
    name: "Electrum",
    url: "https://electrum.org",
    category: "wallets",
    description:
      "Long-standing lightweight wallet with hardware-wallet support, multisig and coin control. Can run against your own node through Electrum Personal Server or electrs.",
    tags: ["Desktop", "Open source", "Multisig"],
  },
  {
    id: "nunchuk",
    name: "Nunchuk",
    url: "https://nunchuk.io",
    category: "wallets",
    description:
      "Wallet for singlesig and multisig on desktop and mobile, with collaborative signing, inheritance tools and hardware signer support.",
    tags: ["Multisig", "Desktop", "Mobile"],
  },
  {
    id: "bluewallet",
    name: "BlueWallet",
    url: "https://bluewallet.io",
    category: "wallets",
    description:
      "Open-source mobile wallet for on-chain and Lightning, with watch-only wallets and a multisig Vault. A common everyday wallet on iOS and Android.",
    tags: ["Mobile", "Open source", "Lightning"],
  },
  {
    id: "wasabi-wallet",
    name: "Wasabi Wallet",
    url: "https://wasabiwallet.io",
    category: "wallets",
    description:
      "Desktop wallet with built-in CoinJoin (WabiSabi) and Tor by default, designed around transaction privacy.",
    tags: ["Desktop", "CoinJoin", "Privacy"],
    note: "CoinJoin relies on coordinators; run the wallet over Tor and with your own node where possible.",
  },
  {
    id: "coldcard",
    name: "Coldcard",
    url: "https://coldcard.com",
    category: "wallets",
    description:
      "Air-gapped hardware wallet, Bitcoin-only, with a secure element and PSBT-based workflows. Pairs with Sparrow, Nunchuk and other desktop wallets.",
    tags: ["Hardware", "Air-gapped", "Bitcoin-only"],
    note: "Buy from the manufacturer and verify firmware signatures before use.",
  },
  {
    id: "bitbox",
    name: "BitBox",
    url: "https://bitbox.swiss",
    category: "wallets",
    description:
      "Bitcoin-only hardware wallet with open-source firmware, a touchscreen and desktop and mobile companion apps from Shift Cryptosecurity.",
    tags: ["Hardware", "Open source", "Bitcoin-only"],
  },
  {
    id: "trezor",
    name: "Trezor",
    url: "https://trezor.io",
    category: "wallets",
    description:
      "Widely supported hardware wallet with open-source firmware; integrates with many third-party wallets through a standard interface.",
    tags: ["Hardware", "Open source", "Ecosystem"],
  },
  {
    id: "seedsigner",
    name: "SeedSigner",
    url: "https://seedsigner.com",
    category: "wallets",
    description:
      "DIY air-gapped signing device built from a Raspberry Pi Zero and a small screen, with no persistent storage. Made for PSBT workflows.",
    tags: ["Hardware", "DIY", "Air-gapped"],
    note: "You assemble the device yourself; verify the software image you flash.",
  },
  {
    id: "ian-coleman-bip39",
    name: "Ian Coleman's BIP39 tool",
    url: "https://iancoleman.io/bip39/",
    category: "wallets",
    description:
      "Browser tool to inspect mnemonic phrases, derivation paths and xpub or addresses. Useful for recovery checks and debugging.",
    tags: ["Tool", "BIP39", "Self-custody"],
    note: "Use it offline on an air-gapped computer, or with test seeds only. Never enter a real seed on an untrusted machine.",
  },

  // ── Lightning ─────────────────────────────────────────────────────────────
  {
    id: "alby",
    name: "Alby",
    url: "https://getalby.com",
    category: "lightning",
    description:
      "Browser extension and account for sending and receiving Lightning payments on the web, including Nostr, with a hosted node or a connection to your own.",
    tags: ["Wallet", "Browser", "Nostr"],
  },
  {
    id: "zeus",
    name: "Zeus",
    url: "https://zeusln.com",
    category: "lightning",
    description:
      "Open-source mobile app for managing a remote LND, Core Lightning or Eclair node: channels, liquidity, payments and node monitoring.",
    tags: ["Mobile", "Open source", "Node management"],
  },
  {
    id: "phoenix",
    name: "Phoenix",
    url: "https://phoenix.acinq.co",
    category: "lightning",
    description:
      "Self-custodial Lightning wallet for iOS and Android that manages channels and liquidity automatically through ACINQ's liquidity service.",
    tags: ["Wallet", "Mobile", "Self-custodial"],
  },
  {
    id: "amboss",
    name: "Amboss",
    url: "https://amboss.space",
    category: "lightning",
    description:
      "Lightning Network explorer with node and channel statistics, a liquidity marketplace and analytics for routing nodes.",
    tags: ["Explorer", "Stats", "Liquidity"],
  },
  {
    id: "1ml",
    name: "1ML",
    url: "https://1ml.com",
    category: "lightning",
    description:
      "Statistics and explorer for the Lightning Network: node rankings, channel capacity and historical growth charts.",
    tags: ["Explorer", "Stats"],
  },

  // ── Learning ──────────────────────────────────────────────────────────────
  {
    id: "satoshi-nakamoto-institute",
    name: "Satoshi Nakamoto Institute",
    url: "https://nakamotoinstitute.org",
    category: "learn",
    description:
      "Library of Satoshi's writings, the original code archives, cryptographic precursors and classic papers on digital cash.",
    tags: ["Research", "Primary sources", "History"],
  },
  {
    id: "bitcoin-optech",
    name: "Bitcoin Optech",
    url: "https://bitcoinops.org",
    category: "learn",
    description:
      "Weekly newsletter and topic pages covering protocol development, mempool policy, fee management, privacy and Lightning. The best single feed for technical Bitcoin news.",
    tags: ["Newsletter", "Research", "Development"],
  },
  {
    id: "delving-bitcoin",
    name: "Delving Bitcoin",
    url: "https://delvingbitcoin.org",
    category: "learn",
    description:
      "Forum where Bitcoin protocol developers and researchers discuss proposals, BIPs, attacks and design trade-offs in depth.",
    tags: ["Forum", "Research", "Development"],
  },
  {
    id: "learn-me-a-bitcoin",
    name: "Learn Me A Bitcoin",
    url: "https://learnmeabitcoin.com",
    category: "learn",
    description:
      "Explanatory guides with diagrams that walk through keys, transactions, scripts, mining, SegWit and Taproot from first principles.",
    tags: ["Guide", "Reference"],
  },
  {
    id: "bitcoin-stack-exchange",
    name: "Bitcoin Stack Exchange",
    url: "https://bitcoin.stackexchange.com",
    category: "learn",
    description:
      "Community Q&A where technical questions about the Bitcoin protocol, wallets, mining and history get detailed answers.",
    tags: ["Q&A", "Community"],
  },
  {
    id: "bitcoin-wiki",
    name: "Bitcoin Wiki",
    url: "https://en.bitcoin.it/wiki/Main_Page",
    category: "learn",
    description:
      "Community encyclopaedia covering protocol details, client history, terminology, software and past incidents.",
    tags: ["Reference", "History"],
  },
  {
    id: "mastering-bitcoin",
    name: "Mastering Bitcoin",
    url: "https://github.com/bitcoinbook/bitcoinbook",
    category: "learn",
    description:
      "Andreas M. Antonopoulos' technical book, open source and readable online on GitHub; the second edition covers SegWit, Lightning and multisig.",
    tags: ["Book", "Open source"],
  },
  {
    id: "bitcoin-core-pr-review-club",
    name: "Bitcoin Core PR Review Club",
    url: "https://bitcoincore.reviews",
    category: "learn",
    description:
      "Weekly chat where contributors walk through a Bitcoin Core pull request together; a practical entry point into Core development.",
    tags: ["Development", "Education"],
  },
  {
    id: "bitcoin-design",
    name: "Bitcoin Design Community",
    url: "https://bitcoin.design",
    category: "learn",
    description:
      "Guides, case studies and open design kits for wallet and app builders, focused on usability and self-custody.",
    tags: ["Design", "UX", "Guides"],
  },
  {
    id: "bitcoin-transcripts",
    name: "Bitcoin Transcripts",
    url: "https://btctranscripts.com",
    category: "learn",
    description:
      "Searchable transcripts of Bitcoin podcasts, conferences and developer meetings, with links to the audio and source.",
    tags: ["Transcripts", "Research"],
  },

  // ── Privacy & payments ────────────────────────────────────────────────────
  {
    id: "tor-project",
    name: "Tor Project",
    url: "https://www.torproject.org",
    category: "privacy",
    description:
      "The onion-routing network. Running Bitcoin Core over Tor hides your node's IP address and lets you reach .onion services.",
    tags: ["Privacy", "Network", "Open source"],
  },
  {
    id: "mullvad-vpn",
    name: "Mullvad VPN",
    url: "https://mullvad.net",
    category: "privacy",
    description:
      "Privacy-focused VPN with numbered accounts and no email required. Accepts cash, card and Bitcoin.",
    tags: ["VPN", "Privacy", "Paid"],
  },
  {
    id: "ivpn",
    name: "IVPN",
    url: "https://www.ivpn.net",
    category: "privacy",
    description:
      "Independent privacy VPN with a no-logs policy, multi-hop and port forwarding options, and privacy-first account handling.",
    tags: ["VPN", "Privacy", "Paid"],
  },
  {
    id: "btcpay-server",
    name: "BTCPay Server",
    url: "https://btcpayserver.org",
    category: "privacy",
    description:
      "Open-source, self-hosted payment processor that accepts on-chain and Lightning payments into your own wallet, with point-of-sale and invoice tools.",
    tags: ["Payments", "Self-hosted", "Open source"],
  },
  {
    id: "opentimestamps",
    name: "OpenTimestamps",
    url: "https://opentimestamps.org",
    category: "privacy",
    description:
      "Free protocol and web tool to timestamp a file's hash on Bitcoin, proving it existed at a certain time without paying a miner fee.",
    tags: ["Tool", "Timestamps", "Open source"],
  },
  {
    id: "walletscrutiny",
    name: "WalletScrutiny",
    url: "https://walletscrutiny.com",
    category: "privacy",
    description:
      "Independent research that checks whether wallet apps match their published source code and verifies reproducibility and privacy claims.",
    tags: ["Security", "Research", "Wallets"],
  },

  // ── Developers & standards ────────────────────────────────────────────────
  {
    id: "bitcoin-bips",
    name: "bitcoin/bips",
    url: "https://github.com/bitcoin/bips",
    category: "developers",
    description:
      "The canonical repository of Bitcoin Improvement Proposals: every BIP text, header and rationale, from P2SH to Silent Payments.",
    tags: ["Specifications", "Reference", "Open source"],
  },
  {
    id: "bitcoin-dev-kit",
    name: "Bitcoin Dev Kit (BDK)",
    url: "https://bitcoindevkit.org",
    category: "developers",
    description:
      "Rust library and language bindings for building descriptor-based wallets with coin selection, PSBT handling and chain sources.",
    tags: ["Library", "Rust", "Wallets"],
  },
  {
    id: "rust-bitcoin",
    name: "rust-bitcoin",
    url: "https://github.com/rust-bitcoin/rust-bitcoin",
    category: "developers",
    description:
      "Rust crates for Bitcoin primitives: transactions, scripts, addresses, consensus encoding and PSBTs, used across the ecosystem.",
    tags: ["Library", "Rust", "Open source"],
  },
  {
    id: "bitcoinjs",
    name: "BitcoinJS",
    url: "https://bitcoinjs.org",
    category: "developers",
    description:
      "JavaScript library and documentation for creating transactions, scripts and wallets in Node.js and the browser.",
    tags: ["Library", "JavaScript", "Open source"],
  },
  {
    id: "libsecp256k1",
    name: "libsecp256k1",
    url: "https://github.com/bitcoin-core/secp256k1",
    category: "developers",
    description:
      "The optimised C library for secp256k1 elliptic-curve operations behind Bitcoin Core's signature verification and signing.",
    tags: ["Library", "C", "Cryptography"],
  },
  {
    id: "miniscript",
    name: "Miniscript",
    url: "https://bitcoin.sipa.be/miniscript/",
    category: "developers",
    description:
      "Reference site by Pieter Wuille explaining Miniscript and its policy language for spending conditions that wallets can analyse.",
    tags: ["Miniscript", "Reference", "Script"],
  },
  {
    id: "silent-payments",
    name: "Silent Payments",
    url: "https://silentpayments.xyz",
    category: "developers",
    description:
      "Resources, specification and tooling for BIP 352 silent payments: reusable static addresses that keep payments unlinkable.",
    tags: ["Silent Payments", "BIP 352", "Privacy"],
  },
  {
    id: "bitcoin-dev-mailing-list",
    name: "Bitcoin Development mailing list",
    url: "https://groups.google.com/g/bitcoindev",
    category: "developers",
    description:
      "The bitcoin-dev mailing list, now hosted on Google Groups, where BIPs and protocol changes are proposed and reviewed.",
    tags: ["Mailing list", "Development", "Research"],
  },

  // ── Mining & energy ───────────────────────────────────────────────────────
  {
    id: "hashrate-index",
    name: "Hashrate Index",
    url: "https://hashrateindex.com",
    category: "mining",
    description:
      "Bitcoin mining data and analysis: hashprice, difficulty, ASIC efficiency, firmware and hosting economics.",
    tags: ["Mining", "Data", "Research"],
  },
  {
    id: "braiins-insights",
    name: "Braiins Insights",
    url: "https://insights.braiins.com",
    category: "mining",
    description:
      "Charts of network hashrate, difficulty, miner revenue and transaction fees, with breakdowns useful for miners and observers.",
    tags: ["Mining", "Charts", "Stats"],
  },
  {
    id: "cambridge-cbeci",
    name: "Cambridge CBECI",
    url: "https://ccaf.io/cbnsi/cbeci",
    category: "mining",
    description:
      "The Cambridge Centre for Alternative Finance's Bitcoin electricity consumption index, with estimates and an open methodology.",
    tags: ["Energy", "Research", "Data"],
  },

  // ── Data & market ─────────────────────────────────────────────────────────
  {
    id: "clark-moody-dashboard",
    name: "Clark Moody Bitcoin Dashboard",
    url: "https://bitcoin.clarkmoody.com/dashboard/",
    category: "data",
    description:
      "Single-page live dashboard with block height, fees, mempool, supply, market price and mining statistics.",
    tags: ["Dashboard", "Stats", "Fees"],
  },
  {
    id: "coin-metrics",
    name: "Coin Metrics",
    url: "https://coinmetrics.io",
    category: "data",
    description:
      "Network data, market metrics and free charts and API for Bitcoin, with transparent methodology and downloadable data.",
    tags: ["Data", "API", "Research"],
  },
  {
    id: "coingecko",
    name: "CoinGecko",
    url: "https://www.coingecko.com",
    category: "data",
    description:
      "Price, volume and market-cap data for bitcoin across exchanges, plus historical charts and a public API.",
    tags: ["Market", "Prices", "API"],
  },
  {
    id: "glassnode",
    name: "Glassnode",
    url: "https://glassnode.com",
    category: "data",
    description:
      "On-chain analytics and market dashboards: supply, holder cohorts, exchange flows and cycle indicators, with a free tier.",
    tags: ["On-chain", "Analytics", "Paid tiers"],
  },
  {
    id: "bitcoin-treasuries",
    name: "Bitcoin Treasuries",
    url: "https://bitcointreasuries.net",
    category: "data",
    description:
      "Tracker of public companies, ETFs, private firms and governments holding bitcoin, with holdings history and cost basis.",
    tags: ["Adoption", "Data", "Institutions"],
  },
  {
    id: "timechain-calendar",
    name: "Timechain Calendar",
    url: "https://timechaincalendar.com",
    category: "data",
    description:
      "A block-by-block calendar that links each block to its date, halving epoch and notable events, for putting history in order.",
    tags: ["Calendar", "History", "Stats"],
  },

  // ── Community & news ──────────────────────────────────────────────────────
  {
    id: "bitcointalk",
    name: "BitcoinTalk",
    url: "https://bitcointalk.org",
    category: "community",
    description:
      "The original Bitcoin forum, still active and home to Satoshi's posts, technical threads and long-running project announcements.",
    tags: ["Forum", "History", "Community"],
  },
  {
    id: "stacker-news",
    name: "Stacker News",
    url: "https://stacker.news",
    category: "community",
    description:
      "Bitcoin-focused link-sharing and discussion site where posts and comments can earn sats; good for daily news and debates.",
    tags: ["Community", "News", "Sats"],
  },
  {
    id: "bitcoin-magazine",
    name: "Bitcoin Magazine",
    url: "https://bitcoinmagazine.com",
    category: "community",
    description:
      "Bitcoin-only news site and magazine running since 2012, with news, interviews, opinion and culture coverage.",
    tags: ["News", "Magazine"],
  },
  {
    id: "r-bitcoin",
    name: "r/Bitcoin",
    url: "https://www.reddit.com/r/Bitcoin/",
    category: "community",
    description:
      "The largest Bitcoin community on Reddit: news, questions, memes and debate, with heavy moderation.",
    tags: ["Community", "News", "Forum"],
  },
];

export const BOOKMARKS_BY_ID = new Map(BOOKMARKS.map((bookmark) => [bookmark.id, bookmark]));

export const BOOKMARK_HOSTS = [
  ...new Set(
    BOOKMARKS.map((bookmark) => {
      try {
        return new URL(bookmark.url).hostname.replace(/^www\./, "");
      } catch {
        return "";
      }
    }).filter(Boolean),
  ),
];
