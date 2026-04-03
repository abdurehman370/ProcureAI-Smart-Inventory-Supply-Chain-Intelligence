const PYTHON_SERVICE_URL = process.env.PYTHON_SERVICE_URL || 'http://localhost:8000';

export async function getDemandForecast(productId: string, historicalSales: number[]) {
  try {
    const response = await fetch(`${PYTHON_SERVICE_URL}/forecast`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ product_id: productId, historical_sales: historicalSales }),
    });

    if (!response.ok) throw new Error('Python service failed');
    return await response.json();
  } catch (error) {
    console.error('Forecasting error:', error);
    return null;
  }
}

export async function detectPriceAnomaly(supplierId: string, productId: string, priceHistory: { date: string, price: number }[]) {
  try {
    const response = await fetch(`${PYTHON_SERVICE_URL}/detect-anomaly`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        supplier_id: supplierId,
        product_id: productId,
        price_history: priceHistory,
      }),
    });

    if (!response.ok) throw new Error('Python service failed');
    return await response.json();
  } catch (error) {
    console.error('Anomaly detection error:', error);
    return null;
  }
}
