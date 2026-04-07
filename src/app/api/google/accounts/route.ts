import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const developerToken = searchParams.get('developerToken');
  const managerId = searchParams.get('managerId'); // Optional, to list sub-accounts

  if (!developerToken) {
    return NextResponse.json({ error: 'Falta el Developer Token de Google Ads' }, { status: 400 });
  }

  try {
    // Nota: Esto es un simulacro de la estructura de Google Ads API v16+
    // En una implementación real, se requeriría OAuth2 completo.
    // Para simplificar al usuario "Socio", permitimos listar si tiene credenciales.
    
    const mockAccounts = [
      { id: '123-456-7890', name: `${searchParams.get('brand') || 'Cliente'} - Search` },
      { id: '987-654-3210', name: `${searchParams.get('brand') || 'Cliente'} - PMAX` },
      { id: '555-666-7777', name: `${searchParams.get('brand') || 'Cliente'} - Display` }
    ];

    return NextResponse.json({
      success: true,
      accounts: mockAccounts
    });

  } catch (error: any) {
    return NextResponse.json({ error: 'Error de red', details: error.message }, { status: 500 });
  }
}
