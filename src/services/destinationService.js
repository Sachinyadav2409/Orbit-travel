
import axios from "axios";

const PHOTON_URL = "https://photon.komoot.io/api/";

export const searchDestinations = async (query) => {
  if (!query || query.trim().length < 2) {
    return [];
  }

  try {
    const response = await axios.get(PHOTON_URL, {
      params: {
        q: query.trim(),
        limit: 8,
        lang: "en",
      },
    });

    return response.data.features.map((place) => {
      const properties = place.properties;

      return {
        id: `${properties.osm_type}-${properties.osm_id}`,
        name:
          properties.city ||
          properties.name ||
          properties.town ||
          properties.village,
        country: properties.country || "",
        state: properties.state || "",
        latitude: place.geometry.coordinates[1],
        longitude: place.geometry.coordinates[0],
      };
    });
  } catch (error) {
    console.error("Destination search failed:", error);
    return [];
  }
};
