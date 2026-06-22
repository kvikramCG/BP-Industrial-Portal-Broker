import { get } from "http";
// Remove conflicting imports - use our own GetData/PostData below
// import { GetData, PostData, RefreshAuthToken} from "../utils/requests";

export type apiResponse<TResponse = unknown> = {
  statusCode: number;
  isSuccess: boolean;
  data?: TResponse;
  errorMessage?: string;
};

let cachedToken: string = '';
// const INSTANCE_URL = "https://NA254.salesforce.com";

const getAccessToken = async (): Promise<string> => {
  if (cachedToken) return cachedToken;

  try {
    const res = await fetch('/api/auth', { method: 'POST' });
    if (!res.ok) {
      const err = await res.json().catch(() => null);
      throw new Error(err?.error || `Auth failed with status ${res.status}`);
    }

    const data = await res.json();
    cachedToken = data.access_token;
    console.log('Fetched new access token', cachedToken);
    return cachedToken;
  } catch (error: any) {
    throw error;
  }
};

const GetData = async (url: string): Promise<apiResponse<any>> => {
  try {
    const token = await getAccessToken();
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    const data = await response.json();
    return {
      statusCode: response.status,
      isSuccess: response.ok,
      data
    };
  } catch (error: any) {
    return {
      statusCode: 0,
      isSuccess: false,
      errorMessage: error.message
    };
  }
};

const PostData = async (url: string, reqBody: object): Promise<apiResponse<any>> => {
  try {
    const token = await getAccessToken();
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(reqBody)
    });
    
    const data = await response.json();
    return {
      statusCode: response.status,
      isSuccess: response.ok,
      data
    };
  } catch (error: any) {
    return {
      statusCode: 0,
      isSuccess: false,
      errorMessage: error.message
    };
  }
};

export const postAsync = async <TResponse = unknown>(
  url: string,
  reqBody: object,
  params?: Record<string, unknown>
): Promise<apiResponse<TResponse>> => {
  const apiRes: apiResponse<TResponse> = {
    isSuccess: false,
    statusCode: 200 | 500 | 400 | 404 | 401 | 403 | 408 | 429 | 201 | 204,
  };

  let stringParams: Record<string, string> | undefined = undefined;
  if (params) {
    stringParams = Object.fromEntries(
      Object.entries(params).map(([k, v]) => [k, String(v)])
    );
  }

  try {
    console.log("[POST]", url, { reqBody, stringParams });

    const response = await PostData(url, reqBody);
    
    if (response.statusCode !== 500) {
      apiRes.isSuccess = true;
      apiRes.statusCode = response.statusCode;
      apiRes.data = response.data as TResponse;
    } else {
      apiRes.errorMessage = response.errorMessage;
    }
  } catch (error) {
    apiRes.isSuccess = false;
    apiRes.errorMessage = "exception occurred..";
  }

  return apiRes;
};

export const getAsync = async <TResponse = unknown>(
  url: string
): Promise<apiResponse<TResponse>> => {
  const apiRes: apiResponse<TResponse> = {
    isSuccess: false,
    statusCode: 200 | 500 | 400 | 404 | 401 | 403 | 408 | 429 | 201 | 204,
  };

  try {
    const response = await GetData(url);
    
    if (response.statusCode !== 500) {
      apiRes.isSuccess = true;
      apiRes.statusCode = response.statusCode;
      apiRes.data = response.data as TResponse;
    } else {
      apiRes.errorMessage = response.errorMessage;
    }
  } catch (error) {
    apiRes.isSuccess = false;
    apiRes.errorMessage = "exception occurred..";
  }

  return apiRes;
};
