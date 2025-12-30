export default async function handler(req, res) {
  // إعدادات الوصول (CORS)
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  
  const { keyword } = req.query;

  // منع الطلبات الفارغة
  if (!keyword || keyword.length < 2) {
    return res.status(200).json({ data: [] });
  }

  try {
    // 1. الحصول على التوكن من Amadeus
    const authResponse = await fetch("https://test.api.amadeus.com/v1/security/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: `grant_type=client_credentials&client_id=${process.env.AMADEUS_CLIENT_ID}&client_secret=${process.env.AMADEUS_CLIENT_SECRET}`
    });

    const authData = await authResponse.json();
    if (!authData.access_token) throw new Error("فشل في المصادقة");

    // 2. البحث عن المطارات والمدن بناءً على الكلمة (keyword)
    // نطلب 5 نتائج فقط لتسريع الاستجابة
    const locUrl = `https://test.api.amadeus.com/v1/reference-data/locations?subType=CITY,AIRPORT&keyword=${keyword.toUpperCase()}&page[limit]=5`;
    
    const locResponse = await fetch(locUrl, {
      headers: { "Authorization": `Bearer ${authData.access_token}` }
    });

    const result = await locResponse.json();
    
    return res.status(200).json(result);

  } catch (error) {
    console.error("خطأ:", error.message);
    return res.status(500).json({ error: error.message });
  }
}
