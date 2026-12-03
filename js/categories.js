import {
  searchGoogleBooks,
  searchOpenLibraryBySubject
} from "./api.js";

import { addFavorite } from "./favorites.js";
import { showBookDetails } from "./bookDetails.js";

const categoryList = document.querySelector("#category-list");
const bookResults = document.querySelector("#book-results");
const resultsHeading = document.querySelector("#results-heading");
const message = document.querySelector("#message");
const loadMoreButton = document.querySelector("#load-more");

categoryList.addEventListener("click", async (event) => {
  const button = event.target.closest(".category-btn");

  if (!button) return;

  const category = button.dataset.category;

  resultsHeading.textContent = `${category} Books`;
  message.textContent = "Loading books...";
  bookResults.innerHTML = "";
  loadMoreButton.hidden = true;

  try {
    let result;

    try {
  result = await searchGoogleBooks(`subject:${category}`);
} catch (error) {
  console.warn("Trying Open Library Subjects API instead.");

  result = await searchOpenLibraryBySubject(category);
}
    if (result.books.length === 0) {
      message.textContent = "No books found in this category.";
      return;
    }

    result.books.forEach((book) => {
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

      const detailsButton = document.createElement("button");
      detailsButton.type = "button";
      detailsButton.textContent = "View Details";
      detailsButton.classList.add("details-button");

      detailsButton.addEventListener("click", () => {
        showBookDetails(book);
      });

      const favoriteButton = document.createElement("button");
      favoriteButton.type = "button";
      favoriteButton.textContent = "Save Favourite";
      favoriteButton.classList.add("save-favorite");

      favoriteButton.addEventListener("click", () => {
        const saved = addFavorite(book);

        message.textContent = saved
          ? "Book added to your favourites!"
          : "This book is already in your favourites.";
      });

      card.append(
        cover,
        title,
        author,
        detailsButton,
        favoriteButton
      );

      bookResults.appendChild(card);
    });

    message.textContent = `${result.totalItems} books found.`;

  } catch (error) {
    message.textContent =
      "Unable to load books. Please try again later.";
  }
});
