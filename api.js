const GOOGLE_BOOKS_URL = "https://www.googleapis.com/books/v1/volumes";

export async function searchGoogleBooks(query, startIndex = 0) {
  const url = new URL(GOOGLE_BOOKS_URL);

  url.searchParams.set("q", query);
  url.searchParams.set("maxResults", "12");
  url.searchParams.set("startIndex", startIndex);
  url.searchParams.set("printType", "books");
  url.searchParams.set("langRestrict", "en");

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(
        `Google Books error: ${response.status} ${response.statusText}`
      );
    }

    const data = await response.json();

    return {
      books: data.items || [],
      totalItems: data.totalItems || 0
    };

  } catch (error) {
    console.error("Book search error:", error);
    throw error;
  }
}

const OPEN_LIBRARY_URL = "https://openlibrary.org/search.json";

export async function searchOpenLibrary(query, startIndex = 0) {
  const page = Math.floor(startIndex / 12) + 1;

  const url = new URL(OPEN_LIBRARY_URL);

  url.searchParams.set("q", query);
  url.searchParams.set("limit", "12");
  url.searchParams.set("page", page);
  url.searchParams.set(
  "fields",
  "key,title,author_name,first_publish_year,cover_i,first_sentence"
);

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Unable to load books from Open Library.");
  }

  const data = await response.json();

  const books = (data.docs || []).map((book) => ({
    id: `OL:${book.key}`,
    volumeInfo: {
      title: book.title || "Untitled",
      authors: book.author_name || ["Unknown author"],
      description: Array.isArray(book.first_sentence)
  ? book.first_sentence.join(" ")
  : book.first_sentence || "Description not available.",
      publishedDate: book.first_publish_year
        ? String(book.first_publish_year)
        : "Not available",
      imageLinks: book.cover_i
        ? {
            thumbnail: `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
          }
        : {}
    }
  }));

  return {
    books,
    totalItems: data.numFound || 0
  };
}

export async function searchOpenLibraryBySubject(
  subject,
  startIndex = 0
) {
  const url = new URL(
    `https://openlibrary.org/subjects/${subject.toLowerCase()}.json`
  );

  url.searchParams.set("limit", "12");
  url.searchParams.set("offset", startIndex);

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Could not load category books.");
  }

  const data = await response.json();

  const books = (data.works || []).map((book) => ({
    id: `OL:${book.key}`,
    volumeInfo: {
      title: book.title || "Untitled",
      authors: book.authors?.map((author) => author.name) || [
        "Unknown author"
      ],
      publishedDate: book.first_publish_year
        ? String(book.first_publish_year)
        : "Not available",
      description:
  typeof book.description === "string"
    ? book.description
    : book.description?.value ||
      book.first_sentence?.join(" ") ||
      "Description not available.",
      imageLinks: book.cover_id
        ? {
            thumbnail: `https://covers.openlibrary.org/b/id/${book.cover_id}-M.jpg`
          }
        : {}
    }
  }));

  return {
    books,
    totalItems: data.work_count || 0
  };
}

