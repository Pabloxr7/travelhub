export default async function handler(req, res) {
  // إعدادات السماح بالوصول (CORS)
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    const { origin, destination, date } = req.body;
    
    // تنسيق التاريخ ليكون YYYY-MM-DD
    const formattedDate = date.replace(/\//g, '-');

    const response = await fetch("https://api.duffel.com/air/offer_requests", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.DUFFEL_API_KEY}`,
        "Content-Type": "application/json"
        // تم حذف سطر Duffel-Version ليختار النظام النسخة الافتراضية لحسابك
      },
      body: JSON.stringify({
        data: {
          slices: [{ 
            origin: origin.toUpperCase().trim(), 
            destination: destination.toUpperCase().trim(), 
            departure_date: formattedDate 
          }],
          passengers: [{ type: "adult" }],
          cabin_class: "economy"
        }
      })
    });

    const result = await response.json();
    
    // إرجاع النتيجة مباشرة
    return res.status(response.status).json(result);

  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
