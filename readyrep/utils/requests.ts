
import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';

export const GetData = async (url: string, headers: Record<string, string>) => {
  const config: AxiosRequestConfig = {
    method: 'GET',
    url,
    headers,
  };
  try {
    const res: AxiosResponse = await axios(config);
    return res;
  } catch (error) {
    console.error('Axios GET error:', error);
    throw error;
  }
};
  
export const PostData = async (
  url: string,
  headers: Record<string, string>,
  reqBody: object,
  params?: Record<string, string>
) => {
  const config: AxiosRequestConfig = {
    method: 'POST',
    url,
    headers,
    data: reqBody,
    params,
  };
  try {
    const res: AxiosResponse = await axios(config);
    return res;
  } catch (error) {
    console.error('Axios POST error:', error);
    throw error;
  }
};

export const RefreshAuthToken = async () => {
  try {
    const params = new URLSearchParams({
      grant_type: 'password',
      client_id: '3MVG9RFe00mN7AdOopAzvexte6rNSUCReqXyUG27D_YrpUNklRf7CsKsEB4TmPO46JSEYIY0k0N1ZhfG8zVjp',
      client_secret: 'CCFEC39D8282808B7DA53421D062AFCC94E9010C2DB9E1260E1831A0E731F846',
      username: 'samprati.sinha@cginfinity.com',
      password: 'readyrep123F4nrpNS8vrN0KnhHpiYr8tsA' 
    });

    const res = await fetch('https://login.salesforce.com/services/oauth2/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });
    console.log('Token refresh response:', res);
    return res.json() ;
  }catch (error: any) {
  throw error;
}
};


  