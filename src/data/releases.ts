export type EraId = "satoshi" | "qt" | "core" | "modern";

export type Source = { label: string; url: string };

export type BipRef = {
  number: number;
  /** Short context shown next to the link to the BIP. */
  note?: string;
};

export type Removal = {
  what: string;
  /** What happened to it, with the release (and the date, if not the one of this entry). */
  fate: string;
  /** Release of the archive in which this was introduced, when it is one of the ones with an entry. */
  origin?: string;
};

export type Release = {
  id: string;
  version: string;
  date: string;
  product: string;
  era: EraId;
  incident?: boolean;
  kicker: string;
  summary: string;
  highlights: string[];
  people?: string;
  /** Ids of `PEOPLE` to link the names in the `people` field to the index. */
  peopleIds?: string[];
  quote?: { text: string; by: string };
  /** Official page of the release (or the announcement, in the case of 0.1.0). */
  link: string;
  sources: Source[];
  /** BIPs implemented in this release, according to the project's doc/bips.md. */
  bips: BipRef[];
  /** Note shown when the list of BIPs needs context. */
  bipsNote?: string;
  /** Things that were removed in this release (or ceased to exist by default). */
  removed?: Removal[];
};

const gh = (version: string) => `https://github.com/bitcoin/bitcoin/releases/tag/v${version}`;
const notes = (version: string) =>
  `https://github.com/bitcoin/bitcoin/blob/v${version}/doc/release-notes.md`;
const bipsDoc = (version: string) =>
  `https://github.com/bitcoin/bitcoin/blob/v${version}/doc/bips.md`;
const bitcoinOrg = (version: string) => `https://bitcoin.org/en/release/v${version}`;
const coreOrg = (version: string) => `https://bitcoincore.org/en/releases/${version}/`;

export const ERAS: { id: EraId | "all"; label: string; years: string; chapter: string }[] = [
  {
    id: "all",
    label: "All",
    years: "2009–2026",
    chapter: "",
  },
  {
    id: "satoshi",
    label: "Satoshi",
    years: "2009–2010",
    chapter: "Satoshi still writes the code. The client is Windows, then Linux, then Mac.",
  },
  {
    id: "qt",
    label: "Bitcoin-Qt",
    years: "2011–2013",
    chapter:
      "Satoshi has already left the forum. The interface moves to Qt and so does the database.",
  },
  {
    id: "core",
    label: "Bitcoin Core",
    years: "2014–2021",
    chapter: "The program takes the name it still uses. SegWit and Taproot are born here.",
  },
  {
    id: "modern",
    label: "Era 22+",
    years: "2021–2026",
    chapter: "Numbering loses the zero. Encrypted transport, new wallets, new policy.",
  },
];

export const BRANCHES: {
  version: string;
  date: string;
  state: "current" | "maintained" | "ended";
  note: string;
}[] = [
  {
    version: "32.1",
    date: "2026-10-28",
    state: "current",
    note: "First release of the 32 series. The 32.0 tag was never released.",
  },
  {
    version: "31.3",
    date: "2026-11-17",
    state: "maintained",
    note: "Maintenance of the series opened on April 19, 2026.",
  },
  {
    version: "30.5",
    date: "2026-11-17",
    state: "maintained",
    note: "Maintenance of the series opened on October 10, 2025.",
  },
  {
    version: "29.5",
    date: "2026-10-28",
    state: "ended",
    note: "Security support ended on October 27, 2026.",
  },
];

export const RELEASES: Release[] = [
  {
    id: "0.1.0",
    version: "0.1.0",
    date: "2009-01-09",
    product: "Bitcoin",
    era: "satoshi",
    kicker: "First public client",
    summary:
      "Announced on January 8, 2009 on the Cryptography Mailing List. The next day the binary is released, Windows only: wallet, CPU mining, and the peer-to-peer network, in a program of about twenty thousand lines of C++. The first block had already been mined on January 3, with the Times headline inside the coinbase.",
    highlights: [
      "Windows only. Anyone who wanted to take part had to compile it or run bitcoin.exe.",
      "The 1 MB limit does not exist yet. A block only had to fit in 32 MB.",
      "On January 11, Hal Finney writes “Running bitcoin”. On January 12 he receives 10 BTC from Satoshi — the first transfer.",
      "Opcodes now disabled, such as OP_CAT, still work.",
    ],
    people: "Satoshi Nakamoto",
    peopleIds: ["satoshi-nakamoto"],
    quote: {
      text: "Announcing the first release of Bitcoin, a new electronic cash system that uses a peer-to-peer network to prevent double-spending. It's completely decentralized with no server or central authority.",
      by: "Satoshi Nakamoto, Jan 8, 2009",
    },
    link: "https://www.metzdowd.com/pipermail/cryptography/2009-January/014994.html",
    sources: [
      {
        label: "Announcement — “Bitcoin v0.1 released” (Cryptography Mailing List)",
        url: "https://www.metzdowd.com/pipermail/cryptography/2009-January/014994.html",
      },
      {
        label: "0.1.0 source code archive (Satoshi Nakamoto Institute)",
        url: "https://satoshi.nakamotoinstitute.org/code/",
      },
    ],
    bips: [],
    bipsNote:
      "The BIP process did not exist yet; it only begins in 2011. This release predates it.",
  },
  {
    id: "0.2.0",
    version: "0.2.0",
    date: "2009-12-16",
    product: "Bitcoin",
    era: "satoshi",
    kicker: "Linux and more than one core",
    summary:
      "Almost a year later, the second release stops being a Windows-only program. Linux comes in, mining starts using several processor cores, and initial support for a Tor proxy appears.",
    highlights: [
      "First release with Linux, with work by Martti Malmi (sirius-m).",
      "Parallel mining on more than one core.",
      "Initial support for connecting through the Tor network.",
    ],
    people: "Satoshi Nakamoto and Martti Malmi",
    peopleIds: ["satoshi-nakamoto", "martti-malmi"],
    link: gh("0.2.0"),
    sources: [
      { label: "Release page on GitHub", url: gh("0.2.0") },
      { label: "Bitcoin Wiki — History", url: "https://en.bitcoin.it/wiki/History" },
    ],
    bips: [],
    bipsNote: "No BIPs: the process only begins in 2011.",
  },
  {
    id: "0.3.0",
    version: "0.3.0",
    date: "2010-07-06",
    product: "Bitcoin",
    era: "satoshi",
    kicker: "Mac, daemon and RPC",
    summary:
      "The client reaches Mac OS X and gains a daemon mode with a JSON-RPC interface — the beginning of the automation that exchanges and services will use. For the first time there are interface translations, into German, Dutch and Italian.",
    highlights: [
      "Mac OS X version, by Laszlo Hanyecz.",
      "Daemon mode and JSON-RPC API.",
      "The network stops being a one-person experiment running the program.",
    ],
    people: "Satoshi Nakamoto; Mac by Laszlo Hanyecz",
    peopleIds: ["satoshi-nakamoto", "laszlo-hanyecz"],
    link: gh("0.3.0"),
    sources: [
      { label: "Release page on GitHub", url: gh("0.3.0") },
      { label: "Bitcoin Wiki — History", url: "https://en.bitcoin.it/wiki/History" },
    ],
    bips: [],
    bipsNote: "No BIPs: the process only begins in 2011.",
  },
  {
    id: "0.3.2",
    version: "0.3.2",
    date: "2010-07-17",
    product: "Bitcoin",
    era: "satoshi",
    kicker: "Checkpoints and the 1 MB cap",
    summary:
      "Satoshi records checkpoints: a block height gets tied to a hash, to reduce the chance of a deep reorganization months later. Days earlier, on July 15, the code had gained the 1 MB per block constant — the number that will dominate the scaling debate for years.",
    highlights: [
      "Checkpoints tie a block height to a specific hash.",
      "The 1 MB limit enters the code on July 15, 2010, around 0.3.1.",
      "It is not yet a “block size” debated in public. It is a safeguard.",
    ],
    people: "Satoshi Nakamoto",
    peopleIds: ["satoshi-nakamoto"],
    quote: {
      text: "Once the software has settled what the widely accepted block chain is, there's no point in leaving open the unwanted non-zero possibility of revision months later.",
      by: "Satoshi Nakamoto, July 2010",
    },
    link: gh("0.3.2"),
    sources: [
      { label: "Release page on GitHub", url: gh("0.3.2") },
      { label: "Bitcoin Wiki — History", url: "https://en.bitcoin.it/wiki/History" },
    ],
    bips: [],
    bipsNote: "No BIPs: the process only begins in 2011.",
  },
  {
    id: "0.3.10",
    version: "0.3.10",
    date: "2010-08-15",
    product: "Bitcoin",
    era: "satoshi",
    incident: true,
    kicker: "The block 74638 overflow",
    summary:
      "A transaction in block 74638 creates an absurd amount, on the order of 184 × 10⁹ BTC — far above the 21 million that will ever exist. The old code rejected negative values, but not this overflow. Satoshi asks not to trust anything after 17:05 UTC and publishes the patch the same day. The chain is reorganized and dangerous opcodes, among them OP_CAT, are disabled.",
    highlights: [
      "Warning: do not trust transactions after Aug 15, 2010, 17:05 UTC.",
      "Release 0.3.10 comes out the same day to expel the block from history.",
      "OP_CAT, OP_MUL and other opcodes can no longer be used.",
    ],
    people: "Satoshi Nakamoto",
    peopleIds: ["satoshi-nakamoto"],
    link: gh("0.3.10"),
    sources: [
      { label: "Release page on GitHub", url: gh("0.3.10") },
      {
        label: "Bitcoin Wiki — Value overflow incident",
        url: "https://en.bitcoin.it/wiki/Value_overflow_incident",
      },
      { label: "Block 74638 on Blockstream", url: "https://blockstream.info/block-height/74638" },
    ],
    bips: [],
    bipsNote:
      "No BIP: the response to the overflow was an emergency patch the same day, not an improvement proposal.",
  },
  {
    id: "0.3.19",
    version: "0.3.19",
    date: "2010-12-12",
    product: "Bitcoin",
    era: "satoshi",
    kicker: "The last public post",
    summary:
      "Limits against denial of service and the end of “safe mode”. The forum announcement is the last public post from Satoshi's account. Months later, in a private message, he says he has moved on to other things. The client continues; the author disappears.",
    highlights: [
      "New anti-DoS limits on the network.",
      "Removes safe mode, which stopped the client when faced with serious alerts.",
      "Satoshi's last public appearance on BitcoinTalk, on December 12, 2010.",
    ],
    people: "Satoshi Nakamoto",
    peopleIds: ["satoshi-nakamoto"],
    link: gh("0.3.19"),
    sources: [
      { label: "Release page on GitHub", url: gh("0.3.19") },
      { label: "Bitcoin Wiki — History", url: "https://en.bitcoin.it/wiki/History" },
    ],
    bips: [],
    bipsNote: "No BIPs: the process only begins in 2011.",
  },
  {
    id: "0.4.0",
    version: "0.4.0",
    date: "2011-09-23",
    product: "Bitcoin",
    era: "qt",
    kicker: "The wallet gets a passphrase",
    summary:
      "First major release already without Satoshi on the forum. The headline is wallet encryption: keys can now be protected by a passphrase. Gavin Andresen leads development.",
    highlights: [
      "Wallet encryption with a passphrase.",
      "The project no longer depends on a single person to publish the binary.",
      "It still uses the old interface, before Qt becomes the face of the program.",
    ],
    people: "Gavin Andresen, as lead developer",
    peopleIds: ["gavin-andresen"],
    link: gh("0.4.0"),
    sources: [
      { label: "Release page on GitHub", url: gh("0.4.0") },
      { label: "Announcement on bitcoin.org", url: bitcoinOrg("0.4.0") },
    ],
    bips: [],
    bipsNote: "No BIPs: the first implemented BIPs only arrive in 0.6.0.",
  },
  {
    id: "0.5.0",
    version: "0.5.0",
    date: "2011-11-21",
    product: "Bitcoin-Qt",
    era: "qt",
    kicker: "The Qt interface is born",
    summary:
      "Bitcoin-Qt appears, a graphical front end built with the Qt toolkit, alongside the wxWidgets interface. It is the design the program will use for more than a decade.",
    highlights: [
      "New Bitcoin-Qt interface, not yet the only one.",
      "The wxWidgets interface remains, but its days are numbered.",
      "The name of the graphical binary becomes bitcoin-qt.",
    ],
    people: "Team around Gavin Andresen",
    peopleIds: ["gavin-andresen"],
    link: gh("0.5.0"),
    sources: [
      { label: "Release page on GitHub", url: gh("0.5.0") },
      { label: "Announcement on bitcoin.org", url: bitcoinOrg("0.5.0") },
    ],
    bips: [],
    bipsNote: "No BIPs: the proposals that 0.5.0 anticipates only enter in 0.6.0.",
  },
  {
    id: "0.6.0",
    version: "0.6.0",
    date: "2012-03-30",
    product: "Bitcoin-Qt",
    era: "qt",
    kicker: "Qt becomes the face of the program",
    summary:
      "Qt becomes the main interface and wxWidgets is left behind. Two days later, on April 1, 2012, P2SH (BIP16) activates on the network: addresses starting with 3, and the possibility of richer spending rules without changing what the whole network has to understand.",
    highlights: [
      "Bitcoin-Qt is the default interface.",
      "The 0.6 line is the one that takes P2SH through to activation, on April 1, 2012.",
      "P2SH addresses become part of normal use.",
    ],
    link: gh("0.6.0"),
    sources: [
      { label: "Release page on GitHub", url: gh("0.6.0") },
      { label: "Announcement on bitcoin.org", url: bitcoinOrg("0.6.0") },
    ],
    bips: [
      { number: 11, note: "Multisig payments as standard" },
      { number: 13, note: "P2SH address format, the ones starting with 3" },
      { number: 14, note: "User agent in the P2P protocol" },
      { number: 16, note: "P2SH rules; in force on the network on April 1, 2012, block 173805" },
      { number: 21, note: "bitcoin: URI scheme for payments" },
      { number: 30, note: "Duplicate txids prohibited; in force on March 15, 2012" },
      { number: 31, note: "“pong” message; entered in patch 0.6.1" },
    ],
    bipsNote:
      "The project's doc/bips.md has only existed since 0.11.0; for these old releases, the list comes from the release notes and the current document.",
  },
  {
    id: "0.7.0",
    version: "0.7.0",
    date: "2012-09-17",
    product: "Bitcoin-Qt",
    era: "qt",
    kicker: "Raw transactions",
    summary:
      "The client stops being just a wallet program. The raw transaction API — create, sign and send — lets external services build payments without handing the key to the node. Pools get getblocktemplate (BIP 22), which eventually replaces the old getwork.",
    highlights: [
      "Raw transaction RPCs: createrawtransaction, signrawtransaction, sendrawtransaction.",
      "getblocktemplate (BIP 22), the path to pool mining; getwork only leaves in 0.10.0.",
      "Program startup becomes clearly faster.",
    ],
    link: gh("0.7.0"),
    sources: [
      { label: "Release page on GitHub", url: gh("0.7.0") },
      { label: "Announcement on bitcoin.org", url: bitcoinOrg("0.7.0") },
    ],
    bips: [
      { number: 22, note: "getblocktemplate: fundamentals" },
      {
        number: 34,
        note: "Block height in the coinbase; v2 blocks from block 224413 and v1 rejected from 227931 (March 25, 2013)",
      },
      { number: 35, note: "“mempool” message in the P2P protocol" },
    ],
  },
  {
    id: "0.8.0",
    version: "0.8.0",
    date: "2013-02-19",
    product: "Bitcoin-Qt",
    era: "qt",
    kicker: "LevelDB in place of Berkeley DB",
    summary:
      "The block index moves from Berkeley DB to LevelDB. Syncing the chain, which had become painful, becomes viable again. The change looks like it is only about performance. A month later it shows it was also a consensus change.",
    highlights: [
      "LevelDB replaces Berkeley DB in the chain index.",
      "The initial download stops being the obstacle it was.",
      "0.7 and 0.8 nodes still coexist — until the block that separates them.",
    ],
    link: gh("0.8.0"),
    sources: [
      { label: "Release page on GitHub", url: gh("0.8.0") },
      { label: "Announcement on bitcoin.org", url: bitcoinOrg("0.8.0") },
    ],
    bips: [{ number: 37, note: "Bloom filters for light clients (SPV)" }],
  },
  {
    id: "0.8.1",
    version: "0.8.1",
    date: "2013-03-18",
    product: "Bitcoin-Qt",
    era: "qt",
    incident: true,
    kicker: "The March fork",
    summary:
      "On March 11, 2013, a block valid for 0.8's LevelDB exceeds Berkeley DB's lock limit and is rejected by 0.7 nodes. The network splits into two chains. Pools are asked to temporarily return to 0.7. 0.8.1, a week later, restores the old limit so the chains converge. The cap only rises again once 0.8 is already the majority.",
    highlights: [
      "It was not an inflation bug: it was an incompatibility between two databases.",
      "0.8.1 sacrifices performance to restore a single history.",
      "The lesson remains: an implementation detail can be, in practice, a consensus rule.",
    ],
    link: gh("0.8.1"),
    sources: [
      { label: "Release page on GitHub", url: gh("0.8.1") },
      { label: "Announcement on bitcoin.org", url: bitcoinOrg("0.8.1") },
      {
        label: "bitcoin.org — 11/12 March 2013 Chain Fork Information",
        url: "https://bitcoin.org/en/alert/2013-03-11-chain-fork",
      },
    ],
    bips: [],
    bipsNote:
      "Consensus release: restores the Berkeley DB lock limit on the main chains, with no new BIPs.",
  },
  {
    id: "0.9.0",
    version: "0.9.0",
    date: "2014-03-19",
    product: "Bitcoin Core",
    era: "core",
    kicker: "The program is now called Bitcoin Core",
    summary:
      "From here on the reference client is called Bitcoin Core, to distinguish it from other programs that also speak the protocol. OP_RETURN with 40 bytes comes in, a standardized place to record a commitment without pretending it is a payment. The BIP70 payment protocol also arrives, and recommended fees drop tenfold.",
    highlights: [
      "New name: Bitcoin Core.",
      "OP_RETURN, then limited to 40 bytes.",
      "BIP70 payment protocol and building the program with autotools.",
      "Wladimir van der Laan increasingly takes over maintenance.",
    ],
    people: "Gavin Andresen and Wladimir van der Laan",
    peopleIds: ["gavin-andresen", "wladimir-van-der-laan"],
    link: gh("0.9.0"),
    sources: [
      { label: "Release page on GitHub", url: gh("0.9.0") },
      { label: "0.9.0 release notes", url: notes("0.9.0") },
      { label: "Announcement on bitcoin.org", url: bitcoinOrg("0.9.0") },
    ],
    bips: [{ number: 61 }, { number: 70 }, { number: 71 }, { number: 72 }],
  },
  {
    id: "0.9.1",
    version: "0.9.1",
    date: "2014-04-08",
    product: "Bitcoin Core",
    era: "core",
    incident: true,
    kicker: "The day after Heartbleed",
    summary:
      "Heartbleed becomes public on April 7, 2014. The next day 0.9.1 comes out, with OpenSSL updated. The client still depends on that library to talk on the network. Removing OpenSSL from the signing path will be the work of the following releases.",
    highlights: [
      "Direct response to Heartbleed, disclosed the day before.",
      "Signature verification still goes through OpenSSL.",
      "The haste of this release later justifies libsecp256k1.",
    ],
    link: gh("0.9.1"),
    sources: [
      { label: "Release page on GitHub", url: gh("0.9.1") },
      { label: "0.9.1 release notes", url: notes("0.9.1") },
      { label: "Announcement on bitcoin.org", url: bitcoinOrg("0.9.1") },
    ],
    bips: [],
    bipsNote: "Urgent release for Heartbleed: updates OpenSSL, with no new BIPs.",
  },
  {
    id: "0.10.0",
    version: "0.10.0",
    date: "2015-02-16",
    product: "Bitcoin Core",
    era: "core",
    kicker: "Headers first",
    summary:
      "Synchronization starts downloading block headers before whole blocks. The node sees the tip of the chain much earlier and can no longer be pushed onto a long, fake branch as easily. libsecp256k1, written specifically for Bitcoin signatures, begins entering the program.",
    highlights: [
      "Headers-first synchronization.",
      "Fee estimation more useful to senders.",
      "First steps of libsecp256k1 alongside OpenSSL.",
      "Debut of the libbitcoinconsensus library, for external programs to validate with Core's rules.",
    ],
    peopleIds: ["pieter-wuille", "luke-dashjr"],
    link: gh("0.10.0"),
    sources: [
      { label: "Release page on GitHub", url: gh("0.10.0") },
      { label: "0.10.0 release notes", url: notes("0.10.0") },
      { label: "Announcement on bitcoin.org", url: bitcoinOrg("0.10.0") },
    ],
    bips: [
      {
        number: 23,
        note: "Extensions to getblocktemplate (longpolling and block proposals); entered already in 0.10.0rc1",
      },
      {
        number: 66,
        note: "Strict DER signatures; in force on the network on July 4, 2015, block 363725",
      },
    ],
    removed: [
      {
        what: "getwork",
        fate: "Removed in 0.10.0. The mining RPC of the CPU/GPU era gave way to getblocktemplate (BIP 22/23), which 0.7.0 already brought.",
      },
      {
        what: "-maxorphanblocks",
        fate: "Removed in 0.10.0. Option that limited orphan blocks and no longer did anything.",
      },
    ],
  },
  {
    id: "0.11.0",
    version: "0.11.0",
    date: "2015-07-12",
    product: "Bitcoin Core",
    era: "core",
    kicker: "A node that does not keep everything",
    summary:
      "Pruning makes it possible to delete old blocks after they are verified and run a full node with a few gigabytes, instead of the whole chain. libsecp256k1 becomes the default path for verifying signatures.",
    highlights: [
      "Pruning: the node verifies everything and can throw away already validated history.",
      "libsecp256k1 by default for verification.",
      "Running a node at home no longer requires an enormous disk.",
      "Debut of doc/bips.md in the repository.",
    ],
    link: gh("0.11.0"),
    sources: [
      { label: "Release page on GitHub", url: gh("0.11.0") },
      { label: "0.11.0 release notes", url: notes("0.11.0") },
      { label: "doc/bips.md of this release", url: bipsDoc("0.11.0") },
      { label: "Announcement on bitcoin.org", url: bitcoinOrg("0.11.0") },
    ],
    bips: [],
    bipsNote:
      "doc/bips.md appears for the first time in this release. BIP 65, which enters in 0.12.0, is backported to 0.11.2 and 0.10.4.",
  },
  {
    id: "0.12.0",
    version: "0.12.0",
    date: "2016-02-23",
    product: "Bitcoin Core",
    era: "core",
    kicker: "Seven times faster at verifying",
    summary:
      "Signature verification leaves OpenSSL and becomes about seven times faster. Optional replace-by-fee (BIP125) comes in: an unconfirmed transaction can be replaced by another that pays a higher fee, if it was marked for that. The 0.12 line brings CLTV (BIP 65) and BIP 111; patch 0.12.1 adds BIP 9 and CSV (BIP 68, 112 and 113).",
    highlights: [
      "Signature consensus only with libsecp256k1.",
      "Opt-in RBF, BIP 125.",
      "Memory limits for the mempool, which had grown without a clear cap.",
      "BIP 65 (OP_CHECKLOCKTIMEVERIFY), BIP 111 (NODE_BLOOM) and BIP 130 in the protocol.",
    ],
    peopleIds: ["peter-todd"],
    link: gh("0.12.0"),
    sources: [
      { label: "Release page on GitHub", url: gh("0.12.0") },
      { label: "0.12.0 release notes", url: notes("0.12.0") },
      { label: "doc/bips.md of this release", url: bipsDoc("0.12.0") },
      { label: "Announcement on bitcoin.org", url: bitcoinOrg("0.12.0") },
    ],
    bips: [
      { number: 65, note: "CLTV; in force on the network on December 14, 2015, block 388381" },
      { number: 111, note: "NODE_BLOOM; signaled here, required of all peers from 0.13.0" },
      { number: 125, note: "Opt-in full replace-by-fee" },
      { number: 130, note: "“sendheaders” message" },
    ],
    bipsNote:
      "BIP 9 (version bits) and CSV (BIP 68, 112 and 113) were implemented in patch 0.12.1, already within the 0.12 line — that patch has no entry of its own here.",
  },
  {
    id: "0.13.0",
    version: "0.13.0",
    date: "2016-08-23",
    product: "Bitcoin Core",
    era: "core",
    kicker: "Compact blocks, HD wallets and the SegWit code",
    summary:
      "Compact blocks (BIP152) make nodes exchange almost only what is missing from a block, instead of the whole block — a big cut in bandwidth. New wallets become hierarchical (BIP32): one seed reconstructs all addresses. And the SegWit code arrives (BIP141): it separates the witness from the signature from the old transaction identifier, fixes malleability, and counts block weight differently. It is not active yet — the rules for mainnet are only defined in 0.13.1.",
    highlights: [
      "Compact blocks, BIP 152.",
      "HD wallets by default for new wallets (BIP 32), with -usehd=0 to turn it off.",
      "First SegWit code (BIP 141, 143, 144, 145), still without activation rules for mainnet.",
      "Better fee estimation, in a year when the transaction queue tightens.",
    ],
    peopleIds: ["wladimir-van-der-laan", "pieter-wuille"],
    link: gh("0.13.0"),
    sources: [
      { label: "Release page on GitHub", url: gh("0.13.0") },
      { label: "0.13.0 release notes", url: notes("0.13.0") },
      { label: "doc/bips.md of this release", url: bipsDoc("0.13.0") },
      { label: "Announcement on bitcoin.org", url: bitcoinOrg("0.13.0") },
    ],
    bips: [
      { number: 32, note: "Hierarchical deterministic (HD) wallets" },
      { number: 133, note: "“feefilter” message" },
      {
        number: 141,
        note: "SegWit consensus; rules for mainnet defined in 0.13.1; active on August 24, 2017",
      },
      {
        number: 143,
        note: "SegWit v0 signature verification; rules for mainnet defined in 0.13.1",
      },
      { number: 144, note: "SegWit peer services" },
      { number: 145, note: "Updates to getblocktemplate for SegWit" },
      { number: 152, note: "Compact block relay" },
    ],
    bipsNote:
      "The doc/bips.md of this release does not yet list SegWit; the current document assigns 141, 143, 144 and 145 to 0.13.0 and the rules for mainnet to 0.13.1. BIP 35 becomes restricted to NODE_BLOOM peers (BIP 111).",
    removed: [
      {
        what: "setgenerate and getgenerate",
        fate: "Removed in 0.13.0. Mining through the wallet is now done with the new RPC generatetoaddress.",
      },
      {
        what: "P2P alert system",
        fate: "Removed in 0.13.0. “alert” messages signed by the team, which could warn or stop old clients; it had already been disabled in 0.12.1.",
      },
    ],
  },
  {
    id: "0.13.1",
    version: "0.13.1",
    date: "2016-10-27",
    product: "Bitcoin Core",
    era: "core",
    kicker: "The SegWit parameters for mainnet",
    summary:
      "The SegWit code (BIP 141) had already entered in 0.13.0, still without defined rules for mainnet. 0.13.1 adds the deployment parameters — start height, end height and signaling threshold — and BIP 147 (NULLDUMMY), which closes a malleability of the empty element in the signature stack. Activation on the network still waits: it only comes on August 24, 2017, and to get there it will need BIP 9 and, in the end, BIP 148 and BIP 91.",
    highlights: [
      "SegWit rules defined for mainnet (BIP 141, 143, 144 and 145).",
      "BIP 147: NULLDUMMY, the empty element in the signature stack becomes mandatory.",
      "The SegWit code was already in 0.13.0; here are the rules for the main network.",
      "Activation only comes on August 24, 2017.",
    ],
    link: gh("0.13.1"),
    sources: [
      { label: "Release page on GitHub", url: gh("0.13.1") },
      { label: "0.13.1 release notes", url: notes("0.13.1") },
      { label: "doc/bips.md of this release", url: bipsDoc("0.13.1") },
      { label: "Announcement on bitcoin.org", url: bitcoinOrg("0.13.1") },
    ],
    bips: [
      { number: 147, note: "NULLDUMMY; in force on the network on August 24, 2017, with SegWit" },
    ],
    bipsNote:
      "The doc/bips.md of this release now lists 141, 143, 144 and 145 as defined for mainnet. 147 is the only new proposal.",
    removed: [
      {
        what: "createwitnessaddress",
        fate: "Removed in 0.13.1, barely after it had come out in 0.13.0. It created the P2SH address of a witness program; only addwitnessaddress remained.",
        origin: "0.13.0",
      },
    ],
  },
  {
    id: "0.14.0",
    version: "0.14.0",
    date: "2017-03-08",
    product: "Bitcoin Core",
    era: "core",
    kicker: "The bridge to activation",
    summary:
      "An engineering release, between the SegWit code and the day the network turns it on. The initial download gets faster, pruning can be done by hand, and fee estimation is revised in a year of full blocks. BIP 90 simplifies the activation of the old BIPs (34, 65 and 66) into simple height checks.",
    highlights: [
      "Faster initial download, with parallel signature validation.",
      "Manual pruning, for those who want to control the disk.",
      "Fee estimates revised before SegWit activation.",
      "BIP 90: BIPs 34, 65 and 66 become “buried” at fixed block heights.",
    ],
    link: gh("0.14.0"),
    sources: [
      { label: "Release page on GitHub", url: gh("0.14.0") },
      { label: "0.14.0 release notes", url: notes("0.14.0") },
      { label: "doc/bips.md of this release", url: bipsDoc("0.14.0") },
      { label: "Announcement on bitcoin.org", url: bitcoinOrg("0.14.0") },
    ],
    bips: [{ number: 90, note: "Activation of BIPs 34, 65 and 66 by block height" }],
  },
  {
    id: "0.15.0",
    version: "0.15.0",
    date: "2017-09-14",
    product: "Bitcoin Core",
    era: "core",
    kicker: "SegWit is already active",
    summary:
      "Three weeks earlier, on August 24, 2017, SegWit had activated on the network. 0.15 ships with a new chainstate format, much faster to open, and with several wallets at the same time. The node that validates SegWit becomes the everyday client. Coin age priority leaves for good: those who pay a low fee no longer see “free” transactions passing ahead.",
    highlights: [
      "New format for the chain state database (re-downloading is recommended).",
      "More than one wallet loaded at the same time.",
      "SegWit has been a network rule since August 24, 2017.",
      "End of coin age priority: transactions pay a fee or stay out.",
    ],
    link: gh("0.15.0"),
    sources: [
      { label: "Release page on GitHub", url: gh("0.15.0") },
      { label: "0.15.0 release notes", url: notes("0.15.0") },
      { label: "doc/bips.md of this release", url: bipsDoc("0.15.0") },
      { label: "Announcement on bitcoin.org", url: bitcoinOrg("0.15.0") },
    ],
    bips: [],
    bipsNote:
      "No new BIPs: this release already ships with SegWit active (since block 481824, on August 24, 2017).",
    removed: [
      {
        what: "Coin age priority",
        fate: "Removed in 0.15.0. “Free” transactions with old coins cease to exist; -sendfreetransactions, -blockprioritysize and the estimatepriority and estimatesmartpriority RPCs are removed.",
      },
    ],
  },
  {
    id: "0.16.0",
    version: "0.16.0",
    date: "2018-02-26",
    product: "Bitcoin Core",
    era: "core",
    kicker: "The wallet finally speaks SegWit",
    summary:
      "Until now the node validated SegWit, but the bundled wallet barely used it. 0.16 sends and receives in bech32 (BIP 173), the native address starting with bc1, and by default creates SegWit addresses wrapped in P2SH. Replace-by-fee also appears in the interface, not only in RPC. Along the way, getinfo and the -usehd option are removed.",
    highlights: [
      "Wallet with SegWit: bech32 addresses (BIP 173) and p2sh-segwit by default.",
      "Bech32 is cheaper in weight and harder to copy wrong.",
      "RBF accessible from the graphical interface.",
      "BIP 159: pruned nodes start advertising NODE_NETWORK_LIMITED.",
    ],
    peopleIds: ["pieter-wuille"],
    link: gh("0.16.0"),
    sources: [
      { label: "Release page on GitHub", url: gh("0.16.0") },
      { label: "0.16.0 release notes", url: notes("0.16.0") },
      { label: "doc/bips.md of this release", url: bipsDoc("0.16.0") },
      { label: "Announcement on bitcoin.org", url: bitcoinOrg("0.16.0") },
    ],
    bips: [
      {
        number: 159,
        note: "NODE_NETWORK_LIMITED; only signaled here, nodes start connecting to those peers in 0.17.0",
      },
      { number: 173, note: "Bech32 addresses (bc1…); generated by default from 0.20.0" },
      { number: 176, note: "Bits Denomination, only in the Qt interface" },
    ],
    removed: [
      {
        what: "getinfo",
        fate: "Removed in 0.16.0. Replaced by getblockchaininfo, getnetworkinfo, getwalletinfo and company; bitcoin-cli gained -getinfo.",
      },
      {
        what: "-usehd",
        fate: "Removed in 0.16.0. There is no longer a choice between an HD and a legacy wallet: new ones are always HD.",
        origin: "0.13.0",
      },
    ],
  },
  {
    id: "0.17.0",
    version: "0.17.0",
    date: "2018-10-03",
    product: "Bitcoin Core",
    era: "core",
    kicker: "Wallets that come and go, PSBT and descriptors",
    summary:
      "The Partially Signed Bitcoin Transaction (BIP 174) gives a single format for a transaction to pass from one wallet to a device, or from a vault with several keys to another machine, without being ready to broadcast — it is the practical basis of hardware wallets with Core. At the same time, output script descriptors (BIP 380–385) describe wallets in a readable way. Wallets can be created, loaded and unloaded with the node running; labels replace accounts; and scantxoutset searches for coins from a descriptor without a loaded wallet.",
    highlights: [
      "PSBT (BIP 174): the half-signed transaction, also in the interface.",
      "Output script descriptors (BIP 380–385) and deterministic derivations.",
      "Dynamic wallets, without restarting the node; labels instead of accounts.",
      "scantxoutset RPC and low-R signatures (BIP 461).",
    ],
    link: gh("0.17.0"),
    sources: [
      { label: "Release page on GitHub", url: gh("0.17.0") },
      { label: "0.17.0 release notes", url: notes("0.17.0") },
      { label: "doc/bips.md of this release", url: bipsDoc("0.17.0") },
      { label: "Announcement on bitcoin.org", url: bitcoinOrg("0.17.0") },
    ],
    bips: [
      { number: 174, note: "PSBT: partially signed transactions" },
      { number: 380, note: "Output script descriptors: general operation" },
      { number: 381, note: "Non-SegWit descriptors" },
      { number: 382, note: "SegWit descriptors" },
      { number: 383, note: "Multisig descriptors" },
      { number: 384, note: "combo() descriptor" },
      { number: 385, note: "raw() and addr() descriptors" },
      { number: 461, note: "Deterministic ECDSA signatures with low-R (up to 70 bytes in DER)" },
    ],
    bipsNote:
      "BIP 159 starts being used to connect to pruned nodes that only keep the last blocks. BIP 61 becomes configurable with -enablebip61 (deprecated in 0.18.0).",
    removed: [
      {
        what: "-blockmaxsize",
        fate: "Removed in 0.17.0. Block limit in bytes for miners; replaced by -blockmaxweight, which counts weight with SegWit.",
      },
    ],
  },
  {
    id: "0.18.0",
    version: "0.18.0",
    date: "2019-05-02",
    product: "Bitcoin Core",
    era: "core",
    kicker: "New RPCs and the end of signrawtransaction",
    summary:
      "The release that became known for what it took away: signrawtransaction (split into signrawtransactionwithkey and signrawtransactionwithwallet), addwitnessaddress and the accounts API are gone for good. On the new side, utility RPCs arrive — getnodeaddresses, listwalletdir, getrpcinfo, deriveaddresses, getdescriptorinfo and the PSBT tools (joinpsbts, analyzepsbt, utxoupdatepsbt) — and the bitcoin-wallet command, to create and manage wallets without the node running. generate becomes deprecated, on the way to 0.19.0.",
    highlights: [
      "New RPCs: getnodeaddresses, listwalletdir, getrpcinfo, deriveaddresses, getdescriptorinfo.",
      "PSBT: joinpsbts, analyzepsbt, utxoupdatepsbt, finalizepsbt.",
      "bitcoin-wallet: create and manage wallets offline.",
      "Removed signrawtransaction, addwitnessaddress and the accounts API; generate becomes deprecated.",
      "BIP 61 (reject) becomes deprecated; BIP 70 can be disabled at compile time.",
    ],
    link: gh("0.18.0"),
    sources: [
      { label: "Release page on GitHub", url: gh("0.18.0") },
      { label: "0.18.0 release notes", url: notes("0.18.0") },
      { label: "doc/bips.md of this release", url: bipsDoc("0.18.0") },
      { label: "Announcement on bitcoin.org", url: bitcoinOrg("0.18.0") },
    ],
    bips: [],
    bipsNote:
      "No new BIPs: 0.18.0 is mostly cleanup. BIP 61 becomes deprecated (off by default in 0.19.0, removed in 0.20.0) and BIP 70 can now be disabled at compile time.",
    removed: [
      {
        what: "signrawtransaction",
        fate: "Removed in 0.18.0, after becoming deprecated in 0.17.0. Split into signrawtransactionwithkey and signrawtransactionwithwallet.",
        origin: "0.7.0",
      },
      {
        what: "addwitnessaddress",
        fate: "Removed in 0.18.0, after becoming deprecated in 0.16.0. It created a SegWit address wrapped in P2SH from an old address.",
        origin: "0.13.0",
      },
      {
        what: "Accounts API",
        fate: "Removed in 0.18.0, after being replaced by labels in 0.17.0. The account argument leaves getbalance, listtransactions and company.",
      },
    ],
  },
  {
    id: "0.19.0",
    version: "0.19.0.1",
    date: "2019-11-24",
    product: "Bitcoin Core",
    era: "core",
    kicker: "bech32 by default, Bloom off",
    summary:
      "The graphical wallet starts generating bech32 addresses by default. Bloom filters (BIP 37), which served light clients and also made abuse of the node's memory easier, are no longer on by default, and the Payment Protocol (BIP 70) is no longer compiled by default. The getbalances RPC replaces a handful of old calls, generate is removed and bumpfee loses totalFee. The published release is 0.19.0.1.",
    highlights: [
      "bech32 by default in the graphical interface (RPC only in 0.20.0).",
      "BIP 37 off by default; turn it on with -peerbloomfilters.",
      "BIP 70 out of the default build.",
      "getbalances RPC in place of several old balance calls.",
    ],
    link: gh("0.19.0.1"),
    sources: [
      { label: "Release page on GitHub", url: gh("0.19.0.1") },
      { label: "0.19.0.1 release notes", url: notes("0.19.0.1") },
      { label: "doc/bips.md of this release", url: bipsDoc("0.19.0.1") },
      { label: "Announcement on bitcoin.org", url: bitcoinOrg("0.19.0.1") },
    ],
    bips: [],
    bipsNote:
      "No new BIPs. BIP 37 is off by default (turn it on with -peerbloomfilters) and BIP 70 leaves the default build; the Payment Protocol is removed for good in 0.20.0.",
    removed: [
      {
        what: "generate RPC",
        fate: "Removed in 0.19.0. It mined blocks on demand; replaced by generatetoaddress and generatetodescriptor. Deprecated since 0.18.0.",
      },
      {
        what: "-mempoolreplacement",
        fate: "Removed in 0.19.0. Option that enabled or disabled opt-in RBF (BIP 125); signaling became per transaction.",
        origin: "0.12.0",
      },
      {
        what: "BIP 37 — Bloom filters",
        fate: "Off by default in 0.19.0. Still turned on with -peerbloomfilters; the filters served light clients and made abuse of node memory easier.",
        origin: "0.8.0",
      },
    ],
  },
  {
    id: "0.20.0",
    version: "0.20.0",
    date: "2020-06-03",
    product: "Bitcoin Core",
    era: "core",
    kicker: "Asmap, bech32 in RPC and goodbye OpenSSL",
    summary:
      "Asmap lets the node choose peers with more awareness of the network's real diversity, instead of treating each IP address as if it were a person. The wallet also starts generating bech32 by default when the address is requested via RPC. OpenSSL leaves for good, BIP 61 reject messages and the BIP 70 Payment Protocol are removed, and the node stops importing bootstrap.dat at startup.",
    highlights: [
      "Asmap (-asmap), to make eclipse attacks harder.",
      "Bech32 by default in RPC as well.",
      "OpenSSL removed; signatures already used libsecp256k1 since 0.12.0.",
      "BIP 61 (reject) and BIP 70 (Payment Protocol) removed.",
      "bootstrap.dat is no longer imported at startup.",
    ],
    link: gh("0.20.0"),
    sources: [
      { label: "Release page on GitHub", url: gh("0.20.0") },
      { label: "0.20.0 release notes", url: notes("0.20.0") },
      { label: "doc/bips.md of this release", url: bipsDoc("0.20.0") },
      { label: "Announcement on bitcoin.org", url: bitcoinOrg("0.20.0") },
    ],
    bips: [],
    bipsNote: "No new BIPs; BIP 61 and BIPs 70, 71 and 72 leave.",
    removed: [
      {
        what: "BIP 61 — “reject” message",
        fate: "Removed in 0.20.0. Nodes stop saying why they reject a transaction or block; the -enablebip61 option is removed. Deprecated since 0.18.0 and off by default in 0.19.0.",
        origin: "0.9.0",
      },
      {
        what: "BIP 70, 71 and 72 — Payment Protocol",
        fate: "Removed in 0.20.0, after being off by default in 0.19.0. The payment protocol with signed requests was never adopted by merchants as expected.",
        origin: "0.9.0",
      },
      {
        what: "OpenSSL",
        fate: "Removed in 0.20.0. The client stops depending on the library; since 0.12.0 signatures were verified with libsecp256k1.",
      },
      {
        what: "bootstrap.dat",
        fate: "Removed in 0.20.0. Importing blocks from a file at startup is no longer possible; the initial download is done over the network.",
      },
      {
        what: "totalFee in bumpfee",
        fate: "Removed in 0.20.0, after being deprecated in 0.19.0. The replacement fee is now calculated by the node.",
        origin: "0.14.0",
      },
    ],
  },
  {
    id: "0.21.0",
    version: "0.21.0",
    date: "2021-01-14",
    product: "Bitcoin Core",
    era: "core",
    kicker: "Descriptor wallets, signet and Tor v3",
    summary:
      "Descriptor wallets arrive as an experimental option: instead of a bag of keys, the wallet is a readable description of what it can spend, stored in SQLite. Signet (BIP 325) appears, a test network with a signature, more predictable than testnet. addrv2 (BIP 155) opens the door to Tor v3 addresses, relay by wtxid (BIP 339) prepares the ground for Taproot, and the code already includes the Taproot validation rules (BIP 340, 341 and 342), although mainnet only activates them in 0.21.1.",
    highlights: [
      "Descriptor wallets, still experimental and not the default (they become the default in 23.0).",
      "Signet (BIP 325), alongside testnet.",
      "addrv2 (BIP 155): Tor v3 addresses and other networks.",
      "Taproot validation rules (BIP 340, 341, 342) and relay by wtxid (BIP 339).",
      "Wallet database in SQLite; -salvagewallet and -zapwallettxes are removed.",
    ],
    link: gh("0.21.0"),
    sources: [
      { label: "Release page on GitHub", url: gh("0.21.0") },
      { label: "0.21.0 release notes", url: notes("0.21.0") },
      { label: "doc/bips.md of this release", url: bipsDoc("0.21.0") },
      { label: "Announcement on bitcoin.org", url: bitcoinOrg("0.21.0") },
    ],
    bips: [
      { number: 43, note: "Purpose field of descriptor wallets" },
      { number: 44, note: "Multi-account hierarchy of descriptor wallets" },
      { number: 49, note: "P2WPKH derivation wrapped in P2SH" },
      { number: 84, note: "Native P2WPKH derivation" },
      { number: 155, note: "addrv2 and sendaddrv2 messages (Tor v3 and other networks)" },
      { number: 325, note: "Signet" },
      { number: 339, note: "Transaction relay by wtxid" },
      { number: 340, note: "Schnorr signatures (validation)" },
      {
        number: 341,
        note: "Taproot validation; mainnet activation in 0.21.1; always active in 24.0",
      },
      { number: 342, note: "Taproot script validation (Tapscript)" },
    ],
    bipsNote:
      "BIP 157/158 (compact filters) starts being served to peers — indexing already existed since 0.19.0.",
    removed: [
      {
        what: "-salvagewallet",
        fate: "Removed in 0.21.0. Recovery of damaged wallets moved to the bitcoin-wallet salvage command.",
      },
      {
        what: "-zapwallettxes",
        fate: "Removed in 0.21.0. The option that erased transactions from the wallet at startup no longer exists, along with the associated functionality.",
      },
      {
        what: "Automatic wallet creation",
        fate: "Removed in 0.21.0. The node no longer creates wallet.dat on its own; the wallet is now created explicitly.",
      },
    ],
  },
  {
    id: "0.21.1",
    version: "0.21.1",
    date: "2021-05-01",
    product: "Bitcoin Core",
    era: "core",
    kicker: "Speedy Trial, bech32m and the end of an era",
    summary:
      "Activation release. 0.21.1 brings the Speedy Trial parameters for Taproot (BIP 341): miners signal during a difficulty period and, if 90% do so, the rule activates at block 709632 — November 14, 2021. The wallet and RPC start using bech32m (BIP 350), the address format of this generation, and it is already possible to pay to Taproot addresses, although spending directly only comes later. On January 21, 2021, Wladimir van der Laan announced he was stepping back; this is the last release with the leading zero.",
    highlights: [
      "Speedy Trial signaling for Taproot (BIP 341).",
      "Activation at block 709632, on November 14, 2021.",
      "Bech32m (BIP 350) in native v1+ addresses; payments to Taproot already possible.",
      "Last release of the 0.x numbering — the next is 22.0.",
    ],
    people: "Wladimir van der Laan, who announces on January 21, 2021 that he is stepping back",
    peopleIds: ["wladimir-van-der-laan", "pieter-wuille"],
    link: gh("0.21.1"),
    sources: [
      { label: "Release page on GitHub", url: gh("0.21.1") },
      { label: "0.21.1 release notes", url: notes("0.21.1") },
      { label: "doc/bips.md of this release", url: bipsDoc("0.21.1") },
      { label: "Release page on bitcoincore.org", url: coreOrg("0.21.1") },
    ],
    bips: [{ number: 350, note: "Bech32m for witness v1+ addresses" }],
    bipsNote:
      "BIP 350 already comes in this release — the release notes include it and the 0.21.1 doc/bips.md gives it as entering here — although the 32.1 document assigns it to 22.0.",
  },
  {
    id: "22.0",
    version: "22.0",
    date: "2021-09-13",
    product: "Bitcoin Core",
    era: "modern",
    kicker: "The leading zero goes away",
    summary:
      "The release stops being 0.22 and becomes 22.0. Support for I2P comes in, one more anonymity network besides Tor, and Tor v2 support is removed for good. The tr() descriptors (BIP 386) and bech32m addresses (BIP 350) complete the Taproot path, which is not active on the network yet — only in November. In getpeerinfo the addnode, banscore and whitelisted fields disappear, and macOS now requires version 10.14 or later.",
    highlights: [
      "New numbering: 22.0, not 0.22.0.",
      "Nodes can talk to each other over I2P.",
      "Tor v2 removed; BIP 155 (addrv2) had already entered in 0.21.0.",
      "tr() descriptors (BIP 386) and bech32m (BIP 350) ready for Taproot.",
    ],
    link: gh("22.0"),
    sources: [
      { label: "Release page on GitHub", url: gh("22.0") },
      { label: "22.0 release notes", url: notes("22.0") },
      { label: "doc/bips.md of this release", url: bipsDoc("22.0") },
      { label: "Release page on bitcoincore.org", url: coreOrg("22.0") },
    ],
    bips: [
      { number: 350, note: "Bech32m; already present in 0.21.1 according to that release's notes" },
      { number: 386, note: "tr() descriptor for Taproot outputs" },
    ],
    bipsNote:
      "BIP 350 is assigned to this release by the 32.1 doc/bips.md; the 0.21.1 notes already included it.",
    removed: [
      {
        what: "Tor v2",
        fate: "Removed in 22.0. Bitcoin Core ignores onion v2 addresses; 0.21.0 already created v3 services by default.",
      },
      {
        what: "addnode, banscore and whitelisted fields in getpeerinfo",
        fate: "Removed in 22.0, after being deprecated in 0.21.0. Replaced by connection_type and permissions.",
      },
    ],
  },
  {
    id: "23.0",
    version: "23.0",
    date: "2022-04-25",
    product: "Bitcoin Core",
    era: "modern",
    kicker: "Descriptor wallets by default",
    summary:
      "Descriptor wallets become the default type: new wallets use descriptors and are stored in SQLite, unless you ask otherwise with descriptors=false. A new wallet already comes with a tr() descriptor for receiving in Taproot (BIP 86), and Taproot — active since November — becomes normal use. The -rescan startup option is removed: anyone who needs to rescan uses rescanblockchain.",
    highlights: [
      "Descriptor wallets by default; legacy ones can still be created with descriptors=false.",
      "BIP 86 derivation and a tr() descriptor in every new wallet.",
      "-rescan removed from startup.",
      "Taproot stops being just an activation and becomes usable in the wallet.",
    ],
    link: gh("23.0"),
    sources: [
      { label: "Release page on GitHub", url: gh("23.0") },
      { label: "23.0 release notes", url: notes("23.0") },
      { label: "doc/bips.md of this release", url: bipsDoc("23.0") },
      { label: "Release page on bitcoincore.org", url: coreOrg("23.0") },
    ],
    bips: [{ number: 86, note: "Key derivation for P2TR outputs; default in descriptor wallets" }],
    removed: [
      {
        what: "-rescan",
        fate: "Removed in 23.0. The startup option that rescanned the chain is gone; the rescanblockchain RPC is used.",
      },
    ],
  },
  {
    id: "24.0",
    version: "24.0",
    date: "2022-11-24",
    product: "Bitcoin Core",
    era: "modern",
    kicker: "The option that opened the RBF discussion",
    summary:
      "The mempoolfullrbf option, off by default, lets the node treat any unconfirmed transaction as replaceable — not only those that signal BIP 125. The discussion lasts for years; in 28.0 the option becomes on by default and in 29.0 it disappears. With Taproot always active (there is no longer an activation height), Taproot fields in PSBTs (BIP 371), tr() descriptors with multisig (BIP 387), Miniscript inside wsh() (BIP 379), the sendall RPC and migratewallet for converting legacy wallets to descriptor come in.",
    highlights: [
      "mempoolfullrbf, off by default (on by default in 28.0, removed in 29.0).",
      "Taproot always active; BIP 371, 379 (partial) and 387.",
      "sendall RPC: spend the entire balance in a single transaction.",
      "migratewallet: convert legacy wallets to descriptor wallets.",
    ],
    link: gh("24.0"),
    sources: [
      { label: "Release page on GitHub", url: gh("24.0") },
      { label: "24.0 release notes", url: notes("24.0") },
      { label: "doc/bips.md of this release", url: bipsDoc("24.0") },
    ],
    bips: [
      { number: 371, note: "Taproot fields in PSBTs" },
      {
        number: 379,
        note: "Miniscript inside wsh(); partial implementation here, complete in 26.0",
      },
      { number: 387, note: "Tapscript multisig descriptors" },
    ],
    removed: [
      {
        what: "-deprecatedrpc=softforks, exclude_coinbase and fees",
        fate: "Removed in 24.0. getblockchaininfo stops returning softforks (getdeploymentinfo remains) and mempool RPCs stop returning the old fee fields.",
      },
    ],
  },
  {
    id: "25.0",
    version: "25.0",
    date: "2023-05-18",
    product: "Bitcoin Core",
    era: "modern",
    kicker: "Miniscript in the wallet",
    summary:
      "Miniscript descriptors enter the wallet: composite spending policies — timelocks, combinations of keys, branches — written in a way the program can analyze, estimate the fee for and sign. The scanblocks RPC helps find relevant blocks without setting up a separate index. The compile options that enabled port mapping by default are removed.",
    highlights: [
      "Miniscript in wallet descriptors, including P2WSH.",
      "scanblocks RPC.",
      "Fewer reasons for an external index just to know whether a descriptor moved.",
    ],
    link: gh("25.0"),
    sources: [
      { label: "Release page on GitHub", url: gh("25.0") },
      { label: "25.0 release notes", url: notes("25.0") },
      { label: "doc/bips.md of this release", url: bipsDoc("25.0") },
      { label: "Release page on bitcoincore.org", url: coreOrg("25.0") },
    ],
    bips: [],
    bipsNote: "No new BIPs: Miniscript (BIP 379) becomes complete in 26.0, including Taproot.",
    removed: [
      {
        what: "--enable-upnp-default and --enable-natpmp-default",
        fate: "Removed in 25.0. Compile options that enabled port mapping by default; the behavior now depends on runtime options.",
      },
    ],
  },
  {
    id: "26.0",
    version: "26.0",
    date: "2023-12-06",
    product: "Bitcoin Core",
    era: "modern",
    kicker: "Encrypted transport, still optional",
    summary:
      "P2P transport version 2 (BIP 324) encrypts the connection between nodes and hides the fact that it is Bitcoin traffic from a casual observer. In this release it is still optional. Miniscript also starts covering Taproot leaves (BIP 379 complete), and creating legacy wallets disappears from the graphical interface, on the way to the end of BDB.",
    highlights: [
      "BIP324 available, not on by default.",
      "Taproot Miniscript (BIP 379 complete).",
      "Legacy wallet creation leaves the GUI; BDB wallets still load.",
      "Encryption is between nodes. It does not change what is recorded on the chain.",
    ],
    link: gh("26.0"),
    sources: [
      { label: "Release page on GitHub", url: gh("26.0") },
      { label: "26.0 release notes", url: notes("26.0") },
      { label: "doc/bips.md of this release", url: bipsDoc("26.0") },
      { label: "Release page on bitcoincore.org", url: coreOrg("26.0") },
    ],
    bips: [
      { number: 324, note: "Encrypted P2P v2 transport (opt-in); on by default in 27.0" },
      { number: 379, note: "Complete Miniscript, including Tapscript" },
    ],
    removed: [
      {
        what: "hash_serialized_2",
        fate: "Removed in 26.0 from gettxoutsetinfo. Replaced by hash_serialized_3, since the old one depended on internal database details.",
        origin: "0.15.0",
      },
      {
        what: "Legacy wallet creation in the GUI",
        fate: "Removed in 26.0. The interface stops creating Berkeley DB wallets; the RPC still creates them until 30.0.",
      },
    ],
  },
  {
    id: "27.0",
    version: "27.0",
    date: "2024-04-16",
    product: "Bitcoin Core",
    era: "modern",
    kicker: "Encrypted connections by default",
    summary:
      "The BIP324 v2 transport becomes on by default. It can still be turned off with -v2transport=0. The old libbitcoinconsensus library is marked deprecated — it leaves in the next release. On test networks, with non-standard transactions allowed, the TRUC policy appears: version 3 transactions with restricted topology until confirmed.",
    highlights: [
      "BIP324 on by default.",
      "libbitcoinconsensus becomes deprecated, awaiting libbitcoinkernel.",
      "TRUC policy (v3 transactions) available on test networks with -acceptnonstdtxn=1.",
    ],
    link: gh("27.0"),
    sources: [
      { label: "Release page on GitHub", url: gh("27.0") },
      { label: "27.0 release notes", url: notes("27.0") },
      { label: "doc/bips.md of this release", url: bipsDoc("27.0") },
      { label: "Release page on bitcoincore.org", url: coreOrg("27.0") },
    ],
    bips: [],
    bipsNote:
      "No new BIPs: BIP 324 becomes on by default and the TRUC policy (BIP 431) still only exists on test networks with -acceptnonstdtxn=1.",
  },
  {
    id: "28.0",
    version: "28.0",
    date: "2024-10-02",
    product: "Bitcoin Core",
    era: "modern",
    kicker: "Testnet4, assumeUTXO and TRUC",
    summary:
      "Testnet4 (BIP 94) is born, for testing without the weight of testnet3. assumeUTXO gains mainnet parameters at height 840,000: a node can load a verified snapshot of the state and only then confirm the history behind it. mempoolfullrbf becomes on by default — full-RBF becomes the normal policy. v3 transactions (TRUC, BIP 431) and Pay to Anchor (BIP 433) become standard policy, and libbitcoinconsensus, deprecated in 27.0, is removed.",
    highlights: [
      "Test network testnet4 (BIP 94), -testnet4 option.",
      "assumeUTXO on mainnet, height 840,000, via loadtxoutset.",
      "mempoolfullrbf on by default.",
      "TRUC (BIP 431) and Pay to Anchor (BIP 433) are standard policy.",
      "libbitcoinconsensus removed.",
    ],
    link: gh("28.0"),
    sources: [
      { label: "Release page on GitHub", url: gh("28.0") },
      { label: "28.0 release notes", url: notes("28.0") },
      { label: "doc/bips.md of this release", url: bipsDoc("28.0") },
      { label: "Release page on bitcoincore.org", url: coreOrg("28.0") },
    ],
    bips: [
      { number: 94, note: "Testnet4" },
      { number: 431, note: "Restricted topology until confirmation (TRUC, v3 transactions)" },
      { number: 433, note: "Pay to Anchor (P2A)" },
    ],
    removed: [
      {
        what: "libbitcoinconsensus",
        fate: "Removed in 28.0, after being deprecated in 27.0. The validation library for external programs leaves while awaiting libbitcoinkernel.",
        origin: "0.10.0",
      },
    ],
  },
  {
    id: "29.0",
    version: "29.0",
    date: "2025-04-14",
    product: "Bitcoin Core",
    era: "modern",
    kicker: "No UPnP, with full-RBF",
    summary:
      "UPnP goes away. Anyone who wants to open the router port uses NAT-PMP or PCP, now with its own implementation. The mempoolfullrbf option disappears: replacing an unconfirmed transaction, whether or not it signaled BIP 125, becomes the node's normal behavior. The concept of ephemeral dust and the getdescriptoractivity RPC come in. The build moves from Autotools to CMake.",
    highlights: [
      "UPnP removed; NAT-PMP/PCP in its place.",
      "Full-RBF stops being an option and becomes the policy.",
      "Ephemeral dust: a dust output, with zero fee, that the following spend must consume.",
      "getdescriptoractivity RPC.",
      "Autotools gives way to CMake.",
    ],
    link: gh("29.0"),
    sources: [
      { label: "Release page on GitHub", url: gh("29.0") },
      { label: "29.0 release notes", url: notes("29.0") },
      { label: "doc/bips.md of this release", url: bipsDoc("29.0") },
      { label: "Release page on bitcoincore.org", url: coreOrg("29.0") },
    ],
    bips: [],
    bipsNote: "No new BIPs in this release.",
    removed: [
      {
        what: "-mempoolfullrbf",
        fate: "Removed in 29.0. The option that 24.0 introduced to enable full-RBF no longer makes sense: replacing unconfirmed transactions becomes normal behavior.",
        origin: "24.0",
      },
      {
        what: "UPnP (MiniUPnPc)",
        fate: "Removed in 29.0. The node stops opening ports via UPnP and starts using NAT-PMP/PCP with its own code; the MiniUPnPc and libnatpmp libraries leave the dependencies.",
      },
    ],
  },
  {
    id: "30.0",
    version: "30.0",
    date: "2025-10-10",
    product: "Bitcoin Core",
    era: "modern",
    kicker: "The bitcoin command and the end of BDB",
    summary:
      "A single command, bitcoin, appears, forwarding to the node, the interface or RPC. Old Berkeley DB wallets are no longer supported: they must be migrated to descriptor. The OP_RETURN policy changes — the default cap rises and more than one data output is allowed, with an aggregate limit. The graphical interface moves from Qt 5 to Qt 6. MuSig2 (BIP 327, 328, 373 and 390) enters the protocol and descriptors.",
    highlights: [
      "New bitcoin command: node, gui and rpc.",
      "Legacy BDB wallets are no longer loaded. Migration is mandatory.",
      "OP_RETURN: -datacarriersize rises to 100,000 and multiple data outputs are accepted, with an aggregate cap.",
      "Lower minimum relay fees, to 0.1 sat/vB. -paytxfee becomes deprecated.",
      "Interface in Qt 6, with dark mode on Windows.",
      "MuSig2 in musig() descriptors (BIP 327, 328, 390) and PSBT fields (BIP 373).",
    ],
    link: gh("30.0"),
    sources: [
      { label: "Release page on GitHub", url: gh("30.0") },
      { label: "30.0 release notes", url: notes("30.0") },
      { label: "doc/bips.md of this release", url: bipsDoc("30.0") },
      { label: "Release page on bitcoincore.org", url: coreOrg("30.0") },
    ],
    bips: [
      { number: 327, note: "MuSig2: key aggregation in musig() descriptors; full signing in 31.0" },
      { number: 328, note: "MuSig2 derivation via musig() descriptors" },
      { number: 373, note: "MuSig2 fields in PSBTs" },
      { number: 390, note: "Parsing of the musig() descriptor; signing in 31.0" },
    ],
    removed: [
      {
        what: "Legacy Berkeley DB (BDB) wallets",
        fate: "Removed in 30.0. It is no longer possible to create or load them; migrating to descriptor with migratewallet is mandatory.",
      },
      {
        what: "Legacy-wallet-only RPCs",
        fate: "Removed in 30.0: addmultisigaddress, dumpprivkey, dumpwallet, importaddress, importmulti, importprivkey, importpubkey, importwallet, newkeypool, sethdseed and upgradewallet.",
      },
      {
        what: "-upnp",
        fate: "Removed in 30.0. The option, which 29.0 already treated as -natpmp, disappears completely.",
      },
    ],
  },
  {
    id: "31.0",
    version: "31.0",
    date: "2026-04-19",
    product: "Bitcoin Core",
    era: "modern",
    kicker: "More cache, less fixed fee",
    summary:
      "On machines with at least 4 GB of RAM, the database cache goes from 450 MB to 1 GB. Syncing gets faster and the process uses more memory. The -paytxfee option and the settxfee RPC, which fixed a fee by hand and had been deprecated since 30.0, are removed. The mempool stops counting ancestors and descendants: it now limits clusters to 64 transactions, and the CPFP carveout leaves. With this series, 28.x and earlier receive no more updates.",
    highlights: [
      "-dbcache default rises to 1024 MB when there is enough RAM.",
      "Removed -paytxfee and settxfee.",
      "Ancestor and descendant limits replaced by cluster limits; CPFP carveout out.",
      "The 28 series reaches end of support.",
    ],
    link: gh("31.0"),
    sources: [
      { label: "Release page on GitHub", url: gh("31.0") },
      { label: "31.0 release notes", url: notes("31.0") },
      { label: "doc/bips.md of this release", url: bipsDoc("31.0") },
      { label: "Release page on bitcoincore.org", url: coreOrg("31.0") },
    ],
    bips: [],
    bipsNote: "No new BIPs: BIP 327 and BIP 390 become complete, with MuSig2 signing.",
    removed: [
      {
        what: "-paytxfee and settxfee",
        fate: "Removed in 31.0, after being deprecated in 30.0. Fixing a fee by hand is no longer possible through the node; the fee_rate argument is used in each RPC.",
      },
      {
        what: "-maxorphantx",
        fate: "Removed in 31.0. It had no longer had any effect since 30.0.",
      },
      {
        what: "tor as a network specification",
        fate: "Removed in 31.0. The network specification is now only onion; tor had been deprecated since 0.17.0.",
      },
      {
        what: "Ancestor and descendant limits in the mempool",
        fate: "Removed in 31.0. Replaced by cluster limits (64 transactions) and descendant size limits; the CPFP carveout also leaves.",
      },
    ],
  },
  {
    id: "32.1",
    version: "32.1",
    date: "2026-10-28",
    product: "Bitcoin Core",
    era: "modern",
    kicker: "The 32 series, published as 32.1",
    summary:
      "The 32.0 tag was indeed created in October 2026, but it was not the release that shipped: last-minute security fixes made 32.1, on October 28, the first publication of the series. The PSBT version 2 format (BIP 370) becomes the default, and peer feature negotiation (BIP 434) makes its debut. Fee estimation combines block history and the mempool and returns the lower of the two. The node talks to more peers, and connecting a block gets faster.",
    highlights: [
      "32.0 was not published. The stable release of the series is 32.1, already with the fixes.",
      "PSBT v2 by default (BIP 370): inputs and outputs can be added halfway through signing.",
      "Peer feature negotiation (BIP 434) and BIP 9 bits 5–28 ignored in signaling (BIP 323).",
      "Fee estimation that never rises because of the mempool — it can only fall relative to block history.",
      "Default peer limit rises from 125 to 200.",
      "Parallel reading of spent coins when connecting a block.",
      "With 32, the 29 series reaches end of support.",
    ],
    link: gh("32.1"),
    sources: [
      { label: "Release page on GitHub", url: gh("32.1") },
      { label: "32.1 release notes", url: notes("32.1") },
      { label: "doc/bips.md of this release", url: bipsDoc("32.1") },
      { label: "Release page on bitcoincore.org", url: coreOrg("32.1") },
    ],
    bips: [
      { number: 323, note: "BIP 9 bits 5 to 28 ignored in soft fork signaling" },
      { number: 370, note: "PSBT version 2; created by default by PSBT RPCs" },
      { number: 434, note: "Peer Feature Negotiation" },
    ],
    bipsNote:
      "The 32.1 doc/bips.md assigns these three BIPs to “v32.0”. Since the 32.0 tag was never published, they enter in practice with 32.1. BIP 461 (low-R), which the document also lists, entered in 0.17.0.",
    removed: [
      {
        what: "-deprecatedrpc=startingheight",
        fate: "Removed in 32.1, after being deprecated in 31.0. getpeerinfo stops returning startingheight.",
      },
      {
        what: "taproot in getdeploymentinfo",
        fate: "Removed in 32.1. Taproot has been always active since 24.0 and the historical activation height is no longer used.",
      },
    ],
  },
];

export const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function formatDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  return `${MONTHS[month - 1]} ${day}, ${year}`;
}

export function yearOf(iso: string) {
  return iso.slice(0, 4);
}

/** Era of a date: the same cutoffs as the release entries. */
export function eraOfDate(iso: string): EraId {
  if (iso < "2011-01-01") return "satoshi";
  if (iso < "2014-01-01") return "qt";
  if (iso < "2021-07-01") return "core";
  return "modern";
}
