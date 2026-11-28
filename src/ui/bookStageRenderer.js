import { buildCoverUrl } from '../infrastructure/coverUrlBuilder.js';

const createBookElement = (book, handlers) => {
    const el = document.createElement('div');
    el.className = 'book';
    el.tabIndex = 0;
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', `Open ${book.title}`);
    el.style.cssText = `--cover:${book.coverColor};--spine:${book.spineColor};--end:${book.endpaperColor}`;
    el.innerHTML = `
        <div class="shadow"></div>
        <div class="b3d">
            <div class="face back"></div>
            <div class="face spine">${book.title} — ${book.author}</div>
            <div class="face edge"></div>
            <div class="face top"></div>
            <div class="face bottom"></div>
            <div class="face page1">
                <small>${book.category.toUpperCase()}</small>
                <h2>${book.title}</h2>
                <p>${book.description}</p>
                <small>${book.author} · ${book.year}</small>
            </div>
            <div class="face front">
                <div class="cv">
                    <img src="${buildCoverUrl(book, 'L')}" alt="${book.title} cover" draggable="false" loading="lazy">
                </div>
                <div class="inside"></div>
            </div>
        </div>
    `;

    el.onpointerenter = () => handlers.onHover(book);
    el.onpointerleave = () => handlers.onHover(null);
    el.onkeydown = (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') {
            return;
        }
        event.preventDefault();
        handlers.onFocus(book);
    };
    el.onpointerdown = (event) => handlers.onBookPointerDown(event, book);

    return el;
};

export const mountBookStage = (stageEl, books, handlers) => {
    books.forEach((book) => {
        const element = createBookElement(book, handlers);
        book.element = element;
        stageEl.append(element);
    });
};

export const applyBookDimensions = (books, bookWidth, bookHeight) => {
    const depth = `${bookWidth * 0.085}px`;
    books.forEach((book) => {
        const { style } = book.element;
        style.width = `${bookWidth}px`;
        style.height = `${bookHeight}px`;
        style.setProperty('--w', `${bookWidth}px`);
        style.setProperty('--h', `${bookHeight}px`);
        style.setProperty('--d', depth);
    });
};

export const renderBookTransform = (book, activeIndex, focused, dims) => {
    const { position, element } = book;
    const { bookWidth, bookHeight } = dims;

    element.style.transform =
        `translate3d(${position.x - bookWidth / 2}px,${position.y - bookHeight / 2}px,${position.z}px)` +
        ` rotateZ(${position.rz}deg) rotateX(${position.rx}deg) rotateY(${position.ry}deg) scale(${position.s})`;
    element.style.opacity = Math.max(0, position.o);
    element.style.zIndex = Math.round(position.z + 200);
    element.style.setProperty('--open', position.open);
    element.style.setProperty('--gx', `${position.ry * 1.5}%`);
    element.style.pointerEvents = activeIndex < 0 || (focused && book !== focused) ? 'none' : 'auto';
    element.tabIndex = activeIndex < 0 || focused ? -1 : 0;

    const shadow = element.querySelector('.shadow');
    shadow.style.cssText =
        `opacity:${Math.max(0.05, 0.7 - position.z / 200)};` +
        `transform:translate(${10 + position.z * 0.12}px,${30 + position.z * 0.3}px)`;
};
