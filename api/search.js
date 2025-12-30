// /api/search.js

let tokenCache = {
  token: null,
  expires: 0
};

async function getToken() {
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
    throw new Error("فشل الحصول على Access Token");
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
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { origin, destination, date } = req.body;

  // Validation
  if (!origin || !destination || !date) {
    return res.status(400).json({ error: "بيانات ناقصة" });
  }

  try {
    const token = await getToken();

    const cleanDate = date.replace(/\//g, "-");

    const url = `https://test.api.amadeus.com/v2/shopping/flight-offers?originLocationCode=${origin.toUpperCase()}&destinationLocationCode=${destination.toUpperCase()}&departureDate=${cleanDate}&adults=1&currencyCode=USD&max=20`;

    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const data = await response.json();

    return res.status(200).json(data);
  } catch (error) {
    console.error("Search API error:", error.message);
    return res.status(500).json({ error: "حصل خطأ أثناء البحث" });
  }
}
