import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const shop = searchParams.get('shop');
  const token = searchParams.get('token');
  const startDate = searchParams.get('startDate'); // YYYY-MM-DD
  const endDate = searchParams.get('endDate');     // YYYY-MM-DD

  if (!shop || !token || !startDate || !endDate) {
    return NextResponse.json({ error: 'Faltan parámetros de configuración (shop, token, dates)' }, { status: 400 });
  }

  // Formatear fechas para Shopify (ISO 8601)
  const minDate = `${startDate}T00:00:00Z`;
  const maxDate = `${endDate}T23:59:59Z`;

  const shopName = shop.replace('https://', '').replace('.myshopify.com', '');
  const apiUrl = `https://${shopName}.myshopify.com/admin/api/2024-01/orders.json?status=any&created_at_min=${minDate}&created_at_max=${maxDate}&limit=250`;

  try {
    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'X-Shopify-Access-Token': token,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      return NextResponse.json({ error: 'Error en la API de Shopify', details: errorData }, { status: response.status });
    }

    const data = await response.json();
    const orders = data.orders || [];

    // Lógica de cálculo básica para el Dashboard
    let totalRevenue = 0;
    let totalOrders = orders.length;
    let totalItems = 0;
    const customersMap = new Map();

    orders.forEach((order: any) => {
      totalRevenue += parseFloat(order.total_price);
      totalItems += order.line_items.reduce((acc: number, item: any) => acc + item.quantity, 0);
      
      if (order.customer) {
        const customerId = order.customer.id;
        const isReturning = order.customer.orders_count > 1;
        customersMap.set(customerId, isReturning);
      }
    });

    const returningCount = Array.from(customersMap.values()).filter(v => v === true).length;
    const newCount = customersMap.size - returningCount;

    return NextResponse.json({
      success: true,
      metrics: {
        totalRevenue: totalRevenue.toFixed(2),
        totalOrders,
        aov: totalOrders > 0 ? (totalRevenue / totalOrders).toFixed(2) : 0,
        returningRate: customersMap.size > 0 ? ((returningCount / customersMap.size) * 100).toFixed(1) : 0,
        newCustomers: newCount,
        returningCustomers: returningCount,
        orders: orders.slice(0, 5), // Solo enviamos los últimos 5 para previsualización
      },
      count: orders.length
    });

  } catch (error: any) {
    return NextResponse.json({ error: 'Error interno de red', details: error.message }, { status: 500 });
  }
}
