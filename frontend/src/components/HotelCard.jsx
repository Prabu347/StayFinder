
function HotelCard({ hotel, onDelete, onEdit, onViewDetails }) {
  return (
    <div className="hotel-card">
      <img
        src={hotel.image}
        alt={hotel.title}
        className="hotel-image"
      />

      <div className="hotel-info">
        <h3>{hotel.title}</h3>

        <p>{hotel.description}</p>

        <h4>₹{hotel.price} / night</h4>

        <div className="hotel-actions">

          <button
            className="details-btn"
            onClick={() => onViewDetails(hotel)}
          >
            View Details
          </button>

          <button
            className="edit-btn"
            onClick={() => onEdit(hotel)}
          >
            Edit
          </button>

          <button
            className="delete-btn"
            onClick={() => onDelete(hotel.id)}
          >
            Delete
          </button>

        </div>
      </div>
    </div>
  );
}

export default HotelCard;
