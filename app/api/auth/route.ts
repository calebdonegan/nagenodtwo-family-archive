import { NextRequest, NextResponse } from "next/server";

export function GET(request: NextRequest) {
  const clientId = process.env.GITHUB_CLIENT_ID;

  if (!clientId) {
    return new NextResponse("Missing GITHUB_CLIENT_ID", { status: 500 });
  }

  const redirectUri =
    process.env.GITHUB_REDIRECT_URI || new URL("/api/callback", request.url).toString();
  const authUrl = new URL("https://github.com/login/oauth/authorize");

  authUrl.searchParams.set("client_id", clientId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("scope", "repo,user");

  return NextResponse.redirect(authUrl);
}
