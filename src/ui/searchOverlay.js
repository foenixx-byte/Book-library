import { normalizeText } from '../domain/bookModel.js';
import { buildCoverUrl } from '../infrastructure/coverUrlBuilder.js';

const createHighlightedLabel = (book, rawQuery) => {
    const label = document.createElement('span');
    const query = normalizeText(rawQuery);
    const matchIndex = normalizeText(book.title).indexOf(query);

    if (matchIndex >= 0 && query) {
        label.append(book.title.slice(0, matchIndex));
        const mark = document.createElement('mark');
        mark.textContent = book.title.slice(matchIndex, matchIndex + query.length);
        label.append(mark, book.title.slice(matchIndex + query.length));
    } else {
        label.textContent = book.title;
    }

    const authorMeta = document.createElement('small');
    authorMeta.textContent = `${book.author} · ${book.year}`;
    label.append(authorMeta);
    return label;
};

export const renderSearchResults = (containerEl, matches, rawQuery, selectedIndex, onSelect) => {
    containerEl.replaceChildren();
    containerEl.hidden = !rawQuery;

    if (!rawQuery) {
        return;
    }

    if (!matches.length) {
        containerEl.textContent = 'No books match…';
        return;
    }

    matches.forEach((book, index) => {
        const item = document.createElement('button');
        item.classList.toggle('selected', index === selectedIndex);

        const img = document.createElement('img');
        img.src = buildCoverUrl(book, 'S');
        img.alt = '';
        img.style.background = book.coverColor;

        const label = createHighlightedLabel(book, rawQuery);
        item.append(img, label);
        item.onclick = () => onSelect(book);
        containerEl.append(item);
    });
};
