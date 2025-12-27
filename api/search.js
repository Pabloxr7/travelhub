export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const DUFFEL_TOKEN = process.env.DUFFEL_API_KEY;

    const response = await fetch("https://api.duffel.com/air/offer_requests", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${DUFFEL_TOKEN}`,
        "Content-Type": "application/json",
        "Duffel-Version": "v1"
      },
      body: JSON.stringify({
        data: {
          slices: [
            {
              origin: "DXB",
              destination: "IST",
              departure_date: "2026-01-15" // ✅ تاريخ مستقبلي
            }
          ],
          passengers: [
            { type: "adult" }
          ],
          cabin_class: "economy"
        }
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json(data);
    }

    res.status(200).json(data);

  } catch (error) {
    res.status(500).json({
      error: "Server error",
      details: error.message
    });
  }
}
