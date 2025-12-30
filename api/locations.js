// /api/locations.js

let tokenCache = {
  token: null,
  expires: 0
};

async function getToken() {
  // استخدام التوكن المخزن لو لسه صالح
  if (tokenCache.token && Date.now() < tokenCache.expires) {
    return tokenCache.token;
  }

  const authResponse = await fetch(
    "https://test.api.amadeus.com/v1/security/oauth2/token",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: `grant_type=client_credentials&client_id=${process.env.AMADEUS_CLIENT_ID}&client_secret=${process.env.AMADEUS_CLIENT_SECRET}`
    }
  );

  const authData = await authResponse.json();

  if (!authData.access_token) {
    throw new Error("فشل في الحصول على Access Token");
  }

  tokenCache = {
    token: authData.access_token,
    expires: Date.now() + (authData.expires_in - 60) * 1000
  };

  return tokenCache.token;
}

export default async function handler(req, res) {
  // CORS
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  const { q } = req.query;

  // تحقق من الإدخال
  if (!q || q.length < 2 || !/^[a-zA-Z\s]+$/.test(q)) {
    return res.status(200).json([]);
  }

  try {
    const token = await getToken();

    const url = `https://test.api.amadeus.com/v1/reference-data/locations?subType=AIRPORT,CITY&keyword=${encodeURIComponent(
      q
    )}&page[limit]=7`;

    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const data = await response.json();

    const cleanData = (data.data || []).map(loc => ({
      name: loc.name,
      city: loc.address?.cityName || "",
      country: loc.address?.countryName || "",
      iataCode: loc.iataCode,
      type: loc.subType // AIRPORT أو CITY
    }));

    return res.status(200).json(cleanData);
  } catch (error) {
    console.error("Locations API error:", error.message);
    return res.status(500).json([]);
  }
}
