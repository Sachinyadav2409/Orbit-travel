
import { useState, useEffect } from "react";
import ExplorePlaces from "./pages/ExplorePlaces/ExplorePlaces.jsx";
import { searchDestinations } from "./services/destinationService.js";
import TripResults from "./pages/TripResults/TripResults.jsx";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Stars, useTexture } from "@react-three/drei";
import * as THREE from "three";
import {
  Search,
  CalendarDays,
  Users,
  Wallet,
  MapPin,
  ArrowRight,
  Compass,
  Globe2,
  Sparkles,
} from "lucide-react";
import "./App.css";

function Earth() {
  const [colorMap, normalMap, specularMap] = useTexture([
    "https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg",
    "https://unpkg.com/three-globe/example/img/earth-topology.png",
    "https://unpkg.com/three-globe/example/img/earth-water.png",
  ]);

  return (
    <mesh rotation={[0.15, 0, 0]}>
      <sphereGeometry args={[2.2, 64, 64]} />
      <meshPhongMaterial
        map={colorMap}
        normalMap={normalMap}
        specularMap={specularMap}
        shininess={18}
        specular={new THREE.Color("#4c8cff")}
      />
    </mesh>
  );
}

function Globe() {
  return (
    <div className="globe-container">
      <div className="globe-glow" />

      <Canvas camera={{ position: [0, 0, 6.5], fov: 42 }}>
        <ambientLight intensity={1.5} />
        <directionalLight position={[5, 3, 5]} intensity={3} />

        <pointLight
          position={[-5, -2, -5]}
          intensity={2}
          color="#397bff"
        />

        <Stars
          radius={100}
          depth={50}
          count={2500}
          factor={4}
          fade
          speed={1}
        />

        <Earth />

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate
          autoRotateSpeed={0.65}
        />
      </Canvas>

      <div className="globe-caption">
        <span className="live-dot" />
        EXPLORE THE WORLD
      </div>
    </div>
  );
}

function App() {
  const [destination, setDestination] = useState("");
  const [days, setDays] = useState("5");
  const [travelers, setTravelers] = useState("2");
  const [budget, setBudget] = useState("");
  const [trip, setTrip] = useState(null);
  const [selectedPlace, setSelectedPlace] = useState(null);

  // Destination search states
  const [suggestions, setSuggestions] = useState([]);
  const [searching, setSearching] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Search destinations from OpenStreetMap
  useEffect(() => {
    if (destination.trim().length < 2) {
      setSuggestions([]);
      setSearching(false);
      return;
    }

    let cancelled = false;

    const timer = setTimeout(async () => {
      setSearching(true);

      const results = await searchDestinations(destination);

      if (!cancelled) {
        setSuggestions(results);
        setSearching(false);
      }
    }, 500);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [destination]);

  const formatMoney = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  const handlePlan = () => {
    if (!destination.trim() || !budget.trim()) {
      alert("Please enter your destination and budget!");
      return;
    }

    const totalBudget = Number(budget);
    const numberOfDays = Number(days);
    const numberOfTravelers = Number(travelers);

    if (
      !Number.isFinite(totalBudget) ||
      totalBudget <= 0 ||
      !Number.isInteger(numberOfDays) ||
      numberOfDays < 1 ||
      numberOfDays > 30 ||
      !Number.isInteger(numberOfTravelers) ||
      numberOfTravelers < 1 ||
      numberOfTravelers > 30
    ) {
      alert("Please enter valid trip details!");
      return;
    }

    const allocations = {
      stay: totalBudget * 0.35,
      food: totalBudget * 0.20,
      transport: totalBudget * 0.20,
      activities: totalBudget * 0.20,
      extra: totalBudget * 0.05,
    };

    const itineraryIdeas = [
      {
        title: "Arrival & Exploration",
        description: `Arrive in ${destination}, settle into your accommodation and explore the nearby attractions.`,
      },
      {
        title: "Discover Local Attractions",
        description: `Visit popular landmarks and discover the beautiful sights of ${destination}.`,
      },
      {
        title: "Culture & Experiences",
        description: `Experience local culture, traditions and memorable activities.`,
      },
      {
        title: "Adventure & Leisure",
        description: `Enjoy outdoor activities and explore more of the destination.`,
      },
      {
        title: "Relax & Explore",
        description: `Take time to relax and discover some hidden gems.`,
      },
      {
        title: "Food & Shopping",
        description: `Explore local cuisine, markets and shopping areas.`,
      },
      {
        title: "Departure",
        description: `Enjoy your final moments in ${destination} before heading home.`,
      },
    ];

    const itinerary = Array.from(
      { length: numberOfDays },
      (_, index) => ({
        day: index + 1,
        title: itineraryIdeas[index % itineraryIdeas.length].title,
        description:
          itineraryIdeas[index % itineraryIdeas.length].description,
      })
    );

    const newTrip = {
      latitude: selectedPlace?.latitude ?? null,
      longitude: selectedPlace?.longitude ?? null,
      destination: destination.trim(),
      days: numberOfDays,
      travelers: numberOfTravelers,
      budget: totalBudget,
      allocations,
      itinerary,
    };
console.log("Selected destination:", selectedPlace);
    setTrip(newTrip);

    setTimeout(() => {
      document.getElementById("trip-results")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);
  };

  return (
    <div className="app">
      <header className="navbar">
        <a href="/" className="brand">
          <span className="brand-icon">
            <Compass size={23} />
          </span>
          ORBIT<span className="brand-dot">.</span>
        </a>

        <nav>
          <a href="#home">Home</a>
          <a href="#planner">Plan a trip</a>
          <a href="#about">About</a>
        </nav>

        <button className="nav-button">
          <Globe2 size={16} />
          Explore
        </button>
      </header>

      <main id="home">
        <section className="hero">
          <div className="hero-content">
            <div className="eyebrow">
              <Sparkles size={14} />
              YOUR NEXT ADVENTURE STARTS HERE
            </div>

            <h1>
              The world is
              <br />
              <span>yours to explore.</span>
            </h1>

            <p className="hero-description">
              Dream it. Plan it. Experience it.
              Discover incredible destinations and let us
              create a journey that fits your budget.
            </p>

            <div className="hero-stats">
              <div>
                <strong>195+</strong>
                <span>Countries</span>
              </div>

              <div className="stat-divider" />

              <div>
                <strong>∞</strong>
                <span>Possibilities</span>
              </div>

              <div className="stat-divider" />

              <div>
                <strong>1</strong>
                <span>Big adventure</span>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <Globe />

            <div className="floating-label label-one">
              <MapPin size={15} />
              <span>Somewhere beautiful</span>
            </div>

            <div className="floating-label label-two">
              <Sparkles size={15} />
              <span>Your journey awaits</span>
            </div>
          </div>
        </section>

        <section className="planner-section" id="planner">
          <div className="planner-heading">
            <span className="section-tag">TRIP PLANNER</span>
            <h2>Where to next?</h2>
            <p>
              Tell us your dream destination. We'll handle the planning.
            </p>
          </div>

          <div className="planner-card">
            <div className="input-group destination-input">
              <label>
                <MapPin size={16} />
                DESTINATION
              </label>

              <div className="input-wrapper destination-search-wrapper">
                <Search size={19} />

                <input
                  type="text"
                  placeholder="Where do you want to go?"
                  value={destination}
                  autoComplete="off"
                   onChange={(e) => {
                   setDestination(e.target.value);
                  setSelectedPlace(null);
                 setShowSuggestions(true);
               }}
                  onFocus={() => setShowSuggestions(true)}
                  onBlur={() => {
                    setTimeout(() => {
                      setShowSuggestions(false);
                    }, 150);
                  }}
                />

                {showSuggestions && destination.trim().length >= 2 && (
                  <div className="destination-suggestions">
                    {searching && (
                      <div className="suggestion-message">
                        Searching destinations...
                      </div>
                    )}

                    {!searching && suggestions.length === 0 && (
                      <div className="suggestion-message">
                        No destinations found
                      </div>
                    )}

                    {!searching &&
                      suggestions.map((place) => (
                        <button
                          type="button"
                          key={place.id}
                          className="destination-suggestion"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
  const selectedDestination = [
    place.name,
    place.state,
    place.country,
  ]
    .filter(Boolean)
    .join(", ");

  setDestination(selectedDestination);
  setSelectedPlace(place);
  setSuggestions([]);
  setShowSuggestions(false);
}}
                        >
                          <MapPin size={17} />

                          <span>
                            <strong>{place.name}</strong>
                            <small>
                              {[place.state, place.country]
                                .filter(Boolean)
                                .join(", ")}
                            </small>
                          </span>
                        </button>
                      ))}
                  </div>
                )}
              </div>
            </div>

            <div className="planner-fields">
              <div className="input-group">
                <label>
                  <CalendarDays size={16} />
                  DURATION
                </label>

                <div className="input-wrapper">
                  <input
                    type="number"
                    min="1"
                    max="30"
                    value={days}
                    onChange={(e) => setDays(e.target.value)}
                  />

                  <span className="input-suffix">Days</span>
                </div>
              </div>

              <div className="input-group">
                <label>
                  <Users size={16} />
                  TRAVELLERS
                </label>

                <div className="input-wrapper">
                  <input
                    type="number"
                    min="1"
                    max="30"
                    value={travelers}
                    onChange={(e) => setTravelers(e.target.value)}
                  />

                  <span className="input-suffix">People</span>
                </div>
              </div>

              <div className="input-group">
                <label>
                  <Wallet size={16} />
                  TOTAL BUDGET
                </label>

                <div className="input-wrapper">
                  <span className="currency-symbol">₹</span>

                  <input
                    type="number"
                    min="1"
                    placeholder="Enter amount"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <button className="plan-button" onClick={handlePlan}>
              Plan my trip
              <ArrowRight size={19} />
            </button>

            <p className="planner-note">
              <Sparkles size={13} />
              Your adventure, thoughtfully planned around your budget.
            </p>
          </div>
        </section>

        <TripResults
          trip={trip}
          formatMoney={formatMoney}
        />
        <ExplorePlaces trip={trip} />

        <section className="bottom-section" id="about">
          <span>MADE FOR THE LOVE OF TRAVEL</span>

          <h2>
            Don't just dream about it.
            <br />
            Go experience it.
          </h2>

          <p>
            Every destination has a story. Let's help you write yours.
          </p>
        </section>
      </main>

      <footer>
        <a href="#home" className="footer-brand">
          ORBIT.
        </a>

        <span>EXPLORE MORE. WORRY LESS.</span>
        <span>© 2026 ORBIT</span>
      </footer>
    </div>
  );
}

export default App;
