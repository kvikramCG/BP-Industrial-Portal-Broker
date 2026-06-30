import { NextRequest, NextResponse } from "next/server";

type JwtClaims = {
  exp?: number;
  aud?: string | string[];
  iss?: string;
  sub?: string;
};

type TokenDiagnostics = {
  tokenPresent: boolean;
  tokenExpired: boolean | null;
  expiresAt: string | null;
  currentTime: string;
  audience: string | string[] | null;
  issuer: string | null;
  subject: string | null;
  authorizationHeaderFormat: string;
};

const parseJwtClaims = (token: string): JwtClaims => {
  try {
    const [, payloadPart] = token.split(".");
    if (!payloadPart) {
      return {};
    }

    const normalized = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const paddingLength = (4 - (normalized.length % 4)) % 4;
    const padded = normalized + "=".repeat(paddingLength);
    const json = Buffer.from(padded, "base64").toString("utf8");

    return JSON.parse(json) as JwtClaims;
  } catch {
    return {};
  }
};

const buildTokenDiagnostics = (token: string): TokenDiagnostics => {
  const now = new Date();
  const claims = parseJwtClaims(token);
  const hasExp = typeof claims.exp === "number" && Number.isFinite(claims.exp);
  const expiresAtDate = hasExp ? new Date(claims.exp! * 1000) : null;
  const expired = expiresAtDate ? now.getTime() >= expiresAtDate.getTime() : null;

  return {
    tokenPresent: !!token,
    tokenExpired: expired,
    expiresAt: expiresAtDate ? expiresAtDate.toISOString() : null,
    currentTime: now.toISOString(),
    audience: claims.aud ?? null,
    issuer: claims.iss ?? null,
    subject: claims.sub ?? null,
    authorizationHeaderFormat: `Bearer ${token}`.startsWith("Bearer ")
      ? "Authorization: Bearer <token>"
      : "INVALID",
  };
};

const resolveApiBaseUrl = (): string => {
  const configured =
    process.env.NEXT_PUBLIC_API_BASE_URL || process.env.NEXT_PUBLIC_BP_API_BASE_URL;

  if (!configured || !configured.trim()) {
    throw new Error("Missing API base URL configuration.");
  }

  return configured.trim().replace(/\/$/, "");
};

const resolveAuthToken = (): string => {
  const token = process.env.NEXT_API_TOKEN || process.env.NEXT_PUBLIC_API_TOKEN;

  if (!token || !token.trim()) {
    throw new Error("Missing NEXT_API_TOKEN for billing API authentication.");
  }

  return token.trim();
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
    const token = resolveAuthToken();
    const diagnostics = buildTokenDiagnostics(token);

    if (req.nextUrl.searchParams.get("diagnostics") === "1") {
      return NextResponse.json(diagnostics);
    }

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
    const contentType = upstreamResponse.headers.get("content-type") || "application/json";

    return new NextResponse(body, {
      status: upstreamResponse.status,
      headers: {
        "Content-Type": contentType,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown billing proxy error";
    console.error(`[billing-proxy] ${method} failed: ${message}`);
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
