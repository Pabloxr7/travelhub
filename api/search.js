export default async function handler(req, res) {
  // نسمح GET و POST للاختبار
  if (req.method !== "POST" && req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    // بيانات افتراضية لو GET (عشان الاختبار من المتصفح)
    const body =
      req.method === "GET"
        ? {
            origin: "JED",
            destination: "DXB",
            date: "2025-02-10",
          }
        : req.body;

    const response = await fetch(
      "https://api.duffel.com/air/offer_requests",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.DUFFEL_TOKEN}`,
          "Content-Type": "application/json",
          "Duffel-Version": "v2",
        },
        body: JSON.stringify({
          data: {
            slices: [
              {
                origin: body.origin,
                destination: body.destination,
                departure_date: body.date,
              },
            ],
            passengers: [{ type: "adult" }],
            cabin_class: "economy",
          },
        }),
      }
    );

    const data = await response.json();

    return res.status(200).json(data);
  } catch (error) {
    return res.status(500).json({
      error: "Server error",
      details: error.message,
    });
  }
}
