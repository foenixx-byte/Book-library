export const presentToast = (toastEl, message, durationMs = 2300) => {
    toastEl.textContent = message;
    toastEl.hidden = false;
    return performance.now() + durationMs;
};

export const syncToastVisibility = (toastEl, now, toastUntil) => {
    if (now > toastUntil) {
        toastEl.hidden = true;
    }
};

export const syncHoverTooltip = (tipEl, hoverBook, isHidden, mx, my, dims) => {
    tipEl.hidden = isHidden || !hoverBook;
    if (!hoverBook || isHidden) {
        return;
    }
    tipEl.textContent = `${hoverBook.title} · ${hoverBook.author}`;
    tipEl.style.left = `${Math.min(dims.width - 240, mx * dims.width + 15)}px`;
    tipEl.style.top = `${Math.min(dims.height - 50, my * dims.height + 22)}px`;
};
