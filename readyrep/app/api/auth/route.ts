import { NextResponse } from 'next/server';
import axios from 'axios';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization'
};

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET() {
  const { CLIENT_ID, CLIENT_SECRET, SF_USERNAME, PASSWORD } = process.env;
  return NextResponse.json({
    varsPresent: {
      CLIENT_ID: !!CLIENT_ID,
      CLIENT_SECRET: !!CLIENT_SECRET,
      SF_USERNAME: !!SF_USERNAME,
      PASSWORD: !!PASSWORD
    }
  }, { headers: CORS_HEADERS });
}

export async function POST(request: Request) {
  const { searchParams } = new URL(request.url);
  const endpoint = searchParams.get('endpoint');

  const { CLIENT_ID, CLIENT_SECRET, SF_USERNAME, PASSWORD } = process.env;
  if (!CLIENT_ID || !CLIENT_SECRET || !SF_USERNAME || !PASSWORD) {
    console.error('Missing required env vars', {
      CLIENT_ID: !!CLIENT_ID,
      CLIENT_SECRET: !!CLIENT_SECRET,
      SF_USERNAME: !!SF_USERNAME,
      PASSWORD: !!PASSWORD
    });
    return NextResponse.json({ error: 'Missing server env vars: CLIENT_ID/CLIENT_SECRET/SF_USERNAME/PASSWORD' }, { status: 500, headers: CORS_HEADERS });
  }

  try {
    const params = new URLSearchParams({
      grant_type: 'password',
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      username: SF_USERNAME,
      password: PASSWORD
    });

    const authRes = await axios.post('https://login.salesforce.com/services/oauth2/token', 
      params.toString(), 
      { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
    );
    
    const { access_token, instance_url } = authRes.data;
    
    if (endpoint) {
      const dataRes = await axios.get(`${instance_url}/services/data/v58.0/${endpoint}`, {
        headers: { Authorization: `Bearer ${access_token}` }
      });
      console.log('Data response:', dataRes.data);
      return NextResponse.json(dataRes.data, { headers: CORS_HEADERS });
    }
    
    return NextResponse.json({ 
      access_token, 
      instance_url 
    }, { headers: CORS_HEADERS });
  } catch (error: any) {
    console.error('SALESFORCE ERROR RESPONSE:', error.response?.data || error.response || error.message);
    const payload = error.response?.data || { message: error.message };
    return NextResponse.json({ 
      error: payload
    }, { status: error.response?.status || 400, headers: CORS_HEADERS });
  }
}
