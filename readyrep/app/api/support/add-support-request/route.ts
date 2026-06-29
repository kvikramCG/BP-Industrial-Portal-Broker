import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      ContractId,
      meterId,
      requestType,
      priority,
      subject,
      comment,
    } = body;

    // Validate required fields
    if (!ContractId || !meterId || !requestType || !priority || !subject || !comment) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Get base URL from environment variable
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
    if (!baseUrl) {
      console.error("NEXT_PUBLIC_API_BASE_URL environment variable is not set");
      return NextResponse.json(
        { error: "Backend URL not configured" },
        { status: 500 }
      );
    }

    // The Bearer token
    const bearerToken =
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJBbGV4am9obkBicC5jb20iLCJqdGkiOiIxMzg5MzNiZC1jNjdkLTQwMjQtYmZmNS1kZjg2ZmZjNTFhZmQiLCJlbWFpbCI6IkFsZXhqb2huQGJwLmNvbSIsIlVzZXJJZCI6IjEiLCJOYW1lIjoiQWxleCBKb2huIiwiaHR0cDovL3NjaGVtYXMueG1sc29hcC5vcmcvd3MvMjAwNS8wNS9pZGVudGl0eS9jbGFpbXMvbmFtZSI6IkFsZXhqb2huQGJwLmNvbSIsImh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vd3MvMjAwOC8wNi9pZGVudGl0eS9jbGFpbXMvcm9sZSI6IlVzZXIiLCJleHAiOjE3ODI0NjM2OTAsImlzcyI6IkJQIiwiYXVkIjoiQlAifQ.NBgko55rA9AOs3_StoqktCSmiIuSZOwhmPr3BxP7zvg";

    const apiUrl = `${baseUrl}/api/AddSupportRequest`;
    const requestData = {
      ContractId,
      meterId,
      requestType,
      priority,
      subject,
      comment,
    };

    console.log("Making request to:", apiUrl);
    console.log("Request payload:", JSON.stringify(requestData, null, 2));

    try {
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${bearerToken}`,
        },
        body: JSON.stringify(requestData),
      });

      console.log("API Response Status:", response.status);

      if (!response.ok) {
        const errorData = await response.text();
        console.error("API Error Response:", errorData);
        return NextResponse.json(
          {
            error: `API returned ${response.status}: ${errorData}`,
          },
          { status: response.status }
        );
      }

      const responseData = await response.json();
      console.log("Support request submitted successfully:", JSON.stringify(responseData, null, 2));
      return NextResponse.json(responseData, { status: 200 });
    } catch (fetchError) {
      const error = fetchError as Error;
      console.error("Fetch Error:", error.message);
      return NextResponse.json(
        {
          error: `Unable to reach backend API: ${error.message}`,
        },
        { status: 503 }
      );
    }
  } catch (error) {
    console.error("API Route Error:", error);
    const errorMessage = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
