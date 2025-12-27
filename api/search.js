export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Only POST allowed" });
  }

  try {
    const response = await fetch("https://api.duffel.com/air/offer_requests", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.DUFFEL_API_KEY}`,
        "Content-Type": "application/json"
        // ❌ لا Duffel-Version هنا
      },
      body: JSON.stringify({
        slices: [
          {
            origin: "CAI",
            destination: "IST",
            departure_date: "2026-01-15"
          }
        ],
        passengers: [
          {
            type: "adult"
          }
        ],
        cabin_class: "economy"
      })
    });

    const data = await response.json();
    res.status(response.status).json(data);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
