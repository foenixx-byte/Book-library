export const buildCoverUrl = (book, size = 'L') => {
    if (book.coverId) {
        return `https://covers.openlibrary.org/b/id/${book.coverId}-${size}.jpg`;
    }
    return `https://covers.openlibrary.org/b/isbn/${book.isbn}-${size}.jpg`;
};

export const buildOpenLibraryUrl = (book) =>
    `https://openlibrary.org/isbn/${book.isbn}`;
