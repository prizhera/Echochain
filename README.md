# EchoChain

**A Decentralized Student Feedback and Verification System**

## About

Students submit suggestions and feedback through a web page. Each submission is recorded by a smart contract, so it can be read and checked by anyone, and nobody, not even an admin, can quietly edit or delete it. Admins and the Student Council can mark feedback as reviewed, but the original text never changes.

## Features

1. **Submit feedback.** A student connects MetaMask and submits a category and a message.
2. **Immutable records.** Every submission is stored on-chain with a timestamp and the submitter's wallet address.
3. **Verify feedback.** Anyone can paste the original text and check it against the stored hash to confirm it was not altered.

## Tech stack

| Layer | Tool |
| --- | --- |
| Smart contract | Solidity `^0.8.24` |
| Dev framework | Hardhat 2 (compile, test, run) |
| Contract ↔ page | ethers.js |
| Wallet | MetaMask |
| Front end | HTML / CSS / JavaScript |
| Testnet | Sepolia |

## Project structure

```
echochain/
├── contracts/            # EchoChain.sol
├── ignition/modules/     # EchoChain.js (deployment module)
├── scripts/              # demo.js (prelim demo on the local node)
├── test/                 # Hardhat tests (at least 8)
├── frontend/             # index.html, style.css, app.js
├── docs/                 # contract plan, architecture sketch, slides
├── hardhat.config.js
├── .env.example          # copy to .env (never commit .env)
└── README.md
```

## Setup

**Requirements:** Node.js (LTS), Git, and MetaMask in your browser.

```bash
git clone https://github.com/<org-or-user>/echochain.git
cd echochain
npm install
npx hardhat compile
npx hardhat test
```

## Run locally

```bash
# Terminal 1: start a local chain (20 test accounts, 10,000 test ETH each)
npx hardhat node

# Terminal 2: deploy
npx hardhat ignition deploy ./ignition/modules/EchoChain.js --network localhost
```
