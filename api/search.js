export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Only POST allowed" });
  }

  try {
    const response = await fetch("https://api.duffel.com/air/offer_requests", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.DUFFEL_TOKEN}`,
        "Content-Type": "application/json",
        "Duffel-Version": "v1"  // ✅ نسخ معتمدة
      },
      body: JSON.stringify({
        data: {
          slices: [
            {
              origin: req.body.origin,
              destination: req.body.destination,
              departure_date: req.body.date
            }
          ],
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
