import { SPRING_KEYS } from '../domain/bookModel.js';

const STIFFNESS = [120, 120, 140, 160, 160, 120, 170, 90, 110];
const DAMPING = [17, 17, 20, 18, 18, 15, 21, 19, 20];
const SUBSTEPS = 4;

export const integrateBookSpring = (book, target, dt) => {
    const stepDt = dt / SUBSTEPS;
    for (let step = 0; step < SUBSTEPS; step++) {
        SPRING_KEYS.forEach((key, idx) => {
            const force = STIFFNESS[idx] * (target[key] - book.position[key]);
            const drag = DAMPING[idx] * book.velocity[key];
            book.velocity[key] += (force - drag) * stepDt;
            book.position[key] += book.velocity[key] * stepDt;
        });
    }
};

export const integrateHeroSpring = (hero, layout, viewportHeight, dt) => {
    const stepDt = dt / SUBSTEPS;
    const targetY = layout === 'grid' ? -0.21 * viewportHeight : 0;
    const targetScale = layout === 'grid' ? 0.56 : 1;

    for (let step = 0; step < SUBSTEPS; step++) {
        hero.vy += (120 * (targetY - hero.y) - 20 * hero.vy) * stepDt;
        hero.y += hero.vy * stepDt;
        hero.vs += (170 * (targetScale - hero.scale) - 21 * hero.vs) * stepDt;
        hero.scale += hero.vs * stepDt;
    }
};
