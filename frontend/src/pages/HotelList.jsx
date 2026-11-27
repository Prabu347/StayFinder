
import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setHotels, deleteHotel } from "../redux/hotelSlice";
import { getHotels, deleteHotel as deleteHotelAPI } from "../api";
import HotelCard from "../components/HotelCard";

function HotelList() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const hotels = useSelector((state) => state.hotels.hotels);

  const [search, setSearch] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const itemsPerPage = 3;

  // Load Hotels from PostgreSQL
  useEffect(() => {
    const fetchHotels = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getHotels();

        if (data.success) {
          dispatch(setHotels(data.hotels));
        } else {
          setError("Unable to load hotels.");
        }
      } catch (err) {
        console.error("Fetch Error:", err);
        setError("Unable to load hotels. Please check backend server.");
      } finally {
        setLoading(false);
      }
    };

    fetchHotels();
  }, [dispatch]);

  // Search and Price Filter
  const filteredHotels = hotels.filter((hotel) => {
    const matchesSearch = hotel.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesMin =
      minPrice === "" || Number(hotel.price) >= Number(minPrice);

    const matchesMax =
      maxPrice === "" || Number(hotel.price) <= Number(maxPrice);

    return matchesSearch && matchesMin && matchesMax;
  });

  // Pagination
  const totalPages = Math.ceil(filteredHotels.length / itemsPerPage);

  const startIndex = (currentPage - 1) * itemsPerPage;

  const displayedHotels = filteredHotels.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  // Delete Hotel from PostgreSQL
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this hotel?"
    );

    if (!confirmDelete) return;

    try {
      await deleteHotelAPI(id);
      dispatch(deleteHotel(id));

      alert("Hotel deleted successfully!");

      if (displayedHotels.length === 1 && currentPage > 1) {
        setCurrentPage((page) => page - 1);
      }
    } catch (err) {
      console.error("Delete Error:", err);
      alert("Unable to delete hotel. Please try again.");
    }
  };

  // Edit Hotel
  const handleEdit = (hotel) => {
    navigate(`/edit/${hotel.id}`);
  };

  // View Hotel Details
  const handleViewDetails = (hotel) => {
    navigate(`/hotel/${hotel.id}`);
  };

  return (
    <>
      <Helmet>
        <title>StayFinder - Hotel List</title>

        <meta
          name="description"
          content="Explore and manage hotels with StayFinder. Search hotels, compare prices and view hotel details."
        />

        <meta
          name="keywords"
          content="Hotels, Hotel Booking, StayFinder, Hotel Management"
        />
      </Helmet>

      <div className="dashboard">

        <header className="header">
          <h2>
            Stay<span>Finder</span>
          </h2>

          <p>Hotel Management Dashboard</p>
        </header>

        <main className="main-content">

          <div className="page-heading">
            <div>
              <h1>Hotel List</h1>
              <p>Manage your hotels and properties</p>
            </div>

            <button
              className="add-btn"
              onClick={() => navigate("/add")}
            >
              + Add Hotel
            </button>
          </div>

          {/* Search and Filters */}
          <div className="filter-section">

            <input
              type="text"
              placeholder="Search hotel by name..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
            />

            <input
              type="number"
              placeholder="Min Price"
              value={minPrice}
              onChange={(e) => {
                setMinPrice(e.target.value);
                setCurrentPage(1);
              }}
            />

            <input
              type="number"
              placeholder="Max Price"
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(e.target.value);
                setCurrentPage(1);
              }}
            />

          </div>

          {/* Hotel Count */}
          <p className="result-count">
            {loading ? "Loading..." : `${filteredHotels.length} Hotels Found`}
          </p>

          {/* Hotel Cards */}
          {loading ? (
            <p>Loading hotels...</p>
          ) : error ? (
            <p className="empty-message">{error}</p>
          ) : (
            <div className="hotel-list">

              {displayedHotels.length > 0 ? (
                displayedHotels.map((hotel) => (
                  <HotelCard
                    key={hotel.id}
                    hotel={hotel}
                    onDelete={handleDelete}
                    onEdit={handleEdit}
                    onViewDetails={handleViewDetails}
                  />
                ))
              ) : (
                <p className="empty-message">
                  No hotels found.
                </p>
              )}

            </div>
          )}

          {/* Pagination */}
          <div className="pagination">

            <button
              disabled={currentPage === 1 || loading}
              onClick={() => setCurrentPage((page) => page - 1)}
            >
              Previous
            </button>

            <span>
              Page {currentPage} of {Math.max(totalPages, 1)}
            </span>

            <button
              disabled={
                currentPage >= totalPages ||
                totalPages === 0 ||
                loading
              }
              onClick={() => setCurrentPage((page) => page + 1)}
            >
              Next
            </button>

          </div>

        </main>
      </div>
    </>
  );
}

export default HotelList;
