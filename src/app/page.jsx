"use client";
import { useState } from "react";
import { BrowserProvider } from "ethers";
import { SiweMessage } from "siwe";

export default function Home() {
  const [status, setStatus] = useState("Disconnected");
  const [token, setToken] = useState(null);
  const [address, setAddress] = useState(null);

  const connectWallet = async () => {
    try {
      if (!window.ethereum) throw new Error("Please install a Web3 wallet like MetaMask.");
      setStatus("Connecting to wallet...");
      
      const provider = new BrowserProvider(window.ethereum);
      await provider.send("eth_requestAccounts", []);
      const signer = await provider.getSigner();
      const userAddress = await signer.getAddress();
      const network = await provider.getNetwork();
      
      setAddress(userAddress);
      setStatus("Fetching secure nonce...");

      const nonceRes = await fetch("/api/nonce", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ walletAddress: userAddress })
      });
      
      if (!nonceRes.ok) throw new Error("Failed to fetch nonce");
      const { nonce } = await nonceRes.json();

      setStatus("Please sign the message...");

      const message = new SiweMessage({
        domain: window.location.host,
        address: userAddress,
        statement: "Sign in securely with your wallet.",
        uri: window.location.origin,
        version: "1",
        chainId: Number(network.chainId),
        nonce
      });

      const signature = await signer.signMessage(message.prepareMessage());
      
      setStatus("Verifying signature...");

      const verifyRes = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: message.prepareMessage(), signature })
      });
      
      const verifyData = await verifyRes.json();
      if (!verifyRes.ok) throw new Error(verifyData.error || "Verification failed");

      setToken(verifyData.token);
      setStatus("Successfully authenticated!");
      
    } catch (err) {
      console.error(err);
      if (err.code === "ACTION_REJECTED" || err.message.includes("User rejected")) {
        setStatus("Error: User cancelled the signature request.");
      } else {
        setStatus(`Error: ${err.message}`);
      }
    }
  };

  return (
    <main className="flex flex-col items-center justify-center min-h-screen p-6">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
        <h1 className="text-3xl font-bold mb-2 text-center bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
          Web3 Login
        </h1>
        <p className="text-slate-400 text-center mb-8 text-sm">
          Sign-In with Ethereum (SIWE) Implementation
        </p>

        {!token ? (
          <button 
            onClick={connectWallet}
            className="w-full py-3.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition-all shadow-lg shadow-indigo-900/20 active:scale-[0.98]"
          >
            Connect Wallet
          </button>
        ) : (
          <div className="space-y-4">
            <div className="p-4 bg-emerald-950/30 border border-emerald-900/50 rounded-xl">
              <h3 className="text-emerald-500 text-sm font-medium mb-1">Connected Address</h3>
              <p className="font-mono text-sm break-all">{address}</p>
            </div>
            
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl">
              <h3 className="text-slate-400 text-sm font-medium mb-1">Session JWT</h3>
              <p className="font-mono text-xs text-slate-300 break-all">{token}</p>
            </div>
            
            <button 
              onClick={() => { setToken(null); setAddress(null); setStatus("Disconnected"); }}
              className="w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium rounded-xl transition-all"
            >
              Log Out
            </button>
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-slate-800">
          <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold mb-2">Status Log</p>
          <p className={`text-sm ${status.startsWith('Error') ? 'text-red-400' : 'text-slate-300'}`}>
            {status}
          </p>
        </div>
      </div>
    </main>
  );
}
