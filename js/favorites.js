import {
  getFavorites,
  saveFavorite,
  removeFavorite
} from "./storage.js";

const favoriteBooks = document.querySelector("#favorite-books");

export function renderFavorites() {
  const books = getFavorites();

  favoriteBooks.innerHTML = "";

  if (books.length === 0) {
    favoriteBooks.textContent = "You haven't saved any favourite books yet.";
    return;
  }

  books.forEach((book) => {
    const info = book.volumeInfo || {};
    const card = document.createElement("article");
    card.classList.add("book-card");

    const cover = document.createElement("img");
    cover.src =
      info.imageLinks?.thumbnail ||
      "https://placehold.co/128x190?text=No+Cover";
    cover.alt = `Cover of ${info.title || "Untitled"}`;

    const title = document.createElement("h3");
    title.textContent = info.title || "Untitled";

    const author = document.createElement("p");
    author.textContent =
      info.authors?.join(", ") || "Unknown author";

    const removeButton = document.createElement("button");
    removeButton.textContent = "Remove Favourite";
    removeButton.classList.add("remove-favorite");
    removeButton.dataset.id = book.id;

    card.append(cover, title, author, removeButton);
    favoriteBooks.appendChild(card);
  });
}

export function addFavorite(book) {
  const saved = saveFavorite(book);

  if (saved) {
    renderFavorites();
    return true;
  }

  return false;
}

favoriteBooks.addEventListener("click", (event) => {
  const button = event.target.closest(".remove-favorite");

  if (!button) return;

  removeFavorite(button.dataset.id);
  renderFavorites();
});

renderFavorites();
