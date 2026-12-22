// Netlify Serverless Function: /.netlify/functions/geocode
// Securely proxies Geoapify Geocoding requests using your hidden server-side API key.

export default async (req) => {
  try {
    const url = new URL(req.url);
    const apiKey = process.env.GEOAPIFY_API_KEY;

    if (!apiKey) {
      return Response.json(
        { error: "Server is missing GEOAPIFY_API_KEY environment variable." },
        { status: 500 }
      );
    }

    // Build the target Geoapify Geocoding URL and forward query params (text, limit, etc.)
    const targetUrl = new URL("https://api.geoapify.com/v1/geocode/search");
    url.searchParams.forEach((value, key) => {
      if (key !== "apiKey") {
        targetUrl.searchParams.set(key, value);
      }
    });
    targetUrl.searchParams.set("apiKey", apiKey);

    const response = await fetch(targetUrl.toString());
    const data = await response.json();

    return Response.json(data, {
      status: response.status,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=300"
      }
    });
  } catch (err) {
    return Response.json(
      { error: "Failed to reach Geoapify Geocoding API.", details: err.message },
      { status: 502 }
    );
  }
};
