import { BOOK_CATALOGUE, BOOK_CATEGORIES } from './domain/bookCatalogue.js';
import { countBooksByCategory, createBookEntity, filterBooks } from './domain/bookModel.js';
import { buildCoverUrl } from './infrastructure/coverUrlBuilder.js';
import { loadSavedBookIndices, persistSavedBookIndices } from './infrastructure/shelfStorage.js';
import { startStageLoop } from './engine/animationLoop.js';
import { buildOrbitRing, computeStageDimensions } from './engine/orbitGeometry.js';
import { applyBookDimensions, mountBookStage } from './ui/bookStageRenderer.js';
import { renderBookDetailPanel, updateShelfButtonState } from './ui/bookDetailPanel.js';
import { queryStageDom } from './ui/domElements.js';
import { renderSearchResults } from './ui/searchOverlay.js';
import { launchFlyToShelfAnimation, renderSavedShelf } from './ui/shelfDrawer.js';
import { bindStageInputs } from './ui/stageInputController.js';
import { presentToast } from './ui/toastPresenter.js';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const dom = queryStageDom();
const books = BOOK_CATALOGUE.map(createBookEntity);

const state = {
    dims: computeStageDimensions(innerWidth, innerHeight),
    ring: buildOrbitRing(innerWidth, innerHeight),
    phase: 0,
    phaseV: 0,
    mx: 0.5,
    my: 0.5,
    layout: 'orbit',
    category: '',
    focused: null,
    focusTime: 0,
    opened: true,
    hover: null,
    drag: null,
    spin: null,
    selectedResult: 0,
    saved: loadSavedBookIndices(books.length),
    flights: [],
    toastUntil: 0,
    miniIndex: 0,
    hero: { y: 0, vy: 0, scale: 1, vs: 0 }
};

const getActiveBooks = () => filterBooks(books, state.category, dom.search.value);
const notify = (message) => { state.toastUntil = presentToast(dom.toast, message); };

const syncShelfUi = () => {
    renderSavedShelf(dom.saved, dom.counter, books, state.saved, focusBook);
    if (state.focused) {
        updateShelfButtonState(dom.getAddButton(), state.saved.has(state.focused.index));
    }
};

const addToShelf = (book) => {
    if (state.saved.has(book.index)) {
        return;
    }
    state.saved.add(book.index);
    if (!persistSavedBookIndices(state.saved)) {
        notify('Saved for this visit.');
    }
    launchFlyToShelfAnimation(book, state.flights);
    syncShelfUi();
};

const focusBook = (book) => {
    state.focused = book;
    state.focusTime = performance.now();
    state.opened = true;
    document.body.classList.add('focus');
    dom.results.hidden = true;
    dom.saved.hidden = true;
    dom.panel.hidden = false;
    dom.closeBtn.hidden = false;
    dom.nav.hidden = false;
    renderBookDetailPanel(dom.panel, book, state.saved.has(book.index), {
        onToggleSample: () => { state.opened = !state.opened; },
        onAddToShelf: addToShelf
    });
    dom.closeBtn.focus();
};

const closeFocusedBook = () => {
    const previous = state.focused;
    state.focused = null;
    document.body.classList.remove('focus');
    dom.panel.hidden = true;
    dom.closeBtn.hidden = true;
    dom.nav.hidden = true;
    previous?.element.focus();
};

const stepFocusedBook = (delta) => {
    const active = getActiveBooks();
    const list = active.length ? active : books;
    const currentIdx = Math.max(0, list.indexOf(state.focused));
    focusBook(list[(currentIdx + delta + list.length) % list.length]);
};

const setLayout = (nextLayout) => {
    state.layout = nextLayout;
    dom.cta.innerHTML = `${nextLayout === 'grid' ? 'Back to Orbit' : 'View Collections'} <span>↗</span>`;
    dom.layoutBtns.forEach((btn) => btn.classList.toggle('active', btn.dataset.layout === nextLayout));
    books.forEach((book) => {
        book.velocity.rz += (Math.random() - 0.5) * 120;
        book.velocity.z += 160;
    });
};

const syncSearchUi = () => {
    renderSearchResults(dom.results, getActiveBooks(), dom.search.value, state.selectedResult, focusBook);
};

const initChips = () => {
    countBooksByCategory(books, BOOK_CATEGORIES).forEach(({ category, count }) => {
        const chip = document.createElement('button');
        chip.innerHTML = `${category} <em>${count}</em>`;
        chip.onclick = () => {
            state.category = state.category === category ? '' : category;
            document.querySelectorAll('.chips button').forEach((btn) => {
                btn.classList.toggle('active', btn === chip && Boolean(state.category));
            });
            syncSearchUi();
        };
        dom.chips.append(chip);
    });
};

const handleResize = () => {
    state.dims = computeStageDimensions(innerWidth, innerHeight);
    state.ring = buildOrbitRing(innerWidth, innerHeight);
    applyBookDimensions(books, state.dims.bookWidth, state.dims.bookHeight);
};

const initShuffleButton = () => {
    dom.miniImg.src = buildCoverUrl(books[0], 'S');
    dom.miniBtn.onclick = () => {
        books.forEach((book) => {
            book.tilt = (Math.random() - 0.5) * 40;
            book.velocity.rz = (Math.random() - 0.5) * 500;
            book.velocity.z = 300;
        });
        state.phase += 0.7;
        notify('Shelf shuffled');
    };
};

mountBookStage(dom.stage, books, {
    onHover: (book) => { state.hover = book; },
    onFocus: focusBook,
    onBookPointerDown: (event, book) => {
        if (state.focused) { return; }
        event.preventDefault();
        event.stopPropagation();
        event.currentTarget.setPointerCapture(event.pointerId);
        state.drag = {
            book, x: event.clientX, y: event.clientY, sx: event.clientX, sy: event.clientY,
            vx: 0, vy: 0, time: performance.now(), moved: 0
        };
    }
});

initChips();
initShuffleButton();
handleResize();
syncShelfUi();
bindStageInputs(dom, state, {
    onResize: handleResize,
    onSetLayout: setLayout,
    onCloseFocused: closeFocusedBook,
    onStepFocused: stepFocusedBook,
    onSyncSearch: syncSearchUi,
    onFocusBook: focusBook,
    onNotify: notify,
    getActiveBooks
});
startStageLoop({ dom, state, books, getActiveBooks, reducedMotion });
