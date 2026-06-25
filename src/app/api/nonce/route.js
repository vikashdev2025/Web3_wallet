import { NextResponse } from "next/server";
import { generateNonce } from "siwe";

global.nonceStore = global.nonceStore || new Map();

export async function POST(req) {
  try {
    const { walletAddress } = await req.json();
    if (!walletAddress) {
      return NextResponse.json({ error: "walletAddress required" }, { status: 400 });
    }
    
    const nonce = generateNonce();
    global.nonceStore.set(walletAddress.toLowerCase(), nonce);
    
    return NextResponse.json({ nonce });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
