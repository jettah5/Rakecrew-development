export type AddressSuggestion = {
  display: string;
  lat: string;
  lon: string;
};

export async function lookupPostcode(
  postcode: string
): Promise<AddressSuggestion[]> {
  const pc = postcode.trim();
  if (!pc) return [];

  const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&countrycodes=gb&postalcode=${encodeURIComponent(pc)}&limit=8`;

  const res = await fetch(url, {
    headers: {
      Accept: "application/json",
      "User-Agent": "rakecrew/2.0 (sales@rakecrew.com)",
    },
    next: { revalidate: 0 },
  });

  if (!res.ok) return [];

  const data = (await res.json()) as {
    display_name: string;
    lat: string;
    lon: string;
  }[];

  return data.map((item) => ({
    display: item.display_name,
    lat: item.lat,
    lon: item.lon,
  }));
}

export function isValidUkPostcode(postcode: string): boolean {
  const re = /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i;
  return re.test(postcode.trim());
}
