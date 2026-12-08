
import {
  Wallet,
  Hotel,
  Utensils,
  Car,
  Camera,
  Sparkles,
  Compass,
  MapPin,
  CalendarDays,
  Users,
} from "lucide-react";

import "./TripResults.css";

function TripResults({ trip, formatMoney }) {
  if (!trip) return null;

  const budgetItems = [
    {
      label: "Accommodation",
      amount: trip.allocations.stay,
      icon: Hotel,
    },
    {
      label: "Food & Dining",
      amount: trip.allocations.food,
      icon: Utensils,
    },
    {
      label: "Transportation",
      amount: trip.allocations.transport,
      icon: Car,
    },
    {
      label: "Activities",
      amount: trip.allocations.activities,
      icon: Camera,
    },
    {
      label: "Extra Expenses",
      amount: trip.allocations.extra,
      icon: Sparkles,
    },
  ];

  return (
    <section className="results-section" id="trip-results">
      <div className="results-heading">
        <span className="section-tag">YOUR JOURNEY</span>
        <h2>Your trip is taking shape.</h2>
        <p>Here's a glimpse of your upcoming adventure.</p>
      </div>

      <div className="trip-overview">
        <div className="trip-overview-title">
          <div className="trip-location-icon">
            <MapPin size={25} />
          </div>

          <div>
            <span>YOUR DESTINATION</span>
            <h3>{trip.destination}</h3>
          </div>
        </div>

        <div className="overview-stats">
          <div>
            <CalendarDays size={18} />
            <span>{trip.days} Days</span>
          </div>

          <div>
            <Users size={18} />
            <span>{trip.travelers} Travellers</span>
          </div>

          <div>
            <Wallet size={18} />
            <span>{formatMoney(trip.budget)}</span>
          </div>
        </div>
      </div>

      <div className="results-grid">
        <div className="budget-panel">
          <div className="panel-heading">
            <div>
              <span className="section-tag">SMART SPENDING</span>
              <h3>Budget breakdown</h3>
            </div>

            <Wallet size={22} />
          </div>

          <div className="budget-total">
            <span>Total trip budget</span>
            <strong>{formatMoney(trip.budget)}</strong>
          </div>

          <div className="budget-list">
            {budgetItems.map((item) => {
              const Icon = item.icon;
              const percentage =
                (item.amount / trip.budget) * 100;

              return (
                <div className="budget-item" key={item.label}>
                  <div className="budget-item-top">
                    <div className="budget-label">
                      <Icon size={17} />
                      <span>{item.label}</span>
                    </div>

                    <strong>{formatMoney(item.amount)}</strong>
                  </div>

                  <div className="budget-track">
                    <div
                      className="budget-fill"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <p className="budget-disclaimer">
            These are suggested budget allocations, not live
            booking prices.
          </p>
        </div>

        <div className="itinerary-panel">
          <div className="panel-heading">
            <div>
              <span className="section-tag">EXPLORE & EXPERIENCE</span>
              <h3>Your itinerary</h3>
            </div>

            <Compass size={23} />
          </div>

          <div className="itinerary-list">
            {trip.itinerary.map((day) => (
              <div className="itinerary-day" key={day.day}>
                <div className="day-number">
                  {String(day.day).padStart(2, "0")}
                </div>

                <div className="day-content">
                  <span className="day-date">DAY {day.day}</span>
                  <h4>{day.title}</h4>
                  <p>{day.description}</p>
                </div>

                <div className="day-icon">
                  <Camera size={19} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="estimate-note">
        <Sparkles size={18} />
        <p>
          Your journey is just getting started. We'll make your
          travel planning smarter with destination insights,
          stays and experiences.
        </p>
      </div>
    </section>
  );
}

export default TripResults;
