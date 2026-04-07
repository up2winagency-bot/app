import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const adAccountId = searchParams.get('adAccountId');
  const token = searchParams.get('token');
  const startDate = searchParams.get('startDate');
  const endDate = searchParams.get('endDate');

  if (!adAccountId || !token || !startDate || !endDate) {
    return NextResponse.json({ error: 'Faltan parámetros (adAccountId, token, dates)' }, { status: 400 });
  }

  // Meta usa el formato YYYY-MM-DD para insights
  const timeRange = JSON.stringify({ since: startDate, until: endDate });
  const fields = 'spend,impressions,clicks,purchase_roas,reach';
  const url = `https://graph.facebook.com/v19.0/${adAccountId}/insights?fields=${fields}&time_range=${timeRange}&access_token=${token}`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (data.error) {
      return NextResponse.json({ error: 'Error Meta API', details: data.error }, { status: 400 });
    }

    const insights = data.data && data.data.length > 0 ? data.data[0] : null;

    if (!insights) {
      return NextResponse.json({ 
        success: true, 
        metrics: { spend: 0, impressions: 0, clicks: 0, roas: 0, cpc: 0 } 
      });
    }

    const purchaseRoas = insights.purchase_roas ? insights.purchase_roas.reduce((acc: number, cur: any) => acc + parseFloat(cur.value), 0) : 0;

    return NextResponse.json({
      success: true,
      metrics: {
        spend: parseFloat(insights.spend || 0).toFixed(2),
        impressions: parseInt(insights.impressions || 0),
        clicks: parseInt(insights.clicks || 0),
        roas: purchaseRoas.toFixed(2),
        cpc: insights.clicks > 0 ? (insights.spend / insights.clicks).toFixed(2) : 0,
        reach: parseInt(insights.reach || 0)
      }
    });

  } catch (err: any) {
    return NextResponse.json({ error: 'Internal Error', details: err.message }, { status: 500 });
  }
}
