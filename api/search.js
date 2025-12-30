export default async function handler(req, res) {
  // إعدادات الوصول (CORS) لضمان اتصال الموقع بالسيرفر بدون مشاكل
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    const { origin, destination, date } = req.body;
    
    // تنظيف التاريخ ليتناسب مع صيغة Amadeus (YYYY-MM-DD)
    const cleanDate = date.replace(/\//g, '-');

    // 1. طلب التوكن (Access Token) من Amadeus
    const authResponse = await fetch("https://test.api.amadeus.com/v1/security/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: `grant_type=client_credentials&client_id=${process.env.AMADEUS_CLIENT_ID}&client_secret=${process.env.AMADEUS_CLIENT_SECRET}`
    });

    const authData = await authResponse.json();
    if (!authData.access_token) throw new Error("فشل في الحصول على تصريح الدخول");

    // 2. البحث عن الرحلات باستخدام الأكواد (مثل PZU, DXB)
    // نستخدم v2 لجلب أسعار دقيقة ومحدثة
    const flightUrl = `https://test.api.amadeus.com/v2/shopping/flight-offers?originLocationCode=${origin.toUpperCase()}&destinationLocationCode=${destination.toUpperCase()}&departureDate=${cleanDate}&adults=1&currencyCode=USD&max=10`;

    const flightResponse = await fetch(flightUrl, {
      headers: { "Authorization": `Bearer ${authData.access_token}` }
    });

    const result = await flightResponse.json();
    
    // إرسال النتائج النهائية للموقع ليعرضها للمستخدم
    return res.status(200).json(result);

  } catch (error) {
    console.error("خطأ في البحث:", error.message);
    return res.status(500).json({ error: "حدث خطأ أثناء جلب الرحلات، تأكد من صحة البيانات" });
  }
}
