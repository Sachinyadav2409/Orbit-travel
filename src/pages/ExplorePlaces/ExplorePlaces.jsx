
import { useEffect, useState } from "react";
import {
  Hotel,
  Utensils,
  Camera,
  MapPin,
  Clock,
  Phone,
  Globe,
  ExternalLink,
  RefreshCw,
  Compass,
} from "lucide-react";

import { searchPlaces } from "../../services/placesService.js";
import "./ExplorePlaces.css";

function ExplorePlaces({ trip }) {
  const [places, setPlaces] = useState([]);
  const [category, setCategory] = useState("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!trip) return;

    if (
      trip.latitude == null ||
      trip.longitude == null
    ) {
      setPlaces([]);
      setError("Please select a city from the destination suggestions.");
      return;
    }

    let cancelled = false;

    const loadPlaces = async () => {
      setLoading(true);
      setError("");
      setPlaces([]);

      try {
        const results = await searchPlaces(
          trip.latitude,
          trip.longitude
        );

        if (!cancelled) {
          setPlaces(results);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.message || "Unable to load places. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadPlaces();

    return () => {
      cancelled = true;
    };
  }, [trip]);

  const filteredPlaces =
    category === "all"
      ? places
      : places.filter((place) => place.category === category);

  const categories = [
    { id: "all", label: "All places", icon: Compass },
    { id: "stay", label: "Stays", icon: Hotel },
    { id: "restaurant", label: "Restaurants", icon: Utensils },
    { id: "attraction", label: "Attractions", icon: Camera },
  ];

  const getCategoryLabel = (type) => {
    const labels = {
      hotel: "Hotel",
      hostel: "Hostel",
      motel: "Motel",
      guest_house: "Guesthouse",
      apartment: "Apartment",
      chalet: "Chalet",
      camp_site: "Camping",
      restaurant: "Restaurant",
      cafe: "Café",
      fast_food: "Fast food",
      food_court: "Food court",
      museum: "Museum",
      gallery: "Gallery",
      viewpoint: "Viewpoint",
      attraction: "Attraction",
      park: "Park",
      zoo: "Zoo",
      theme_park: "Theme park",
    };

    return labels[type] || "Place to visit";
  };

  if (!trip) return null;

  return (
    <section className="explore-places" id="explore-places">
      <div className="explore-heading">
        <span className="section-tag">DISCOVER YOUR DESTINATION</span>

        <h2>
          Explore <span>{trip.destination}</span>
        </h2>

        <p>
          Find real places to stay, eat and explore around your destination.
        </p>
      </div>

      {trip.latitude == null || trip.longitude == null ? (
        <div className="places-message">
          <MapPin size={30} />
          <h3>Select a destination first</h3>
          <p>
            Choose a city from the destination suggestions so ORBIT
            can find places around it.
          </p>
        </div>
      ) : (
        <>
          <div className="places-category-bar">
            {categories.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.id}
                  type="button"
                  className={
                    category === item.id
                      ? "places-category active"
                      : "places-category"
                  }
                  onClick={() => setCategory(item.id)}
                >
                  <Icon size={17} />
                  {item.label}
                </button>
              );
            })}
          </div>

          {loading && (
            <div className="places-message">
              <RefreshCw size={28} className="loading-icon" />
              <h3>Discovering places...</h3>
              <p>Finding stays, restaurants and attractions nearby.</p>
            </div>
          )}

          {!loading && error && (
            <div className="places-message">
              <MapPin size={30} />
              <h3>Couldn't load places</h3>
              <p>{error}</p>

              <button
                className="places-retry"
                onClick={() => {
                  setError("");
                  setPlaces([]);
                  setLoading(true);

                  searchPlaces(trip.latitude, trip.longitude)
                    .then(setPlaces)
                    .catch((err) =>
                      setError(err.message || "Please try again.")
                    )
                    .finally(() => setLoading(false));
                }}
              >
                <RefreshCw size={16} />
                Try again
              </button>
            </div>
          )}

          {!loading && !error && filteredPlaces.length === 0 && (
            <div className="places-message">
              <Compass size={30} />
              <h3>No places found</h3>
              <p>
                There are no matching listings in this area yet.
                Try another category or destination.
              </p>
            </div>
          )}

          {!loading && !error && filteredPlaces.length > 0 && (
            <>
              <div className="places-results-info">
                <span>
                  {filteredPlaces.length} places found
                </span>

                <span>
                  Within approximately 5 km
                </span>
              </div>

              <div className="places-grid">
                {filteredPlaces.map((place) => {
                  const Icon =
                    place.category === "stay"
                      ? Hotel
                      : place.category === "restaurant"
                      ? Utensils
                      : Camera;

                  return (
                    <article className="place-card" key={place.id}>
                      <div className="place-card-top">
                        <div className="place-icon">
                          <Icon size={24} />
                        </div>

                        <span className="place-type">
                          {getCategoryLabel(place.type)}
                        </span>
                      </div>

                      <h3>{place.name}</h3>

                      {place.address && (
                        <p className="place-detail">
                          <MapPin size={14} />
                          {place.address}
                        </p>
                      )}

                      {place.cuisine && (
                        <p className="place-detail">
                          <Utensils size={14} />
                          {place.cuisine.replaceAll(";", ", ")}
                        </p>
                      )}

                      {place.openingHours && (
                        <p className="place-detail">
                          <Clock size={14} />
                          {place.openingHours}
                        </p>
                      )}

                      {place.phone && (
                        <p className="place-detail">
                          <Phone size={14} />
                          {place.phone}
                        </p>
                      )}

                      <div className="place-card-actions">
                        {place.website && (
                          <a
                            href={place.website}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <Globe size={15} />
                            Website
                          </a>
                        )}

                        <a
                          href={place.osmUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          View place
                          <ExternalLink size={14} />
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          )}
        </>
      )}

      <p className="places-attribution">
        Map data © OpenStreetMap contributors
      </p>
    </section>
  );
}

export default ExplorePlaces;
