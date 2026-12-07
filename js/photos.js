/* =========================================================
   Photography series — the only file you need to edit to update
   your galleries (gallery.html reads everything from here).

   ✏️ HOW TO ADD PHOTOS
   1. Export each photo around 1800px on the long edge (JPG).
   2. Name them 01.jpg … 10.jpg and drop them in the series folder,
      e.g. images/photography/barcelona/
   3. Replace each [placeholder] caption below with your own words.
      `alt` describes the photo for screen readers; if you leave it
      out, the caption is used instead.

   Until a photo exists, the gallery shows a dashed placeholder
   telling you which file it is waiting for.
   ========================================================= */
window.PHOTO_SERIES = [
    {
        id: 'barcelona',
        title: 'Barcelona Through My Lens',
        date: 'Spring 2026',
        place: 'Barcelona, Spain',
        intro: 'A photo series from the photography class I took while studying abroad in Barcelona, capturing my own view of everyday life in the city.',
        folder: 'images/photography/barcelona/',
        photos: [
            { file: '01.jpg', caption: 'Balcony garden', alt: 'A wrought-iron balcony in Barcelona overflowing with potted plants, vines, and roses.' },
            { file: '02.jpg', caption: 'Palm Sunday', alt: 'Black-and-white photo of palm frond shadows stretching across textured asphalt.' },
            { file: '03.jpg', caption: 'Laundry day', alt: 'A stone balcony with a pink shirt and laundry drying behind the railing, next to potted plants.' },
            { file: '04.jpg', caption: 'Where the light ends', alt: 'Black-and-white photo of a soft beam of light on a dark wall, cut by the curved black shadow of a lamp.' },
            { file: '05.jpg', caption: 'Blooming Balcony', alt: 'A balcony with tall tropical plants against a terracotta wall, beside an old street lamp and house number 8.' },
            { file: '06.jpg', caption: 'Cats on the ledge', alt: 'Black-and-white photo of cat silhouettes on a sunlit ledge, crossed by diagonal shadows above a bookshop.' },
            { file: '07.jpg', caption: 'Hanging gardens', alt: 'A long wrought-iron balcony on a terracotta facade, with shuttered windows and a curtain of trailing vines hanging below.' },
            { file: '08.jpg', caption: 'Light meets stone', alt: 'Black-and-white photo of a rough stone wall split diagonally into shade and sunlight.' },
            { file: '09.jpg', caption: 'Columns and glass', alt: 'An enclosed balcony with cream columns, a balustrade, and wood-framed windows, flanked by shuttered balconies.' },
            { file: '10.jpg', caption: 'Metro', alt: 'Black-and-white photo of diagonal bands of shadow and sunlight falling across tiled steps.' },
        ],
    },
    {
        // ✏️ EDIT: rename this series (also update its card in index.html)
        id: 'series-two',
        title: '[Second Series Title]',
        date: '[Date]',
        place: '[Location]',
        intro: '[One or two sentences on what this series is about and where you took it.]',
        folder: 'images/photography/series-two/',
        photos: [
            { file: '01.jpg', caption: '[Caption for photo 1]' },
            { file: '02.jpg', caption: '[Caption for photo 2]' },
            { file: '03.jpg', caption: '[Caption for photo 3]' },
            { file: '04.jpg', caption: '[Caption for photo 4]' },
            { file: '05.jpg', caption: '[Caption for photo 5]' },
            { file: '06.jpg', caption: '[Caption for photo 6]' },
            { file: '07.jpg', caption: '[Caption for photo 7]' },
            { file: '08.jpg', caption: '[Caption for photo 8]' },
            { file: '09.jpg', caption: '[Caption for photo 9]' },
            { file: '10.jpg', caption: '[Caption for photo 10]' },
        ],
    },
];

/* ---------- Render gallery.html (runs before main.js) ---------- */
(() => {
    const grid = document.querySelector('[data-gallery]');
    const all = window.PHOTO_SERIES;
    if (!grid || !all?.length) return;

    const params = new URLSearchParams(window.location.search);
    const index = Math.max(0, all.findIndex((s) => s.id === params.get('series')));
    const series = all[index];
    const pad = (n) => String(n).padStart(2, '0');
    const isPlaceholder = (text) => /^\[.*\]$/.test(String(text || '').trim());

    // Plain text with an optional .todo highlight for unfilled [placeholders]
    const setText = (el, text) => {
        if (!el) return;
        el.textContent = text;
        el.classList.toggle('todo', isPlaceholder(text));
    };

    document.title = `${isPlaceholder(series.title) ? 'Photography' : series.title} — Cayman Archer`;
    setText(document.querySelector('[data-series-eyebrow]'), `Series ${pad(index + 1)} · ${series.photos.length} photos`);
    setText(document.querySelector('[data-series-intro]'), series.intro);
    setText(document.querySelector('[data-series-date]'), series.date);
    setText(document.querySelector('[data-series-place]'), series.place);

    // Title: last word in italic accent, matching the rest of the site
    const titleEl = document.querySelector('[data-series-title]');
    if (titleEl) {
        titleEl.textContent = '';
        if (isPlaceholder(series.title)) {
            setText(titleEl, series.title);
        } else {
            const words = series.title.split(' ');
            const last = words.pop();
            titleEl.append(document.createTextNode(words.length ? words.join(' ') + ' ' : ''));
            const em = document.createElement('em');
            em.textContent = last;
            titleEl.append(em);
        }
    }

    series.photos.forEach((photo, i) => {
        const src = series.folder + photo.file;
        const num = pad(i + 1);

        const fig = document.createElement('figure');
        fig.className = 'series-photo';
        fig.setAttribute('data-reveal', '');

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.dataset.lightbox = src;
        btn.dataset.caption = `${num} — ${photo.caption}`;
        btn.setAttribute('aria-label', `Enlarge photo ${num}`);

        const img = document.createElement('img');
        img.loading = i < 2 ? 'eager' : 'lazy';
        img.alt = photo.alt || (isPlaceholder(photo.caption) ? '' : photo.caption);
        // Attach before src so a missing file is always caught
        img.addEventListener('error', () => {
            fig.classList.add('is-missing');
            btn.disabled = true;
            btn.setAttribute('aria-label', `Photo ${num} not added yet`);
        });
        img.src = src;

        const hint = document.createElement('span');
        hint.className = 'missing-hint mono';
        hint.textContent = `Add ${src}`;

        btn.append(img, hint);

        const cap = document.createElement('figcaption');
        const n = document.createElement('span');
        n.className = 'mono';
        n.textContent = num;
        const text = document.createElement('span');
        setText(text, photo.caption);
        cap.append(n, text);

        fig.append(btn, cap);
        grid.append(fig);
    });

    // Link to the next series
    const next = all[(index + 1) % all.length];
    const nextLink = document.querySelector('[data-series-next]');
    if (nextLink && next !== series) {
        nextLink.href = `gallery.html?series=${encodeURIComponent(next.id)}`;
        setText(nextLink.querySelector('[data-series-next-title]'), next.title);
    } else if (nextLink) {
        nextLink.hidden = true;
    }
})();
