import { bipUrl } from "@/data/bips";
import type { EraId } from "@/data/releases";

export type EventCategory =
  | "softfork"
  | "hardfork"
  | "milestone"
  | "halving"
  | "market"
  | "tx"
  | "ordinals"
  | "lightning"
  | "bug"
  | "scam"
  | "arrest"
  | "death";

export type EventSource = { label: string; url: string };

export type HistoryEvent = {
  id: string;
  /** ISO date (YYYY-MM-DD), in UTC. */
  date: string;
  category: EventCategory;
  title: string;
  summary: string;
  sources: EventSource[];
  /** Release of the archive most closely tied to this date. */
  releaseId?: string;
  /** BIPs cited on this date; the card generates the links. */
  bips?: number[];
  /** Numbers and identifiers that help confirm the date. */
  facts?: { label: string; value: string }[];
  era: EraId;
  /** Date text when it is not an exact date (e.g. the expected halving). */
  dateLabel?: string;
  /** Marks an approximate or future date. */
  estimated?: boolean;
  /** People from the people index tied to this date (`PEOPLE` ids). */
  people?: string[];
};

export type EventTone = "protocol" | "tx" | "incident" | "muted";

export const EVENT_CATEGORIES: {
  id: EventCategory;
  label: string;
  plural: string;
  tone: EventTone;
}[] = [
  { id: "softfork", label: "Soft fork", plural: "Soft forks", tone: "protocol" },
  { id: "hardfork", label: "Hard fork", plural: "Hard forks", tone: "protocol" },
  { id: "milestone", label: "Milestone", plural: "Milestones", tone: "protocol" },
  { id: "halving", label: "Halving", plural: "Halvings", tone: "protocol" },
  { id: "market", label: "Market", plural: "Market", tone: "tx" },
  { id: "tx", label: "Transaction", plural: "Transactions", tone: "tx" },
  { id: "ordinals", label: "Inscription", plural: "Inscriptions", tone: "tx" },
  { id: "lightning", label: "Lightning", plural: "Lightning", tone: "protocol" },
  { id: "bug", label: "Bug", plural: "Bugs", tone: "incident" },
  { id: "scam", label: "Scam", plural: "Scams", tone: "incident" },
  { id: "arrest", label: "Arrest", plural: "Arrests", tone: "incident" },
  { id: "death", label: "Death", plural: "Deaths", tone: "muted" },
];

export function eventCategory(id: EventCategory) {
  return EVENT_CATEGORIES.find((item) => item.id === id)!;
}

const wiki = (page: string) => `https://en.wikipedia.org/wiki/${page}`;
const blockstreamBlock = (height: number) => `https://blockstream.info/block-height/${height}`;
const blockstreamTx = (txid: string) => `https://blockstream.info/tx/${txid}`;

/**
 * Bitcoin historical dates, to interleave with releases on the timeline.
 * All dates have a primary or encyclopedic source in the `sources` list.
 */
export const EVENTS: HistoryEvent[] = [
  {
    id: "white-paper",
    date: "2008-10-31",
    category: "milestone",
    era: "satoshi",
    people: ["satoshi-nakamoto", "wei-dai", "adam-back"],
    title: "The white paper",
    summary:
      "At 2:10 PM New York time, Satoshi Nakamoto sends to the Cryptography mailing list an email with the subject “Bitcoin P2P e-cash paper” and a link to a nine-page PDF: “Bitcoin: A Peer-to-Peer Electronic Cash System”. The text solves double-spend without an intermediary: instead of trusting a bank, it proposes a chain of proof-of-work timestamps, in which each block seals the previous ones. It cites Wei Dai's b-money and Adam Back's Hashcash. The domain bitcoin.org had been registered on August 18, 2008.",
    facts: [
      { label: "Published", value: "October 31, 2008 · cryptography@metzdowd.com" },
      { label: "Title", value: "Bitcoin: A Peer-to-Peer Electronic Cash System" },
      { label: "Length", value: "9 pages" },
    ],
    sources: [
      {
        label: "Email — “Bitcoin P2P e-cash paper” (Oct 31, 2008)",
        url: "https://www.metzdowd.com/pipermail/cryptography/2008-October/014810.html",
      },
      { label: "The white paper as PDF (bitcoin.org)", url: "https://bitcoin.org/bitcoin.pdf" },
      { label: "Wikipedia — History of bitcoin", url: wiki("History_of_bitcoin") },
    ],
    releaseId: "0.1.0",
  },
  {
    id: "tx-genesis",
    date: "2009-01-03",
    category: "tx",
    era: "satoshi",
    people: ["satoshi-nakamoto"],
    title: "The genesis block",
    summary:
      "Satoshi Nakamoto mines the first block and buries in the coinbase a Times headline from that day: “Chancellor on brink of second bailout for banks”. The 50 BTC reward was never spent. The message is in the first transaction in history and the hash of this block is the root on which all following headers depend.",
    facts: [
      { label: "Block", value: "0" },
      { label: "Transaction", value: "4a5e1e4b…da33b" },
      { label: "Reward", value: "50 BTC (never spent)" },
    ],
    sources: [
      { label: "Block 0 on Blockstream", url: blockstreamBlock(0) },
      {
        label: "Coinbase transaction",
        url: blockstreamTx("4a5e1e4baab89f3a32518a88c31bc87f618f76673e2cc77ab2127b7afdeda33b"),
      },
      { label: "Bitcoin Wiki — Genesis block", url: "https://en.bitcoin.it/wiki/Genesis_block" },
    ],
    releaseId: "0.1.0",
  },
  {
    id: "tx-first-transfer",
    date: "2009-01-12",
    category: "tx",
    era: "satoshi",
    people: ["satoshi-nakamoto", "hal-finney"],
    title: "The first transfer",
    summary:
      "In block 170, Satoshi sends 10 BTC to Hal Finney — the first network transaction that is not a mining reward. Finney, a cypherpunk who had already written the first reusable proof-of-work system (RPOW), had written “Running bitcoin” on the forum the day before. On January 12, the coins arrived.",
    facts: [
      { label: "Block", value: "170" },
      { label: "Transaction", value: "f4184fc5…9e16" },
      { label: "Value", value: "10 BTC" },
    ],
    sources: [
      {
        label: "Transaction on Blockstream",
        url: blockstreamTx("f4184fc596403b9d638783cf57adfe4c75c605f6356fbc91338530e9831e9e16"),
      },
      { label: "Block 170 on Blockstream", url: blockstreamBlock(170) },
      { label: "Wikipedia — Hal Finney", url: wiki("Hal_Finney_(computer_scientist)") },
    ],
    releaseId: "0.1.0",
  },
  {
    id: "market-first-quote",
    date: "2009-10-05",
    category: "market",
    era: "satoshi",
    people: ["martti-malmi", "new-liberty-standard"],
    title: "The first price quote",
    summary:
      "The pseudonym NewLibertyStandard publishes the first known bitcoin exchange rate: 1 dollar = 1,309.03 BTC, or about 0.00076 dollars per coin. There was no market: the price came out of the electricity bill — the cost of keeping a computer mining for a year, at US residential prices, divided by the coins the machine generated per month. A week later, on October 12, Martti Malmi sold 5,050 BTC for 5.02 dollars via PayPal, the first known trade for real money.",
    facts: [
      { label: "Date", value: "October 5, 2009" },
      { label: "Rate", value: "1 USD = 1,309.03 BTC (≈ 0.00076 USD/BTC)" },
      { label: "Method", value: "Cost of electricity for mining" },
      { label: "First sale", value: "5,050 BTC for 5.02 USD (Oct 12, 2009)" },
    ],
    sources: [
      {
        label: "Bitcoin Magazine — the first USD price quote",
        url: "https://bitcoinmagazine.com/culture/bitcoin-is-up-6-5-billion-percent-since-it-was-first-priced-in-usd",
      },
      {
        label: "An Atlas of Money — New Liberty Standard",
        url: "https://atlasofmoney.org/entry/sl-bitcoin-s-first-exchange-rate-new-libert",
      },
      { label: "Wikipedia — History of bitcoin", url: wiki("History_of_bitcoin") },
    ],
  },
  {
    id: "tx-pizza-day",
    date: "2010-05-22",
    category: "tx",
    era: "satoshi",
    people: ["laszlo-hanyecz", "jeremy-sturdivant"],
    title: "Bitcoin Pizza Day",
    summary:
      "Laszlo Hanyecz, the programmer who made the Mac version of the client, offers on BitcoinTalk 10,000 BTC to anyone who sends him two pizzas. Jeremy Sturdivant, a 19-year-old Californian, accepts: he orders two Papa John's pizzas for Jacksonville and receives the coins in block 57043. At the time, the 10,000 BTC were worth about 41 dollars. The date came to be celebrated as the first payment for physical goods in Bitcoin.",
    facts: [
      { label: "Block", value: "57043" },
      { label: "Transaction", value: "a1075db5…d48d" },
      { label: "Value", value: "10,000 BTC" },
    ],
    sources: [
      {
        label: "Transaction on Blockstream",
        url: blockstreamTx("a1075db55d416d3ca199f55b6084e2115b9345e16c5cf302fc80e9d5fbf5d48d"),
      },
      { label: "Block 57043 on Blockstream", url: blockstreamBlock(57043) },
      {
        label: "BitcoinTalk — “Pizza for bitcoins?”",
        url: "https://bitcointalk.org/index.php?topic=137.0",
      },
      { label: "Wikipedia — Bitcoin Pizza Day", url: wiki("Bitcoin_Pizza_Day") },
    ],
  },
  {
    id: "bug-value-overflow",
    date: "2010-08-15",
    category: "bug",
    era: "satoshi",
    people: ["satoshi-nakamoto"],
    title: "The transaction that created 184 billion BTC",
    summary:
      "In block 74638, a transaction with an output of 184,467,440,737.09551616 BTC — far more than the 21 million that will ever exist — passes validation: the code added the values as 64-bit integers and the overflow made the total appear negative. Satoshi publishes the alert on the forum at 17:05 UTC and, that same night, fixes the code. The 0.3.10 release comes out the same day and the chain is reorganized to expel the block; opcodes such as OP_CAT are disabled.",
    facts: [
      { label: "Block", value: "74638" },
      { label: "Value created", value: "184,467,440,737.09551616 BTC" },
      { label: "Fix", value: "Bitcoin 0.3.10, the same day" },
    ],
    sources: [
      {
        label: "Bitcoin Wiki — Value overflow incident",
        url: "https://en.bitcoin.it/wiki/Value_overflow_incident",
      },
      { label: "Block 74638 on Blockstream", url: blockstreamBlock(74638) },
      {
        label: "Bitcoin 0.3.10 on GitHub",
        url: "https://github.com/bitcoin/bitcoin/releases/tag/v0.3.10",
      },
    ],
    releaseId: "0.3.10",
  },
  {
    id: "death-sassaman",
    date: "2011-07-03",
    category: "death",
    era: "qt",
    people: ["len-sassaman"],
    title: "Len Sassaman",
    summary:
      "Cypherpunk Len Sassaman, 31, dies in Leuven, Belgium. A privacy engineer, he was a maintainer of the Mixmaster remailer code and an operator of the randseed remailer; he collaborated with Bart Preneel and Hal Finney. He became linked to Bitcoin's history through the cryptography community he helped build — and, later, through speculation without proof about Satoshi's identity.",
    facts: [
      { label: "Age", value: "31 years old" },
      { label: "Field", value: "Cypherpunk, remailers, privacy" },
    ],
    sources: [{ label: "Wikipedia — Len Sassaman", url: wiki("Len_Sassaman") }],
  },
  {
    id: "softfork-bip30",
    date: "2012-03-15",
    category: "softfork",
    era: "qt",
    title: "Duplicates banned (BIP 30)",
    summary:
      "The BIP 30 rule takes effect: a node stops accepting a transaction whose txid repeats that of an earlier transaction whose outputs have not all been spent yet. Before that, two blocks from 2010 had repeated the coinbase and created duplicate txids. BIP 30 was already in the 0.6.0 code; on this date, the rule began to be enforced by the network.",
    facts: [
      { label: "Effective date", value: "March 15, 2012" },
      { label: "Code since", value: "Bitcoin 0.6.0" },
    ],
    bips: [30],
    sources: [
      { label: "BIP 30 — Duplicate transactions", url: bipUrl(30) },
      {
        label: "Bitcoin 0.6.0 on GitHub",
        url: "https://github.com/bitcoin/bitcoin/releases/tag/v0.6.0",
      },
    ],
    releaseId: "0.6.0",
  },
  {
    id: "softfork-bip16",
    date: "2012-04-01",
    category: "softfork",
    era: "qt",
    people: ["gavin-andresen"],
    title: "P2SH takes effect (BIP 16)",
    summary:
      "The BIP 16 soft fork activates on the network: an address starting with 3 can now spend with a script whose hash is in the address, instead of a bare public key. It is Pay to Script Hash, the idea that BIP 13 had already formatted as an address and that turns the script into an address. The first block under the rule is 173805. Multisig with several keys, treasuries and, later, wrapped SegWit would all pass through here.",
    facts: [
      { label: "Block", value: "173805" },
      { label: "Date", value: "April 1, 2012" },
    ],
    bips: [16, 13],
    sources: [
      { label: "BIP 16 — Pay to Script Hash", url: bipUrl(16) },
      { label: "Block 173805 on Blockstream", url: blockstreamBlock(173805) },
      {
        label: "Bitcoin Wiki — Pay to script hash",
        url: "https://en.bitcoin.it/wiki/Pay_to_script_hash",
      },
    ],
    releaseId: "0.6.0",
  },
  {
    id: "halving-2012",
    date: "2012-11-28",
    category: "halving",
    era: "qt",
    title: "First halving",
    summary:
      "Block 210,000 cuts the reward from 50 to 25 BTC per block. Half of all bitcoins that will ever exist are already in circulation: 10,500,000 BTC. It is the first test that the protocol's monetary policy works without anyone's decision — and the price, then around 12 dollars, was still a matter for a small community.",
    facts: [
      { label: "Block", value: "210,000 · Nov 28, 2012, 15:24 UTC" },
      { label: "Reward", value: "50 → 25 BTC" },
      { label: "Cumulative issuance", value: "10,500,000 BTC (50.0%)" },
      { label: "Price at the time", value: "≈ 12 USD" },
    ],
    sources: [
      { label: "Block 210,000 on Blockstream", url: blockstreamBlock(210000) },
      {
        label: "Bitcoin Wiki — Controlled supply",
        url: "https://en.bitcoin.it/wiki/Controlled_supply",
      },
      {
        label: "Halving prices and dates (btc-pulse)",
        url: "https://btc-pulse.com/bitcoin/bitcoin-halving-history-price-after-all-4-halvings/",
      },
    ],
  },
  {
    id: "bug-march-fork",
    date: "2013-03-11",
    category: "bug",
    era: "qt",
    title: "The network splits in two on 0.8",
    summary:
      "Block 225430 is valid for 0.8 nodes, which store the index in LevelDB, and invalid for 0.7: it exceeds a Berkeley DB lock limit. The pools still running 0.7 follow another chain and the network splits in two. For hours there are two histories. The solution is to ask the pools to go back to 0.7, and on March 18, 0.8.1 restores the old limit; the minority that had followed 0.8 is reorganized. 0.8.0 had changed its database for performance; it turned out that this change was, in practice, a consensus rule.",
    facts: [
      { label: "Block", value: "225430" },
      { label: "Cause", value: "Berkeley DB lock limit in 0.7" },
      { label: "Resolved in", value: "Bitcoin 0.8.1, March 18, 2013" },
    ],
    sources: [
      {
        label: "bitcoin.org — 11/12 March 2013 Chain Fork Information",
        url: "https://bitcoin.org/en/alert/2013-03-11-chain-fork",
      },
      { label: "Block 225430 on Blockstream", url: blockstreamBlock(225430) },
      { label: "Wikipedia — History of bitcoin", url: wiki("History_of_bitcoin") },
    ],
    releaseId: "0.8.1",
  },
  {
    id: "softfork-bip34",
    date: "2013-03-25",
    category: "softfork",
    era: "qt",
    people: ["gavin-andresen"],
    title: "Block height becomes mandatory (BIP 34)",
    summary:
      "Starting at block 227931, nodes stop accepting version 1 blocks: each block must carry its height in the coinbase, and that rule is only proven when version 2 of BIP 34 becomes required. The change gives locktimes a height reference and closes the door to txids duplicated by a mining accident. v2 blocks had already begun at block 224413; the door to v1 closes on this date.",
    facts: [
      { label: "Block", value: "227931" },
      { label: "v2 blocks since", value: "224413 (March 5, 2013)" },
    ],
    bips: [34],
    sources: [
      { label: "BIP 34 — Block v2, Height in Coinbase", url: bipUrl(34) },
      { label: "Block 227931 on Blockstream", url: blockstreamBlock(227931) },
      {
        label: "Bitcoin 0.7.0 on GitHub",
        url: "https://github.com/bitcoin/bitcoin/releases/tag/v0.7.0",
      },
    ],
    releaseId: "0.7.0",
  },
  {
    id: "death-kleiman",
    date: "2013-04-26",
    category: "death",
    era: "qt",
    people: ["dave-kleiman", "craig-wright"],
    title: "Dave Kleiman",
    summary:
      "Dave Kleiman, an American forensics specialist, army veteran and paraplegic since a motorcycle accident in 1995, dies at 46. In 2015, Craig Wright would say that Kleiman had been his partner in creating Bitcoin; in 2018 Kleiman's estate sued Wright and, in 2021, a jury sided with the estate, but with a $100 million award instead of the more than $25 billion sought. No claim proved that Kleiman was Satoshi; in 2024, a British court ruled that Wright is not either.",
    facts: [
      { label: "Age", value: "46 years old" },
      { label: "Dispute", value: "Kleiman vs. Craig Wright (2018–2021)" },
    ],
    sources: [{ label: "Wikipedia — Dave Kleiman", url: wiki("Dave_Kleiman") }],
  },
  {
    id: "arrest-ulbricht",
    date: "2013-10-01",
    category: "arrest",
    era: "qt",
    people: ["ross-ulbricht"],
    title: "Ross Ulbricht is arrested in San Francisco",
    summary:
      "The FBI detains Ross Ulbricht at a library in Glen Park, San Francisco, and shuts down the Silk Road, the black market that ran on the Tor network and accepted only bitcoins. Ulbricht, who presented himself as “Dread Pirate Roberts”, is sentenced in 2015 to life in prison without the possibility of parole. On January 21, 2025, he is pardoned by President Trump. The case showed the footprint a public chain leaves: the evidence went through addresses and transactions of the site itself.",
    facts: [
      { label: "Sentence", value: "Life in prison (2015)" },
      { label: "Pardon", value: "January 21, 2025" },
    ],
    sources: [
      { label: "Wikipedia — Ross Ulbricht", url: wiki("Ross_Ulbricht") },
      {
        label: "DOJ — Ross Ulbricht sentencing (2015)",
        url: "https://www.justice.gov/archives/opa/pr/ross-ulbricht-sentenced-manhattan-federal-court-life-prison",
      },
    ],
  },
  {
    id: "market-bubble-2013",
    date: "2013-12-04",
    category: "market",
    era: "qt",
    title: "The 2013 bubble",
    summary:
      "Between April and December 2013, bitcoin goes from about 13 dollars to more than 1,000. In April, the run to 266 dollars in a few hours ends in a drop of about 70% after problems at Mt. Gox. In the fall, Chinese speculation takes the price from 200 dollars (November 3) to about 1,150–1,240 dollars (December 4), and on December 5 the Chinese central bank bans banks from dealing in bitcoin. A long decline follows: the price reaches about 172 dollars in January 2015, and the bankruptcy of Mt. Gox in February 2014 makes the damage worse.",
    facts: [
      { label: "High", value: "≈ 1,150–1,240 USD (Dec 4, 2013)" },
      { label: "Before", value: "266 USD (Apr 10, 2013) → ~70% drop in days" },
      { label: "Next low", value: "≈ 172 USD (Jan 14, 2015)" },
    ],
    sources: [
      { label: "Wikipedia — History of bitcoin", url: wiki("History_of_bitcoin") },
      {
        label: "Fortune — Bitcoin bubbles and crashes",
        url: "https://fortune.com/2017/09/18/bitcoin-crash-history/",
      },
      {
        label: "Royal Society Open Science — Dissection of Bitcoin’s bubble history",
        url: "https://royalsocietypublishing.org/rsos/article/6/7/180643/95246/Dissection-of-Bitcoin-s-multiscale-bubble-history",
      },
    ],
  },
  {
    id: "arrest-shrem",
    date: "2014-01-27",
    category: "arrest",
    era: "core",
    people: ["charlie-shrem"],
    title: "Charlie Shrem is detained at JFK",
    summary:
      "Charlie Shrem, co-founder and CEO of BitInstant and vice chairman of the Bitcoin Foundation, is detained at JFK airport in New York and charged with money laundering linked to the Silk Road: between 2011 and 2013, BitInstant allegedly exchanged more than a million dollars in bitcoins with Robert Faiella, “BTCKing”. Shrem pleads guilty in September 2014 and is sentenced in December to two years in prison. It was the first major arrest of a top name in the ecosystem.",
    facts: [
      { label: "Arrest", value: "January 26, 2014 (reported January 27)" },
      { label: "Sentence", value: "2 years in prison (December 19, 2014)" },
    ],
    sources: [
      {
        label: "DOJ — Shrem and Faiella charges (Jan 27, 2014)",
        url: "https://www.justice.gov/archive/usao/nys/pressreleases/January14/SchremFaiellaChargesPR.php",
      },
      {
        label: "DOJ — Charlie Shrem sentencing (Dec 19, 2014)",
        url: "https://www.justice.gov/archive/usao/nys/pressreleases/December14/ShremCharlieSentencingPR.php",
      },
      { label: "Wikipedia — Charlie Shrem", url: wiki("Charlie_Shrem") },
    ],
  },
  {
    id: "scam-mtgox",
    date: "2014-02-28",
    category: "scam",
    era: "core",
    people: ["mark-karpeles", "jed-mccaleb"],
    title: "Mt. Gox files for bankruptcy",
    summary:
      "After halting bitcoin withdrawals on February 7 and disappearing from the internet on the 24th, Mt. Gox, once the world's largest exchange, files for creditor protection in Tokyo. It says it has lost about 750,000 bitcoins belonging to customers and 100,000 of its own — about 850,000, then more than 450 million dollars. The investigation found 200,000 BTC in an old wallet format, which did not explain the rest. The exchange never operated again; the creditor reimbursement process dragged on for a decade.",
    facts: [
      { label: "BTC missing", value: "~850,000 (750,000 from customers)" },
      { label: "Bankruptcy", value: "February 28, 2014" },
    ],
    sources: [
      { label: "Wikipedia — Mt. Gox", url: wiki("Mt._Gox") },
      { label: "Bitcoin Wiki — Mt. Gox", url: "https://en.bitcoin.it/wiki/Mt._Gox" },
    ],
  },
  {
    id: "bug-heartbleed",
    date: "2014-04-07",
    category: "bug",
    era: "core",
    title: "Heartbleed",
    summary:
      "Heartbleed becomes public, a flaw in OpenSSL that allows reading memory of servers and clients that use the library. Bitcoin Core used OpenSSL for network connections and signature verification; there was no proof that keys had leaked from the network, but anyone running a node should assume the flaw. The next day, April 8, 0.9.1 comes out with the library fixed. The scare accelerated the move of OpenSSL out of the signing path: 0.10.0 begins to put libsecp256k1 alongside it.",
    facts: [
      { label: "Disclosed", value: "April 7, 2014" },
      { label: "Fix", value: "Bitcoin Core 0.9.1 (April 8, 2014)" },
      { label: "CVE", value: "CVE-2014-0160" },
    ],
    sources: [
      { label: "heartbleed.com", url: "https://heartbleed.com/" },
      { label: "Wikipedia — Heartbleed", url: wiki("Heartbleed") },
      {
        label: "Bitcoin Core 0.9.1 on GitHub",
        url: "https://github.com/bitcoin/bitcoin/releases/tag/v0.9.1",
      },
    ],
    releaseId: "0.9.1",
  },
  {
    id: "death-finney",
    date: "2014-08-28",
    category: "death",
    era: "core",
    people: ["hal-finney"],
    title: "Hal Finney",
    summary:
      "Hal Finney, the recipient of Satoshi's first transfer, dies at 58. A PGP engineer, he wrote the first reusable proof-of-work system (RPOW) and was one of the first to run bitcoin.exe; on January 11, 2009, he had written “Running bitcoin” on the forum. Diagnosed with amyotrophic lateral sclerosis in 2009, he continued to write and discuss Bitcoin until near the end.",
    facts: [
      { label: "Age", value: "58 years old" },
      { label: "First transfer", value: "10 BTC from Satoshi, block 170" },
    ],
    sources: [{ label: "Wikipedia — Hal Finney", url: wiki("Hal_Finney_(computer_scientist)") }],
  },
  {
    id: "lightning-whitepaper",
    date: "2015-02-28",
    category: "lightning",
    era: "core",
    people: ["joseph-poon", "thaddeus-dryja"],
    title: "The Lightning Network white paper",
    summary:
      "Joseph Poon and Thaddeus Dryja publish the first version of the Lightning Network white paper: “The Bitcoin Lightning Network: Scalable Off-Chain Instant Payments”. The idea is bidirectional payment channels, opened on-chain and then used off-chain, with time locks that allow routing payments through a network of channels (HTLC). The text on the Lightning website, dated January 14, 2016, is the final version; the first one, from February 2015, appeared when the idea of payment channels was still a research proposal.",
    facts: [
      { label: "Authors", value: "Joseph Poon and Thaddeus Dryja" },
      { label: "First version", value: "February 28, 2015 (v0.5)" },
      { label: "Final version", value: "January 14, 2016" },
    ],
    sources: [
      { label: "Wikipedia — Lightning Network", url: wiki("Lightning_Network") },
      { label: "lightning.network — white paper", url: "https://lightning.network/" },
      {
        label: "PDF — Lightning Network whitepaper",
        url: "https://lightning.network/lightning-network-paper.pdf",
      },
    ],
  },
  {
    id: "softfork-bip66",
    date: "2015-07-04",
    category: "softfork",
    era: "core",
    people: ["pieter-wuille"],
    title: "Strict DER signatures (BIP 66)",
    summary:
      "Starting at block 363725 — July 4, 2015 — nodes reject ECDSA signatures that are not in strict DER encoding. BIP 66 closes the door to “relaxed” signatures that different implementations interpreted differently: one more step toward all nodes agreeing on exactly what a valid transaction is. The code had already entered 0.10.0; activation on the network was signaled by miners and arrived in the summer.",
    facts: [
      { label: "Block", value: "363725" },
      { label: "Code since", value: "Bitcoin Core 0.10.0" },
    ],
    bips: [66],
    sources: [
      { label: "BIP 66 — Strict DER signatures", url: bipUrl(66) },
      { label: "Block 363725 on Blockstream", url: blockstreamBlock(363725) },
    ],
    releaseId: "0.10.0",
  },
  {
    id: "hardfork-xt",
    date: "2015-08-15",
    category: "hardfork",
    era: "core",
    people: ["gavin-andresen", "mike-hearn"],
    title: "Bitcoin XT, the first major schism",
    summary:
      "Gavin Andresen and Mike Hearn publish Bitcoin XT, a client that implements BIP 101: 8 MB blocks that double every two years, activated when 75% of the blocks in a 1,000-block window are mined by XT. From August 2015 onward, the block size debate stops being technical and becomes political. XT never reaches the 75% threshold and, within less than a year, support withers; the client remains a minority and the disagreement over governance still divides the discussion.",
    facts: [
      { label: "Version", value: "v0.11A, August 15, 2015" },
      { label: "Proposal", value: "BIP 101: 8 MB blocks" },
      { label: "Threshold", value: "75% of blocks" },
    ],
    sources: [
      { label: "Wikipedia — List of bitcoin forks", url: wiki("List_of_bitcoin_forks") },
      {
        label: "Bitcoin XT v0.11A release (archived)",
        url: "https://web.archive.org/web/20150816013533/https://github.com/bitcoinxt/bitcoinxt/releases/tag/v0.11A",
      },
      {
        label: "BIP 101 — Increase maximum block size",
        url: "https://github.com/bitcoin/bips/blob/master/bip-0101.mediawiki",
      },
    ],
  },
  {
    id: "softfork-bip65",
    date: "2015-12-14",
    category: "softfork",
    era: "core",
    people: ["peter-todd"],
    title: "CHECKLOCKTIMEVERIFY (BIP 65)",
    summary:
      "Block 388381 activates BIP 65: the new opcode OP_CHECKLOCKTIMEVERIFY allows locking an output until a future date or block height, right in the script. Until then, a locktime only prevented mining before the deadline; with the opcode, the money really stays put — it is the basis of “savings wallets”, payment channels and, later, time-based contracts that Lightning and Taproot would use. The code had been merged in 0.12.0 and backported to 0.11.2 and 0.10.4.",
    facts: [
      { label: "Block", value: "388381" },
      { label: "Code since", value: "Bitcoin Core 0.12.0" },
    ],
    bips: [65],
    sources: [
      { label: "BIP 65 — OP_CHECKLOCKTIMEVERIFY", url: bipUrl(65) },
      { label: "Block 388381 on Blockstream", url: blockstreamBlock(388381) },
    ],
    releaseId: "0.12.0",
  },
  {
    id: "softfork-csv",
    date: "2016-07-04",
    category: "softfork",
    era: "core",
    title: "CHECKSEQUENCEVERIFY (BIP 68, 112 and 113)",
    summary:
      "Another July 4, another soft fork: block 419328 activates CSV. OP_CHECKSEQUENCEVERIFY (BIP 112) allows locking an output for a relative period — 100 blocks, or a time, after the previous output was spent — counted with median-time-past (BIP 113) and BIP 68 sequence numbers. It is the calendar of the second argument: relative instead of absolute deadlines, the missing piece for the bidirectional payment channels that led to the Lightning Network. The code entered in the 0.12.1 patch.",
    facts: [
      { label: "Block", value: "419328" },
      { label: "Code since", value: "Bitcoin Core 0.12.1" },
    ],
    bips: [68, 112, 113],
    sources: [
      { label: "BIP 112 — CHECKSEQUENCEVERIFY", url: bipUrl(112) },
      { label: "Block 419328 on Blockstream", url: blockstreamBlock(419328) },
    ],
    releaseId: "0.12.0",
  },
  {
    id: "halving-2016",
    date: "2016-07-09",
    category: "halving",
    era: "core",
    title: "Second halving",
    summary:
      "Block 420,000 cuts the reward to 12.5 BTC and brings cumulative issuance to 15,750,000 BTC — three quarters of the total. The block was mined at 16:46 UTC and the price was around 650 dollars; a year later it was above 2,500.",
    facts: [
      { label: "Block", value: "420,000 · Jul 9, 2016, 16:46 UTC" },
      { label: "Reward", value: "25 → 12.5 BTC" },
      { label: "Cumulative issuance", value: "15,750,000 BTC (75.0%)" },
      { label: "Price at the time", value: "≈ 650 USD" },
    ],
    sources: [
      { label: "Block 420,000 on Blockstream", url: blockstreamBlock(420000) },
      {
        label: "Bitcoin Wiki — Controlled supply",
        url: "https://en.bitcoin.it/wiki/Controlled_supply",
      },
      {
        label: "Halving prices and dates (btc-pulse)",
        url: "https://btc-pulse.com/bitcoin/bitcoin-halving-history-price-after-all-4-halvings/",
      },
    ],
  },
  {
    id: "scam-bitfinex",
    date: "2016-08-02",
    category: "scam",
    era: "core",
    people: ["ilya-lichtenstein", "heather-morgan"],
    title: "Bitfinex: 119,756 BTC stolen",
    summary:
      "The Hong Kong exchange Bitfinex announces a security breach: 119,756 bitcoins leave the hot wallet, then about 72 million dollars. Bitfinex spreads the loss across customers in “recovery tokens” and continues to operate. Only in February 2022 does the US Department of Justice announce the arrest of Ilya Lichtenstein and Heather Morgan and the seizure of nearly 3.6 billion dollars in bitcoins from the funds; Lichtenstein would later confess to being the author of the hack.",
    facts: [
      { label: "BTC stolen", value: "119,756" },
      { label: "Value in 2016", value: "~72M USD" },
      { label: "Seizure in 2022", value: "~3.6B USD" },
    ],
    sources: [
      { label: "Wikipedia — 2016 Bitfinex hack", url: wiki("2016_Bitfinex_hack") },
      {
        label: "DOJ — Arrest and seizure (Feb 8, 2022)",
        url: "https://www.justice.gov/opa/pr/two-arrested-alleged-conspiracy-launder-45-billion-stolen-cryptocurrency",
      },
    ],
  },
  {
    id: "arrest-vinnik",
    date: "2017-07-25",
    category: "arrest",
    era: "core",
    people: ["alexander-vinnik"],
    title: "Alexander Vinnik is detained in Greece",
    summary:
      "Alexander Vinnik, one of those responsible for BTC-e, is detained in Ouranoupoli, northern Greece, at the request of the United States, which accuses him of laundering billions through the exchange. BTC-e, which had operated since 2011, is shut down soon after. Vinnik is extradited to the US in August 2022 and pleads guilty to conspiracy to commit money laundering; on February 12, 2025, he is released as part of a swap with Russia that involved American teacher Marc Fogel.",
    facts: [
      { label: "Arrest", value: "July 25, 2017, Ouranoupoli" },
      { label: "Extradition to the US", value: "August 4, 2022" },
      { label: "Released", value: "February 12, 2025" },
    ],
    sources: [{ label: "Wikipedia — Alexander Vinnik", url: wiki("Alexander_Vinnik") }],
  },
  {
    id: "hardfork-bch",
    date: "2017-08-01",
    category: "hardfork",
    era: "core",
    people: ["roger-ver", "jihan-wu"],
    title: "Bitcoin Cash splits off",
    summary:
      "At 13:16 UTC, block 478558 closes the part of history that the two chains still share. Bitcoin Cash, backed by miners and companies that wanted bigger blocks without SegWit, departs for its own chain with 8 MB blocks. The Bitcoin that remains reaches SegWit three weeks later. Anyone who held bitcoins received an equal amount of BCH; starting at block 478559, each chain has its own blocks, its own nodes and its own history.",
    facts: [
      { label: "Last common block", value: "478558" },
      { label: "Next block", value: "478559, on the BCH chain only" },
      { label: "Block size", value: "8 MB" },
    ],
    sources: [
      { label: "Wikipedia — Bitcoin Cash", url: wiki("Bitcoin_Cash") },
      { label: "Block 478558 on Blockstream", url: blockstreamBlock(478558) },
      { label: "Wikipedia — List of bitcoin forks", url: wiki("List_of_bitcoin_forks") },
    ],
  },
  {
    id: "softfork-segwit",
    date: "2017-08-24",
    category: "softfork",
    era: "core",
    people: ["pieter-wuille"],
    title: "SegWit takes effect (BIP 141)",
    summary:
      "Block 481824 is the last one in which nodes can ignore the witness: from here on SegWit is active. The witness moves out of the txid and into a separate field, which eliminates transaction malleability and creates block weight (4 million weight units, not bytes). The path was anything but peaceful: the code entered 0.13.0, the mainnet rules in 0.13.1, and the end of the impasse combined the threat of a node-activated soft fork (BIP 148, on August 1) with miners' proposal to lower the signaling threshold to 80% (BIP 91). On August 9, 100% of blocks were signaling.",
    facts: [
      { label: "Block", value: "481824" },
      { label: "Block weight", value: "4 million weight units" },
    ],
    bips: [141, 143, 147],
    sources: [
      { label: "Wikipedia — SegWit", url: wiki("SegWit") },
      { label: "Block 481824 on Blockstream", url: blockstreamBlock(481824) },
      { label: "BIP 141 — Segregated Witness", url: bipUrl(141) },
    ],
    releaseId: "0.15.0",
  },
  {
    id: "hardfork-btg",
    date: "2017-10-24",
    category: "hardfork",
    era: "core",
    title: "Bitcoin Gold",
    summary:
      "Block 491407 splits off Bitcoin Gold, a fork that repeats Bitcoin's distribution and swaps proof of work from SHA-256 to Equihash, so that those with GPUs could mine again. The launch was criticized for its haste and for including a pre-mine for the developers. In May 2018, a 51% attack on the network showed the weaknesses of a fork with little hashrate.",
    facts: [
      { label: "Block", value: "491407" },
      { label: "Algorithm", value: "Equihash" },
    ],
    sources: [
      { label: "Wikipedia — Bitcoin Gold", url: wiki("Bitcoin_Gold") },
      { label: "Block 491407 on Blockstream", url: blockstreamBlock(491407) },
    ],
  },
  {
    id: "scam-onecoin",
    date: "2017-10-25",
    category: "scam",
    era: "core",
    people: ["ruja-ignatova", "sebastian-greenwood"],
    title: "OneCoin and the disappearance of the “Cryptoqueen”",
    summary:
      "On October 12, 2017, a federal court in New York charges Ruja Ignatova, founder of OneCoin, with fraud. On October 25, the Bulgarian lawyer travels from Sofia to Athens and is never seen again. OneCoin was never a cryptocurrency: it had no chain or mining, only a central server and “education” packages that promoters sold door to door, in a scheme that, according to prosecutors, brought in more than 4 billion dollars. Co-founder Sebastian Greenwood was sentenced to 20 years in 2023; Ignatova remains a fugitive and, since 2022, has been on the FBI's ten most wanted list.",
    facts: [
      { label: "Last seen", value: "October 25, 2017, Athens" },
      { label: "Alleged value", value: "~4 billion USD" },
      { label: "Co-founder", value: "Sebastian Greenwood: 20 years (2023)" },
    ],
    sources: [
      {
        label: "FBI — Ruja Ignatova (Ten Most Wanted)",
        url: "https://www.fbi.gov/wanted/topten/ruja-ignatova",
      },
      { label: "Wikipedia — OneCoin", url: wiki("OneCoin") },
    ],
  },
  {
    id: "hardfork-s2x",
    date: "2017-11-08",
    category: "hardfork",
    era: "core",
    people: ["jeff-garzik"],
    title: "SegWit2x: the fork that never happened",
    summary:
      "The New York agreement promised the rest: after SegWit in August, a hard fork in November for 2 MB blocks, at block 494,784. As dissident node operators organized, supporters of 2x realized they no longer had consensus. On November 8, 2017, the SegWit2x team cancels the 2 MB part scheduled for the following week. Without a “2x” chain, the network remained single — and Bitcoin moved on without the change.",
    facts: [
      { label: "Announcement", value: "November 8, 2017" },
      { label: "Planned block", value: "494,784 (November 16, 2017)" },
      { label: "Fork block", value: "none" },
    ],
    sources: [
      { label: "Wikipedia — Bitcoin scalability", url: wiki("Bitcoin_scalability") },
      { label: "Bitcoin Wiki — SegWit2x", url: "https://en.bitcoin.it/wiki/SegWit2x" },
      {
        label: "bitcoin-segwit2x list — cancellation announcement",
        url: "https://web.archive.org/web/20180101035750/https://lists.linuxfoundation.org/pipermail/bitcoin-segwit2x/2017-November/000685.html",
      },
    ],
  },
  {
    id: "market-bubble-2017",
    date: "2017-12-17",
    category: "market",
    era: "core",
    title: "The 2017 bubble",
    summary:
      "After two years of crawling, the price soars in 2017: from less than 1,000 dollars in January to 19,783 dollars on December 17, on the CoinDesk Bitcoin Price Index. It is the year of Ethereum ICOs, bitcoin futures on the CME and Cboe (December 2017), parents buying bitcoin for their children and queues on the forums. By February 2018 it was already below 7,000 dollars and in December 2018 it touched 3,200 — two years to recover.",
    facts: [
      { label: "High", value: "19,783 USD (Dec 17, 2017, CoinDesk)" },
      { label: "Start of year", value: "≈ 1,000 USD (Jan 2017)" },
      { label: "Next low", value: "≈ 3,200 USD (Dec 15, 2018)" },
    ],
    sources: [
      {
        label: "CoinDesk — Bitcoin drops below $15k, down 25% from all-time high",
        url: "https://www.coindesk.com/markets/2017/12/22/bitcoin-price-drops-below-15k-down-25-from-all-time-high",
      },
      {
        label: "CoinDesk — Bank of America: bitcoin bubble is already popping",
        url: "https://www.coindesk.com/markets/2018/04/11/bank-of-america-bitcoin-bubble-is-already-popping/",
      },
      {
        label: "Halving prices and dates (btc-pulse)",
        url: "https://btc-pulse.com/bitcoin/bitcoin-halving-history-price-after-all-4-halvings/",
      },
    ],
  },
  {
    id: "lightning-first-payment",
    date: "2017-12-28",
    category: "lightning",
    era: "core",
    people: ["alex-bosworth"],
    title: "The first real Lightning payment",
    summary:
      "Alex Bosworth, of Lightning Labs, pays his phone bill with real bitcoin over a Lightning channel with Bitrefill — with no fee and in seconds. The tweet, from December 28, 2017, is the first payment for a good or service with real money on Lightning. Three weeks earlier, on December 6, the three implementations (lnd, eclair and c-lightning) had announced the 1.0 specification and the first interoperable payments on mainnet.",
    facts: [
      { label: "Payment", value: "December 28, 2017" },
      { label: "First mainnet tests", value: "December 6, 2017" },
      { label: "Cost", value: "Zero (instant)" },
    ],
    sources: [
      {
        label: "CoinDesk — Bitrefill runs successful Lightning transaction test",
        url: "https://www.coindesk.com/markets/2017/12/29/payment-provider-bitrefill-runs-successful-lightning-transaction-test",
      },
      {
        label: "Bitcoin.com News — First real Lightning payment via Bitrefill",
        url: "https://news.bitcoin.com/first-real-bitcoin-lightning-network-payment-completed-via-bitrefill/",
      },
      {
        label: "Bitcoin Magazine — Lightning protocol 1.0 and first mainnet payments",
        url: "https://bitcoinmagazine.com/technical/developers-release-lightning-protocol-10-perform-successful-interoperability-tests",
      },
    ],
  },
  {
    id: "scam-bitconnect",
    date: "2018-01-16",
    category: "scam",
    era: "core",
    people: ["satish-kumbhani", "glenn-arcaro"],
    title: "BitConnect shuts down",
    summary:
      "After Texas issued a cease-and-desist order on January 3, BitConnect — a scheme that paid returns with new investors' coins and promised a magic trading “bot” — announces on January 16, 2018 that it is closing the exchange and the lending program. BCC plunges 92% in less than a day. The SEC would later call it a Ponzi scheme and sue founder Satish Kumbhani and promoter Glenn Arcaro; “BitConnect” ended up as a memory of the 2017 bubble.",
    facts: [
      { label: "Closure", value: "January 16, 2018" },
      { label: "BCC drop", value: "~92%" },
      { label: "Founder", value: "Satish Kumbhani" },
    ],
    sources: [
      { label: "Wikipedia — Bitconnect", url: wiki("Bitconnect") },
      {
        label: "SEC — Lawsuit against BitConnect (2021)",
        url: "https://www.sec.gov/newsroom/press-releases/2021-172",
      },
    ],
  },
  {
    id: "lightning-beta",
    date: "2018-03-15",
    category: "lightning",
    era: "core",
    people: ["elizabeth-stark", "olaoluwa-osuntokun", "rusty-russell", "jack-dorsey"],
    title: "lnd 0.4-beta: Lightning opens to the public",
    summary:
      "Lightning Labs releases lnd 0.4-beta, the first Lightning version designed to run on mainnet with real money. The warning was to use only small amounts; eclair followed on March 28 and Blockstream's c-lightning shortly after. The following year, the Lightning payment “torch” passed through dozens of people, from hodlonaut to Jack Dorsey.",
    facts: [
      { label: "Release", value: "lnd 0.4-beta · March 15, 2018" },
      { label: "Implementations", value: "lnd, eclair (Mar 28, 2018), c-lightning" },
      { label: "Torch", value: "January 19, 2019 (hodlonaut)" },
    ],
    sources: [
      {
        label: "Lightning Labs — Announcing our first Lightning mainnet release, lnd 0.4-beta",
        url: "https://lightning.engineering/posts/2018-03-15-lnd-beta/",
      },
      {
        label: "Bitcoin Magazine — The history of Lightning: from brainstorm to beta",
        url: "https://bitcoinmagazine.com/technical/history-lightning-brainstorm-beta",
      },
    ],
  },
  {
    id: "bug-cve-2018-17144",
    date: "2018-09-17",
    category: "bug",
    era: "core",
    people: ["matt-corallo"],
    title: "CVE-2018-17144: the inflation that never came to be",
    summary:
      "On September 17, 2018, an anonymous researcher reports a flaw that crashes the node; hours later, Matt Corallo realizes the same bug is worse: in versions 0.15.x and 0.16.0–0.16.2, a transaction inside a block could spend the same output twice, provided it was created in an earlier block, and the miner could claim double the value. There were no known exploitation attempts. On September 18, 0.16.3 and 0.17.0rc4 are released; on the 20th, the flaw is disclosed. The optimization that opened the bug had entered 0.14; those on 0.14.x only got the node crash, and earlier versions did not have the problem.",
    facts: [
      { label: "Reported", value: "September 17, 2018" },
      { label: "Fix", value: "0.16.3 and 0.17.0rc4 (September 18, 2018)" },
      { label: "Disclosure", value: "September 20, 2018" },
    ],
    sources: [
      {
        label: "Bitcoin Core — Disclosure of CVE-2018-17144",
        url: "https://bitcoincore.org/en/2018/09/20/notice/",
      },
      { label: "Wikipedia — History of bitcoin", url: wiki("History_of_bitcoin") },
    ],
    releaseId: "0.17.0",
  },
  {
    id: "hardfork-bsv",
    date: "2018-11-15",
    category: "hardfork",
    era: "core",
    people: ["craig-wright", "calvin-ayre"],
    title: "Bitcoin Cash splits between ABC and SV",
    summary:
      "On November 15, 2018, the Bitcoin Cash chain splits in two: on one side, Bitcoin ABC, which wants to extend the script with new opcodes; on the other, Bitcoin SV, led by Craig Wright and Calvin Ayre, which defends the original script and much larger blocks. The dispute — called a “hash war” — has an asset worth BCH being mined with borrowed hash. BSV is delisted from Binance in April 2019; in 2024, a British court rules that Craig Wright is not Satoshi Nakamoto.",
    facts: [
      { label: "Split block", value: "556766, on the BCH chain" },
      { label: "Sides", value: "Bitcoin ABC vs. Bitcoin SV" },
    ],
    sources: [
      { label: "Wikipedia — Bitcoin Satoshi Vision", url: wiki("Bitcoin_Satoshi_Vision") },
      { label: "Wikipedia — Bitcoin Cash", url: wiki("Bitcoin_Cash") },
      { label: "Wikipedia — List of bitcoin forks", url: wiki("List_of_bitcoin_forks") },
    ],
  },
  {
    id: "death-cotten",
    date: "2018-12-09",
    category: "death",
    era: "core",
    people: ["gerald-cotten"],
    title: "Gerald Cotten",
    summary:
      "Gerald Cotten, founder of QuadrigaCX, Canada's largest Bitcoin exchange, dies at 30 in Jaipur, India, according to his widow, from septic shock. The death only becomes public in January 2019, when the exchange tries to obtain creditor protection: Cotten allegedly held the only keys to the cold wallets. About 190 million dollars (250 million Canadian dollars) were missing for 115,000 customers. In 2020, the Ontario Securities Commission concluded that Quadriga was a fraud — “an old-fashioned Ponzi scheme wrapped in modern technology” — and that Cotten had created pseudonymous accounts with fictitious balances during his lifetime.",
    facts: [
      { label: "Date", value: "December 9, 2018" },
      { label: "Missing", value: "~190M USD (115,000 customers)" },
      { label: "Conclusion", value: "Fraud/Ponzi (OSC, June 2020)" },
    ],
    sources: [
      { label: "Wikipedia — QuadrigaCX", url: wiki("Quadriga_(cryptocurrency_exchange)") },
      {
        label: "Ontario Securities Commission — QuadrigaCX report",
        url: "https://www.osc.gov.on.ca/quadrigacxreport/",
      },
    ],
  },
  {
    id: "halving-2020",
    date: "2020-05-11",
    category: "halving",
    era: "core",
    title: "Third halving",
    summary:
      "Block 630,000 lowers the reward to 6.25 BTC and cumulative issuance to 18,375,000 BTC (87.5%). The halving arrived with the world in a pandemic and the price around 8,600 dollars; in the following months, publicly traded companies began buying bitcoin for their balance sheets.",
    facts: [
      { label: "Block", value: "630,000 · May 11, 2020, 19:23 UTC" },
      { label: "Reward", value: "12.5 → 6.25 BTC" },
      { label: "Cumulative issuance", value: "18,375,000 BTC (87.5%)" },
      { label: "Price at the time", value: "≈ 8,600 USD" },
    ],
    sources: [
      { label: "Block 630,000 on Blockstream", url: blockstreamBlock(630000) },
      {
        label: "Bitcoin Wiki — Controlled supply",
        url: "https://en.bitcoin.it/wiki/Controlled_supply",
      },
      {
        label: "Halving prices and dates (btc-pulse)",
        url: "https://btc-pulse.com/bitcoin/bitcoin-halving-history-price-after-all-4-halvings/",
      },
    ],
  },
  {
    id: "market-el-salvador",
    date: "2021-09-07",
    category: "market",
    era: "modern",
    people: ["nayib-bukele"],
    title: "El Salvador: bitcoin as legal tender",
    summary:
      "El Salvador becomes the first country to give bitcoin legal tender status, alongside the dollar. The Bitcoin Law was approved on June 9, 2021 with 62 votes out of 84 and took effect three months later; merchants were required to accept, and the Government launched the Chivo wallet with a 30-dollar bonus for anyone who installed it. Adoption fell far short of what was announced: an NBER survey showed that most people stopped using the wallet after spending the bonus. In January 2025, as a condition of a 1.4 billion dollar IMF loan, parliament approved a reform that made acceptance voluntary.",
    facts: [
      { label: "Law approved", value: "June 9, 2021 (62 of 84 votes)" },
      { label: "In force", value: "September 7, 2021" },
      { label: "Wallet", value: "Chivo, with a 30 USD bonus" },
      { label: "Reform", value: "January 29, 2025: voluntary acceptance" },
    ],
    sources: [
      { label: "Wikipedia — Bitcoin Law", url: wiki("Bitcoin_Law") },
      { label: "Wikipedia — Bitcoin in El Salvador", url: wiki("Bitcoin_in_El_Salvador") },
      {
        label: "IMF — El Salvador: Selected Issues (2025)",
        url: "https://www.elibrary.imf.org/view/journals/002/2025/068/article-A001-en.xml",
      },
      {
        label: "Reuters — El Salvador approves reform after IMF deal",
        url: "https://www.reuters.com/world/americas/lawmakers-el-salvador-rush-new-bitcoin-reform-after-imf-deal-2025-01-30/",
      },
    ],
  },
  {
    id: "market-bubble-2021",
    date: "2021-11-10",
    category: "market",
    era: "modern",
    people: ["michael-saylor", "brian-armstrong", "elon-musk", "sam-bankman-fried"],
    title: "The 2021 bubble",
    summary:
      "The 2021 cycle was the cycle of institutions: Tesla reveals a 1.5 billion dollar purchase in February, Coinbase debuts on Nasdaq in April and bitcoin passes 68,000 dollars on November 10 — the all-time high for more than two years. The summer had brought the mining ban in China. In 2022, rising interest rates, the collapse of Terra/Luna and the bankruptcy of FTX in November dragged the price down to about 15,700 dollars. The next cycle would only beat the record again in October 2025, with about 126,000 dollars.",
    facts: [
      { label: "High", value: "≈ 68,800 USD (Nov 10, 2021)" },
      { label: "Previous high", value: "19,783 USD (Dec 2017)" },
      { label: "Next low", value: "≈ 15,800 USD (Nov 21, 2022, after FTX)" },
      { label: "Next cycle", value: "≈ 126,000 USD (Oct 6, 2025)" },
    ],
    sources: [
      {
        label: "CoinDesk — Two years ago, bitcoin hit an all-time high",
        url: "https://www.coindesk.com/opinion/2023/11/09/2-years-ago-bitcoin-hit-an-all-time-high-is-another-rally-on-the-way",
      },
      {
        label: "Reuters — Bitcoin hits new all-time record high (Oct 6, 2025)",
        url: "https://www.reuters.com/business/bitcoin-hovers-near-all-time-high-2025-10-06/",
      },
      {
        label: "Halving prices and dates (btc-pulse)",
        url: "https://btc-pulse.com/bitcoin/bitcoin-halving-history-price-after-all-4-halvings/",
      },
    ],
  },
  {
    id: "softfork-taproot",
    date: "2021-11-14",
    category: "softfork",
    era: "modern",
    people: ["pieter-wuille", "gregory-maxwell"],
    title: "Taproot takes effect",
    summary:
      "At block 709632, Taproot — BIPs 340, 341 and 342 — becomes an active rule on the network. Schnorr signatures replace ECDSA on the main path, and a script tree (Tapscript) allows choosing, at spending time, between a single key or contracts with time locks, multisig and alternative branches: only the branch used appears on the chain. To an outside observer, a Taproot spend can look like an ordinary transaction. Miners signaled enough support in June 2021, through the Speedy Trial that 0.21.1 launched, and the rule became mandatory at this block.",
    facts: [
      { label: "Block", value: "709632" },
      { label: "Signaling", value: "Speedy Trial (90% in a difficulty period)" },
    ],
    bips: [340, 341, 342],
    sources: [
      { label: "BIP 341 — Taproot", url: bipUrl(341) },
      { label: "Block 709632 on Blockstream", url: blockstreamBlock(709632) },
      { label: "Bitcoin Core 0.21.1", url: "https://bitcoincore.org/en/releases/0.21.1/" },
    ],
    releaseId: "0.21.1",
  },
  {
    id: "lightning-adoption",
    date: "2022-01-18",
    category: "lightning",
    era: "modern",
    people: ["jack-dorsey", "brian-armstrong", "changpeng-zhao"],
    title: "Lightning reaches the big apps",
    summary:
      "Cash App, by Block, announces Lightning integration: users in the US can send bitcoin with no fees to any compatible wallet, using Spiral's LDK. It was not the first — Strike had already offered Lightning for Twitter tips since September 2021, and El Salvador reached people through Chivo — but it was the largest wallet to bring payment channels to millions of people without them ever seeing a channel. In July 2023 Binance opens deposits and withdrawals over Lightning; in April 2024 it is Coinbase's turn.",
    facts: [
      { label: "Cash App", value: "January 18, 2022" },
      { label: "Before", value: "Twitter Tips via Strike (Sep 2021); Chivo (Sep 2021)" },
      { label: "After", value: "Binance (Jul 2023); Coinbase (Apr 2024)" },
    ],
    sources: [
      {
        label: "TechCrunch — Block’s Cash App adopts Lightning Network",
        url: "https://techcrunch.com/2022/01/18/blocks-cash-app-adopts-lightning-network-for-free-bitcoin-payments/",
      },
      {
        label: "Blockstream — Lightning Network capacity and adoption",
        url: "https://help.blockstream.com/education/layers/lightning-network/lightning-network-capacity-and-adoption",
      },
    ],
  },
  {
    id: "arrest-lichtenstein",
    date: "2022-02-08",
    category: "arrest",
    era: "modern",
    people: ["ilya-lichtenstein", "heather-morgan"],
    title: "Ilya Lichtenstein and Heather Morgan arrested",
    summary:
      "The US Department of Justice announces the arrest in New York of Ilya Lichtenstein and Heather Morgan and the seizure of 94,636 bitcoins — then about 3.6 billion dollars — that were in a wallet linked to the 2016 Bitfinex hack. In August 2023, Lichtenstein pleaded guilty and admitted to being the hacker himself; in November 2024 he was sentenced to five years in prison. The couple also became known for the rap videos with which Heather Morgan promoted herself as “Razzlekhan”.",
    facts: [
      { label: "Seizure", value: "94,636 BTC (~3.6B USD)" },
      { label: "Sentence", value: "Lichtenstein: 5 years (November 2024)" },
    ],
    sources: [
      {
        label: "DOJ — Arrest and seizure (Feb 8, 2022)",
        url: "https://www.justice.gov/opa/pr/two-arrested-alleged-conspiracy-launder-45-billion-stolen-cryptocurrency",
      },
      { label: "Wikipedia — 2016 Bitfinex hack", url: wiki("2016_Bitfinex_hack") },
    ],
  },
  {
    id: "ordinals-launch",
    date: "2023-01-21",
    category: "ordinals",
    era: "modern",
    people: ["casey-rodarmor"],
    title: "Ordinals: data inscribed on satoshis",
    summary:
      "Casey Rodarmor launches the Ordinals protocol and the ord program: each satoshi receives a serial number and can be “inscribed” with content — text, images, videos — in the witness portion of a Taproot transaction. The first inscription had been made on December 14, 2022, in block 767,430: a 793-byte PNG. Because the witness counts as only a quarter of the weight, a block of 4 million weight units can carry up to about 4 MB of data. By February there were already hundreds of thousands of inscriptions, and blocks were filling up again.",
    facts: [
      { label: "Launch", value: "January 21, 2023 (ord)" },
      { label: "First inscription", value: "Dec 14, 2022 · block 767,430 · 793 bytes" },
      { label: "Where it lives", value: "Witness of Taproot transactions" },
      { label: "Cap per block", value: "≈ 4 MB (4,000,000 weight units)" },
    ],
    sources: [
      {
        label: "Casey Rodarmor — How Ordinals came to be",
        url: "https://rodarmor.com/blog/how-ordinals-came-to-be/",
      },
      { label: "Inscription 0 (ordinals.com)", url: "https://ordinals.com/inscription/0" },
      {
        label: "Chainalysis — Ordinals: a new innovation powering Bitcoin NFTs",
        url: "https://www.chainalysis.com/blog/ordinals-protocol-bitcoin-nfts/",
      },
    ],
  },
  {
    id: "ordinals-brc20",
    date: "2023-03-08",
    category: "ordinals",
    era: "modern",
    people: ["domo"],
    title: "BRC-20: tokens in text on Bitcoin",
    summary:
      "The pseudonym domo inscribes the first BRC-20 contract, ORDI, on March 8, 2023: a JSON with the operations deploy, mint and transfer, which anyone can read on-chain. In late April, the minting fever takes over the blocks. On May 1, Bitcoin sets a record of 682,000 transactions in a day; on May 7 and 8, BRC-20s are the majority of transactions and the average fee per block exceeds the reward (6.25 BTC), with averages of 6.66 BTC in fees per block and a peak of 17.8 million dollars in fees in a day. The text is small, but it weighs: more than half of the network's transactions became text inscriptions.",
    facts: [
      { label: "Debut", value: "March 8, 2023 · ORDI, by domo" },
      { label: "Peak", value: "May 1–8, 2023" },
      { label: "Daily record", value: "682,000 transactions (May 1, 2023)" },
      { label: "Fees", value: "Peak of ≈ 17.8M USD/day; average of 6.66 BTC per block" },
    ],
    sources: [
      {
        label: "Glassnode — A Bitcoin blockspace boom (week 20, 2023)",
        url: "https://research.glassnode.com/the-week-onchain-week-20-2023/",
      },
      {
        label: "Decrypt — BRC-20 tokens near $1 billion market cap as exchanges list ORDI",
        url: "https://decrypt.co/139357/bitcoin-brc-20-tokens-near-billion-market-cap-exchanges-list-ordi",
      },
      {
        label: "CoinShares — Bitcoin and BRC-20: 75 days later",
        url: "https://researchblog.coinshares.com/bitcoin-and-brc-20-75-days-later-eb221dc4af08",
      },
      {
        label: "The Block — Bitcoin-based token activity overtakes regular transactions",
        url: "https://www.theblock.co/news/ecosystems/2023-05-03-memecoins-bitcoin-brc20-transactions-fees-229190",
      },
    ],
  },
  {
    id: "ordinals-taproot-assets",
    date: "2023-10-18",
    category: "ordinals",
    era: "modern",
    people: ["elizabeth-stark", "olaoluwa-osuntokun"],
    title: "Taproot Assets reaches mainnet",
    summary:
      "Lightning Labs launches the alpha version of the Taproot Assets daemon (tapd v0.3.0) on mainnet: with Taproot, it is possible to issue and transfer assets — stablecoins included — as Taproot outputs of one satoshi, with asset data stored off-chain. The project had been born as Taro, in April 2022, and was renamed in May 2023 after a trademark dispute. Unlike inscriptions, it does not fill blocks with data; Lightning support was left for later.",
    facts: [
      { label: "Mainnet", value: "October 18, 2023 · tapd v0.3.0-alpha" },
      { label: "Before", value: "Taro (April 2022), renamed in May 2023" },
      { label: "Where it lives", value: "Taproot outputs of 1 satoshi; data off-chain" },
    ],
    sources: [
      {
        label: "Lightning Labs — Taproot Assets on mainnet",
        url: "https://lightning.engineering/posts/2023-10-18-taproot-assets-v0.3/",
      },
      {
        label: "bitcoin-dev — Announcing tapd v0.3.0-alpha",
        url: "https://gnusha.org/pi/bitcoindev/CAO3Pvs8758W6pPr0z40dvh+y4OB3jiQMfRE-tRq4vkc6bGWxEw@mail.gmail.com/T/",
      },
      {
        label: "CoinDesk — Lightning Labs releases ‘better’ version of token minting on Bitcoin",
        url: "https://www.coindesk.com/tech/2023/05/16/lightning-labs-releases-better-version-of-token-minting-on-bitcoin-after-brc-20s-clog-system",
      },
    ],
  },
  {
    id: "tx-fee-record",
    date: "2023-11-23",
    category: "tx",
    era: "modern",
    title: "The highest fee ever",
    summary:
      "In block 818087, a transaction of 139.42 BTC returns only 55.77 BTC to its owner and pays 83.65 BTC — more than 3.1 million dollars — in fee to a single miner. It was the largest amount ever paid in fees in a Bitcoin transaction. The transaction was only 192 bytes, and the 83.65 BTC fee was almost 60% of the value entering the transaction.",
    facts: [
      { label: "Block", value: "818087" },
      { label: "Transaction", value: "b5a2af58…48f9aa" },
      { label: "Fee", value: "83.65497568 BTC" },
      { label: "Input → returned", value: "139.42495946 BTC → 55.76998378 BTC" },
    ],
    sources: [
      {
        label: "Transaction on Blockstream",
        url: blockstreamTx("b5a2af5845a8d3796308ff9840e567b14cf6bb158ff26c999e6f9a1f5448f9aa"),
      },
      {
        label: "Transaction on FBBE",
        url: "https://fbbe.info/t/b5a2af5845a8d3796308ff9840e567b14cf6bb158ff26c999e6f9a1f5448f9aa",
      },
    ],
  },
  {
    id: "market-etf-2024",
    date: "2024-01-10",
    category: "market",
    era: "modern",
    people: ["gary-gensler", "larry-fink", "cathie-wood"],
    title: "The SEC approves spot ETFs",
    summary:
      "After ten years of rejections, on January 10, 2024 the SEC approves the listing and trading of 11 spot bitcoin ETFs — from BlackRock (IBIT), Fidelity (FBTC), Grayscale (GBTC, converted from a closed-end fund) and others. The next day they begin trading and move more than 4.6 billion dollars on the first day; bitcoin reaches 49,000 dollars, a two-year high. The regulator made clear that approving a product is not approving bitcoin — but the institutional door was left open.",
    facts: [
      { label: "Approval", value: "January 10, 2024" },
      { label: "Products", value: "11 spot ETFs" },
      { label: "Trading begins", value: "January 11, 2024" },
      { label: "Day 1 volume", value: "> 4.6B USD" },
    ],
    sources: [
      {
        label: "SEC — Statement on the approval of spot Bitcoin exchange-traded products",
        url: "https://www.sec.gov/newsroom/speeches-statements/gensler-statement-spot-bitcoin-011023",
      },
      {
        label: "SEC — Approval order (Release No. 34-99306)",
        url: "https://www.sec.gov/files/rules/sro/nysearca/2024/34-99306.pdf",
      },
      {
        label: "Reuters — US bitcoin ETFs see $4.6 billion in volume in first day of trading",
        url: "https://www.reuters.com/technology/spot-bitcoin-etfs-start-trading-big-boost-crypto-industry-2024-01-11/",
      },
      {
        label: "CoinDesk — Grayscale, BlackRock top bitcoin ETF volume ranking",
        url: "https://www.coindesk.com/markets/2024/01/11/grayscale-blackrock-are-volume-leaders-as-bitcoin-etfs-debut",
      },
    ],
  },
  {
    id: "halving-2024",
    date: "2024-04-20",
    category: "halving",
    era: "modern",
    title: "Fourth halving",
    summary:
      "At 00:09 UTC, block 840,000 — mined by ViaBTC — cuts the reward to 3.125 BTC. Cumulative issuance reaches 19,687,500 BTC (93.75%). The block went down in history for another reason: the rush for Runes and rare satoshis paid 37.6 BTC in fees (more than 2.4 million dollars), the most expensive block until then; the “epic satoshi” of this halving would be auctioned for 33.3 BTC.",
    facts: [
      { label: "Block", value: "840,000 · Apr 20, 2024, 00:09 UTC" },
      { label: "Reward", value: "6.25 → 3.125 BTC" },
      { label: "Cumulative issuance", value: "19,687,500 BTC (93.75%)" },
      { label: "Price at the time", value: "≈ 64,000 USD" },
      { label: "Block fees", value: "37.6 BTC (≈ 2.4M USD)" },
    ],
    sources: [
      { label: "Block 840,000 on Blockstream", url: blockstreamBlock(840000) },
      {
        label: "Cointelegraph — Users spend record $2.4M in fees on halving block",
        url: "https://cointelegraph.com/news/bitcoin-halving-users-spend-record-millions-block-space-runes-rare-satoshis",
      },
      {
        label: "The Block — ViaBTC auctions ‘epic sat’ after mining the halving block",
        url: "https://www.theblock.co/news/ecosystems/2024-04-23-viabtc-auctions-epic-sat-bitcoin-halving-block-rewards-290385",
      },
      {
        label: "Halving prices and dates (btc-pulse)",
        url: "https://btc-pulse.com/bitcoin/bitcoin-halving-history-price-after-all-4-halvings/",
      },
    ],
  },
  {
    id: "ordinals-runes",
    date: "2024-04-20",
    category: "ordinals",
    era: "modern",
    people: ["casey-rodarmor"],
    title: "Runes: tokens in the UTXO model",
    summary:
      "Casey Rodarmor, creator of Ordinals, proposed Runes on September 25, 2023 and activated them at block 840,000, the fourth halving block. Instead of inscribing JSON in every transaction (like BRC-20s), runes live in UTXOs like bitcoin itself: a message in an OP_RETURN output followed by OP_13 — the runestone — allows etching, minting and transferring fungible tokens. Names run from A to Z, with optional spacers, like UNCOMMON•GOODS, rune #0, embedded in ord, with one mint per transaction until the next halving (block 1,050,000). Runes #1, #2 and #3 were etched in the first transactions of block 840,000, with fees of 6.73, 8.00 and 2.91 BTC.",
    facts: [
      { label: "Proposal", value: "September 25, 2023" },
      { label: "Activation", value: "block 840,000 · Apr 20, 2024" },
      { label: "Rune #0", value: "UNCOMMON•GOODS (mint until 1,050,000)" },
      { label: "Encoding", value: "OP_RETURN + OP_13 (runestone)" },
      { label: "First etched", value: "#1 FEHU, #2 DECENTRALIZED, #3 DOG•GO•TO•THE•MOON" },
    ],
    sources: [
      { label: "Casey Rodarmor — Runes (Sep 25, 2023)", url: "https://rodarmor.com/blog/runes/" },
      {
        label: "Ordinal Theory Handbook — Runes specification",
        url: "https://docs.ordinals.com/runes/specification.html",
      },
      {
        label: "CoinDesk — Runes protocol launches on Bitcoin as fees soar",
        url: "https://www.coindesk.com/markets/2024/04/20/runes-protocol-launches-on-bitcoin-sending-fees-soaring-as-users-rush-to-mint-tokens",
      },
      {
        label: "Decrypt — The race is on to mint one of the first Bitcoin runes",
        url: "https://decrypt.co/227242/race-mint-first-bitcoin-runes-halving",
      },
    ],
  },
  {
    id: "block-840000",
    date: "2024-04-20",
    category: "ordinals",
    era: "modern",
    people: ["casey-rodarmor"],
    title: "Block 840,000, the most expensive ever",
    summary:
      "The fourth halving block went down in history as the most expensive ever: ViaBTC received 37.63 BTC in fees (more than 2.4 million dollars) on top of the 3.125 BTC subsidy — 40.75 BTC in total. The block carried 3,050 transactions and 3,993,281 weight units, 99.83% of the 4 million limit; 2,004 of them (65.7%) had a runestone. The race for the first runes and the “epic satoshi” paid fees such as 8 BTC in a single transaction. In the following hours fees stayed above the subsidy for 104 consecutive blocks, a record. The first satoshi of the block was auctioned by ViaBTC on CoinEx and sold for 33.3 BTC (≈ 2.13M USD) on April 25.",
    facts: [
      { label: "Date", value: "Apr 20, 2024, 00:09:27 UTC" },
      { label: "Miner", value: "ViaBTC" },
      { label: "Fees", value: "37.6256 BTC (≈ 2.4M USD)" },
      { label: "Total reward", value: "40.7506 BTC (≈ 2.6M USD)" },
      { label: "Transactions", value: "3,050 (2,004 with a runestone)" },
      { label: "Weight", value: "3,993,281 WU (99.83% of 4,000,000)" },
      { label: "Epic satoshi", value: "33.3 BTC (Apr 25, 2024)" },
    ],
    sources: [
      { label: "Block 840,000 on Blockstream", url: blockstreamBlock(840000) },
      {
        label: "CryptoSlate — ViaBTC hits jackpot with $2.4 million fee in halving block",
        url: "https://cryptoslate.com/insights/viabtc-hits-jackpot-with-2-4-million-fee-in-historic-bitcoin-halving-block/",
      },
      {
        label: "The Block — ViaBTC auctions ‘epic sat’ after mining the halving block",
        url: "https://www.theblock.co/news/ecosystems/2024-04-23-viabtc-auctions-epic-sat-bitcoin-halving-block-rewards-290385",
      },
      {
        label: "The Block — ViaBTC’s ‘epic sat’ sells for 33.3 BTC",
        url: "https://www.theblock.co/news/business/2024-04-25-viabtcs-epic-sat-from-fourth-bitcoin-halving-block-sells-for-33-3-btc-2-13-million-290985",
      },
      {
        label: "Blockspace Media — ViaBTC mined the most profitable Bitcoin block, ever",
        url: "https://blockspace.media/insight/profitable-bitcoin-block-viabtc/",
      },
    ],
  },
  {
    id: "lightning-channels",
    date: "2025-12-28",
    category: "lightning",
    era: "modern",
    title: "Lightning hits a capacity record",
    summary:
      "Lightning's public capacity — bitcoin locked in announced channels — reaches about 5,850 BTC on December 28, 2025, an all-time high, at a time when exchanges such as Binance and OKX opened large channels. The number of public channels, however, has been falling since its peak of 82,825 in March 2022: in May 2026 there were about 41,000, with some 17,400 nodes, because operators closed small channels and kept fewer, larger ones. And the real network is bigger than the snapshot: private channels, used by mobile wallets and custodial services, do not appear on the public map.",
    facts: [
      { label: "Public capacity", value: "≈ 5,850 BTC (peak, Dec 28, 2025)" },
      { label: "Public channels", value: "Peak of 82,825 (Mar 28, 2022) → ≈ 41,000 (May 2026)" },
      { label: "Public nodes", value: "≈ 17,400 (May 2026)" },
      { label: "Note", value: "Does not count private channels or custodial services" },
    ],
    sources: [
      {
        label: "mempool.space — Lightning Network dashboard",
        url: "https://mempool.space/lightning",
      },
      {
        label: "CoinLaw — Bitcoin Lightning Network usage statistics",
        url: "https://coinlaw.io/bitcoin-lightning-network-usage-statistics/",
      },
      {
        label: "Spark — State of the Lightning Network in 2026",
        url: "https://www.spark.money/research/lightning-network-2026-state",
      },
    ],
  },
  {
    id: "halving-2028",
    date: "2028-04-01",
    dateLabel: "~April 2028 (expected)",
    estimated: true,
    category: "halving",
    era: "modern",
    title: "Fifth halving (expected)",
    summary:
      "Around April 2028, at block 1,050,000, the reward drops from 3.125 to 1.5625 BTC and cumulative issuance reaches 20,343,750 BTC — 96.875% of the 21 million. The date is an estimate: the protocol marks the halving by block height, not by the calendar. After this one there are still 28 halvings to go until issuance stops, around 2140.",
    facts: [
      { label: "Block", value: "1,050,000 (expected)" },
      { label: "Reward", value: "3.125 → 1.5625 BTC" },
      { label: "Cumulative issuance", value: "20,343,750 BTC (96.875%)" },
      { label: "Date", value: "≈ April 2028 (estimate)" },
      { label: "Price", value: "—" },
    ],
    sources: [
      {
        label: "Bitcoin Wiki — Controlled supply",
        url: "https://en.bitcoin.it/wiki/Controlled_supply",
      },
      {
        label: "Halving prices and dates (btc-pulse)",
        url: "https://btc-pulse.com/bitcoin/bitcoin-halving-history-price-after-all-4-halvings/",
      },
    ],
  },
];
