// script.js
// GitHub Copilot
// Usage: initHoverResize(containerSelector, { childSelector, expandedScale, minScale, step, transition })
(function () {
    function initHoverResize(containerSelector, options = {}) {
        const cfg = Object.assign(
            {
                childSelector: null, // if null, use container's direct children
                expandedScale: 1.15,
                minScale: 0.7,
                step: 0.12, // scale decrease per distance (if provided takes precedence over auto step)
                autoStep: true, // compute step from expandedScale/minScale and longest distance if true
                transition: 'all 1s ease-in-out',
            },
            options
        );

        const container = document.querySelector(containerSelector);
        if (!container) return console.warn('initHoverResize: container not found', containerSelector);

        const children = Array.from(
            cfg.childSelector ? container.querySelectorAll(cfg.childSelector) : container.children
        );
        if (!children.length) return;

        // Apply base styles for smooth transitions
        children.forEach((el) => {
            el.style.transition = el.style.transition
                ? `${el.style.transition}, transform ${cfg.transition}`
                : `transform ${cfg.transition}`;
            el.style.transformOrigin = 'center';
            el.style.willChange = 'transform';
        });

        const maxDistance = children.length - 1;
        const autoComputedStep = cfg.autoStep
            ? (cfg.expandedScale - cfg.minScale) / (maxDistance || 1)
            : cfg.step;

        function applyScales(centerIndex) {
            // Instead of scaling, toggle an `active` class so CSS controls flex sizing.
            children.forEach((el, i) => {
                const isCenter = i === centerIndex;
                el.classList.toggle('active', isCenter);
                // clear transforms in case previous code left them
                el.style.transform = '';
                el.style.zIndex = isCenter ? 10 : '';
                // slightly dim non-center items
                el.style.opacity = isCenter ? '1' : '0.9';
            });
        }

        function resetScales() {
            children.forEach((el) => {
                el.style.transform = '';
                el.style.zIndex = '';
                el.style.opacity = '';
            });
        }

        // Attach listeners
        const onEnter = (index) => () => applyScales(index);
        const onLeaveContainer = () => resetScales();

        children.forEach((el, i) => {
            el.addEventListener('mouseenter', onEnter(i));
            el.addEventListener('focus', onEnter(i)); // keyboard accessibility
        });
        container.addEventListener('mouseleave', onLeaveContainer);
        container.addEventListener('blur', onLeaveContainer, true);

        // Return a cleanup object with control API
        function destroy() {
            children.forEach((el, i) => {
                el.removeEventListener('mouseenter', onEnter(i));
                el.removeEventListener('focus', onEnter(i));
            });
            container.removeEventListener('mouseleave', onLeaveContainer);
            container.removeEventListener('blur', onLeaveContainer, true);
            resetScales();
        }

        // Expose a small API so external code can set the centered item
        function setCenter(index) {
            const idx = Math.max(0, Math.min(children.length - 1, index | 0));
            applyScales(idx);
        }

        return { destroy, setCenter };
    }

    // Expose to window for easy usage
    window.initHoverResize = initHoverResize;

    // Small initializer that creates autoplay and simple controls
    document.addEventListener('DOMContentLoaded', function () {
        var container = document.querySelector('.container');
        if (!container) return;
        var api = window.initHoverResize('.container', { expandedScale: 1.18, minScale: 0.72 });
        var items = Array.from(container.children);
        if (!items.length) return;

        var current = 0;
        var autoplay = null;

        function startAutoplay() {
            stopAutoplay();
            autoplay = setInterval(function () {
                current = (current + 1) % items.length;
                if (api && typeof api.setCenter === 'function') api.setCenter(current);
            }, 3000);
        }

        // function stopAutoplay() {
        //     if (autoplay) {
        //         clearInterval(autoplay);
        //         autoplay = null;
        //     }
        // }

        // // Pause autoplay on hover/focus
        // container.addEventListener('mouseenter', stopAutoplay);
        // container.addEventListener('mouseleave', startAutoplay);

        // Click/focus to center
        // items.forEach(function (el, i) {
        //     el.addEventListener('click', function () {
        //         current = i;
        //         if (api && typeof api.setCenter === 'function') api.setCenter(i);
        //     });
        //     el.addEventListener('focus', function () {
        //         current = i;
        //         if (api && typeof api.setCenter === 'function') api.setCenter(i);
        //     });
        // });

        // Keyboard navigation
        // container.addEventListener('keydown', function (e) {
        //     if (e.key === 'ArrowRight') {
        //         current = (current + 1) % items.length;
        //         api.setCenter(current);
        //         e.preventDefault();
        //     } else if (e.key === 'ArrowLeft') {
        //         current = (current - 1 + items.length) % items.length;
        //         api.setCenter(current);
        //         e.preventDefault();
        //     }
        // });

        // Start autoplay initially
    });
})();