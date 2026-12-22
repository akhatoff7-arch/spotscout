// Netlify Serverless Function: /.netlify/functions/places
// Securely proxies Geoapify Places v2 requests using your hidden server-side API key.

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

    // Build the target Geoapify URL and forward all query params (categories, filter, bias, limit)
    const targetUrl = new URL("https://api.geoapify.com/v2/places");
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
        "Cache-Control": "public, max-age=60"
      }
    });
  } catch (err) {
    return Response.json(
      { error: "Failed to reach Geoapify Places API.", details: err.message },
      { status: 502 }
    );
  }
};
