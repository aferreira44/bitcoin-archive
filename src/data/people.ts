import type { EventTone } from "@/data/events";
import { bipUrl } from "@/data/bips";

export type PersonCategory =
  | "pioneers"
  | "founders"
  | "protocol"
  | "outreach"
  | "lightning"
  | "ordinals"
  | "market"
  | "justice";

export type Person = {
  id: string;
  name: string;
  category: PersonCategory;
  /** Role in a few words, shown below the name. */
  role: string;
  /** Life or activity dates, when known. */
  years?: string;
  country?: string;
  summary: string;
  facts: { label: string; value: string }[];
  sources: { label: string; url: string }[];
};

export const PERSON_CATEGORIES: {
  id: PersonCategory;
  label: string;
  plural: string;
  tone: EventTone;
  blurb: string;
}[] = [
  {
    id: "pioneers",
    label: "Pioneer",
    plural: "Pioneers",
    tone: "muted",
    blurb: "Cryptography and digital money before Bitcoin.",
  },
  {
    id: "founders",
    label: "Founder",
    plural: "Founders",
    tone: "tx",
    blurb: "Those who wrote, published and got the network running in 2008–2014.",
  },
  {
    id: "protocol",
    label: "Protocol",
    plural: "Protocol",
    tone: "protocol",
    blurb: "Engineering of the reference client and the network's rules.",
  },
  {
    id: "outreach",
    label: "Outreach",
    plural: "Outreach",
    tone: "muted",
    blurb: "Those who explained, investigated and debated Bitcoin in public.",
  },
  {
    id: "lightning",
    label: "Lightning",
    plural: "Lightning",
    tone: "protocol",
    blurb: "Payment channels, from a 2015 proposal to mainnet.",
  },
  {
    id: "ordinals",
    label: "Ordinals",
    plural: "Ordinals",
    tone: "tx",
    blurb: "Inscriptions, BRC-20 and Runes: data and tokens on Bitcoin.",
  },
  {
    id: "market",
    label: "Market",
    plural: "Market",
    tone: "tx",
    blurb: "Companies, exchanges, governments and regulators that moved the price.",
  },
  {
    id: "justice",
    label: "Justice",
    plural: "Justice",
    tone: "incident",
    blurb: "Crimes, arrests, deaths and the disputes over who is Satoshi.",
  },
];

export function personCategory(id: PersonCategory) {
  return PERSON_CATEGORIES.find((item) => item.id === id)!;
}

const wiki = (page: string) => `https://en.wikipedia.org/wiki/${page}`;
const bcwiki = (page: string) => `https://en.bitcoin.it/wiki/${page}`;

/**
 * Index of people cited in the timeline and the release entries.
 * Each person's dates and versions are not repeated here: they are derived from the `people` fields
 * in `events.ts` and `peopleIds` in `releases.ts`, which are the single source of the links.
 */
export const PEOPLE: Person[] = [
  // ── Pioneers ─────────────────────────────────────────────────────────────
  {
    id: "david-chaum",
    name: "David Chaum",
    category: "pioneers",
    role: "Cryptographer · blind signatures and eCash",
    years: "b. 1955",
    country: "United States",
    summary:
      "Invented blind signatures in 1982 and, with them, the first digital money with real privacy: eCash, from DigiCash, in the 1990s. The system relied on a central bank that issued the currency, so it was not decentralized, but it was the reference the cypherpunks tried to take out of the bank's hands. Without a trusted authority, the double-spend problem remained open until Satoshi's white paper.",
    facts: [
      { label: "Key work", value: "“Blind signatures for untraceable payments” (1982)" },
      { label: "Company", value: "DigiCash (1989–1998)" },
      { label: "Connection", value: "Direct ancestor of private digital money" },
    ],
    sources: [
      { label: "Wikipedia — David Chaum", url: wiki("David_Chaum") },
      { label: "chaum.com", url: "https://chaum.com/" },
    ],
  },
  {
    id: "wei-dai",
    name: "Wei Dai",
    category: "pioneers",
    role: "Cypherpunk · creator of b-money",
    years: "b. 1976",
    summary:
      "In 1998 he proposed b-money, a digital money in which all participants keep a database of balances or a subset of servers holds the funds, and in which creating money costs computational work. It is one of the two predecessors cited in Bitcoin's white paper, alongside Adam Back's Hashcash. He is also the author of the Crypto++ cryptography library, used by many programs of the era.",
    facts: [
      { label: "Proposal", value: "b-money (1998)" },
      { label: "In the white paper", value: "Cited in the bibliography" },
      { label: "Library", value: "Crypto++" },
    ],
    sources: [
      { label: "Wikipedia — Wei Dai", url: wiki("Wei_Dai") },
      { label: "b-money (weidai.com)", url: "http://www.weidai.com/bmoney.txt" },
    ],
  },
  {
    id: "nick-szabo",
    name: "Nick Szabo",
    category: "pioneers",
    role: "Computer scientist and legal scholar · bit gold and smart contracts",
    years: "b. 1964",
    summary:
      "He described bit gold in 1998 (published in 2005): a currency made of timestamped proofs of work, chained together and stored in distributed ledgers. It did not solve issuance and was never implemented, but it is Bitcoin's most direct conceptual ancestor after b-money and Hashcash. Szabo also coined the term “smart contracts” in 1994, and he repeatedly denies being Satoshi Nakamoto, despite the similarities in style.",
    facts: [
      { label: "bit gold", value: "Described in 1998, published in 2005" },
      { label: "Term", value: "“Smart contracts” (1994)" },
      { label: "On Satoshi", value: "Recurrent speculation; always denied" },
    ],
    sources: [
      { label: "Wikipedia — Nick Szabo", url: wiki("Nick_Szabo") },
      { label: "Bit Gold (2005)", url: "https://unenumerated.blogspot.com/2005/12/bit-gold.html" },
    ],
  },
  {
    id: "adam-back",
    name: "Adam Back",
    category: "pioneers",
    role: "Cryptographer · inventor of Hashcash · Blockstream CEO",
    years: "b. 1970",
    summary:
      "He invented Hashcash in 1997, a proof of work designed to curb spam: sending a message cost a few seconds of CPU time. It is the second predecessor cited in Bitcoin's white paper and the piece Satoshi reused to prevent tampering with the history. A member of the old guard of cypherpunks, he co-founded Blockstream in 2014, becoming its CEO, and was one of the first to be named as a possible Satoshi.",
    facts: [
      { label: "Hashcash", value: "1997 (paper in 2002)" },
      { label: "Blockstream", value: "Co-founder (2014); CEO" },
      { label: "In the white paper", value: "Cited in the bibliography" },
    ],
    sources: [
      { label: "Wikipedia — Adam Back", url: wiki("Adam_Back") },
      { label: "Blockstream — team", url: "https://blockstream.com/team" },
    ],
  },
  {
    id: "len-sassaman",
    name: "Len Sassaman",
    category: "pioneers",
    role: "Cypherpunk · Mixmaster maintainer",
    years: "1980–2011",
    country: "United States",
    summary:
      "A privacy engineer, he was one of the maintainers of Mixmaster, the anonymous remailer that forwarded and mixed email, and the operator of a remailer of his own. He collaborated with Bart Preneel and Hal Finney on remailer research. He died at age 31 in Leuven, Belgium, and his death later became one of the reasons for the speculation that pointed to him as Satoshi Nakamoto — without any proof.",
    facts: [
      { label: "Age", value: "31" },
      { label: "Field", value: "Remailers, anonymity, privacy" },
      { label: "Connection", value: "Unproven speculation about Satoshi" },
    ],
    sources: [{ label: "Wikipedia — Len Sassaman", url: wiki("Len_Sassaman") }],
  },

  // ── Founders ─────────────────────────────────────────────────────────────
  {
    id: "satoshi-nakamoto",
    name: "Satoshi Nakamoto",
    category: "founders",
    role: "Pseudonym · author of the white paper and the first client",
    years: "2008–2010",
    country: "Unknown",
    summary:
      "The person or people who, under the pseudonym Satoshi Nakamoto, published the white paper on October 31, 2008, mined the genesis block on January 3, 2009 and launched version 0.1.0 of the program. Satoshi sent the first transfer to Hal Finney, discussed on the forum, fixed the 2010 overflow and left in silence: the last post dates from December 2010 and the last known email, to Gavin Andresen, from April 2011. The identity was never proven; the whitepaper cites Wei Dai and Adam Back, and names such as Szabo, Finney, Dai, Back, Kleiman and Wright were named without success.",
    facts: [
      { label: "White paper", value: "October 31, 2008" },
      { label: "Genesis block", value: "January 3, 2009 · block 0" },
      { label: "Last message", value: "December 2010 (email: April 2011)" },
      { label: "Identity", value: "Pseudonym never revealed" },
    ],
    sources: [
      { label: "Wikipedia — Satoshi Nakamoto", url: wiki("Satoshi_Nakamoto") },
      { label: "The white paper in PDF", url: "https://bitcoin.org/bitcoin.pdf" },
      { label: "Bitcoin Wiki — Satoshi Nakamoto", url: bcwiki("Satoshi_Nakamoto") },
    ],
  },
  {
    id: "hal-finney",
    name: "Hal Finney",
    category: "founders",
    role: "PGP engineer · first recipient of a transaction",
    years: "1956–2014",
    country: "United States",
    summary:
      "Cryptographer and PGP Corporation developer, he wrote RPOW (Reusable Proofs of Work), a system of reusable proofs of work. He was one of the first people to run bitcoin.exe: on January 11, 2009 he wrote “Running bitcoin” on the forum and, the next day, received the 10 BTC of the first transfer from Satoshi. Diagnosed with amyotrophic lateral sclerosis in 2009, he kept writing and thinking about Bitcoin almost until the end; he died at age 58.",
    facts: [
      { label: "RPOW", value: "Reusable proofs of work (2004)" },
      { label: "“Running bitcoin”", value: "January 11, 2009" },
      { label: "First transfer", value: "10 BTC, block 170 (Jan 12, 2009)" },
      { label: "Age", value: "58" },
    ],
    sources: [
      { label: "Wikipedia — Hal Finney", url: wiki("Hal_Finney_(computer_scientist)") },
      { label: "Bitcoin Wiki — Hal Finney", url: bcwiki("Hal_Finney") },
    ],
  },
  {
    id: "martti-malmi",
    name: "Martti Malmi",
    category: "founders",
    role: "“sirius-m” · first collaborator on the project",
    country: "Finland",
    summary:
      "A Finnish programmer, he was Satoshi's first serious collaborator: he ran the forum and the website, helped maintain the community and contributed to version 0.2.0, the first with Linux. On October 12, 2009 he sold 5,050 BTC for $5.02 via PayPal to NewLibertyStandard — the first documented sale of bitcoin for real money. He created the SVN repository on SourceForge, on August 30, 2009, where the code began to be shared openly.",
    facts: [
      { label: "Pseudonym", value: "sirius-m" },
      { label: "Version", value: "Linux in 0.2.0 (Dec 2009)" },
      { label: "First sale", value: "5,050 BTC for $5.02 (Oct 12, 2009)" },
      { label: "SVN", value: "Repository on SourceForge since Aug 30, 2009" },
    ],
    sources: [
      { label: "Bitcoin Wiki — Martti Malmi", url: bcwiki("Martti_Malmi") },
      {
        label: "Reuters — Factbox: ten years of bitcoin",
        url: "https://www.reuters.com/article/technology/factbox-ten-years-of-bitcoin-idUSKCN1N50GE",
      },
      { label: "GitHub — MarttiMalmi", url: "https://github.com/MarttiMalmi" },
      {
        label: "SourceForge — first Bitcoin commit (r1)",
        url: "https://sourceforge.net/p/bitcoin/code/1/",
      },
    ],
  },
  {
    id: "new-liberty-standard",
    name: "NewLibertyStandard",
    category: "founders",
    role: "Pseudonym · author of the first bitcoin quote",
    summary:
      "Pseudonym of one of the first forum participants, author of the first known bitcoin exchange rate: $1 = 1,309.03 BTC, on October 5, 2009. The number came from the cost of electricity to mine at home at the average U.S. price for a year, not from a market that did not yet exist. A week later he bought 5,050 BTC from Martti Malmi for $5.02 via PayPal, the first documented sale.",
    facts: [
      { label: "First quote", value: "Oct 5, 2009 · $1 = 1,309.03 BTC" },
      { label: "Method", value: "Cost of mining electricity" },
      { label: "First purchase", value: "5,050 BTC for $5.02 (Oct 12, 2009)" },
    ],
    sources: [
      {
        label: "Bitcoin Magazine — the first USD quote",
        url: "https://bitcoinmagazine.com/culture/bitcoin-is-up-6-5-billion-percent-since-it-was-first-priced-in-usd",
      },
      {
        label: "An Atlas of Money — New Liberty Standard",
        url: "https://atlasofmoney.org/entry/sl-bitcoin-s-first-exchange-rate-new-libert",
      },
    ],
  },
  {
    id: "laszlo-hanyecz",
    name: "Laszlo Hanyecz",
    category: "founders",
    role: "Developer · Bitcoin Pizza Day",
    summary:
      "The developer who made the Mac OS X version of the client, included in 0.3.0, and who went down in history for the pizza. On May 18, 2010 he offered 10,000 BTC on BitcoinTalk to anyone who would send him two pizzas; on May 22, Jeremy Sturdivant accepted and ordered them. It was the first known payment for physical goods in bitcoin — about $41 at the time.",
    facts: [
      { label: "Contribution", value: "Mac version in 0.3.0" },
      { label: "Offer", value: "10,000 BTC for two pizzas" },
      { label: "Date", value: "May 22, 2010 · block 57043" },
    ],
    sources: [
      { label: "Wikipedia — Bitcoin Pizza Day", url: wiki("Bitcoin_Pizza_Day") },
      { label: "Bitcoin Wiki — Laszlo Hanyecz", url: bcwiki("Laszlo_Hanyecz") },
      {
        label: "BitcoinTalk — “Pizza for bitcoins?”",
        url: "https://bitcointalk.org/index.php?topic=137.0",
      },
    ],
  },
  {
    id: "jeremy-sturdivant",
    name: "Jeremy Sturdivant",
    category: "founders",
    role: "“jercos” · the one who ordered the pizzas",
    summary:
      "A 19-year-old Californian known on the forum as “jercos”, he accepted Laszlo Hanyecz's offer and, on May 22, 2010, ordered two Papa John's pizzas for Jacksonville, receiving the 10,000 BTC. The transaction was included in block 57043. He is the other side of Bitcoin Pizza Day: the one who spent the coins that would later be worth millions.",
    facts: [
      { label: "Age at the time", value: "19" },
      { label: "Order", value: "Two Papa John's pizzas to Jacksonville" },
      { label: "Amount received", value: "10,000 BTC (≈ $41)" },
    ],
    sources: [
      { label: "Wikipedia — Bitcoin Pizza Day", url: wiki("Bitcoin_Pizza_Day") },
      {
        label: "BitcoinTalk — “Pizza for bitcoins?”",
        url: "https://bitcointalk.org/index.php?topic=137.0",
      },
    ],
  },
  {
    id: "gavin-andresen",
    name: "Gavin Andresen",
    category: "founders",
    role: "Lead developer of Bitcoin (2010–2014)",
    years: "b. 1966",
    country: "United States",
    summary:
      "He took over leadership of the project after Satoshi, who passed him the baton in 2010. He was the face of development until 2014: he created the Bitcoin Faucet, helped found the Bitcoin Foundation in 2012 and led versions 0.4.0 through 0.9.0. In 2015 he joined Mike Hearn on Bitcoin XT, with BIP 101 and 8 MB blocks, the community's first major schism. In 2024 a British court heard him in the case between COPA and Craig Wright.",
    facts: [
      { label: "Leadership", value: "Lead developer (2010–2014)" },
      { label: "Foundation", value: "Bitcoin Foundation (2012)" },
      { label: "Schism", value: "Bitcoin XT and BIP 101 (2015)" },
    ],
    sources: [
      { label: "Wikipedia — Gavin Andresen", url: wiki("Gavin_Andresen") },
      { label: "Bitcoin Wiki — Gavin Andresen", url: bcwiki("Gavin_Andresen") },
    ],
  },
  {
    id: "mike-hearn",
    name: "Mike Hearn",
    category: "founders",
    role: "Core developer · creator of bitcoinj",
    summary:
      "A Google engineer and contributor to the Bitcoin code, he wrote bitcoinj, a Java implementation used by lightweight wallets. He advocated for larger blocks and, in 2015, created Bitcoin XT with Gavin Andresen. In January 2016 he published “The resolution of the Bitcoin experiment”, in which he declared Bitcoin a failure, said he had sold all his coins and abandoned development.",
    facts: [
      { label: "Client", value: "bitcoinj (Java)" },
      { label: "Schism", value: "Bitcoin XT (2015), with Gavin Andresen" },
      { label: "Exit", value: "“The resolution of the Bitcoin experiment” (Jan 2016)" },
    ],
    sources: [
      { label: "Bitcoin Wiki — Mike Hearn", url: bcwiki("Mike_Hearn") },
      {
        label: "Mike Hearn — The resolution of the Bitcoin experiment",
        url: "https://medium.com/@octskyward/the-resolution-of-the-bitcoin-experiment-dabb30201f7",
      },
    ],
  },
  {
    id: "wladimir-van-der-laan",
    name: "Wladimir van der Laan",
    category: "founders",
    role: "Lead maintainer of Bitcoin Core (2014–2021)",
    country: "Netherlands",
    summary:
      "A Dutch developer who succeeded Gavin Andresen in maintaining Bitcoin Core and oversaw versions 0.9 through 0.21.1 — the period in which the client gained its name, SegWit and Taproot. On January 21, 2021 he announced on his blog that he would begin delegating maintenance tasks to reduce the weight of a single person on the project. Since then, the role has been shared among several maintainers.",
    facts: [
      { label: "Maintenance", value: "2014–2021" },
      { label: "Versions", value: "0.9.0 to 0.21.1" },
      { label: "Announcement", value: "“The widening gyre”, Jan 21, 2021" },
    ],
    sources: [
      { label: "Bitcoin Wiki — Wladimir van der Laan", url: bcwiki("Wladimir_van_der_Laan") },
      {
        label: "laanwj — The widening gyre",
        url: "https://laanwj.github.io/2021/01/21/decentralize.html",
      },
      { label: "GitHub — laanwj", url: "https://github.com/laanwj" },
    ],
  },
  {
    id: "jeff-garzik",
    name: "Jeff Garzik",
    category: "founders",
    role: "Core developer · Bloq · SegWit2x supporter",
    summary:
      "One of the early Bitcoin Core developers, with contributions in mining and networking, and later co-founder of Bloq. In 2017 he was one of the faces of the New York agreement that promised SegWit2x — a hard fork to 2 MB blocks after SegWit. The fork was canceled in November 2017, when it became clear it had no consensus.",
    facts: [
      { label: "Core", value: "Contributor in the early years" },
      { label: "Company", value: "Bloq (co-founder)" },
      { label: "SegWit2x", value: "Supported the 2017 agreement" },
    ],
    sources: [
      { label: "Bitcoin Wiki — Jeff Garzik", url: bcwiki("Jeff_Garzik") },
      { label: "GitHub — jgarzik", url: "https://github.com/jgarzik" },
      { label: "Bloq", url: "https://bloq.com" },
    ],
  },

  // ── Protocol ─────────────────────────────────────────────────────────────
  {
    id: "pieter-wuille",
    name: "Pieter Wuille",
    category: "protocol",
    role: "“sipa” · Bitcoin Core · SegWit, bech32 and Taproot",
    summary:
      "One of the most influential Bitcoin Core developers. He authored or co-authored central pieces of the modern protocol: hierarchical deterministic wallets (BIP 32), strict DER signatures (BIP 66), SegWit (BIP 141/143), bech32 addresses (BIP 173) and Taproot (BIP 340/341/342). He is also one of the main people behind libsecp256k1, the cryptography library that replaced OpenSSL for signatures.",
    facts: [
      { label: "BIPs", value: "32, 66, 141, 143, 173, 340, 341, 342" },
      { label: "Library", value: "libsecp256k1" },
      { label: "Dates", value: "SegWit (2017) and Taproot (2021)" },
    ],
    sources: [
      { label: "GitHub — sipa", url: "https://github.com/sipa" },
      {
        label: "BIP 341 — Taproot",
        url: "https://github.com/bitcoin/bips/blob/master/bip-0341.mediawiki",
      },
      {
        label: "BIP 141 — Segregated Witness",
        url: "https://github.com/bitcoin/bips/blob/master/bip-0141.mediawiki",
      },
    ],
  },
  {
    id: "gregory-maxwell",
    name: "Gregory Maxwell",
    category: "protocol",
    role: "“gmaxwell” · Bitcoin Core · co-founder of Blockstream",
    summary:
      "A Bitcoin Core contributor since the early years, with work on relay, fee policy and transaction privacy. He co-founded Blockstream in 2014, where he researched Confidential Transactions and the sidechains of the Elements project. He was one of the authors of the original Taproot idea and one of the firmest voices against increasing block size without consensus.",
    facts: [
      { label: "Blockstream", value: "Co-founder (2014)" },
      { label: "Research", value: "Confidential Transactions, Elements" },
      { label: "Taproot", value: "Co-author of the original proposal" },
    ],
    sources: [
      { label: "GitHub — gmaxwell", url: "https://github.com/gmaxwell" },
      { label: "Blockstream — team", url: "https://blockstream.com/team" },
    ],
  },
  {
    id: "matt-corallo",
    name: "Matt Corallo",
    category: "protocol",
    role: "“TheBlueMatt” · Bitcoin Core · relay and responsible disclosure",
    summary:
      "A Bitcoin Core developer with contributions to block relay, fee policy and node infrastructure. In September 2018, analyzing a report of a bug that only crashed the node, he realized the error was worse: CVE-2018-17144 allowed double-spending an output and creating coins. He coordinated the fix in secret; versions 0.16.3 and 0.17.0 patched the flaw before it was disclosed.",
    facts: [
      { label: "CVE", value: "CVE-2018-17144 (Sep 2018)" },
      { label: "Role", value: "Realized the real impact and coordinated the fix" },
      { label: "Areas", value: "Relay, fees, nodes" },
    ],
    sources: [
      { label: "GitHub — TheBlueMatt", url: "https://github.com/TheBlueMatt" },
      {
        label: "Bitcoin Core — Disclosure of CVE-2018-17144",
        url: "https://bitcoincore.org/en/2018/09/20/notice/",
      },
    ],
  },
  {
    id: "luke-dashjr",
    name: "Luke Dashjr",
    category: "protocol",
    role: "Bitcoin Core · mining and Bitcoin Knots",
    summary:
      "A long-time Bitcoin Core contributor, with work on mining, the block API and getblocktemplate BIPs (BIP 23). He maintains Bitcoin Knots, a Core variant with its own relay options and policies. He was one of the active voices in the debate over block size and over how soft forks should be activated.",
    facts: [
      { label: "Variant", value: "Bitcoin Knots" },
      { label: "BIP", value: "BIP 23 — getblocktemplate" },
      { label: "Areas", value: "Mining, relay policy" },
    ],
    sources: [
      { label: "Wikipedia — Luke Dashjr", url: wiki("Luke_Dashjr") },
      { label: "Bitcoin Wiki — Luke Dashjr", url: bcwiki("Luke_Dashjr") },
      { label: "GitHub — luke-jr", url: "https://github.com/luke-jr" },
    ],
  },
  {
    id: "peter-todd",
    name: "Peter Todd",
    category: "protocol",
    role: "Bitcoin Core · replace-by-fee and OpenTimestamps",
    summary:
      "A Bitcoin Core developer and researcher, he advocated early on for replace-by-fee (RBF) as a way for stuck transactions to be replaced by another with a higher fee — the option landed in 0.12.0. He is the author of OpenTimestamps, which timestamps documents in Bitcoin blocks, and wrote about proof-of-publication and hash trees. In 2024 an HBO documentary named him as Satoshi; he quickly denied it and pointed out the weaknesses of the “proof”.",
    facts: [
      { label: "RBF", value: "Opt-in replace-by-fee in 0.12.0" },
      { label: "Project", value: "OpenTimestamps" },
      { label: "In 2024", value: "Named as Satoshi by a documentary; denied it" },
    ],
    sources: [
      { label: "Wikipedia — Peter Todd", url: wiki("Peter_Todd") },
      { label: "Bitcoin Wiki — Peter Todd", url: bcwiki("Peter_Todd") },
      { label: "petertodd.org", url: "https://petertodd.org" },
    ],
  },

  {
    id: "ava-chow",
    name: "Ava Chow",
    category: "protocol",
    role: "“achow101” · Bitcoin Core maintainer · PSBT and descriptor wallets",
    summary:
      "A Bitcoin Core maintainer and one of the most active authors of wallet standards. She authored BIP 174, which defined PSBT, and BIP 370 (PSBT version 2), and co-authored the output script descriptor family (BIPs 380–387), Miniscript (BIP 379) and the MuSig2 descriptors (BIPs 328 and 390). Her BIPs cover much of how modern wallets describe, sign and exchange transactions.",
    facts: [
      { label: "BIPs", value: "86, 174, 328, 370, 371, 373, 379–387, 390" },
      { label: "Focus", value: "Wallets, descriptors, PSBT" },
      { label: "Handle", value: "achow101" },
    ],
    sources: [
      { label: "BIP 174 — PSBT", url: bipUrl(174) },
      { label: "BIP 380 — Output Script Descriptors", url: bipUrl(380) },
      { label: "GitHub — achow101", url: "https://github.com/achow101" },
    ],
  },
  {
    id: "anthony-towns",
    name: "Anthony Towns",
    category: "protocol",
    role: "Bitcoin Core contributor · Taproot and peer negotiation",
    summary:
      "A long-time Bitcoin Core contributor and protocol developer. He co-authored the Taproot BIPs (340, 341 and 342), proposed Signet in BIP 325 and authored BIP 434 on peer feature negotiation. His BIPs touch both consensus and the peer-to-peer layer.",
    facts: [
      { label: "BIPs", value: "325, 341, 342, 434" },
      { label: "Handle", value: "ajtowns" },
    ],
    sources: [
      { label: "BIP 341 — Taproot", url: bipUrl(341) },
      { label: "BIP 434 — Peer Feature Negotiation", url: bipUrl(434) },
      { label: "GitHub — ajtowns", url: "https://github.com/ajtowns" },
    ],
  },
  {
    id: "jonas-nick",
    name: "Jonas Nick",
    category: "protocol",
    role: "Bitcoin researcher · MuSig2 and Schnorr signatures",
    summary:
      "A Bitcoin researcher focused on cryptography and multi-signatures. He co-authored BIP 340 (Schnorr Signatures for secp256k1), the Taproot BIPs 341 and 342, and BIP 327 on MuSig2. His work is part of the cryptographic foundation that Taproot brought to Bitcoin in 2021.",
    facts: [
      { label: "BIPs", value: "327, 340, 341, 342" },
      { label: "Focus", value: "Schnorr, MuSig2, Taproot" },
      { label: "Handle", value: "jonasnick" },
    ],
    sources: [
      { label: "BIP 340 — Schnorr Signatures", url: bipUrl(340) },
      { label: "BIP 327 — MuSig2", url: bipUrl(327) },
      { label: "GitHub — jonasnick", url: "https://github.com/jonasnick" },
    ],
  },
  {
    id: "tim-ruffing",
    name: "Tim Ruffing",
    category: "protocol",
    role: "Cryptographer · MuSig2 and encrypted P2P transport",
    summary:
      "A cryptographer who works on Bitcoin's cryptography and network privacy. He co-authored BIP 324, which specifies the version 2 encrypted P2P transport, and the MuSig2 and Schnorr BIPs 327 and 340.",
    facts: [
      { label: "BIPs", value: "324, 327, 340" },
      { label: "Focus", value: "MuSig2, encrypted transport" },
      { label: "Handle", value: "real-or-random" },
    ],
    sources: [
      { label: "BIP 324 — Version 2 P2P Encrypted Transport", url: bipUrl(324) },
      { label: "BIP 327 — MuSig2", url: bipUrl(327) },
      { label: "GitHub — real-or-random", url: "https://github.com/real-or-random" },
    ],
  },
  {
    id: "pavol-rusnak",
    name: "Pavol Rusnak",
    category: "protocol",
    role: "Co-founder of SatoshiLabs and Trezor",
    summary:
      "Co-founder of SatoshiLabs, the company behind the Trezor hardware wallet, and a long-time contributor to Bitcoin wallet standards. He co-authored BIPs 43 and 44, which define the purpose and account hierarchy fields of deterministic wallets, and BIP 84, the native SegWit (P2WPKH) derivation scheme.",
    facts: [
      { label: "Company", value: "SatoshiLabs / Trezor" },
      { label: "BIPs", value: "43, 44, 84" },
      { label: "Handle", value: "prusnak" },
    ],
    sources: [
      { label: "BIP 43 — Purpose Field for Deterministic Wallets", url: bipUrl(43) },
      { label: "BIP 84 — P2WPKH Derivation", url: bipUrl(84) },
      { label: "GitHub — prusnak", url: "https://github.com/prusnak" },
    ],
  },
  {
    id: "marek-palatinus",
    name: "Marek Palatinus",
    category: "protocol",
    role: "“slush” · founder of SatoshiLabs · mining pool pioneer",
    summary:
      "Known as “slush”, he founded SatoshiLabs and ran Slush Pool, one of Bitcoin's first mining pools. He co-authored BIPs 43 and 44 with Pavol Rusnak, defining the purpose and multi-account hierarchy fields used by deterministic wallets.",
    facts: [
      { label: "Known as", value: "“slush”" },
      { label: "Company", value: "SatoshiLabs" },
      { label: "BIPs", value: "43, 44" },
    ],
    sources: [
      { label: "BIP 43 — Purpose Field for Deterministic Wallets", url: bipUrl(43) },
      { label: "GitHub — slush0", url: "https://github.com/slush0" },
    ],
  },
  {
    id: "mark-friedenbach",
    name: "Mark Friedenbach",
    category: "protocol",
    role: "Bitcoin Core contributor · relative lock-time",
    summary:
      "A Bitcoin Core contributor who worked on consensus rules and transaction malleability. He co-authored BIP 68 (relative lock-time), BIP 112 (CHECKSEQUENCEVERIFY) and BIP 113 (median time-past for lock-time calculations) — the CSV upgrade that activated in 2016.",
    facts: [
      { label: "BIPs", value: "68, 112, 113" },
      { label: "Focus", value: "Relative lock-time (CSV)" },
      { label: "Handle", value: "maaku" },
    ],
    sources: [
      { label: "BIP 68 — Relative lock-time", url: bipUrl(68) },
      { label: "BIP 112 — CHECKSEQUENCEVERIFY", url: bipUrl(112) },
      { label: "GitHub — maaku", url: "https://github.com/maaku" },
    ],
  },
  {
    id: "btcdrak",
    name: "BtcDrak",
    category: "protocol",
    role: "Pseudonymous Bitcoin contributor · CSV co-author",
    summary:
      "A pseudonymous Bitcoin contributor who co-authored BIP 68 on relative lock-time and BIP 112 on CHECKSEQUENCEVERIFY. Both BIPs were part of the CSV soft fork that activated on the network in July 2016.",
    facts: [
      { label: "BIPs", value: "68, 112" },
      { label: "Focus", value: "Relative lock-time (CSV)" },
      { label: "Handle", value: "btcdrak" },
    ],
    sources: [
      { label: "BIP 68 — Relative lock-time", url: bipUrl(68) },
      { label: "BIP 112 — CHECKSEQUENCEVERIFY", url: bipUrl(112) },
      { label: "GitHub — btcdrak", url: "https://github.com/btcdrak" },
    ],
  },
  {
    id: "eric-lombrozo",
    name: "Eric Lombrozo",
    category: "protocol",
    role: "Bitcoin Core contributor · SegWit co-author",
    summary:
      "A software engineer and Bitcoin Core contributor. He co-authored BIP 141, the Segregated Witness consensus specification, and BIP 144, its peer-services layer, and also contributed to BIP 112 (CHECKSEQUENCEVERIFY).",
    facts: [
      { label: "BIPs", value: "112, 141, 144" },
      { label: "Focus", value: "SegWit, consensus and peer services" },
      { label: "Handle", value: "CodeShark" },
    ],
    sources: [
      { label: "BIP 141 — Segregated Witness", url: bipUrl(141) },
      { label: "BIP 144 — SegWit Peer Services", url: bipUrl(144) },
      { label: "GitHub — CodeShark", url: "https://github.com/CodeShark" },
    ],
  },
  {
    id: "johnson-lau",
    name: "Johnson Lau",
    category: "protocol",
    role: "Bitcoin Core contributor · SegWit and NULLDUMMY",
    summary:
      "A Bitcoin Core contributor who co-authored SegWit's consensus and signature-verification BIPs (141 and 143) and authored BIP 147, which made the NULLDUMMY rule mandatory and closed a remaining malleability vector.",
    facts: [
      { label: "BIPs", value: "141, 143, 147" },
      { label: "Focus", value: "SegWit and malleability" },
      { label: "Handle", value: "jl2012" },
    ],
    sources: [
      { label: "BIP 141 — Segregated Witness", url: bipUrl(141) },
      { label: "BIP 147 — NULLDUMMY", url: bipUrl(147) },
      { label: "GitHub — jl2012", url: "https://github.com/jl2012" },
    ],
  },
  {
    id: "suhas-daftuar",
    name: "Suhas Daftuar",
    category: "protocol",
    role: "Bitcoin Core contributor · policy and relay",
    summary:
      "A Bitcoin Core contributor with work on mempool policy, peer relay and consensus deployment. He authored BIP 90 (Buried Deployments), BIP 130 (sendheaders) and BIP 339 (transaction relay by wtxid, a preparation for Taproot).",
    facts: [
      { label: "BIPs", value: "90, 130, 339" },
      { label: "Focus", value: "Relay and deployment" },
      { label: "Handle", value: "sdaftuar" },
    ],
    sources: [
      { label: "BIP 90 — Buried Deployments", url: bipUrl(90) },
      { label: "BIP 339 — WTXID-based transaction relay", url: bipUrl(339) },
      { label: "GitHub — sdaftuar", url: "https://github.com/sdaftuar" },
    ],
  },
  {
    id: "jonas-schnelli",
    name: "Jonas Schnelli",
    category: "protocol",
    role: "Bitcoin Core maintainer · BitBox co-founder",
    summary:
      "A Bitcoin Core contributor and maintainer who worked on the graphical interface and peer-to-peer networking. He co-authored BIP 159 (NODE_NETWORK_LIMITED) and BIP 324 (version 2 encrypted P2P transport).",
    facts: [
      { label: "BIPs", value: "159, 324" },
      { label: "Role", value: "Bitcoin Core maintainer" },
      { label: "Handle", value: "jonasschnelli" },
    ],
    sources: [
      { label: "BIP 159 — NODE_NETWORK_LIMITED", url: bipUrl(159) },
      { label: "BIP 324 — Version 2 P2P Encrypted Transport", url: bipUrl(324) },
      { label: "GitHub — jonasschnelli", url: "https://github.com/jonasschnelli" },
    ],
  },
  {
    id: "amir-taaki",
    name: "Amir Taaki",
    category: "protocol",
    role: "Developer · Libbitcoin and Dark Wallet",
    summary:
      "A developer and cypherpunk who co-authored BIP 14, which defined the protocol version and user agent fields in the P2P handshake. He is known for the Libbitcoin development toolkit and for the Dark Wallet project.",
    facts: [
      { label: "BIP", value: "14" },
      { label: "Projects", value: "Libbitcoin, Dark Wallet" },
    ],
    sources: [
      { label: "BIP 14 — Protocol Version and User Agent", url: bipUrl(14) },
      { label: "GitHub — libbitcoin", url: "https://github.com/libbitcoin" },
    ],
  },
  {
    id: "patrick-strateman",
    name: "Patrick Strateman",
    category: "protocol",
    role: "“phantomcircuit” · Bitcoin Core contributor",
    summary:
      "A Bitcoin Core contributor known as “phantomcircuit”. He co-authored BIP 14 with Amir Taaki, specifying the protocol version and user agent fields exchanged by peers.",
    facts: [
      { label: "BIP", value: "14" },
      { label: "Handle", value: "phantomcircuit" },
    ],
    sources: [
      { label: "BIP 14 — Protocol Version and User Agent", url: bipUrl(14) },
      { label: "GitHub — phantomcircuit", url: "https://github.com/phantomcircuit" },
    ],
  },
  {
    id: "nils-schneider",
    name: "Nils Schneider",
    category: "protocol",
    role: "Bitcoin developer · bitcoin: URI scheme",
    summary:
      "A Bitcoin developer who authored BIP 21, the specification for the bitcoin: URI scheme. The format became the standard behind payment links and QR codes.",
    facts: [
      { label: "BIP", value: "21" },
      { label: "Focus", value: "Payment URIs" },
    ],
    sources: [{ label: "BIP 21 — URI Scheme", url: bipUrl(21) }],
  },
  {
    id: "daniel-weigl",
    name: "Daniel Weigl",
    category: "protocol",
    role: "Developer · P2SH-wrapped SegWit derivation",
    summary:
      "A developer who authored BIP 49, the derivation scheme for P2WPKH-nested-in-P2SH accounts. The scheme gave wallets a standard path for SegWit addresses that remain compatible with older P2SH receivers.",
    facts: [
      { label: "BIP", value: "49" },
      { label: "Focus", value: "Wallet derivation paths" },
    ],
    sources: [{ label: "BIP 49 — P2WPKH-nested-in-P2SH derivation", url: bipUrl(49) }],
  },
  {
    id: "nicolas-dorier",
    name: "Nicolas Dorier",
    category: "protocol",
    role: "Creator of BTCPay Server · BIP 68 co-author",
    summary:
      "The creator of BTCPay Server, a self-hosted bitcoin payment processor. He co-authored BIP 68, the relative lock-time rule that uses consensus-enforced sequence numbers and became part of CSV.",
    facts: [
      { label: "Project", value: "BTCPay Server" },
      { label: "BIP", value: "68" },
      { label: "Handle", value: "NicolasDorier" },
    ],
    sources: [
      { label: "BIP 68 — Relative lock-time", url: bipUrl(68) },
      { label: "GitHub — NicolasDorier", url: "https://github.com/NicolasDorier" },
      { label: "BTCPay Server", url: "https://btcpayserver.org" },
    ],
  },
  {
    id: "kinoshitajona",
    name: "kinoshitajona",
    category: "protocol",
    role: "Pseudonymous contributor · relative lock-time co-author",
    summary:
      "A pseudonymous contributor who co-authored BIP 68 with Mark Friedenbach, BtcDrak and Nicolas Dorier. The BIP defined relative lock-time through consensus-enforced transaction sequence numbers, later activated with CHECKSEQUENCEVERIFY.",
    facts: [
      { label: "BIP", value: "68" },
      { label: "Focus", value: "Relative lock-time" },
    ],
    sources: [{ label: "BIP 68 — Relative lock-time", url: bipUrl(68) }],
  },
  {
    id: "james-hilliard",
    name: "James Hilliard",
    category: "protocol",
    role: "Bitcoin Core contributor · SegWit activation",
    summary:
      "A Bitcoin Core contributor who authored BIP 91, which proposed a reduced activation threshold for SegWit (Reduced threshold Segwit MASF). The proposal was part of the path that led to SegWit activating in August 2017.",
    facts: [
      { label: "BIP", value: "91" },
      { label: "Focus", value: "SegWit activation" },
      { label: "Handle", value: "jameshilliard" },
    ],
    sources: [
      { label: "BIP 91 — Reduced threshold Segwit MASF", url: bipUrl(91) },
      { label: "GitHub — jameshilliard", url: "https://github.com/jameshilliard" },
    ],
  },
  {
    id: "fabian-jahr",
    name: "Fabian Jahr",
    category: "protocol",
    role: "Bitcoin Core contributor · Testnet4",
    summary:
      "A Bitcoin Core contributor who authored BIP 94, the specification for Testnet4. The new test network arrived in Bitcoin Core 28.0 to replace the ageing testnet3.",
    facts: [
      { label: "BIP", value: "94" },
      { label: "Focus", value: "Test networks" },
      { label: "Handle", value: "fjahr" },
    ],
    sources: [
      { label: "BIP 94 — Testnet 4", url: bipUrl(94) },
      { label: "GitHub — fjahr", url: "https://github.com/fjahr" },
    ],
  },
  {
    id: "thomas-kerin",
    name: "Thomas Kerin",
    category: "protocol",
    role: "Bitcoin developer · lock-time calculations",
    summary:
      "A Bitcoin developer who co-authored BIP 113, which changed lock-time calculations to use median time-past as the endpoint. The change closed an incentive to manipulate block timestamps and shipped with CSV.",
    facts: [
      { label: "BIP", value: "113" },
      { label: "Focus", value: "Lock-time consensus" },
    ],
    sources: [{ label: "BIP 113 — Median time-past for lock-time", url: bipUrl(113) }],
  },
  {
    id: "david-harding",
    name: "David A. Harding",
    category: "protocol",
    role: "Bitcoin developer and writer · Bitcoin Optech",
    summary:
      "A Bitcoin developer and technical writer, and a long-time contributor to Bitcoin Optech. He co-authored BIP 125, which introduced opt-in full replace-by-fee signaling, and writes widely about transaction policy and scaling.",
    facts: [
      { label: "BIP", value: "125" },
      { label: "Role", value: "Contributor, Bitcoin Optech" },
      { label: "Handle", value: "harding" },
    ],
    sources: [
      { label: "BIP 125 — Opt-in Full Replace-by-Fee Signaling", url: bipUrl(125) },
      { label: "GitHub — harding", url: "https://github.com/harding" },
      { label: "Bitcoin Optech", url: "https://bitcoinops.org" },
    ],
  },
  {
    id: "alex-morcos",
    name: "Alex Morcos",
    category: "protocol",
    role: "Bitcoin Core contributor · Chaincode Labs",
    summary:
      "A Bitcoin Core contributor and co-founder of Chaincode Labs, where he worked on transaction relay and mempool policy. He authored BIP 133, the feefilter message that lets peers ask not to receive transactions below a fee rate.",
    facts: [
      { label: "BIP", value: "133" },
      { label: "Organization", value: "Chaincode Labs" },
      { label: "Handle", value: "morcos" },
    ],
    sources: [
      { label: "BIP 133 — feefilter message", url: bipUrl(133) },
      { label: "GitHub — morcos", url: "https://github.com/morcos" },
    ],
  },
  {
    id: "shaolin-fry",
    name: "Shaolin Fry",
    category: "protocol",
    role: "Pseudonymous contributor · SegWit activation proposal",
    summary:
      "A pseudonymous contributor who authored BIP 148, the proposal for mandatory activation of SegWit by miners via a user-activated soft fork (UASF). The initiative pressured miners and preceded the BIP 91 lock-in and SegWit's activation on August 24, 2017.",
    facts: [
      { label: "BIP", value: "148" },
      { label: "Focus", value: "User-activated soft fork (UASF)" },
    ],
    sources: [{ label: "BIP 148 — Mandatory activation of segwit deployment", url: bipUrl(148) }],
  },
  {
    id: "jim-posen",
    name: "Jim Posen",
    category: "protocol",
    role: "Bitcoin developer · client-side block filtering",
    summary:
      "A Bitcoin developer who co-authored BIP 157, Client Side Block Filtering, with Olaoluwa Osuntokun and Alex Akselrod. The proposal lets light clients receive compact filters and check them locally instead of relying on Bloom filters.",
    facts: [
      { label: "BIP", value: "157" },
      { label: "Focus", value: "Light clients and compact filters" },
      { label: "Handle", value: "jimpo" },
    ],
    sources: [
      { label: "BIP 157 — Client Side Block Filtering", url: bipUrl(157) },
      { label: "GitHub — jimpo", url: "https://github.com/jimpo" },
    ],
  },
  {
    id: "alex-akselrod",
    name: "Alex Akselrod",
    category: "protocol",
    role: "Bitcoin developer · compact block filters",
    summary:
      "A Bitcoin developer who co-authored BIPs 157 and 158 with Olaoluwa Osuntokun (and Jim Posen on BIP 157), specifying client-side block filtering and compact block filters for light clients.",
    facts: [
      { label: "BIPs", value: "157, 158" },
      { label: "Focus", value: "Light clients" },
    ],
    sources: [
      { label: "BIP 157 — Client Side Block Filtering", url: bipUrl(157) },
      { label: "BIP 158 — Compact Block Filters for Light Clients", url: bipUrl(158) },
    ],
  },
  {
    id: "jimmy-song",
    name: "Jimmy Song",
    category: "protocol",
    role: "Bitcoin developer and author · Bits Denomination",
    summary:
      "A Bitcoin developer and author who wrote Programming Bitcoin. He authored BIP 176, which proposed the “bits” denomination for display in wallets and applications, though the unit was never widely adopted.",
    facts: [
      { label: "BIP", value: "176" },
      { label: "Book", value: "Programming Bitcoin (2019)" },
      { label: "Handle", value: "jimmysong" },
    ],
    sources: [
      { label: "BIP 176 — Bits Denomination", url: bipUrl(176) },
      { label: "GitHub — jimmysong", url: "https://github.com/jimmysong" },
    ],
  },
  {
    id: "dhruv-mehta",
    name: "Dhruv Mehta",
    category: "protocol",
    role: "Bitcoin developer · encrypted P2P transport",
    summary:
      "A Bitcoin developer who co-authored BIP 324, the version 2 P2P encrypted transport protocol, with Tim Ruffing, Jonas Schnelli and Pieter Wuille. The protocol encrypts connections between nodes and hides that the traffic is Bitcoin.",
    facts: [
      { label: "BIP", value: "324" },
      { label: "Focus", value: "P2P privacy" },
    ],
    sources: [{ label: "BIP 324 — Version 2 P2P Encrypted Transport", url: bipUrl(324) }],
  },
  {
    id: "karl-johan-alm",
    name: "Karl-Johan Alm",
    category: "protocol",
    role: "“kallewoof” · Bitcoin Core contributor · Signet",
    summary:
      "A Bitcoin Core contributor known as “kallewoof”. He authored BIP 325, which specifies Signet, a test network where blocks are signed by a trusted party, making it more predictable than testnet. Signet shipped in Bitcoin Core 0.21.0.",
    facts: [
      { label: "BIP", value: "325" },
      { label: "Focus", value: "Signet and test networks" },
      { label: "Handle", value: "kallewoof" },
    ],
    sources: [
      { label: "BIP 325 — Signet", url: bipUrl(325) },
      { label: "GitHub — kallewoof", url: "https://github.com/kallewoof" },
    ],
  },
  {
    id: "elliott-jin",
    name: "Elliott Jin",
    category: "protocol",
    role: "Bitcoin researcher · MuSig2",
    summary:
      "A researcher who co-authored BIP 327, the specification of MuSig2 for BIP 340-compatible multi-signatures. MuSig2 lets several keys sign as a single ordinary-looking Schnorr key, and its fields arrived in Bitcoin Core through descriptors and PSBTs.",
    facts: [
      { label: "BIP", value: "327" },
      { label: "Focus", value: "MuSig2 and Schnorr" },
    ],
    sources: [{ label: "BIP 327 — MuSig2", url: bipUrl(327) }],
  },
  {
    id: "andrew-poelstra",
    name: "Andrew Poelstra",
    category: "protocol",
    role: "Blockstream researcher · Miniscript",
    summary:
      "Director of Research at Blockstream and a long-time contributor to Bitcoin's cryptography and scripting research. He co-authored BIP 379, Miniscript, with Pieter Wuille, Sanket Kanjalkar, Antoine Poinsot and Ava Chow. Miniscript describes spending policies that software can analyze, fee-estimate and sign for.",
    facts: [
      { label: "BIP", value: "379" },
      { label: "Organization", value: "Blockstream" },
      { label: "Handle", value: "apoelstra" },
    ],
    sources: [
      { label: "BIP 379 — Miniscript", url: bipUrl(379) },
      { label: "GitHub — apoelstra", url: "https://github.com/apoelstra" },
    ],
  },
  {
    id: "sanket-kanjalkar",
    name: "Sanket Kanjalkar",
    category: "protocol",
    role: "Bitcoin researcher · Miniscript",
    summary:
      "A Bitcoin researcher who co-authored BIP 379, the Miniscript specification, with Pieter Wuille, Andrew Poelstra, Antoine Poinsot and Ava Chow. Miniscript describes spending policies that wallets can analyze, fee-estimate and sign for.",
    facts: [
      { label: "BIP", value: "379" },
      { label: "Focus", value: "Miniscript" },
      { label: "Handle", value: "sanket1729" },
    ],
    sources: [
      { label: "BIP 379 — Miniscript", url: bipUrl(379) },
      { label: "GitHub — sanket1729", url: "https://github.com/sanket1729" },
    ],
  },
  {
    id: "antoine-poinsot",
    name: "Antoine Poinsot",
    category: "protocol",
    role: "“darosior” · Bitcoin Core contributor · Miniscript",
    summary:
      "A Bitcoin Core contributor known as “darosior”. He co-authored BIP 379, Miniscript, and works on wallet policy and node software. Miniscript became available in Bitcoin Core wallets in the 24.0–26.0 releases.",
    facts: [
      { label: "BIP", value: "379" },
      { label: "Handle", value: "darosior" },
      { label: "Focus", value: "Miniscript and wallet policy" },
    ],
    sources: [
      { label: "BIP 379 — Miniscript", url: bipUrl(379) },
      { label: "GitHub — darosior", url: "https://github.com/darosior" },
    ],
  },
  {
    id: "gloria-zhao",
    name: "Gloria Zhao",
    category: "protocol",
    role: "Bitcoin Core maintainer · TRUC and mempool policy",
    summary:
      "A Bitcoin Core contributor and maintainer focused on transaction relay, mempool policy and package validation. She authored BIP 431, which defines Topology Restrictions for Pinning and the v3 transaction policy known as TRUC. TRUC became standard policy in Bitcoin Core 28.0.",
    facts: [
      { label: "BIP", value: "431" },
      { label: "Role", value: "Bitcoin Core maintainer" },
      { label: "Handle", value: "glozow" },
    ],
    sources: [
      { label: "BIP 431 — Topology Restrictions for Pinning", url: bipUrl(431) },
      { label: "GitHub — glozow", url: "https://github.com/glozow" },
    ],
  },
  {
    id: "gregory-sanders",
    name: "Gregory Sanders",
    category: "protocol",
    role: "“instagibbs” · Bitcoin Core contributor · Pay to Anchor",
    summary:
      "A Bitcoin Core contributor known as “instagibbs” who works on transaction policy and wallet standards. He authored BIP 433, Pay to Anchor (P2A), an output type that provides a stable anchor for fee bumping. P2A became standard policy in Bitcoin Core 28.0.",
    facts: [
      { label: "BIP", value: "433" },
      { label: "Focus", value: "Transaction policy" },
      { label: "Handle", value: "instagibbs" },
    ],
    sources: [
      { label: "BIP 433 — Pay to Anchor (P2A)", url: bipUrl(433) },
      { label: "GitHub — instagibbs", url: "https://github.com/instagibbs" },
    ],
  },
  {
    id: "liam-gilligan",
    name: "Liam Gilligan",
    category: "protocol",
    role: "Bitcoin developer · deterministic ECDSA",
    summary:
      "A Bitcoin developer who authored BIP 461, Deterministic ECDSA Signatures. The proposal defines an ECDSA signing algorithm whose output is fully determined by the key and message, producing low-R signatures of at most 70 bytes.",
    facts: [
      { label: "BIP", value: "461" },
      { label: "Focus", value: "ECDSA signatures" },
    ],
    sources: [{ label: "BIP 461 — Deterministic ECDSA Signatures", url: bipUrl(461) }],
  },
  {
    id: "marco-falke",
    name: "Marco Falke",
    category: "protocol",
    role: "“MarcoFalke” · Bitcoin Core maintainer",
    summary:
      "A Bitcoin Core contributor and maintainer known as “MarcoFalke”. He has worked on testing infrastructure, fuzzing, mempool behaviour and node reliability, and is one of the project's long-standing maintainers.",
    facts: [
      { label: "Role", value: "Bitcoin Core maintainer" },
      { label: "Focus", value: "Testing, fuzzing, node reliability" },
      { label: "Handle", value: "MarcoFalke" },
    ],
    sources: [
      { label: "GitHub — maflcko (MarcoFalke)", url: "https://github.com/maflcko" },
      { label: "GitHub — bitcoin/bitcoin", url: "https://github.com/bitcoin/bitcoin" },
    ],
  },
  {
    id: "hennadii-stepanov",
    name: "Hennadii Stepanov",
    category: "protocol",
    role: "“hebasto” · Bitcoin Core maintainer",
    summary:
      "A Bitcoin Core contributor and maintainer known as “hebasto”, with a focus on the graphical interface and the build system. He is one of the maintainers responsible for reviewing and merging changes to Bitcoin Core.",
    facts: [
      { label: "Role", value: "Bitcoin Core maintainer" },
      { label: "Focus", value: "GUI and build" },
      { label: "Handle", value: "hebasto" },
    ],
    sources: [
      { label: "GitHub — hebasto", url: "https://github.com/hebasto" },
      { label: "GitHub — bitcoin/bitcoin", url: "https://github.com/bitcoin/bitcoin" },
    ],
  },
  {
    id: "michael-ford",
    name: "Michael Ford",
    category: "protocol",
    role: "“fanquake” · Bitcoin Core maintainer",
    summary:
      "A Bitcoin Core maintainer known as “fanquake”, involved in the build system, release engineering and reproducible binaries. He is one of the maintainers who review, merge and ship Bitcoin Core releases.",
    facts: [
      { label: "Role", value: "Bitcoin Core maintainer" },
      { label: "Focus", value: "Build system and releases" },
      { label: "Handle", value: "fanquake" },
    ],
    sources: [
      { label: "GitHub — fanquake", url: "https://github.com/fanquake" },
      { label: "GitHub — bitcoin/bitcoin", url: "https://github.com/bitcoin/bitcoin" },
    ],
  },
  {
    id: "cory-fields",
    name: "Cory Fields",
    category: "protocol",
    role: "“theuni” · Bitcoin Core contributor",
    summary:
      "A Bitcoin Core contributor known as “theuni”, who has worked on the build system, dependencies and release engineering of the reference client.",
    facts: [
      { label: "Handle", value: "theuni" },
      { label: "Focus", value: "Build system and dependencies" },
    ],
    sources: [
      { label: "GitHub — theuni", url: "https://github.com/theuni" },
      { label: "GitHub — bitcoin/bitcoin", url: "https://github.com/bitcoin/bitcoin" },
    ],
  },

  // ── Outreach ─────────────────────────────────────────────────────────────
  {
    id: "andreas-antonopoulos",
    name: "Andreas M. Antonopoulos",
    category: "outreach",
    role: "Author and educator · Mastering Bitcoin",
    years: "b. 1977",
    summary:
      "A Greek-British author and lecturer, he was one of the first voices to explain Bitcoin to technical and lay audiences. “Mastering Bitcoin” (2014) became the open reference for understanding keys, transactions, the network and mining; “The Internet of Money” and hundreds of talks followed. He always insisted on self-custody and decentralization as political choices, not just technical ones.",
    facts: [
      { label: "Book", value: "Mastering Bitcoin (2014; open edition)" },
      { label: "Series", value: "The Internet of Money" },
      { label: "Theme", value: "Education, self-custody, decentralization" },
    ],
    sources: [
      { label: "Wikipedia — Andreas Antonopoulos", url: wiki("Andreas_Antonopoulos") },
      { label: "aantonop.com", url: "https://aantonop.com" },
    ],
  },
  {
    id: "jameson-lopp",
    name: "Jameson Lopp",
    category: "outreach",
    role: "Security engineer · co-founder of Casa",
    summary:
      "A software engineer and cypherpunk, he co-founded Casa, a multisig self-custody company for large holders. He maintains on lopp.net one of the most complete collections of Bitcoin statistics, guides and resources, and writes mainly about physical and digital security: how to store keys without losing them or being coerced into handing them over.",
    facts: [
      { label: "Company", value: "Casa (multisig self-custody)" },
      { label: "Archive", value: "lopp.net" },
      { label: "Theme", value: "Security, self-custody, sovereignty" },
    ],
    sources: [
      { label: "lopp.net", url: "https://lopp.net" },
      { label: "GitHub — jlopp", url: "https://github.com/jlopp" },
    ],
  },
  {
    id: "saifedean-ammous",
    name: "Saifedean Ammous",
    category: "outreach",
    role: "Economist · The Bitcoin Standard",
    years: "b. 1980",
    summary:
      "An economist and author of “The Bitcoin Standard” (2018), the book that popularized reading Bitcoin as a form of money with a fixed supply and a good store of value. “The Fiat Standard” (2021) followed, on the government monetary system. His theses on time preference, opportunity cost and the role of hard money divide economists, but they gave the public discussion about Bitcoin an economic vocabulary of its own.",
    facts: [
      { label: "Book", value: "The Bitcoin Standard (2018)" },
      { label: "After", value: "The Fiat Standard (2021)" },
      { label: "Field", value: "Austrian monetary economics" },
    ],
    sources: [
      { label: "Wikipedia — Saifedean Ammous", url: wiki("Saifedean_Ammous") },
      { label: "saifedean.com", url: "https://saifedean.com" },
    ],
  },
  {
    id: "lyn-alden",
    name: "Lyn Alden",
    category: "outreach",
    role: "Macroeconomic analyst · Broken Money",
    summary:
      "A macroeconomics and investment strategy analyst, known for explaining Bitcoin in the context of global debt, liquidity and the history of monetary systems. In “Broken Money” (2023) she traces the evolution of money up to the tension between domestic currency and global payments, and shows how an open settlement network changes that equation. She maintains public research at lynalden.com.",
    facts: [
      { label: "Book", value: "Broken Money (2023)" },
      { label: "Focus", value: "Global liquidity, debt, monetary systems" },
      { label: "Where she writes", value: "lynalden.com" },
    ],
    sources: [
      { label: "Wikipedia — Lyn Alden", url: wiki("Lyn_Alden") },
      { label: "lynalden.com", url: "https://www.lynalden.com" },
    ],
  },
  {
    id: "nic-carter",
    name: "Nic Carter",
    category: "outreach",
    role: "Analyst · Coin Metrics and Castle Island Ventures",
    summary:
      "He co-founded Coin Metrics, an on-chain data company, and Castle Island Ventures, a fund dedicated to cryptocurrency infrastructure. He writes and researches mainly on mining, energy, stablecoins and the gap between the promise of an open network and what the companies using it actually do. He is one of the voices that has debated the environmental impact of proof of work most, with concrete numbers.",
    facts: [
      { label: "Companies", value: "Coin Metrics; Castle Island Ventures" },
      { label: "Topics", value: "Mining, energy, stablecoins" },
      { label: "Essays", value: "niccarter.info" },
    ],
    sources: [
      { label: "niccarter.info", url: "https://niccarter.info" },
      { label: "Castle Island Ventures", url: "https://castleisland.vc" },
    ],
  },
  {
    id: "caitlin-long",
    name: "Caitlin Long",
    category: "outreach",
    role: "Banker · Custodia Bank and Wyoming laws",
    summary:
      "A Wall Street veteran, she founded Custodia Bank, a bank with a special purpose depository institution charter in Wyoming, designed to custody bitcoin and digital assets. She chaired Wyoming's blockchain task force and helped pass the legal framework that created the SPDI charter and rules of its own for digital assets. She advocates clear banking rules for custody rather than prohibition.",
    facts: [
      { label: "Bank", value: "Custodia Bank (Wyoming)" },
      { label: "Policy", value: "Wyoming laws for digital assets (2018–2019)" },
      { label: "Theme", value: "Regulated custody and banking" },
    ],
    sources: [
      { label: "caitlin-long.com", url: "https://caitlin-long.com" },
      { label: "Custodia Bank", url: "https://custodiabank.com" },
    ],
  },

  // ── Lightning ────────────────────────────────────────────────────────────
  {
    id: "joseph-poon",
    name: "Joseph Poon",
    category: "lightning",
    role: "Co-author of the Lightning Network white paper",
    summary:
      "With Thaddeus Dryja, he published the Lightning Network white paper on February 28, 2015: bidirectional channels opened on-chain and instant payments off-chain, routed through HTLCs. The proposal addressed the scaling problem without increasing block size. In 2017 he was also co-author of the Plasma white paper, a scaling proposal for Ethereum.",
    facts: [
      { label: "White paper", value: "February 28, 2015, with Thaddeus Dryja" },
      { label: "Idea", value: "Payment channels and HTLCs" },
      { label: "After", value: "Plasma (Ethereum, 2017)" },
    ],
    sources: [
      { label: "Wikipedia — Lightning Network", url: wiki("Lightning_Network") },
      {
        label: "Lightning Network white paper",
        url: "https://lightning.network/lightning-network-paper.pdf",
      },
    ],
  },
  {
    id: "thaddeus-dryja",
    name: "Thaddeus Dryja",
    category: "lightning",
    role: "Co-author of the Lightning Network white paper",
    summary:
      "A researcher and software engineer, he wrote with Joseph Poon the first version of the Lightning Network white paper (February 2015). The text described how two or more participants could open a channel, update balances off-chain and close it whenever they wanted, using commitment transactions and time locks so that neither side could run off with the other's money.",
    facts: [
      { label: "White paper", value: "February 28, 2015" },
      { label: "Contribution", value: "Bidirectional channels and commitment transactions" },
    ],
    sources: [
      { label: "Wikipedia — Lightning Network", url: wiki("Lightning_Network") },
      {
        label: "Lightning Network white paper",
        url: "https://lightning.network/lightning-network-paper.pdf",
      },
    ],
  },
  {
    id: "elizabeth-stark",
    name: "Elizabeth Stark",
    category: "lightning",
    role: "CEO and co-founder of Lightning Labs",
    summary:
      "She co-founded Lightning Labs in 2016 to turn the Lightning white paper into usable software. Under her leadership came lnd (the Go implementation), developer tools and, later, Taproot Assets, which uses Lightning to move assets issued on Bitcoin.",
    facts: [
      { label: "Company", value: "Lightning Labs (co-founder, 2016)" },
      { label: "Software", value: "lnd, Taproot Assets" },
      { label: "Mission", value: "Bring Lightning to usable products" },
    ],
    sources: [
      { label: "Wikipedia — Elizabeth Stark", url: wiki("Elizabeth_Stark") },
      { label: "Lightning Labs — team", url: "https://lightning.engineering/team" },
    ],
  },
  {
    id: "alex-bosworth",
    name: "Alex Bosworth",
    category: "lightning",
    role: "Lightning Labs · first real payment on Lightning",
    summary:
      "A developer at Lightning Labs, he became known for making the first payment for a good or service with real money on Lightning: on December 28, 2017 he paid his phone bill through Bitrefill, in a channel opened on mainnet, with no fee and in seconds. He continued working on tools for channels, including liquidity management and swaps between the chain and Lightning.",
    facts: [
      { label: "First payment", value: "December 28, 2017, via Bitrefill" },
      { label: "Cost", value: "Zero; confirmation in seconds" },
      { label: "Company", value: "Lightning Labs" },
    ],
    sources: [
      {
        label: "CoinDesk — Bitrefill runs successful Lightning transaction test",
        url: "https://www.coindesk.com/markets/2017/12/29/payment-provider-bitrefill-runs-successful-lightning-transaction-test",
      },
      { label: "GitHub — alexbosworth", url: "https://github.com/alexbosworth" },
    ],
  },
  {
    id: "olaoluwa-osuntokun",
    name: "Olaoluwa Osuntokun",
    category: "lightning",
    role: "“roasbeef” · Lightning Labs CTO · co-author of lnd",
    summary:
      "Co-founder and CTO of Lightning Labs, he is one of the authors of lnd, the Lightning implementation written in Go that became the most widely used on the network. He worked on the BOLTs specification, payment routing and, more recently, Taproot Assets, which brings assets issued in Taproot up onto Lightning. His research underpins much of the wallets and services that speak Lightning.",
    facts: [
      { label: "Company", value: "Lightning Labs (co-founder, CTO)" },
      { label: "Software", value: "lnd (Go), Taproot Assets" },
      { label: "Specification", value: "Lightning Network BOLTs" },
    ],
    sources: [
      { label: "Lightning Labs — team", url: "https://lightning.engineering/team" },
      { label: "GitHub — Roasbeef", url: "https://github.com/Roasbeef" },
    ],
  },
  {
    id: "rusty-russell",
    name: "Rusty Russell",
    category: "lightning",
    role: "Leader of c-lightning (now Core Lightning)",
    years: "b. 1973",
    country: "Australia",
    summary:
      "A systems programmer known for his work on the Linux kernel, he led at Blockstream the c-lightning implementation — now Core Lightning —, written in C and designed to be small, modular and easy to integrate. It was one of the three implementations that, with lnd and eclair, made Lightning an interoperable network in 2018.",
    facts: [
      { label: "Implementation", value: "c-lightning / Core Lightning (C)" },
      { label: "Before", value: "Linux kernel contributor" },
      { label: "2018", value: "Interoperability with lnd and eclair" },
    ],
    sources: [
      { label: "Wikipedia — Rusty Russell", url: wiki("Rusty_Russell") },
      { label: "GitHub — rustyrussell", url: "https://github.com/rustyrussell" },
    ],
  },

  // ── Ordinals ─────────────────────────────────────────────────────────────
  {
    id: "casey-rodarmor",
    name: "Casey Rodarmor",
    category: "ordinals",
    role: "Creator of Ordinals (ord) and Runes",
    summary:
      "A developer and artist, he created the Ordinals protocol and the ord program, which numbers each satoshi and allows data to be inscribed in the witness of Taproot transactions. The first inscription dates from December 2022 and the launch of ord from January 2023. In 2023 he proposed Runes, a fungible token protocol that lives in UTXOs and was activated at block 840,000; rune no. 0, UNCOMMON•GOODS, is embedded in ord itself.",
    facts: [
      { label: "Ordinals", value: "ord released on January 21, 2023" },
      { label: "Runes", value: "Proposed on September 25, 2023; active on April 20, 2024" },
      { label: "Program", value: "ord, written in Rust" },
    ],
    sources: [
      { label: "rodarmor.com", url: "https://rodarmor.com" },
      { label: "GitHub — casey", url: "https://github.com/casey" },
      {
        label: "Casey Rodarmor — How Ordinals came to be",
        url: "https://rodarmor.com/blog/how-ordinals-came-to-be/",
      },
    ],
  },
  {
    id: "domo",
    name: "domo",
    category: "ordinals",
    role: "Pseudonym · creator of the BRC-20 standard",
    summary:
      "A developer known only by the pseudonym domo, he created BRC-20 on March 8, 2023, a token standard that requires no change to the protocol: you simply inscribe a small JSON with the deploy, mint and transfer operations. The first contract was ORDI. The idea was an experiment; in May 2023 the minting craze filled the blocks, broke the daily transaction record and pushed average fees per block above the subsidy.",
    facts: [
      { label: "Standard", value: "BRC-20 (JSON in the witness)" },
      { label: "Debut", value: "March 8, 2023 · ORDI" },
      { label: "Effect", value: "Fee spike in May 2023" },
    ],
    sources: [
      {
        label: "Decrypt — BRC-20 tokens near $1 billion market cap",
        url: "https://decrypt.co/139357/bitcoin-brc-20-tokens-near-billion-market-cap-exchanges-list-ordi",
      },
      {
        label: "Glassnode — A Bitcoin blockspace boom (week 20, 2023)",
        url: "https://research.glassnode.com/the-week-onchain-week-20-2023/",
      },
      { label: "X — @domodata", url: "https://x.com/domodata" },
    ],
  },

  // ── Market ───────────────────────────────────────────────────────────────
  {
    id: "michael-saylor",
    name: "Michael Saylor",
    category: "market",
    role: "Strategy (MicroStrategy) · bitcoin treasury",
    years: "b. 1965",
    country: "United States",
    summary:
      "Executive chairman of MicroStrategy, which in August 2020 announced the purchase of 21,454 BTC (about $250 million) as its main balance sheet reserve. The company kept issuing debt and stock to buy more bitcoin, becoming one of the largest holders in the world and a listed vehicle for exposure to the currency. In 2025, the company changed its name to Strategy.",
    facts: [
      { label: "First purchase", value: "August 2020 · 21,454 BTC" },
      { label: "Company", value: "MicroStrategy → Strategy (2025)" },
      { label: "Strategy", value: "Bitcoin as the main treasury asset" },
    ],
    sources: [{ label: "Wikipedia — Michael Saylor", url: wiki("Michael_Saylor") }],
  },
  {
    id: "jack-dorsey",
    name: "Jack Dorsey",
    category: "market",
    role: "Co-founder of Twitter and Block · Cash App",
    years: "b. 1976",
    country: "United States",
    summary:
      "He co-founded Twitter and Square (now Block). Cash App began buying and selling bitcoin in 2018 and, on January 18, 2022, started allowing fee-free payments over the Lightning Network. Dorsey became one of the executives most explicitly aligned with Bitcoin and, in 2021, took part in the Lightning payment “torch” that passed through dozens of people.",
    facts: [
      { label: "Companies", value: "Twitter; Block (Square, Cash App)" },
      { label: "Cash App", value: "Bitcoin in 2018; Lightning on Jan 18, 2022" },
      { label: "Torch", value: "Participant in 2021" },
    ],
    sources: [
      { label: "Wikipedia — Jack Dorsey", url: wiki("Jack_Dorsey") },
      {
        label: "TechCrunch — Block’s Cash App adopts Lightning Network",
        url: "https://techcrunch.com/2022/01/18/blocks-cash-app-adopts-lightning-network-for-free-bitcoin-payments/",
      },
    ],
  },
  {
    id: "nayib-bukele",
    name: "Nayib Bukele",
    category: "market",
    role: "President of El Salvador",
    years: "b. 1981",
    country: "El Salvador",
    summary:
      "President of El Salvador since June 2019. In 2021, with a parliamentary majority, he passed the Bitcoin Law (June 9, 62 of 84 votes), which took effect on September 7 and made the country the first to treat bitcoin as legal tender alongside the dollar. The government launched the Chivo wallet with a $30 bonus and bought bitcoin for the treasury. Actual adoption fell far short of what was announced and, in January 2025, under an IMF loan, acceptance became voluntary.",
    facts: [
      { label: "Bitcoin Law", value: "Passed Jun 9, 2021; in effect Sep 7, 2021" },
      { label: "Wallet", value: "Chivo, with a $30 bonus" },
      { label: "Reform", value: "January 29, 2025: voluntary acceptance" },
    ],
    sources: [
      { label: "Wikipedia — Nayib Bukele", url: wiki("Nayib_Bukele") },
      { label: "Wikipedia — Bitcoin Law", url: wiki("Bitcoin_Law") },
    ],
  },
  {
    id: "gary-gensler",
    name: "Gary Gensler",
    category: "market",
    role: "SEC Chair (2021–2025)",
    years: "b. 1957",
    country: "United States",
    summary:
      "Chair of the Securities and Exchange Commission between April 2021 and January 2025. The SEC he led sued exchanges and issuers and rejected several spot ETF applications until, in January 2024, it approved 11 products at once, after a court ruled in favor of Grayscale. The statement said that approving an ETF was not the same as approving bitcoin; it marked Wall Street's entry into the currency.",
    facts: [
      { label: "Term", value: "April 2021 – January 2025" },
      { label: "ETF", value: "Approval of 11 spot ETFs on Jan 10, 2024" },
    ],
    sources: [
      { label: "Wikipedia — Gary Gensler", url: wiki("Gary_Gensler") },
      {
        label: "SEC — Statement on the approval of spot Bitcoin ETPs",
        url: "https://www.sec.gov/newsroom/speeches-statements/gensler-statement-spot-bitcoin-011023",
      },
    ],
  },
  {
    id: "larry-fink",
    name: "Larry Fink",
    category: "market",
    role: "BlackRock CEO · iShares Bitcoin Trust (IBIT)",
    years: "b. 1952",
    country: "United States",
    summary:
      "Co-founder and CEO of BlackRock, the world's largest asset manager. In 2017 he had called bitcoin “an index of money laundering”; in 2023 he changed his tune and BlackRock asked the SEC for a spot ETF, the iShares Bitcoin Trust. IBIT began trading on January 11, 2024 and became the largest spot bitcoin ETF, with tens of billions of dollars in assets within a few months.",
    facts: [
      { label: "Company", value: "BlackRock (CEO, co-founder)" },
      { label: "Product", value: "iShares Bitcoin Trust (IBIT)" },
      { label: "Debut", value: "January 11, 2024" },
    ],
    sources: [
      { label: "Wikipedia — Larry Fink", url: wiki("Larry_Fink") },
      {
        label: "Reuters — US bitcoin ETFs see $4.6 billion in volume in first day",
        url: "https://www.reuters.com/technology/spot-bitcoin-etfs-start-trading-big-boost-crypto-industry-2024-01-11/",
      },
    ],
  },
  {
    id: "cathie-wood",
    name: "Cathie Wood",
    category: "market",
    role: "Founder of ARK Invest",
    years: "b. 1955",
    country: "United States",
    summary:
      "Founder and CEO of ARK Invest, known for bets on disruptive technology and for championing bitcoin long before it was consensus on Wall Street. ARK was one of the first to file a bitcoin ETF application with the SEC, in 2021, and launched the ARK 21Shares Bitcoin ETF (ARKB) on the same day as the others, January 11, 2024.",
    facts: [
      { label: "Company", value: "ARK Invest (founder)" },
      { label: "ETF", value: "ARK 21Shares Bitcoin ETF (ARKB)" },
      { label: "Before", value: "ETF applications since 2021" },
    ],
    sources: [
      { label: "Wikipedia — Cathie Wood", url: wiki("Cathie_Wood") },
      {
        label: "Reuters — US bitcoin ETFs see $4.6 billion in volume in first day",
        url: "https://www.reuters.com/technology/spot-bitcoin-etfs-start-trading-big-boost-crypto-industry-2024-01-11/",
      },
    ],
  },
  {
    id: "brian-armstrong",
    name: "Brian Armstrong",
    category: "market",
    role: "CEO and co-founder of Coinbase",
    years: "b. 1983",
    country: "United States",
    summary:
      "He co-founded Coinbase in 2012 and took it public in April 2021, at the peak of the cycle, in a direct listing on Nasdaq that made it the first major publicly traded cryptocurrency exchange in the United States. In April 2024 the company began supporting deposits and withdrawals over the Lightning Network, reducing costs and times for customers.",
    facts: [
      { label: "Company", value: "Coinbase (co-founder, CEO)" },
      { label: "Listing", value: "Nasdaq, April 14, 2021" },
      { label: "Lightning", value: "Support from April 2024" },
    ],
    sources: [{ label: "Wikipedia — Brian Armstrong", url: wiki("Brian_Armstrong") }],
  },
  {
    id: "changpeng-zhao",
    name: "Changpeng Zhao",
    category: "market",
    role: "“CZ” · founder of Binance",
    years: "b. 1977",
    country: "Canada / China",
    summary:
      "He founded Binance in 2017, which within a few years became the world's largest exchange by volume. Binance opened Lightning Network deposits and withdrawals in July 2023. In November 2023, Zhao pleaded guilty to violating anti-money-laundering rules in the United States, stepped down as chief executive, paid a personal fine of $50 million and was sentenced in 2024 to four months in prison.",
    facts: [
      { label: "Company", value: "Binance (founder, 2017)" },
      { label: "Lightning", value: "Deposits and withdrawals in July 2023" },
      { label: "Case", value: "Pleaded guilty in November 2023; 4 months in prison (2024)" },
    ],
    sources: [{ label: "Wikipedia — Changpeng Zhao", url: wiki("Changpeng_Zhao") }],
  },
  {
    id: "sam-bankman-fried",
    name: "Sam Bankman-Fried",
    category: "market",
    role: "Founder of FTX · 2022 collapse",
    years: "b. 1992",
    country: "United States",
    summary:
      "He founded the FTX exchange in 2019 and, within a few years, became one of the biggest names in the industry and a major political donor in the United States. In November 2022, a liquidity crisis revealed that customer funds had been used by Alameda Research, his trading firm; FTX went bankrupt and the price of bitcoin fell to about $15,800. In 2023 he was convicted of fraud and, in March 2024, sentenced to 25 years in prison.",
    facts: [
      { label: "Company", value: "FTX (2019–2022)" },
      { label: "Collapse", value: "November 2022" },
      { label: "Sentence", value: "25 years in prison (March 2024)" },
    ],
    sources: [{ label: "Wikipedia — Sam Bankman-Fried", url: wiki("Sam_Bankman-Fried") }],
  },
  {
    id: "elon-musk",
    name: "Elon Musk",
    category: "market",
    role: "Tesla CEO · $1.5 billion purchase in 2021",
    years: "b. 1971",
    country: "United States / South Africa",
    summary:
      "On February 8, 2021, Tesla announced in a filing with the SEC the purchase of $1.5 billion in bitcoin and its intention to accept BTC payments — price and legitimacy in one move. Months later, Tesla suspended payments citing concerns about mining energy. Musk is not a protocol engineer, but his messages and business decisions moved the market in the 2021 cycle.",
    facts: [
      { label: "Announcement", value: "February 8, 2021" },
      { label: "Purchase", value: "$1.5 billion in BTC" },
      { label: "After", value: "Payments suspended over energy concerns" },
    ],
    sources: [
      { label: "Wikipedia — Elon Musk", url: wiki("Elon_Musk") },
      {
        label: "CNBC — Tesla buys $1.5 billion in bitcoin",
        url: "https://www.cnbc.com/2021/02/08/tesla-buys-1point5-billion-in-bitcoin.html",
      },
    ],
  },
  {
    id: "roger-ver",
    name: "Roger Ver",
    category: "market",
    role: "Early investor · Bitcoin Cash promoter",
    years: "b. 1979",
    country: "United States / Saint Kitts and Nevis",
    summary:
      "One of the first major bitcoin investors, he became known as “Bitcoin Jesus” for traveling the world defending it. In 2017 he supported the big-block camp and became one of the most visible promoters of Bitcoin Cash after the August fork. His influence was great in the ecosystem of the time; later, he also faced lawsuits in the United States over alleged tax fraud.",
    facts: [
      { label: "Nickname", value: "“Bitcoin Jesus”" },
      { label: "Fork", value: "Bitcoin Cash (August 2017)" },
      { label: "Position", value: "Bigger blocks, against SegWit" },
    ],
    sources: [{ label: "Wikipedia — Roger Ver", url: wiki("Roger_Ver") }],
  },
  {
    id: "jihan-wu",
    name: "Jihan Wu",
    category: "market",
    role: "Co-founder of Bitmain · Bitcoin Cash supporter",
    years: "b. 1986",
    country: "China",
    summary:
      "He co-founded Bitmain in 2013, which became the largest manufacturer of ASIC mining machines (the Antminer line) and operated one of the largest pools in the world. He was one of the central figures of the big-block camp and supported Bitcoin Cash in 2017. His influence over hashrate gave him weight in the disputes over governance and forks.",
    facts: [
      { label: "Company", value: "Bitmain (co-founder, 2013)" },
      { label: "Mining", value: "Antminer and Antpool" },
      { label: "Fork", value: "Bitcoin Cash (2017)" },
    ],
    sources: [{ label: "Wikipedia — Jihan Wu", url: wiki("Jihan_Wu") }],
  },
  {
    id: "calvin-ayre",
    name: "Calvin Ayre",
    category: "market",
    role: "Entrepreneur · Bitcoin SV supporter",
    years: "b. 1961",
    country: "Canada / Antigua and Barbuda",
    summary:
      "Founder of Bodog, an online gambling company, he became the main financier of Craig Wright and Bitcoin SV after Bitcoin Cash split in November 2018. Through CoinGeek and other outlets, he championed a vision of Bitcoin with much larger blocks and the original script. BSV was eventually delisted from major exchanges, but his financial backing kept the project alive.",
    facts: [
      { label: "Origin", value: "Bodog (online gambling)" },
      { label: "Cause", value: "Bitcoin SV, with Craig Wright" },
      { label: "Outlets", value: "CoinGeek" },
    ],
    sources: [{ label: "Wikipedia — Calvin Ayre", url: wiki("Calvin_Ayre") }],
  },

  // ── Justice ──────────────────────────────────────────────────────────────
  {
    id: "ross-ulbricht",
    name: "Ross Ulbricht",
    category: "justice",
    role: "Founder of Silk Road · sentenced to life",
    years: "b. 1984",
    country: "United States",
    summary:
      "He created Silk Road in 2011, an anonymous market on the Tor network that accepted only bitcoin and sold drugs and other illegal goods, under the name “Dread Pirate Roberts”. He was arrested by the FBI in a San Francisco library on October 1, 2013 and sentenced in 2015 to life in prison without parole. On January 21, 2025 he was pardoned by President Donald Trump.",
    facts: [
      { label: "Arrest", value: "October 1, 2013" },
      { label: "Sentence", value: "Life in prison without parole (2015)" },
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
    id: "charlie-shrem",
    name: "Charlie Shrem",
    category: "justice",
    role: "BitInstant · vice president of the Bitcoin Foundation",
    summary:
      "He co-founded BitInstant, one of the first companies for exchanging money for bitcoin, and was vice president of the Bitcoin Foundation. On January 27, 2014 he was arrested at JFK airport in New York on alleged money laundering linked to Silk Road: between 2011 and 2013 BitInstant allegedly exchanged more than a million dollars' worth of bitcoins with Robert Faiella, “BTCKing”. He pleaded guilty in September 2014 and was sentenced in December to two years in prison.",
    facts: [
      { label: "Arrest", value: "January 27, 2014, JFK" },
      { label: "Sentence", value: "2 years in prison (December 19, 2014)" },
      { label: "Company", value: "BitInstant" },
    ],
    sources: [
      { label: "Wikipedia — Charlie Shrem", url: wiki("Charlie_Shrem") },
      {
        label: "DOJ — Charlie Shrem sentencing (Dec 2014)",
        url: "https://www.justice.gov/archive/usao/nys/pressreleases/December14/ShremCharlieSentencingPR.php",
      },
    ],
  },
  {
    id: "alexander-vinnik",
    name: "Alexander Vinnik",
    category: "justice",
    role: "BTC-e operator · arrested in 2017",
    years: "b. 1979",
    country: "Russia",
    summary:
      "Named as one of those responsible for BTC-e, an exchange founded in 2011 and used by ransomware operators and money launderers. He was arrested on July 25, 2017 in Ouranoupoli, northern Greece, at the request of the United States; BTC-e closed shortly afterward. After a long extradition battle, he was handed over to the U.S. in August 2022, pleaded guilty to conspiracy to commit money laundering and, on February 12, 2025, was released in a prisoner swap with Russia.",
    facts: [
      { label: "Arrest", value: "July 25, 2017, Greece" },
      { label: "Extradition", value: "August 4, 2022, to the U.S." },
      { label: "Released", value: "February 12, 2025" },
    ],
    sources: [{ label: "Wikipedia — Alexander Vinnik", url: wiki("Alexander_Vinnik") }],
  },
  {
    id: "ilya-lichtenstein",
    name: "Ilya Lichtenstein",
    category: "justice",
    role: "Perpetrator of the Bitfinex hack (2016)",
    years: "b. 1988",
    summary:
      "In August 2016 he withdrew 119,756 BTC from Bitfinex, then about $72 million, by exploiting a flaw in the way the exchange stored its keys. With his wife, Heather Morgan, he spent years laundering the funds; the Department of Justice announced on February 8, 2022 the arrest of the two and the seizure of more than 94,600 BTC, then valued at about $3.6 billion. In August 2023 he confessed to being the hacker and, in November 2024, was sentenced to five years in prison.",
    facts: [
      { label: "Hack", value: "August 2016 · 119,756 BTC" },
      { label: "Arrest", value: "February 8, 2022" },
      { label: "Sentence", value: "5 years in prison (November 2024)" },
    ],
    sources: [
      { label: "Wikipedia — Ilya Lichtenstein", url: wiki("Ilya_Lichtenstein") },
      {
        label: "DOJ — Arrest and seizure (Feb 8, 2022)",
        url: "https://www.justice.gov/opa/pr/two-arrested-alleged-conspiracy-launder-45-billion-stolen-cryptocurrency",
      },
      {
        label: "DOJ — Five-year sentence",
        url: "https://www.justice.gov/usao-sdny/pr/bitfinex-hacker-sentenced-five-years-prison",
      },
    ],
  },
  {
    id: "heather-morgan",
    name: "Heather Morgan",
    category: "justice",
    role: "“Razzlekhan” · Bitfinex hack laundering",
    summary:
      "An entrepreneur and rapper who presented herself as “Razzlekhan”, wife of Ilya Lichtenstein. She was arrested with him on February 8, 2022 and charged with helping launder the bitcoins stolen from Bitfinex in 2016, through accounts, cryptocurrencies and purchases. In 2024 she pleaded guilty to conspiracy to commit money laundering and, on November 18, was sentenced to 18 months in prison.",
    facts: [
      { label: "Nickname", value: "“Razzlekhan”, the Crocodile of Wall Street" },
      { label: "Arrest", value: "February 8, 2022" },
      { label: "Sentence", value: "18 months in prison (November 18, 2024)" },
    ],
    sources: [
      { label: "Wikipedia — Heather Morgan", url: wiki("Heather_Morgan") },
      {
        label: "DOJ — Arrest and seizure (Feb 8, 2022)",
        url: "https://www.justice.gov/opa/pr/two-arrested-alleged-conspiracy-launder-45-billion-stolen-cryptocurrency",
      },
    ],
  },
  {
    id: "ruja-ignatova",
    name: "Ruja Ignatova",
    category: "justice",
    role: "“Cryptoqueen” · founder of OneCoin",
    years: "b. 1980",
    country: "Bulgaria / Germany",
    summary:
      "She founded OneCoin in 2014 and sold it as the “cryptocurrency of the future” through education packages and a network of promoters around the world. There was never a chain: it was a central server and, according to prosecutors, a Ponzi scheme worth more than $4 billion. She was charged in a New York federal court on October 12, 2017 and last seen on October 25, boarding a flight from Sofia to Athens. Since 2022 she has been on the FBI's Ten Most Wanted list.",
    facts: [
      { label: "Scheme", value: "OneCoin (2014–2017), no blockchain" },
      { label: "Last seen", value: "October 25, 2017, Athens" },
      { label: "FBI", value: "Ten Most Wanted since 2022" },
    ],
    sources: [
      { label: "Wikipedia — Ruja Ignatova", url: wiki("Ruja_Ignatova") },
      {
        label: "FBI — Ruja Ignatova (Ten Most Wanted)",
        url: "https://www.fbi.gov/wanted/topten/ruja-ignatova",
      },
    ],
  },
  {
    id: "sebastian-greenwood",
    name: "Sebastian Greenwood",
    category: "justice",
    role: "Co-founder of OneCoin",
    summary:
      "Co-founder and chief international promoter of OneCoin, he helped build the network of sellers that spread the scheme across dozens of countries. He was arrested in Thailand in 2018 and extradited to the United States. He pleaded guilty and, in September 2023, was sentenced to 20 years in prison for fraud and conspiracy, in a sentence the Department of Justice described as one of the largest fraud schemes in history.",
    facts: [
      { label: "Role", value: "Co-founder of OneCoin" },
      { label: "Arrest", value: "Thailand, 2018; extradited to the U.S." },
      { label: "Sentence", value: "20 years in prison (September 2023)" },
    ],
    sources: [
      { label: "Wikipedia — Sebastian Greenwood", url: wiki("Sebastian_Greenwood") },
      {
        label: "DOJ — OneCoin co-founder sentenced to 20 years",
        url: "https://www.justice.gov/usao-sdny/pr/co-founder-onecoin-sentenced-20-years-prison",
      },
    ],
  },
  {
    id: "gerald-cotten",
    name: "Gerald Cotten",
    category: "justice",
    role: "Founder of QuadrigaCX",
    years: "1988–2018",
    country: "Canada",
    summary:
      "He founded QuadrigaCX, Canada's largest bitcoin exchange. He died at age 30 in Jaipur, India, on December 9, 2018, according to his widow, from septic shock linked to Crohn's disease. The case only became public in January 2019, when the exchange sought creditor protection: Cotten was said to be the only person with the keys to the cold wallets and more than 76,000 customers were missing about CAD 215 million. In 2020, the Ontario Securities Commission concluded that Quadriga had been a fraud and had operated as a Ponzi scheme.",
    facts: [
      { label: "Death", value: "December 9, 2018, Jaipur" },
      { label: "Missing", value: "≈ CAD 215 million for more than 76,000 customers" },
      { label: "Conclusion", value: "Fraud and Ponzi (OSC, 2020)" },
    ],
    sources: [
      { label: "Wikipedia — Gerald Cotten", url: wiki("Gerald_Cotten") },
      {
        label: "Ontario Securities Commission — QuadrigaCX",
        url: "https://www.osc.gov.on.ca/quadrigacxreport/",
      },
    ],
  },
  {
    id: "mark-karpeles",
    name: "Mark Karpelès",
    category: "justice",
    role: "CEO of Mt. Gox",
    years: "b. 1985",
    country: "France / Japan",
    summary:
      "A Frenchman based in Tokyo, he bought Mt. Gox in 2011 and turned it into the world's largest bitcoin exchange. In February 2014 the platform halted withdrawals, went offline and filed for bankruptcy, with about 850,000 BTC lost. Karpelès was arrested in Japan in 2015; in 2019 the Tokyo court gave him a suspended sentence for manipulating financial records and acquitted him of embezzlement.",
    facts: [
      { label: "Company", value: "Mt. Gox (CEO, 2011–2014)" },
      { label: "Bankruptcy", value: "February 28, 2014" },
      { label: "Case", value: "Arrested in 2015; convicted in 2019" },
    ],
    sources: [
      { label: "Wikipedia — Mark Karpelès", url: wiki("Mark_Karpelès") },
      { label: "Wikipedia — Mt. Gox", url: wiki("Mt._Gox") },
    ],
  },
  {
    id: "jed-mccaleb",
    name: "Jed McCaleb",
    category: "justice",
    role: "Founder of Mt. Gox · Ripple and Stellar",
    years: "b. 1975",
    country: "United States",
    summary:
      "He created Mt. Gox in 2007 as a card-trading site and turned it into a bitcoin exchange in 2010, when it was still a small project. He sold it to Mark Karpelès in 2011, before the collapse. He later co-founded Ripple (2012) and Stellar (2014), cross-border payment projects that still exist today.",
    facts: [
      { label: "Mt. Gox", value: "Founder (2010–2011)" },
      { label: "After", value: "Ripple (2012) and Stellar (2014)" },
    ],
    sources: [{ label: "Wikipedia — Jed McCaleb", url: wiki("Jed_McCaleb") }],
  },
  {
    id: "satish-kumbhani",
    name: "Satish Kumbhani",
    category: "justice",
    role: "Founder of BitConnect",
    country: "India",
    summary:
      "Founder of BitConnect, presented as an exchange and a lending program with a trading “bot” that promised high daily returns. According to the Department of Justice and the SEC, it was a Ponzi scheme worth more than $2 billion. He was indicted in February 2022 for wire fraud and conspiracy; his whereabouts are unknown and he remains a fugitive.",
    facts: [
      { label: "Scheme", value: "BitConnect (alleged >$2 billion Ponzi)" },
      { label: "Charge", value: "Indicted in February 2022" },
      { label: "Status", value: "Fugitive" },
    ],
    sources: [
      { label: "Wikipedia — Satish Kumbhani", url: wiki("Satish_Kumbhani") },
      {
        label: "DOJ — BitConnect founder charged",
        url: "https://www.justice.gov/usao-sdca/pr/founder-fraudulent-cryptocurrency-charged-2-billion-bitconnect-ponzi-scheme",
      },
    ],
  },
  {
    id: "glenn-arcaro",
    name: "Glenn Arcaro",
    category: "justice",
    role: "BitConnect promoter in the U.S.",
    country: "United States",
    summary:
      "The lead BitConnect promoter in the United States, he traveled the country presenting the program and training new promoters. He pleaded guilty to conspiracy to commit wire fraud in September 2021 and, in September 2022, was sentenced to 38 months in prison; the seized assets, more than $17 million, were distributed to the victims. The Department of Justice estimated the scheme harmed more than 4,500 people in 95 countries.",
    facts: [
      { label: "Role", value: "Lead promoter in the U.S." },
      { label: "Sentence", value: "38 months in prison (September 2022)" },
      { label: "Victims", value: "More than 4,500 people in 95 countries" },
    ],
    sources: [
      {
        label: "DOJ — BitConnect victims receive more than $17 million",
        url: "https://www.justice.gov/usao-sdca/pr/victims-bitconnect-scheme-receive-more-17-million-compensate-losses",
      },
      { label: "Wikipedia — Bitconnect", url: wiki("Bitconnect") },
    ],
  },
  {
    id: "craig-wright",
    name: "Craig Wright",
    category: "justice",
    role: "Claims to be Satoshi Nakamoto · ruled not Satoshi in court",
    years: "b. 1970",
    country: "Australia",
    summary:
      "An Australian computer scientist who, starting in 2016, began publicly claiming to be Satoshi Nakamoto and presenting evidence the community considered inconsistent. He led Bitcoin SV after the November 2018 fork, with financial backing from Calvin Ayre. In 2024, in the case brought by the Crypto Open Patent Alliance (COPA), the High Court of England and Wales concluded that Wright is not Satoshi, did not write the white paper and did not create Bitcoin; he was ordered to stop claiming otherwise.",
    facts: [
      { label: "Claim", value: "Says he is Satoshi since 2016" },
      { label: "BSV", value: "Main backer of the 2018 fork" },
      { label: "Court", value: "COPA v. Wright: not Satoshi (March 2024)" },
    ],
    sources: [
      { label: "Wikipedia — Craig Wright", url: wiki("Craig_Wright") },
      {
        label: "Judiciary UK — COPA v. Wright",
        url: "https://www.judiciary.uk/judgments/copa-v-wright/",
      },
    ],
  },
  {
    id: "dave-kleiman",
    name: "Dave Kleiman",
    category: "justice",
    role: "Forensic expert · Kleiman v. Wright dispute",
    years: "1967–2013",
    country: "United States",
    summary:
      "A computer forensics specialist, author and U.S. Army veteran, he was left paraplegic after a motorcycle accident in 1995. He died on April 26, 2013, at age 46. In 2018 his estate sued Craig Wright, alleging that the two had been partners in creating Bitcoin and that Wright had appropriated bitcoins and intellectual property. In 2021 a jury found Wright liable and set damages of $100 million — far below the more than $25 billion sought. None of the evidence presented showed that Kleiman was Satoshi.",
    facts: [
      { label: "Age", value: "46" },
      { label: "Case", value: "Kleiman v. Wright (2018–2021)" },
      { label: "Jury", value: "$100 million in damages to the estate" },
    ],
    sources: [{ label: "Wikipedia — Dave Kleiman", url: wiki("Dave_Kleiman") }],
  },
];

export const PEOPLE_BY_ID = new Map(PEOPLE.map((person) => [person.id, person]));

export function peopleOfCategory(category: PersonCategory) {
  return PEOPLE.filter((person) => person.category === category);
}
