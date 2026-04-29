import { NextRequest, NextResponse } from "next/server";

function callbackHtml(content: { provider: "github"; token: string }) {
  const message = `authorization:github:success:${JSON.stringify(content)}`;

  return `<!doctype html>
<html>
  <head>
    <title>Authorizing</title>
  </head>
  <body>
    <p>Authorizing with GitHub...</p>
    <script>
      (function () {
        var message = ${JSON.stringify(message)};
        var hasSent = false;

        function sendMessage(origin) {
          if (!window.opener || hasSent) return;
          hasSent = true;
          window.opener.postMessage(message, origin || "*");
          setTimeout(function () {
            window.close();
          }, 1500);
        }

        function receiveMessage(event) {
          sendMessage(event.origin);
        }

        window.addEventListener("message", receiveMessage, false);

        if (window.opener) {
          window.opener.postMessage("authorizing:github", "*");
          setTimeout(function () {
            sendMessage("*");
          }, 2500);
        } else {
          document.body.innerHTML = "<p>Authorization complete. You can close this window.</p>";
        }
      })();
    </script>
  </body>
</html>`;
}

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;
  const redirectUri =
    process.env.GITHUB_REDIRECT_URI || new URL("/api/callback", request.url).toString();

  if (!code) {
    return new NextResponse("Missing GitHub OAuth code", { status: 400 });
  }

  if (!clientId || !clientSecret) {
    return new NextResponse("Missing GitHub OAuth environment variables", {
      status: 500,
    });
  }

  const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      redirect_uri: redirectUri,
    }),
  });

  const tokenData = (await tokenResponse.json()) as {
    access_token?: string;
    error?: string;
    error_description?: string;
  };

  if (!tokenResponse.ok || !tokenData.access_token) {
    return NextResponse.json(tokenData, { status: 500 });
  }

  return new NextResponse(
    callbackHtml({ provider: "github", token: tokenData.access_token }),
    {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
      },
    },
  );
}
