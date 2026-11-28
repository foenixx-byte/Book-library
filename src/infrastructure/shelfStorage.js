const STORAGE_KEY = 'folio-shelf';

export const loadSavedBookIndices = (catalogueSize) => {
    const saved = new Set();
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const parsed = JSON.parse(raw || '[]');
        if (!Array.isArray(parsed)) {
            return saved;
        }
        parsed.forEach((idx) => {
            if (Number.isInteger(idx) && idx >= 0 && idx < catalogueSize) {
                saved.add(idx);
            }
        });
    } catch {
        return saved;
    }
    return saved;
};

export const persistSavedBookIndices = (savedSet) => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify([...savedSet]));
        return true;
    } catch {
        return false;
    }
};
