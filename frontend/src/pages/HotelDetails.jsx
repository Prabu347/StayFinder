
import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { getHotelById } from "../api";

function HotelDetails() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [hotel, setHotel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchHotel = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getHotelById(id);

        if (active) {
          setHotel(result.hotel);
        }
      } catch (err) {
        if (active) {
          setError("Hotel not found or unable to load details.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchHotel();

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return <h2 style={{ textAlign: "center", padding: "40px" }}>Loading hotel details...</h2>;
  }

  if (error || !hotel) {
    return (
      <div style={{ padding: "30px", textAlign: "center" }}>
        <h2>{error || "Hotel Not Found"}</h2>
        <button onClick={() => navigate("/")}>
          Back to Hotel List
        </button>
      </div>
    );
  }

  return (
    <div style={{
      maxWidth: "1100px",
      margin: "30px auto",
      padding: "25px",
      background: "#fff",
      borderRadius: "12px",
      boxShadow: "0 4px 20px rgba(0,0,0,0.08)"
    }}>
      <button
        onClick={() => navigate("/")}
        style={{
          padding: "12px 20px",
          background: "#2458a6",
          color: "white",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer",
          marginBottom: "25px"
        }}
      >
        ← Back to Hotel List
      </button>

      <h1 style={{ color: "#2458a6" }}>
        {hotel.title}
      </h1>

      <img
        src={hotel.image}
        alt={hotel.title}
        onError={(e) => {
          e.currentTarget.style.display = "none";
        }}
        style={{
          display: "block",
          width: "100%",
          height: "400px",
          objectFit: "cover",
          borderRadius: "12px",
          marginBottom: "25px"
        }}
      />

      <h2>Hotel Description</h2>
      <p>{hotel.description}</p>

      <h2 style={{ color: "#2458a6" }}>
        ₹{Number(hotel.price).toFixed(2)} / night
      </h2>

      <h2>Hotel Location</h2>

      <p>Latitude: {hotel.latitude}</p>
      <p>Longitude: {hotel.longitude}</p>

      {hotel.latitude != null && hotel.longitude != null && (
        <iframe
          title="Hotel Location Map"
          width="100%"
          height="400"
          style={{
            display: "block",
            border: 0,
            borderRadius: "12px",
            marginTop: "20px"
          }}
          loading="lazy"
          allowFullScreen
          src={`https://maps.google.com/maps?q=${hotel.latitude},${hotel.longitude}&z=15&output=embed`}
        />
      )}
    </div>
  );
}

export default HotelDetails;
