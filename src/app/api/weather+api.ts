export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = searchParams.get("lat");
  const lon = searchParams.get("lon");
  const apiKey = process.env.OPENWEATHER_API_KEY;

  if (!lat || !lon) {
    return Response.json({ error: "Missing lat or lon" }, { status: 400 });
  }
  if (!apiKey) {
    return Response.json(
      { error: "Server missing OPENWEATHER_API_KEY" },
      { status: 500 },
    );
  }

  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&units=imperial&appid=${apiKey}`;
  const res = await fetch(url);
  const data = await res.json();

  return Response.json(data, { status: res.status });
}
