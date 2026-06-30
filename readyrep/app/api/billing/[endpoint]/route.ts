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
    const expiresAt = parseTokenExpiry(token);

    if (expiresAt && Date.now() >= expiresAt.getTime()) {
      return NextResponse.json(
        { error: "NEXT_API_TOKEN has expired. Please update .env.local and restart dev server." },
        { status: 401 }
      );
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
    const contentType = upstreamResponse.headers.get("content-type") || "text/plain";

    if (!upstreamResponse.ok) {
      const trimmed = body.trim();

      if (!trimmed) {
        return NextResponse.json(
          {
            error: `Billing API request failed: ${upstreamResponse.status} ${upstreamResponse.statusText}`,
          },
          { status: upstreamResponse.status }
        );
      }

      return new NextResponse(body, {
        status: upstreamResponse.status,
        headers: {
          "Content-Type": contentType,
        },
      });
    }

    if (!body.trim()) {
      return NextResponse.json({}, { status: upstreamResponse.status });
    }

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
