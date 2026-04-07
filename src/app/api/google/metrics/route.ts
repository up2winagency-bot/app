import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const { customerId, developerToken, startDate, endDate, token } = await req.json();

  if (!customerId || !developerToken || !startDate || !endDate || !token) {
    return NextResponse.json({ error: 'Faltan parámetros (customerId, developerToken, token, dates)' }, { status: 400 });
  }

  // Google Ads Query (GAQL)
  const query = `
    SELECT 
      metrics.cost_micros, 
      metrics.impressions, 
      metrics.clicks, 
      metrics.conversions_value,
      metrics.conversions
    FROM 
      customer 
    WHERE 
      segments.date BETWEEN '${startDate.replace(/-/g, '')}' AND '${endDate.replace(/-/g, '')}'
  `;

  // API URL
  const url = `https://googleads.googleapis.com/v15/customers/${customerId.replace(/-/g, '')}/googleAds:search`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'developer-token': developerToken,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ query })
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json({ error: 'Error Google Ads API', details: data }, { status: response.status });
    }

    const row = data.results && data.results.length > 0 ? data.results[0].metrics : null;

    if (!row) {
      return NextResponse.json({ 
        success: true, 
        metrics: { spend: 0, roas: 0, impressions: 0, clicks: 0, revenue: 0 } 
      });
    }

    const spendNum = parseFloat(row.costMicros || 0) / 1000000;
    const revenueNum = parseFloat(row.conversionsValue || 0);
    const roas = spendNum > 0 ? (revenueNum / spendNum).toFixed(2) : 0;

    return NextResponse.json({
      success: true,
      metrics: {
        spend: spendNum.toFixed(2),
        revenue: revenueNum.toFixed(2),
        roas,
        impressions: parseInt(row.impressions || 0),
        clicks: parseInt(row.clicks || 0),
        conversions: parseFloat(row.conversions || 0)
      }
    });

  } catch (err: any) {
    return NextResponse.json({ error: 'Internal Error', details: err.message }, { status: 500 });
  }
}
