const THROW_TOASTS = ['Nice throw.', 'It always comes back.', 'Gravity: optional.'];

export const bindStageInputs = (dom, state, actions) => {
    const {
        onResize,
        onSetLayout,
        onCloseFocused,
        onStepFocused,
        onSyncSearch,
        onFocusBook,
        onNotify,
        getActiveBooks
    } = actions;

    onresize = onResize;
    dom.cta.onclick = () => onSetLayout(state.layout === 'grid' ? 'orbit' : 'grid');
    dom.layoutBtns.forEach((btn) => {
        btn.onclick = () => onSetLayout(btn.dataset.layout);
    });
    dom.closeBtn.onclick = onCloseFocused;
    dom.nav.children[0].onclick = () => onStepFocused(-1);
    dom.nav.children[1].onclick = () => onStepFocused(1);
    dom.shelfBtn.onclick = () => { dom.saved.hidden = !dom.saved.hidden; };

    dom.search.oninput = () => {
        state.selectedResult = 0;
        onSyncSearch();
    };

    dom.search.onkeydown = (event) => {
        const active = getActiveBooks();
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            const delta = event.key === 'ArrowDown' ? 1 : -1;
            state.selectedResult = (state.selectedResult + delta + active.length) % Math.max(1, active.length);
            onSyncSearch();
            return;
        }
        if (event.key === 'Enter' && active[state.selectedResult]) {
            onFocusBook(active[state.selectedResult]);
        }
    };

    onpointermove = (event) => {
        state.mx = event.clientX / state.dims.width;
        state.my = event.clientY / state.dims.height;

        if (state.drag) {
            const dt = Math.max(1, performance.now() - state.drag.time);
            state.drag.vx = ((event.clientX - state.drag.x) / dt) * 16.67;
            state.drag.vy = ((event.clientY - state.drag.y) / dt) * 16.67;
            state.drag.x = event.clientX;
            state.drag.y = event.clientY;
            const dist = Math.hypot(state.drag.x - state.drag.sx, state.drag.y - state.drag.sy);
            state.drag.moved = Math.max(state.drag.moved, dist);
            state.drag.time = performance.now();
        }
        if (state.spin) {
            state.phaseV = (event.clientX - state.spin.x) * 0.003;
            state.spin.x = event.clientX;
            state.spin.moved += Math.abs(state.phaseV);
        }
    };

    dom.stage.onpointerdown = (event) => {
        if (event.target === dom.stage) {
            state.spin = { x: event.clientX, moved: 0 };
        }
    };

    onpointerup = () => {
        if (state.drag) {
            const activeDrag = state.drag;
            state.drag = null;
            if (activeDrag.moved < 6) {
                onFocusBook(activeDrag.book);
            } else {
                activeDrag.book.velocity.x = activeDrag.vx * 60;
                activeDrag.book.velocity.y = activeDrag.vy * 60;
                onNotify(THROW_TOASTS[Math.floor(Math.random() * THROW_TOASTS.length)]);
            }
        }
        if (state.spin && state.focused && state.spin.moved < 0.02) {
            onCloseFocused();
        }
        state.spin = null;
    };

    onpointercancel = () => {
        state.drag = null;
        state.spin = null;
    };

    onwheel = (event) => {
        if (!event.target.closest('.results,.saved,.panel')) {
            state.phaseV += event.deltaY * 0.00009;
        }
    };

    onkeydown = (event) => {
        if (event.key === 'Escape') {
            if (state.focused) { onCloseFocused(); }
            dom.saved.hidden = true;
            dom.results.hidden = true;
            dom.search.blur();
            return;
        }
        if (event.target.tagName === 'INPUT') {
            return;
        }
        if (event.key === '/') {
            event.preventDefault();
            dom.search.focus();
            return;
        }
        if (state.focused && event.key === 'ArrowRight') { onStepFocused(1); }
        if (state.focused && event.key === 'ArrowLeft') { onStepFocused(-1); }
    };

    document.addEventListener('pointerdown', (event) => {
        if (!event.target.closest('.searchbox')) { dom.results.hidden = true; }
        if (!event.target.closest('.saved,.shelf')) { dom.saved.hidden = true; }
    });
};
