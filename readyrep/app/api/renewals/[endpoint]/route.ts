import { NextRequest, NextResponse } from "next/server";

const parseTokenExpiry = (token: string): Date | null => {
  try {
    const [, payloadPart] = token.split(".");
    if (!payloadPart) {
      return null;
    }
    const normalized = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const paddingLength = (4 - (normalized.length % 4)) % 4;
    const padded = normalized + "=".repeat(paddingLength);
    const json = Buffer.from(padded, "base64").toString("utf8");
    const payload = JSON.parse(json) as { exp?: number };
    if (typeof payload.exp !== "number" || !Number.isFinite(payload.exp)) {
      return null;
    }
    return new Date(payload.exp * 1000);
  } catch {
    return null;
  }
};

const resolveApiBaseUrl = (): string => {
  const configured =
    process.env.NEXT_PUBLIC_API_BASE_URL || process.env.NEXT_PUBLIC_BP_API_BASE_URL;
  if (!configured || !configured.trim()) {
    throw new Error("Missing API base URL configuration.");
  }
  return configured.trim().replace(/\/$/, "");
};

const resolveToken = (req: NextRequest): { token: string } | { error: NextResponse } => {
  const authHeader = req.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    const userToken = authHeader.slice(7).trim();
    if (userToken) {
      const expiresAt = parseTokenExpiry(userToken);
      if (expiresAt && Date.now() >= expiresAt.getTime()) {
        return {
          error: NextResponse.json(
            { error: "Session token has expired. Please log in again." },
            { status: 401 }
          ),
        };
      }
      return { token: userToken };
    }
  }

  const envToken =
    process.env.NEXT_API_TOKEN ||
    process.env.NEXT_PUBLIC_API_TOKEN ||
    process.env.NEXT_PUBLIC_AUTH_TOKEN;
  if (envToken?.trim()) {
    const token = envToken.trim();
    const expiresAt = parseTokenExpiry(token);
    if (expiresAt && Date.now() >= expiresAt.getTime()) {
      return {
        error: NextResponse.json(
          { error: "NEXT_API_TOKEN has expired. Please update .env.local and restart the dev server." },
          { status: 401 }
        ),
      };
    }
    return { token };
  }

  return {
    error: NextResponse.json(
      { error: "No valid authentication token available. Please log in." },
      { status: 401 }
    ),
  };
};

const buildTargetUrl = (endpoint: string, searchParams: URLSearchParams): string => {
  const baseUrl = resolveApiBaseUrl();
  const baseWithApi = /\/api$/i.test(baseUrl) ? baseUrl : `${baseUrl}/api`;
  const normalizedEndpoint = endpoint.replace(/^\//, "");
  const targetUrl = new URL(`${baseWithApi}/${normalizedEndpoint}`);
  for (const [key, value] of searchParams.entries()) {
    targetUrl.searchParams.append(key, value);
  }
  return targetUrl.toString();
};

const forward = async (
  req: NextRequest,
  context: { params: Promise<{ endpoint: string }> },
  method: "GET" | "POST"
): Promise<NextResponse> => {
  try {
    const { endpoint } = await context.params;
    const resolved = resolveToken(req);

    if ("error" in resolved) {
      return resolved.error;
    }

    const { token } = resolved;
    const targetUrl = buildTargetUrl(endpoint, req.nextUrl.searchParams);

    const headers: HeadersInit = {
      Authorization: `Bearer ${token}`,
      "Content-Type": req.headers.get("content-type") || "application/json",
    };

    const upstreamResponse = await fetch(targetUrl, {
      method,
      headers,
      body: method === "POST" ? await req.text() : undefined,
      cache: "no-store",
    });

    const body = await upstreamResponse.text();
    const contentType = upstreamResponse.headers.get("content-type") || "text/plain";

    if (!upstreamResponse.ok) {
      const trimmed = body.trim();
      if (!trimmed) {
        return NextResponse.json(
          {
            error: `Renewals API request failed: ${upstreamResponse.status} ${upstreamResponse.statusText}`,
          },
          { status: upstreamResponse.status }
        );
      }
      return new NextResponse(body, {
        status: upstreamResponse.status,
        headers: { "Content-Type": contentType },
      });
    }

    if (!body.trim()) {
      return NextResponse.json({}, { status: upstreamResponse.status });
    }

    return new NextResponse(body, {
      status: upstreamResponse.status,
      headers: { "Content-Type": contentType },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown renewals proxy error";
    console.error(`[renewals-proxy] ${method} failed: ${message}`);
    return NextResponse.json({ error: message }, { status: 500 });
  }
};

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ endpoint: string }> }
): Promise<NextResponse> {
  return forward(req, context, "GET");
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ endpoint: string }> }
): Promise<NextResponse> {
  return forward(req, context, "POST");
}
