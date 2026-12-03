const STORAGE_KEY = "bookfinder-favorites";

// Get saved favourite books
export function getFavorites() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (error) {
    console.error("Could not load favourites:", error);
    return [];
  }
}

// Save a favourite book
export function saveFavorite(book) {
  const favorites = getFavorites();

  const alreadySaved = favorites.some(
    (favorite) => favorite.id === book.id
  );

  if (alreadySaved) {
    return false;
  }

  favorites.push(book);

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(favorites)
  );

  return true;
}

// Remove a favourite book
export function removeFavorite(bookId) {
  const favorites = getFavorites();

  const updatedFavorites = favorites.filter(
    (book) => book.id !== bookId
  );

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(updatedFavorites)
  );
}
