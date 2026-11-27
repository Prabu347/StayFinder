const API_URL = "https://stayfinder-backend-id9a.onrender.com/api";

export const getHotels = async () => {
  const response = await fetch(`${API_URL}/hotels`);
  if (!response.ok) throw new Error("Failed to fetch hotels");
  return response.json();
};
export const getHotelById = async (id) => {
  const response = await fetch(`${API_URL}/hotels/${id}`);

  if (!response.ok) {
    throw new Error("Failed to fetch hotel details");
  }

  return response.json();
};

export const addHotel = async (hotel) => {
  const response = await fetch(`${API_URL}/hotels`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(hotel),
  });
  if (!response.ok) throw new Error("Failed to add hotel");
  return response.json();
};

export const updateHotel = async (id, hotel) => {
  const response = await fetch(`${API_URL}/hotels/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(hotel),
  });
  if (!response.ok) throw new Error("Failed to update hotel");
  return response.json();
};

export const deleteHotel = async (id) => {
  const response = await fetch(`${API_URL}/hotels/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) throw new Error("Failed to delete hotel");
  return response.json();
};