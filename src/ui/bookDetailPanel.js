import { buildOpenLibraryUrl } from '../infrastructure/coverUrlBuilder.js';

export const updateShelfButtonState = (buttonEl, isSaved) => {
    if (!buttonEl) {
        return;
    }
    buttonEl.textContent = isSaved ? 'On your shelf ✓' : 'Add to shelf';
    buttonEl.classList.toggle('green', isSaved);
};

export const renderBookDetailPanel = (panelEl, book, isSaved, handlers) => {
    const externalUrl = buildOpenLibraryUrl(book);
    panelEl.innerHTML = `
        <div class="eyebrow">${book.category} / ${book.year}</div>
        <h2>${book.title}</h2>
        <p class="author">by ${book.author}</p>
        <div class="meta">
            <span>${book.pages} pages</span>
            <span>${book.publisher}</span>
            <span>★ ${book.score} curator score</span>
        </div>
        <p class="note">${book.description}</p>
        <div class="edition-info">
            <span>ISBN ${book.isbn}</span>
            <span>Open Library Edition</span>
        </div>
        <div class="actions">
            <button class="black" id="read">Read sample</button>
            <button id="add"></button>
            <a class="external-link" href="${externalUrl}" target="_blank" rel="noopener noreferrer">Open Library ↗</a>
        </div>
    `;

    const addButton = panelEl.querySelector('#add');
    updateShelfButtonState(addButton, isSaved);
    panelEl.querySelector('#read').onclick = handlers.onToggleSample;
    addButton.onclick = () => handlers.onAddToShelf(book);
};
