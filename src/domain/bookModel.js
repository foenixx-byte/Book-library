const BOOK_TILTS = [-16, 12, -8, 15, -13, 9, -18, 11, -6, 17, -12, 7];

export const SPRING_KEYS = ['x', 'y', 'z', 'rx', 'ry', 'rz', 's', 'o', 'open'];

export const normalizeText = (value) =>
    value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export const createBookEntity = (raw, index) => {
    const tilt = BOOK_TILTS[index % BOOK_TILTS.length];
    const seed = Math.sin(index * 91.7) * 0.5 + 0.5;
    const initialPosition = {
        x: window.innerWidth / 2,
        y: window.innerHeight / 2,
        z: 0,
        rx: 0,
        ry: 0,
        rz: 0,
        s: 0.15,
        o: 0,
        open: 0
    };
    const initialVelocity = Object.fromEntries(SPRING_KEYS.map((key) => [key, 0]));

    return {
        ...raw,
        index,
        tilt,
        seed,
        position: initialPosition,
        velocity: initialVelocity,
        element: null
    };
};

export const filterBooks = (books, activeCategory, rawQuery) => {
    const query = normalizeText(rawQuery.trim());
    return books.filter((book) => {
        if (activeCategory && book.category !== activeCategory) {
            return false;
        }
        if (!query) {
            return true;
        }
        const searchable = normalizeText(`${book.title} ${book.author} ${book.category} ${book.isbn}`);
        return searchable.includes(query);
    });
};

export const countBooksByCategory = (books, categories) =>
    categories.map((category) => ({
        category,
        count: books.filter((book) => book.category === category).length
    }));
