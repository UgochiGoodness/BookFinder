const bookDialog = document.querySelector("#book-details-dialog");
const detailsContent = document.querySelector("#book-details-content");
const closeButton = document.querySelector("#close-details");

export async function showBookDetails(book) {
  const info = book.volumeInfo || {};

  detailsContent.innerHTML = "";

  const title = document.createElement("h2");
  title.textContent = info.title || "Untitled";

  const author = document.createElement("p");
  author.textContent = `Author: ${info.authors?.join(", ") || "Unknown author"}`;

  const publication = document.createElement("p");
  publication.textContent = `Published: ${info.publishedDate || "Not available"}`;

  const description = document.createElement("p");
  description.textContent = info.description || "Loading description...";

  const cover = document.createElement("img");
  cover.src =
    info.imageLinks?.thumbnail?.replace("http:", "https:") ||
    "https://placehold.co/128x190?text=No+Cover";
  cover.alt = `Cover of ${info.title || "Untitled"}`;

  const details = document.createElement("div");
  details.append(author, publication, description);

  detailsContent.append(title, cover, details);

  bookDialog.showModal();

  if (book.id?.startsWith("OL:/works/")) {
    try {
      const workKey = book.id.replace("OL:", "");
      const response = await fetch(`https://openlibrary.org${workKey}.json`);

      if (response.ok) {
        const data = await response.json();
        const fullDescription =
          typeof data.description === "string"
            ? data.description
            : data.description?.value;

        description.textContent =
          fullDescription || info.description || "Description not available.";
      } else {
        description.textContent =
          info.description || "Description not available.";
      }
    } catch {
      description.textContent =
        info.description || "Description not available.";
    }
  } else {
    description.textContent = info.description || "Description not available.";
  }
}

closeButton.addEventListener("click", () => {
  bookDialog.close();
});

bookDialog.addEventListener("click", (event) => {
  if (event.target === bookDialog) {
    bookDialog.close();
  }
});
