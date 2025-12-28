export default async function handler(req, res) {
  // تفعيل CORS بالكامل
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    const { origin, destination, date } = req.body;

    // التأكد من وصول البيانات
    if (!origin || !destination || !date) {
        return res.status(400).json({ error: "Missing parameters" });
    }

    const response = await fetch("https://api.duffel.com/air/offer_requests", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.DUFFEL_API_KEY}`,
        "Content-Type": "application/json",
        "Duffel-Version": "v1"
      },
      body: JSON.stringify({
        data: {
          slices: [{ 
              origin: origin.toUpperCase().trim(), 
              destination: destination.toUpperCase().trim(), 
              departure_date: date 
          }],
          passengers: [{ type: "adult" }],
          cabin_class: "economy"
        }
      })
    });

    const result = await response.json();
    
    // إرسال النتيجة كما هي للمتصفح
    return res.status(response.status).json(result);

  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
