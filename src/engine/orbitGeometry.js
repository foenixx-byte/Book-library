const RING_SEGMENTS = 720;

export const computeStageDimensions = (viewportWidth, viewportHeight) => {
    const isMobile = viewportWidth < 760;
    const bookWidth = isMobile
        ? Math.min(0.3 * viewportWidth, 140)
        : Math.min(230, Math.max(130, 0.128 * viewportWidth));
    const bookHeight = bookWidth * 1.327;
    return { width: viewportWidth, height: viewportHeight, bookWidth, bookHeight };
};

export const buildOrbitRing = (viewportWidth, viewportHeight) => {
    const isMobile = viewportWidth < 760;
    const rx = viewportWidth * (isMobile ? 0.5 : 0.42);
    const ry = viewportHeight * (isMobile ? 0.42 : 0.43);
    const points = [];
    let totalLength = 0;

    for (let i = 0; i <= RING_SEGMENTS; i++) {
        const angle = (i / RING_SEGMENTS) * Math.PI * 2;
        const x = Math.sign(Math.cos(angle)) * Math.sqrt(Math.abs(Math.cos(angle))) * rx;
        const y = Math.sign(Math.sin(angle)) * Math.sqrt(Math.abs(Math.sin(angle))) * ry;
        if (i > 0) {
            totalLength += Math.hypot(x - points[i - 1].x, y - points[i - 1].y);
        }
        points.push({ x, y, l: totalLength });
    }

    return { points, totalLength };
};

export const sampleOrbitPoint = (ring, fraction) => {
    const { points, totalLength } = ring;
    const targetDist = (((fraction % 1) + 1) % 1) * totalLength;
    let lo = 0;
    let hi = RING_SEGMENTS;

    while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (points[mid].l < targetDist) {
            lo = mid + 1;
        } else {
            hi = mid;
        }
    }

    const prev = points[Math.max(0, lo - 1)];
    const curr = points[lo];
    const t = (targetDist - prev.l) / (curr.l - prev.l || 1);
    return {
        x: prev.x + (curr.x - prev.x) * t,
        y: prev.y + (curr.y - prev.y) * t
    };
};
