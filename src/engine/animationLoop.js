import { buildCoverUrl } from '../infrastructure/coverUrlBuilder.js';
import { integrateBookSpring, integrateHeroSpring } from './springPhysics.js';
import { computeBookTarget } from './stageTargetCalculator.js';
import { renderBookTransform } from '../ui/bookStageRenderer.js';
import { stepFlyAnimations } from '../ui/shelfDrawer.js';
import { syncHoverTooltip, syncToastVisibility } from '../ui/toastPresenter.js';

const updateShuffleThumbnail = (dom, books, state, elapsed, reducedMotion) => {
    const miniIdx = Math.floor(elapsed / 2.6) % books.length;
    if (miniIdx !== state.miniIndex) {
        state.miniIndex = miniIdx;
        dom.miniImg.src = buildCoverUrl(books[miniIdx], 'S');
        dom.miniImg.style.background = books[miniIdx].coverColor;
    }
    const flip = reducedMotion ? 0 : Math.max(0, 1 - (elapsed % 2.6) / 0.65) * 180;
    const hoverScale = dom.miniBtn.matches(':hover') ? 1.12 : 1;
    dom.miniBtn.style.transform = `rotate(-9deg) rotateY(${flip}deg) scale(${hoverScale})`;
};

export const startStageLoop = ({ dom, state, books, getActiveBooks, reducedMotion }) => {
    let lastTime = performance.now();
    const startTime = lastTime;

    const frame = (now) => {
        const dt = Math.min(0.033, (now - lastTime) / 1000);
        lastTime = now;
        const elapsed = (now - startTime) / 1000;
        const active = getActiveBooks();

        if (!reducedMotion) {
            state.phase += (0.035 + state.phaseV * 60) * dt;
        }
        state.phaseV *= Math.pow(0.93, dt * 60);

        books.forEach((book) => {
            const activeIndex = active.indexOf(book);
            const target = computeBookTarget(book, activeIndex, active.length, {
                ...state, elapsed, now, reduced: reducedMotion
            });
            integrateBookSpring(book, target, dt);
            renderBookTransform(book, activeIndex, state.focused, state.dims);
        });

        integrateHeroSpring(state.hero, state.layout, state.dims.height, dt);
        dom.hero.style.transform = `translateY(${state.hero.y}px) scale(${state.hero.scale})`;

        updateShuffleThumbnail(dom, books, state, elapsed, reducedMotion);
        syncHoverTooltip(dom.tip, state.hover, Boolean(state.drag || state.focused), state.mx, state.my, state.dims);
        syncToastVisibility(dom.toast, now, state.toastUntil);
        state.flights = stepFlyAnimations(state.flights, dom.shelfBtn, now);

        requestAnimationFrame(frame);
    };

    requestAnimationFrame(frame);
};
