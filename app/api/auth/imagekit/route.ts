import { getUploadAuthParams } from "@imagekit/next/server";
import config from "@/lib/config";

const {
  env: {
    imagekit: { publicKey, privateKey },
  },
} = config;

export async function GET() {
  const { token, expire, signature } = getUploadAuthParams({
    privateKey,
    publicKey,
  });

  return Response.json({ token, expire, signature, publicKey });
}
