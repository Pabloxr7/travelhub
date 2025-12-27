export default async function handler(req, res) {
  // استقبال الطلبات من نوع POST فقط
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Only POST allowed" });
  }

  try {
    // استقبال البيانات القادمة من موقعك (الواجهة)
    const { origin, destination, date } = req.body;

    const response = await fetch("https://api.duffel.com/air/offer_requests", {
      method: "POST",
      headers: {
        // تم تعديل الاسم هنا ليطابق DUFFEL_API_KEY الموجود في Vercel
        "Authorization": `Bearer ${process.env.DUFFEL_API_KEY}`, 
        "Content-Type": "application/json",
        "Duffel-Version": "v1"
      },
      body: JSON.stringify({
        data: {
          slices: [
            {
              origin: origin,
              destination: destination,
              departure_date: date
            }
          ],
          passengers: [{ type: "adult" }],
          cabin_class: "economy"
        }
      })
    });

    const data = await response.json();
    res.status(response.status).json(data);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
