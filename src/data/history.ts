export type CodeArchive = {
  id: string;
  label: string;
  date: string;
  files: string;
  md5: string;
  href: string;
  note: string;
};

export const CODE_ARCHIVES: CodeArchive[] = [
  {
    id: "nov08",
    label: "Pre-release",
    date: "Nov 15, 2008",
    files: "5 files · 5,018 lines",
    md5: "232aaa88…",
    href: "https://cdn.nakamotoinstitute.org/code/bitcoin-nov08.tgz",
    note: "The version that was never released. Four code files and a readme, still using “timechain” instead of blockchain.",
  },
  {
    id: "0.1.0",
    label: "0.1.0",
    date: "Jan 8, 2009",
    files: "48 files · 26 source files",
    md5: "dca1095f…",
    href: "https://cdn.nakamotoinstitute.org/code/bitcoin-0.1.0.tgz",
    note: "The first public release. Windows binary, about twenty thousand lines of C++ and the real genesis.",
  },
  {
    id: "0.1.3",
    label: "0.1.3",
    date: "Jan 13, 2009 (?)",
    files: "11 changed files",
    md5: "9a73e082…",
    href: "https://cdn.nakamotoinstitute.org/code/bitcoin-0.1.3.rar",
    note: "Uncertain date; only the .rar survived. IRC fixes, external IP discovery and a GCC workaround.",
  },
];

export type EarlyCommit = {
  sha: string;
  short: string;
  when: string;
  author: string;
  message: string;
  satoshi?: boolean;
};

export const EARLY_COMMITS: EarlyCommit[] = [
  {
    sha: "4405b78d6059e536c36974088a8ed4d9f0f29898",
    short: "4405b78",
    when: "Aug 30, 2009 · 03:46",
    author: "sirius-m",
    message: "First commit",
  },
  {
    sha: "edffb50b984ff1c6a4dfdc4ebdb84ca776eb0666",
    short: "edffb50",
    when: "Aug 30, 2009 · 03:50",
    author: "sirius-m",
    message: "Added changelog.txt",
  },
  {
    sha: "e00d4805d71de8bb32c9af600f5bd8fce2414d5d",
    short: "e00d480",
    when: "Sep 16, 2009 · 13:26",
    author: "sirius-m",
    message: "No dll's here",
  },
  {
    sha: "d1b70ffa03863b810813dd9d098b38500d4be424",
    short: "d1b70ff",
    when: "Sep 24, 2009 · 04:09",
    author: "sirius-m",
    message: "tray icon + ask before closing",
  },
  {
    sha: "75aa0fbf70018c293b890ddb0b021da204be9010",
    short: "75aa0fb",
    when: "Oct 2, 2009 · 10:14",
    author: "sirius-m",
    message: "startup shortcut works",
  },
  {
    sha: "f01a4ca4e207801911f082719dd24e0f018edd67",
    short: "f01a4ca",
    when: "Oct 3, 2009 · 11:52",
    author: "sirius-m",
    message: "Startup folder shortcut opens the program minimized…",
  },
  {
    sha: "f13dff6977dbfabd73f748e344218563a91e3017",
    short: "f13dff6",
    when: "Oct 3, 2009 · 17:02",
    author: "sirius-m",
    message: "Added NSIS installer generation script",
  },
  {
    sha: "c199b8499d6c8ac08fad0349c3c53e07d41c6ac7",
    short: "c199b84",
    when: "Oct 4, 2009 · 11:38",
    author: "sirius-m",
    message: "Fixed the installer script and made the autostart registry based",
  },
  {
    sha: "52109986881e77ba2f7a2e3dfe39f2f842732f16",
    short: "5210998",
    when: "Oct 21, 2009 · 01:08",
    author: "s_nakamoto",
    message: "flush wallet.dat, multi-proc, reorg options, revert to startup folder shortcut",
    satoshi: true,
  },
];

export const REPO_LINKS = {
  root: "https://github.com/bitcoin/bitcoin/commit/4405b78d6059e536c36974088a8ed4d9f0f29898",
  twinRoot: "https://github.com/bitcoin/bitcoin/commit/e071a3f6c06f41068ad17134189a4ac3073ef76b",
  firstSatoshi:
    "https://github.com/bitcoin/bitcoin/commit/52109986881e77ba2f7a2e3dfe39f2f842732f16",
  twinSatoshi: "https://github.com/bitcoin/bitcoin/commit/99cef996c788755af95a0a614d7154a30928d4b9",
  compare:
    "https://github.com/bitcoin/bitcoin/compare/4405b78d6059e536c36974088a8ed4d9f0f29898...52109986881e77ba2f7a2e3dfe39f2f842732f16",
  svnFirst: "https://sourceforge.net/p/bitcoin/code/1/tree/",
  svnLast: "https://sourceforge.net/p/bitcoin/code/HEAD/tree/",
};

export const REPO_SOURCES = {
  archives: "https://satoshi.nakamotoinstitute.org/code/",
  announcement: "https://www.metzdowd.com/pipermail/cryptography/2009-January/014994.html",
  thread010: "https://bitcointalk.org/index.php?topic=68121.0",
  threadNov08: "https://bitcointalk.org/index.php?topic=382374.0",
};

export function commitUrl(sha: string) {
  return `https://github.com/bitcoin/bitcoin/commit/${sha}`;
}
