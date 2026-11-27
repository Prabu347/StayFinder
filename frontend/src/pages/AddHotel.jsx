
import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { addHotel, updateHotel } from "../redux/hotelSlice";
import { addHotel as addHotelAPI, updateHotel as updateHotelAPI } from "../api";

function AddHotel() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();

  const hotels = useSelector((state) => state.hotels.hotels);
  const isEdit = Boolean(id);

  const existingHotel = hotels.find(
    (hotel) => String(hotel.id) === id
  );

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [price, setPrice] = useState("");
  const [image, setImage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isEdit && existingHotel) {
      setTitle(existingHotel.title || "");
      setDescription(existingHotel.description || "");
      setLatitude(String(existingHotel.latitude ?? ""));
      setLongitude(String(existingHotel.longitude ?? ""));
      setPrice(String(existingHotel.price ?? ""));
      setImage(existingHotel.image || "");
    }
  }, [isEdit, existingHotel]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be below 5 MB.");
      return;
    }

    setError("");

    // Store image as Base64 so it can be saved in PostgreSQL
    const reader = new FileReader();

    reader.onloadend = () => {
      setImage(reader.result);
    };

    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!title.trim() || !description.trim()) {
      setError("Title and description are required.");
      return;
    }

    if (!image) {
      setError("Please upload a hotel image.");
      return;
    }

    const lat = Number(latitude);
    const lng = Number(longitude);
    const hotelPrice = Number(price);

    if (latitude.trim() === "" || !Number.isFinite(lat) || lat < -90 || lat > 90) {
      setError("Enter a valid latitude between -90 and 90.");
      return;
    }

    if (longitude.trim() === "" || !Number.isFinite(lng) || lng < -180 || lng > 180) {
      setError("Enter a valid longitude between -180 and 180.");
      return;
    }

    if (price.trim() === "" || !Number.isFinite(hotelPrice) || hotelPrice <= 0) {
      setError("Enter a valid price greater than zero.");
      return;
    }

    const hotelData = {
      title: title.trim(),
      description: description.trim(),
      latitude: lat,
      longitude: lng,
      price: hotelPrice,
      image,
    };

    try {
      setSaving(true);

      if (isEdit) {
        const result = await updateHotelAPI(id, hotelData);
        dispatch(updateHotel(result.hotel));
        alert("Hotel updated successfully!");
      } else {
        const result = await addHotelAPI(hotelData);
        dispatch(addHotel(result.hotel));
        alert("Hotel added successfully!");
      }

      navigate("/");
    } catch (err) {
      setError(err.message || "Unable to save hotel. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (isEdit && !existingHotel) {
    return (
      <div className="form-page">
        <h2>Hotel not found</h2>
        <button onClick={() => navigate("/")}>Back to Hotels</button>
      </div>
    );
  }

  return (
    <div className="form-page">
      <div className="form-heading">
        <h1>{isEdit ? "Edit Hotel" : "Add New Hotel"}</h1>
        <p>
          {isEdit
            ? "Update your hotel information"
            : "Enter the hotel details below"}
        </p>
      </div>

      <form className="hotel-form" onSubmit={handleSubmit}>
        <label>Hotel Image *</label>
        <input type="file" accept="image/*" onChange={handleImageChange} />

        {image && (
          <div className="image-preview">
            <img src={image} alt="Hotel preview" />
          </div>
        )}

        <label>Hotel Title *</label>
        <input
          type="text"
          placeholder="Enter hotel name"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <label>Description *</label>
        <textarea
          placeholder="Enter hotel description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
          rows="4"
        />

        <div className="coordinate-fields">
          <div>
            <label>Latitude *</label>
            <input
              type="number"
              step="any"
              placeholder="Enter latitude"
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
              required
            />
          </div>

          <div>
            <label>Longitude *</label>
            <input
              type="number"
              step="any"
              placeholder="Enter longitude"
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
              required
            />
          </div>
        </div>

        <label>Price (₹) *</label>
        <input
          type="number"
          min="1"
          step="0.01"
          placeholder="Enter hotel price"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          required
        />

        {error && <p className="form-error">{error}</p>}

        <div className="form-buttons">
          <button type="submit" className="save-btn" disabled={saving}>
            {saving ? "Saving..." : isEdit ? "Update Hotel" : "Save Hotel"}
          </button>

          <button
            type="button"
            className="cancel-btn"
            onClick={() => navigate("/")}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddHotel;
