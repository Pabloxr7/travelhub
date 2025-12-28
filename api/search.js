export default async function handler(req, res) {
  // تفعيل CORS للسماح بالاتصال من GitHub Pages
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    const { origin, destination, date } = req.body;

    // تحويل التاريخ من 2026/01/20 إلى 2026-01-20 لضمان قبول Duffel له
    const formattedDate = date.replace(/\//g, '-');

    const response = await fetch("https://api.duffel.com/air/offer_requests", {
      method: "POST",
      headers: {
        // هنا السر! استخدمنا علامة البك-تك (`) بدلاً من '
        "Authorization": `Bearer ${process.env.DUFFEL_API_KEY}`,
        "Content-Type": "application/json",
        "Duffel-Version": "v1"
      },
      body: JSON.stringify({
        data: {
          slices: [{ 
            origin: origin.toUpperCase(), 
            destination: destination.toUpperCase(), 
            departure_date: formattedDate 
          }],
          passengers: [{ type: "adult" }],
          cabin_class: "economy"
        }
      })
    });

    const data = await response.json();
    return res.status(response.status).json(data);

  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
