import { sampleOrbitPoint } from './orbitGeometry.js';

const computeGridTarget = (target, activeIndex, activeCount, dims) => {
    const { width, height, bookWidth, bookHeight } = dims;
    const cols = width < 760 ? 3 : 6;
    const scale = Math.min(0.78, (0.24 * height) / bookHeight);
    const gap = bookWidth * scale * 1.24;
    const row = Math.floor(activeIndex / cols);
    const totalRows = Math.ceil(activeCount / cols);
    const rowItems = Math.min(cols, activeCount - row * cols);

    target.x = width / 2 + ((activeIndex % cols) - (rowItems - 1) / 2) * gap;
    target.y = 0.66 * height + (row - (totalRows - 1) / 2) * bookHeight * scale * 1.15;
    target.s = scale;
    target.rz = 0;
    target.rx *= 0.2;
    target.ry *= 0.2;
};

const applyPointerRepulsion = (target, dims, mx, my) => {
    const dx = target.x - mx * dims.width;
    const dy = target.y - my * dims.height;
    const dist = Math.hypot(dx, dy);
    const radius = dims.bookWidth * 1.25;

    if (dist <= 0 || dist >= radius) {
        return;
    }
    const push = (1 - dist / radius) * dims.bookWidth * 0.35;
    target.x += (dx / dist) * push;
    target.y += (dy / dist) * push;
};

const applyFocusedTarget = (target, book, orbitPt, ctx) => {
    const { dims, focused, focusTime, opened, now, mx } = ctx;
    if (book !== focused) {
        target.x += Math.sign(orbitPt.x) * 0.62 * dims.width;
        target.y += Math.sign(orbitPt.y) * 0.62 * dims.height;
        target.o = 0;
        return;
    }

    const isMobile = dims.width < 760;
    const scale = isMobile
        ? Math.min(1, (0.28 * dims.height) / dims.bookHeight)
        : Math.min(1.6, (0.56 * dims.height) / dims.bookHeight);

    target.s = scale;
    target.x = isMobile
        ? dims.width * 0.58
        : Math.max(dims.bookWidth * scale * 1.5 + 30, 0.53 * dims.width - (dims.bookWidth * scale) / 2 - 24);
    target.y = dims.height * (isMobile ? 0.34 : 0.5);
    target.z = 120;
    target.rz = 0;
    target.rx = 0;
    target.ry = -12 + (mx - 0.5) * 5;
    target.o = 1;
    target.open = now - focusTime > 650 ? (opened ? 0.92 : 0.05) : 0;
};

export const computeBookTarget = (book, activeIndex, activeCount, ctx) => {
    const { dims, ring, phase, elapsed, mx, my, layout, focused, hover, drag, reduced } = ctx;
    const orbitPt = sampleOrbitPoint(ring, phase / (2 * Math.PI) + Math.max(0, activeIndex) / Math.max(1, activeCount));
    const depth = 0.6 + book.seed * 0.8;

    const target = {
        x: dims.width / 2 + orbitPt.x,
        y: dims.height * 0.53 + orbitPt.y,
        z: 0,
        rx: (my - 0.5) * -16,
        ry: (mx - 0.5) * 22,
        rz: book.tilt + Math.sin(elapsed * 0.5 + book.index) * 3,
        s: 1,
        o: 1,
        open: 0
    };

    const clearance = orbitPt.y < 0 ? Math.max(0, 1 - Math.abs(orbitPt.x) / (0.2 * dims.width)) : 0;
    target.y -= clearance * (0.17 * dims.height + 0.35 * dims.bookHeight);
    target.s -= clearance * 0.25;
    target.x += (mx - 0.5) * -38 * depth;
    target.y += (my - 0.5) * -26 * depth + (reduced ? 0 : Math.sin(elapsed * 0.7 + book.index * 1.7) * 5);

    if (layout === 'grid') {
        computeGridTarget(target, activeIndex, activeCount, dims);
    }
    if (!focused && layout === 'orbit') {
        applyPointerRepulsion(target, dims, mx, my);
    }
    if (hover === book && !focused) {
        target.z = 70;
        target.s *= 1.07;
        target.rz *= 0.45;
        target.open = 0.06;
    }
    if (activeIndex < 0) {
        target.y = dims.height + dims.bookHeight * 1.2;
        target.rz += 90;
        target.o = 0;
    }
    if (focused) {
        applyFocusedTarget(target, book, orbitPt, ctx);
    }
    if (!reduced && elapsed < 0.25 + book.index * 0.07) {
        target.x = dims.width / 2;
        target.y = dims.height / 2;
        target.s = 0.15;
        target.o = 0;
    }
    if (drag?.book === book) {
        target.x = drag.x;
        target.y = drag.y;
        target.z = 110;
        target.s = 1.1;
        target.rz = book.tilt + drag.vx * 2.2;
        target.ry = drag.vx * 3;
        target.rx = -drag.vy * 3;
        book.position.x = target.x;
        book.position.y = target.y;
        book.velocity.x = 0;
        book.velocity.y = 0;
    }

    return target;
};
