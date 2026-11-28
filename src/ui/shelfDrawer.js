import { buildCoverUrl } from '../infrastructure/coverUrlBuilder.js';

export const renderSavedShelf = (containerEl, counterEl, books, savedIndices, onSelect) => {
    counterEl.textContent = savedIndices.size;
    containerEl.replaceChildren();

    if (!savedIndices.size) {
        containerEl.textContent = 'Your next favourite belongs here.';
        return;
    }

    savedIndices.forEach((index) => {
        const book = books[index];
        const item = document.createElement('button');
        item.innerHTML =
            `<img src="${buildCoverUrl(book, 'M')}" style="background:${book.coverColor}" alt="">` +
            `<span>${book.title}<small>${book.author}</small></span>`;
        item.onclick = () => onSelect(book);
        containerEl.append(item);
    });
};

export const launchFlyToShelfAnimation = (book, flights) => {
    const flyImg = document.createElement('img');
    flyImg.className = 'fly';
    flyImg.src = buildCoverUrl(book, 'M');
    flyImg.style.background = book.coverColor;
    document.body.append(flyImg);

    flights.push({
        el: flyImg,
        start: performance.now(),
        x: book.position.x,
        y: book.position.y
    });
};

export const stepFlyAnimations = (flights, shelfButtonEl, now) => {
    const rect = shelfButtonEl.getBoundingClientRect();
    return flights.filter((flight) => {
        const progress = Math.min(1, (now - flight.start) / 900);
        const x = flight.x + (rect.x - flight.x) * progress;
        const y = flight.y + (rect.y - flight.y) * progress - Math.sin(progress * Math.PI) * 180;
        flight.el.style.transform = `translate(${x}px,${y}px) rotate(${progress * 360}deg) scale(${1 - progress * 0.92})`;

        if (progress === 1) {
            flight.el.remove();
            return false;
        }
        return true;
    });
};
