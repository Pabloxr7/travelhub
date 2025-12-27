export default async function handler(req, res) {
  // السماح بـ POST فقط
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Only POST allowed" });
  }

  try {
    const { origin, destination, departure_date, adults } = req.body;

    // تحقق بسيط
    if (!origin || !destination || !departure_date || !adults) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const response = await fetch("https://api.duffel.com/air/offer_requests", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.DUFFEL_API_KEY}`,
        "Content-Type": "application/json",
        "Duffel-Version": "2023-08-15"
      },
      body: JSON.stringify({
        slices: [
          {
            origin,
            destination,
            departure_date
          }
        ],
        passengers: Array.from({ length: adults }, () => ({ type: "adult" })),
        cabin_class: "economy"
      })
    });

    const data = await response.json();

    return res.status(response.status).json(data);

  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal server error" });
  }
}
