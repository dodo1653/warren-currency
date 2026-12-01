<p align="center"><img src="assets/brand/banner.png" alt="Warren Currency"></p>

# Warren Currency ($Warren)

> "In the end, I may start a Warren currency… I'll say there's only going to be 21 million of them. And you can have a little ledger sheet from me and everything that says you have it."
>
> Warren Buffett, CNBC, February 2020 ([1:46:44](https://youtu.be/JvEas_zZ4fM?t=6404))

In 2020 Warren Buffett, who has said he will never own a cryptocurrency, joked on CNBC that he might start his own: a capped supply and a ledger sheet that says you have some. In December 2026 someone launched it on Solana, paired with tokenized **Berkshire Hathaway** stock.

**CA:** `HRPzFNK7FBQKNJqNRL8ERFbUcMR7BjX9f3dY9Ph3i9jo` · [Chart](https://dexscreener.com/solana/HRPzFNK7FBQKNJqNRL8ERFbUcMR7BjX9f3dY9Ph3i9jo)

<p align="center"><img src="assets/coin/warren-currency.png" width="160" alt="$Warren"></p>

## The little ledger sheet

**[Get yours](https://dodo1653.github.io/warren-currency/ledger.html)**: paste a Solana wallet and get a ledger page with your $Warren, your share of the 21 million, and its value in dollars and in Berkshire Hathaway Class B shares, live.

![A ledger sheet](assets/posts/ledger-sample.png)

How it works ([docs/ledger.js](docs/ledger.js)):
- **Balance:** derives the wallet's token account for the $Warren mint and reads it with plain RPC calls. Nothing to sign, nothing to connect.
- **Price:** from DexScreener. The pool trades $Warren against BRK.Bx (Berkshire xStock), so the pool's own price is the value in Berkshire shares.
- **21 million:** your share of the 1,000,000,000 supply, times the 21,000,000 he promised.
- **The page:** drawn on a canvas as an accountant's columnar ledger, with a sheet number derived from the wallet. Download it or post it.

The home page ([docs/index.html](docs/index.html)) is a nod to the plainest website in finance: Times New Roman, blue links, one list.

## Assets

| | |
|---|---|
| ![](assets/brand/q1.png) | ![](assets/brand/q2.png) |
| ![](assets/brand/q3.png) | ![](assets/brand/og.png) |

- `assets/coin/`: the coin's image
- `assets/brand/`: X banner (1500×500), share card (1200×630), three quote cards (1600×900)
- `assets/posts/`: ledger sheets (sample and a real holder)
- `assets/photos/`: five photographs of Buffett, public domain (US government) or CC BY-SA, credited in [CREDITS.txt](assets/photos/CREDITS.txt)
- `posts/x-posts.txt`: ready-to-post copy
- `tools/`: the renderers (`brand.html` makes every card, `snap.mjs` saves them, `serve.mjs` serves the repo locally)

## Research

[RESEARCH.md](RESEARCH.md): the interview, what the joke meant, Buffett on crypto, Buffett in 2026, and the coin's on-chain facts.

## Run it locally

```
node tools/serve.mjs          # http://127.0.0.1:47960/docs/
node tools/snap.mjs "http://127.0.0.1:47960/tools/brand.html?k=q1" out.png 1600 900
```

---

*A community project. Not affiliated with, endorsed by or connected to Warren Buffett or Berkshire Hathaway Inc. The ledger sheet is made by holders, not by Mr. Buffett, and carries no signature. Nothing here is investment advice.*
