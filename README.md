<p align="center">
  <a href="https://abiumhub.ru"><img src="assets/chain.gif" width="100%" alt="The Abium home page: a new block joins the chain"></a>
</p>

<h1 align="center">Abium</h1>

<p align="center">An independent blockchain with its own coin, explorer and wallet.</p>

<p align="center">
  <a href="https://abiumhub.ru">Website</a> ·
  <a href="https://abiumhub.ru/network">Explorer</a> ·
  <a href="https://abiumhub.ru/wallet">Wallet</a> ·
  <a href="https://abiumhub.ru/developers">Developers</a> ·
  <a href="https://t.me/abiumhub">Telegram</a>
</p>

<br>

## Network

Abium runs on its own node, written from scratch in Rust. It is not a fork and not an EVM chain: addresses, transfers, blocks and storage use our own formats.

| | |
|---|---|
| Coin | ABM, 18 decimals |
| Chain ID | `7177` |
| Total supply | 21,000,000 ABM |
| Block time | about 1 second with transfers, 30 seconds when idle |
| Fee | from 0.0001 ABM, rises with network load |
| Cryptography | Ed25519 signatures, BLAKE3 hashes |
| Addresses | `abm1…` with a checksum |
| Consensus | Proof of Authority: one validator, run by the Abium team |
| RPC | `https://abiumhub.ru/rpc` |
| Testnet | Chain ID `7178`, BFT with four validators, all run by the Abium team. [Get test ABM](https://abiumhub.ru/testnet). [Mining](https://github.com/AbiumFund/abium-chain/blob/master/docs/mining.md) is on, with test coins without value |
| Code of the node | [abium-chain](https://github.com/AbiumFund/abium-chain), Apache 2.0 |

<br>

## AbiumWallet

<p align="center"><img src="assets/wallet.gif" width="100%" alt="AbiumWallet for macOS: wallet, sending ABM and the built-in explorer"></p>

A native macOS app with no third-party libraries. The key is created on the Mac, stays in its keychain and opens with Touch ID. Blocks and transfers open right inside the app.

[Download for macOS](https://abiumhub.ru/wallet/mac) · [Open the web wallet](https://abiumhub.ru/wallet)

<br>

## Build on Abium

No registration and no access keys. Ask the network for its state:

```bash
curl -s https://abiumhub.ru/rpc \
  -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"abm_status","params":[]}'
```

Send a transfer from Node.js 20 or newer with [`abium.mjs`](abium.mjs), a single readable file (version 1.0.1, SHA-256 `6890e50cb45b922044a7759727fe2bd9eaf57f56d15829ddc67a9f510ca500e5`):

```bash
npm i @noble/hashes@1 @noble/curves@1 @scure/bip39@1
curl -O https://abiumhub.ru/static/dev/abium.mjs
```

```js
import { secretFromPhrase, send, UNIT } from './abium.mjs';

const secret = secretFromPhrase(process.env.ABIUM_PHRASE);
const id = await send(secret, 'abm1…', 3n * UNIT / 2n, { memo: 'Order 1042' }); // 1.5 ABM
```

The [developer page](https://abiumhub.ru/developers) covers the transfer format with a test vector, accepting ABM payments, every RPC method, and adding ABM to a wallet or an exchange.

<p align="center"><a href="https://abiumhub.ru/network"><img src="assets/explorer.png" width="100%" alt="Abium network explorer"></a></p>

<br>

## Where we are

- Transfers, the explorer, the web wallet and the macOS app are live.
- Blocks of the main network are signed by a single validator of ours. We could stop the network, leave out transfers or rewrite recent blocks. We cannot move your ABM.
- Since 23 December 2026 validators are added and removed [by their votes only](https://github.com/AbiumFund/abium-chain/blob/master/docs/protocol.md#votes-on-the-validator-set), without an administrator key, and anyone can check every block with [a node of their own](https://github.com/AbiumFund/abium-chain/blob/master/docs/full-node.md#mainnet).
- On the [public testnet](https://abiumhub.ru/testnet) four validators vote on every block, and a block needs more than 2/3 of them.
- As long as all validators are ours, so are all votes. That is why we are looking for [independent validators](https://github.com/AbiumFund/abium-chain/blob/master/docs/validator.md): first on the testnet, then on the main network.
- There has been no independent audit yet. The [package for auditors](https://github.com/AbiumFund/abium-chain/blob/master/docs/audit-scope.md) is ready.
- There are no smart contracts, and there is no ABM token on other networks.
- Who holds how much and what we owe to users is on the [transparency page](https://abiumhub.ru/transparency). ABM promises no income.

<br>

## Contact

- Integration, listing or a joint project: [write to the team](https://abiumhub.ru/me/support?category=partner#new)
- News: [t.me/abiumhub](https://t.me/abiumhub)
- Found a vulnerability? See [how to report it](https://abiumhub.ru/security)

The Abium team never asks for your 24-word phrase, password or 2FA code.
