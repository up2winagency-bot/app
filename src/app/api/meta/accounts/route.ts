import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get('token');

  if (!token) {
    return NextResponse.json({ error: 'Falta el Token de Acceso de Meta' }, { status: 400 });
  }

  try {
    const apiUrl = `https://graph.facebook.com/v19.0/me/adaccounts?fields=name,account_id,id,currency,timezone_name&access_token=${token}&limit=100`;
    
    const response = await fetch(apiUrl);
    
    if (!response.ok) {
      const errorData = await response.json();
      return NextResponse.json({ error: 'Error en la API de Meta', details: errorData }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json({
      success: true,
      accounts: data.data || []
    });

  } catch (error: any) {
    return NextResponse.json({ error: 'Error de red', details: error.message }, { status: 500 });
  }
}
