
import axios from "axios";

const OVERPASS_SERVERS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
];

export const searchPlaces = async (latitude, longitude) => {
  if (latitude == null || longitude == null) {
    throw new Error("Please select a destination from the suggestions.");
  }

  const query = `
    [out:json][timeout:20];

    (
      nwr(around:15000,${latitude},${longitude})
        ["tourism"~"hotel|hostel|motel|guest_house|apartment|camp_site"]
        ["name"];

      nwr(around:15000,${latitude},${longitude})
        ["amenity"~"restaurant|cafe|fast_food|food_court"]
        ["name"];

      nwr(around:15000,${latitude},${longitude})
        ["tourism"~"attraction|museum|gallery|viewpoint|zoo|theme_park"]
        ["name"];

      nwr(around:15000,${latitude},${longitude})
        ["historic"~"castle|monument|memorial|archaeological_site"]
        ["name"];

      nwr(around:15000,${latitude},${longitude})
        ["leisure"="park"]
        ["name"];
    );

    out center tags;
  `;

  let lastError;

  for (const server of OVERPASS_SERVERS) {
    try {
      const response = await axios.post(
        server,
        new URLSearchParams({ data: query }).toString(),
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          timeout: 25000,
        }
      );

      const elements = response.data.elements || [];
      
      console.log("ORBIT coordinates:", latitude, longitude);
      console.log("Overpass raw results:", elements.length);
      const places = elements
        .map((place) => {
          const tags = place.tags || {};

          let category = "attraction";

          if (
            ["hotel", "hostel", "motel", "guest_house", "apartment", "camp_site"]
              .includes(tags.tourism)
          ) {
            category = "stay";
          } else if (
            ["restaurant", "cafe", "fast_food", "food_court"]
              .includes(tags.amenity)
          ) {
            category = "restaurant";
          }

          return {
            id: `${place.type}-${place.id}`,
            name: tags.name || "Unnamed place",
            category,
            type: tags.tourism || tags.amenity || tags.historic || tags.leisure || "",
            latitude: place.lat ?? place.center?.lat ?? null,
            longitude: place.lon ?? place.center?.lon ?? null,
            address: [
              tags["addr:street"],
              tags["addr:city"],
              tags["addr:country"],
            ].filter(Boolean).join(", "),
            cuisine: tags.cuisine || "",
            website: tags.website || tags["contact:website"] || "",
            phone: tags.phone || tags["contact:phone"] || "",
            openingHours: tags.opening_hours || "",
            osmUrl: `https://www.openstreetmap.org/${place.type}/${place.id}`,
          };
        })
        .filter((place) => place.latitude != null && place.longitude != null);
console.log("ORBIT mapped places:", places.length);
console.log("ORBIT categories:", {
  stays: places.filter(p => p.category === "stay").length,
  restaurants: places.filter(p => p.category === "restaurant").length,
  attractions: places.filter(p => p.category === "attraction").length,
});
      return places;
    } catch (error) {
      console.error(`Places server failed: ${server}`, error);
      lastError = error;
    }
  }

  console.error("All places servers failed:", lastError);

  throw new Error(
    "Places servers are temporarily unavailable. Please try again."
  );
};
