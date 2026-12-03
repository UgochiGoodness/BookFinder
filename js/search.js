import {
  searchGoogleBooks,
  searchOpenLibrary
} from "./api.js";
import { addFavorite } from "./favorites.js";

import { showBookDetails } from "./bookDetails.js";

let currentQuery = "";
let currentStartIndex = 0;
let totalBooks = 0;

const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#search-input");
const bookResults = document.querySelector("#book-results");
const resultsHeading = document.querySelector("#results-heading");
const message = document.querySelector("#message");
const loadMoreButton = document.querySelector("#load-more");

function displayBooks(books, append = false) {
  if (!append) {
    bookResults.innerHTML = "";
  }

  if (books.length === 0 && !append) {
    message.textContent = "No books found. Try another search.";
    return;
  }

  books.forEach((book) => {
    const info = book.volumeInfo;
    const title = info.title || "Untitled";
    const authors = info.authors?.join(", ") || "Unknown author";
    const image =
      info.imageLinks?.thumbnail?.replace("http:", "https:") || "";

    const card = document.createElement("article");
    card.classList.add("book-card");

    const cover = document.createElement("img");
    cover.src = image || "https://placehold.co/128x190?text=No+Cover";
    cover.alt = `Cover of ${title}`;

    const bookTitle = document.createElement("h3");
    bookTitle.textContent = title;

    const author = document.createElement("p");
    author.textContent = authors;

    const favoriteButton = document.createElement("button");
    favoriteButton.type = "button";
    favoriteButton.textContent = "Save Favourite";
    favoriteButton.classList.add("save-favorite");

    favoriteButton.addEventListener("click", () => {
      const saved = addFavorite(book);

      message.textContent = saved
        ? `${title} added to your favourites!`
        : `${title} is already in your favourites.`;
    });

    const detailsButton = document.createElement("button");
detailsButton.type = "button";
detailsButton.textContent = "View Details";
detailsButton.classList.add("details-button");

detailsButton.addEventListener("click", () => {
  showBookDetails(book);
});

card.append(cover, bookTitle, author, detailsButton, favoriteButton);
    bookResults.appendChild(card);
  });
}

async function performSearch(query, append = false) {
  message.textContent = "Searching for books...";
  loadMoreButton.hidden = true;

  try {
    let result;

    try {
      result = await searchGoogleBooks(
        query,
        currentStartIndex
      );
    } catch (googleError) {
      console.warn("Google Books unavailable. Trying Open Library.");

      result = await searchOpenLibrary(
        query,
        currentStartIndex
      );
    }

    totalBooks = result.totalItems;

    if (!append && result.books.length === 0) {
      displayBooks([]);
    } else {
      displayBooks(result.books, append);
      message.textContent = `${totalBooks} books found.`;
    }

    loadMoreButton.hidden =
      currentStartIndex + result.books.length >= totalBooks ||
      result.books.length === 0;

  } catch (error) {
    message.textContent = error.message;

    if (!append) {
      bookResults.innerHTML = "";
    }
  }
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const query = searchInput.value.trim();

  if (!query) {
    message.textContent = "Please enter a book title or author.";
    return;
  }

  currentQuery = query;
  currentStartIndex = 0;
  resultsHeading.textContent = `Search Results for "${query}"`;

  performSearch(currentQuery);
});

loadMoreButton.addEventListener("click", () => {
  currentStartIndex += 12;
  performSearch(currentQuery, true);
});
