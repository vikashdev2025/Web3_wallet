import { NextResponse } from "next/server";
import { SiweMessage } from "siwe";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "super_secret_demo_key";

export async function POST(req) {
  try {
    const { message, signature } = await req.json();
    if (!message || !signature) {
      return NextResponse.json({ error: "message and signature required" }, { status: 400 });
    }

    const siweMessage = new SiweMessage(message);
    const fields = await siweMessage.verify({ signature });
    
    const walletAddress = fields.data.address.toLowerCase();
    const expectedNonce = global.nonceStore?.get(walletAddress);
    
    if (!expectedNonce || fields.data.nonce !== expectedNonce) {
      return NextResponse.json({ error: "Invalid or expired nonce" }, { status: 401 });
    }
    
    global.nonceStore.delete(walletAddress);
    
    const token = jwt.sign(
      { sub: walletAddress }, 
      JWT_SECRET, 
      { expiresIn: "24h" }
    );
    
    return NextResponse.json({ token, message: "Verification successful!" });
  } catch (error) {
    return NextResponse.json({ error: error.message || "Invalid signature" }, { status: 401 });
  }
}
