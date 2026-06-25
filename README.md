# Standalone Web3 Auth (SIWE)

A clean, standalone Next.js implementation of Sign-In with Ethereum (EIP-4361).

## Features
- Connects MetaMask wallet using `ethers.js`
- Secures authentication via cryptographic nonces to prevent replay attacks
- Verifies signatures on the backend
- Issues a standard JWT session token upon success

## Tech Stack
- Frontend: Next.js (App Router), React, TailwindCSS, Ethers.js
- Backend: Next.js API Routes, SIWE, JSON Web Token (JWT)

## How to run
1. Install dependencies: `npm install`
2. Start the dev server: `npm run dev`
3. Open `http://localhost:3001` in your browser.
