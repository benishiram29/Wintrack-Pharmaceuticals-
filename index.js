document.addEventListener('DOMContentLoaded', () => {
    const body = document.body;
    const header = document.getElementById('header') || document.querySelector('header');
    const navMenu = document.getElementById('navMenu');
    const overlay = document.getElementById('overlay');
    const topBtn = document.getElementById('scrollTopBtn');

    // 1. Page Entry Transition
    requestAnimationFrame(() => {
        body.classList.add('page-ready');
    });

    // 2. Same-Origin Page Exit Transition
    document.querySelectorAll('a[href]').forEach((link) => {
        const href = link.getAttribute('href');
        if (
            !href ||
            href.startsWith('#') ||
            href.startsWith('mailto:') ||
            href.startsWith('tel:') ||
            link.target === '_blank' ||
            link.hasAttribute('download')
        ) {
            return;
        }

        link.addEventListener('click', (e) => {
            const url = new URL(link.href, window.location.href);
            const samePageHash =
                url.pathname === window.location.pathname && url.hash;

            if (url.origin !== window.location.origin || samePageHash) return;

            e.preventDefault();
            body.classList.remove('page-ready');
            body.classList.add('page-leaving');
            setTimeout(() => {
                window.location.href = link.href;
            }, 180);
        });
    });

    // BFCache (Back/Forward button) fix
    window.addEventListener('pageshow', () => {
        body.classList.remove('page-leaving');
        body.classList.add('page-ready');
    });

    // 3. Auto Active Link Highlight
    const currentPage = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    document.querySelectorAll('.nav-list a, nav ul li a').forEach((link) => {
        const href = (link.getAttribute('href') || '').split('#')[0].toLowerCase();
        if (href && href === currentPage) {
            link.classList.add('active');
        }
    });


    // 4. Mobile Drawer
    const openDrawerBtn = document.getElementById('openDrawerBtn');
    const closeDrawerBtn = document.getElementById('closeDrawerBtn');
    const contactReach = document.getElementById('contactreach');

    let savedScrollPosition = 0;
    let drawerOpen = false;

    const setDrawer = (open) => {
        if (!navMenu || drawerOpen === open) return;

        if (open) {
            savedScrollPosition = window.scrollY;
            drawerOpen = true;

            body.style.position = 'fixed';
            body.style.top = `-${savedScrollPosition}px`;
            body.style.left = '0';
            body.style.right = '0';
            body.style.width = '100%';

            document.documentElement.style.overflow = 'hidden';

        } else {
            drawerOpen = false;

            body.style.position = '';
            body.style.top = '';
            body.style.left = '';
            body.style.right = '';
            body.style.width = '';

            document.documentElement.style.overflow = '';

            requestAnimationFrame(() => {
    window.scrollTo({
        top: savedScrollPosition,
        left: 0,
        behavior: 'instant'
    });
});
        }

        navMenu.classList.toggle('open', open);

        if (overlay) {
            overlay.classList.toggle('active', open);
            overlay.style.display = '';
        }

        body.classList.toggle('drawer-open', open);

        if (header) {
    header.classList.remove('header-hidden');

    if (!open) {
        header.classList.remove('header-hidden');
    }
}

        if (openDrawerBtn) {
            openDrawerBtn.setAttribute('aria-expanded', String(open));
        }
    };

    if (openDrawerBtn) {
        openDrawerBtn.addEventListener('click', () => {
            setDrawer(!drawerOpen);
        });
    }

    if (closeDrawerBtn) {
        closeDrawerBtn.addEventListener('click', () => {
            setDrawer(false);
        });
    }

    if (overlay) {
        overlay.addEventListener('click', () => {
            setDrawer(false);
        });
    }

    if (contactReach) {
        contactReach.addEventListener('click', () => {
            setDrawer(false);
        });
    }


    // 5. Same-Page Smooth Anchor Scroll + Cross-Page Hash Scroll
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', (e) => {
            const id = anchor.getAttribute('href');
            if (!id || id === '#') return;
            const target = document.querySelector(id);
            if (!target) return;

            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth' });
            setDrawer(false);
        });
    });

    if (window.location.hash) {
        const target = document.querySelector(window.location.hash);
        if (target) {
            setTimeout(() => target.scrollIntoView({ behavior: 'smooth' }), 120);
        }
    }

    // 6. Smart Header + Scroll-to-Top
    let lastScrollY = window.scrollY;
    const handleScroll = () => {
        const currentY = window.scrollY;
        if (header) {
            header.classList.toggle('scrolled', currentY > 20);
            const drawerOpen = drawerOpen || (navMenu && navMenu.classList.contains('open'));
            const lightboxOpen = document.querySelector('.lightbox.open');
            const modalOpen = document.querySelector('.img-modal.open');

            if (drawerOpen || lightboxOpen || modalOpen || currentY <= 120) {
                header.classList.remove('header-hidden');
            } else if (currentY > lastScrollY + 8) {
                header.classList.add('header-hidden');
            } else if (currentY < lastScrollY - 8) {
                header.classList.remove('header-hidden');
            }
        }
        if (topBtn) {
            topBtn.classList.toggle('show', currentY > 360);
        }
        lastScrollY = currentY <= 0 ? 0 : currentY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('touchstart', () => {
        if (header) header.classList.remove('header-hidden');
    }, { passive: true });

    if (topBtn) {
        topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    }

    // 7. Footer Year
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    

    // 9. Scroll Reveal
    const revealEls = document.querySelectorAll('.reveal');
    if (revealEls.length && 'IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) entry.target.classList.add('visible');
            });
        }, { threshold: 0.15 });
        revealEls.forEach((el) => revealObserver.observe(el));
    }

    // 10. Leaflet Map (contact.html)
const mapEl = document.getElementById('map');

if (mapEl && typeof L !== 'undefined') {
    const map = L.map(mapEl, {
        scrollWheelZoom: false
    }).setView([24.9271679, 67.0937462], 16);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    L.marker([24.9271679, 67.0937462])
        .addTo(map)
        .bindPopup('B, 115, Block 3 Gulshan-e-Iqbal, Karachi')
        .openPopup();

    requestAnimationFrame(() => {
        map.invalidateSize(true);

        setTimeout(() => {
            map.invalidateSize(true);
        }, 500);
    });

    window.addEventListener('resize', () => {
        map.invalidateSize(true);
    });
}

   // 11. Products Filter, Search & Modal / Lightbox Fallback (products.html + index.html)
    const productCards = Array.from(document.querySelectorAll('.product-card'));
    const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
    const searchInput = document.getElementById('productSearch');
    const emptyState = document.getElementById('emptyState');
    let activeFilter = 'all';

    function applyFilters() {
        if (!productCards.length) return;
        const q = searchInput ? searchInput.value.trim().toLowerCase() : '';
        let visibleCount = 0;

        productCards.forEach((card) => {
            const cat = (card.dataset.category || 'all').toLowerCase();
            const name = (card.dataset.name || '').toLowerCase();
           const matchCat =
    activeFilter === 'all' ||
    cat === activeFilter ||
    (activeFilter === 'catalog' && cat === 'featured');
            const matchQuery = !q || name.includes(q);
            const show = matchCat && matchQuery;
            card.style.display = show ? '' : 'none';
            if (show) visibleCount++;
        });

        if (emptyState) emptyState.classList.toggle('show', visibleCount === 0);
    }

    filterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            filterBtns.forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            activeFilter = (btn.dataset.filter || 'all').toLowerCase();
            applyFilters();
        });
    });

    if (searchInput) {
        searchInput.addEventListener('input', applyFilters);
    }

    const productModal = document.getElementById('productModal');
    const modalProductImg = document.getElementById('modalProductImg');
    const modalProductCaption = document.getElementById('modalProductCaption');
    const closeProductModalBtn = document.getElementById('closeProductModal');

   

    let currentTitle = 'Product';

    function openProductPreview(imgSrc, title) {
        currentTitle = title || 'Product';

        if (productModal && modalProductImg) {
            modalProductImg.style.display = 'block';
            modalProductImg.src = imgSrc;
            modalProductImg.alt = currentTitle;
            if (modalProductCaption) modalProductCaption.textContent = currentTitle;

            productModal.classList.add('open');
            productModal.setAttribute('aria-hidden', 'false');
            body.style.overflow = 'hidden';
            return;
        }

        if (lightbox && lightboxImg) {
            lightboxImg.style.display = 'block';
            lightboxImg.src = imgSrc;
            lightboxImg.alt = currentTitle;
            if (lightboxCaption) lightboxCaption.textContent = currentTitle;

            lightbox.classList.add('open');
            lightbox.setAttribute('aria-hidden', 'false');
            body.style.overflow = 'hidden';
        }
    }

    function closeProductModal() {
        if (!productModal) return;
        productModal.classList.remove('open');
        productModal.setAttribute('aria-hidden', 'true');
        body.style.overflow = '';
    }

    if (modalProductImg) {
        modalProductImg.onload = () => {
            modalProductImg.style.display = 'block';
        };
        modalProductImg.onerror = () => {
            modalProductImg.style.display = 'none';
            if (modalProductCaption) {
                modalProductCaption.textContent = `${currentTitle} (Image file not found)`;
            }
        };
    }

    document.addEventListener('click', (e) => {
        const card = e.target.closest('.product-card');
        if (card) {
            const img = card.querySelector('img');
            if (!img) return;
            const titleEl = card.querySelector('strong');
            const title =
                card.dataset.name ||
                (titleEl ? titleEl.textContent.trim() : '') ||
                img.alt ||
                'Product';
            const src = img.currentSrc || img.getAttribute('src') || img.src;
            if (src) openProductPreview(src, title);
            return;
        }

        if (productModal && e.target === productModal) {
            closeProductModal();
        }
    });

    if (closeProductModalBtn) {
        closeProductModalBtn.addEventListener('click', closeProductModal);
    }

    // 12. Events Albums & Lightbox (events.html)
    const ALBUMS = {
        inauguration: {
            title: 'Inauguration Ceremony',
            desc: "On June 15, 2019, Wintrack established its presence in Karachi with the inauguration of its new head office. The occasion also marked the launch of several new products, inaugurated by the company's Chief Patron, Mr. Syed Qamaruddin, as the Chief Guest.",
            images: ['inauguration.jpg', 'inauguration2.jpg', 'inauguration4.jpg', 'inauguration5.jpg', 'inauguration6.jpg']
        },
        thailand: {
            title: 'Thailand Annual Conference',
            desc: "The Annual Conference 2018 was held in Thailand, where the company's performance, targets, and growth were discussed with the team. Furthermore, awards were given to top performers, and a celebration was held to boost team morale.",
            images: ['thailand.JPG', 'thailand1.jpg', 'thailand3.jpg', 'thailand4.jpg', 'thailand5.jpg', 'thailand7.jpg', 'thailand8.jpg', 'thailand9.jpg', 'thailand10.jpg', 'thailand11.jpg', 'thailand12.jpg', 'thailand14.jpg']
        },
        malaysia: {
            title: 'Malaysia Conference',
            desc: "The 4th Annual Sales Conference 2020 was held in Malaysia, where the company's sales strategies, achievements, and future goals were discussed with the team. Top performers were recognized with awards, and a celebratory event was organized to inspire and motivate the entire team.",
            images: ['malaysia.jpg', 'malaysia1.jpg', 'malaysia3.jpg', 'malaysia4.jpg', 'malaysia5.jpg', 'malaysia6.jpg', 'malaysia7.jpg', 'malaysia8.jpg', 'malaysia10.jpg', 'malaysia11.jpg', 'malaysia12.jpg', 'malaysia13.jpg', 'malaysia14.jpg', 'malaysia16.jpg', 'malaysia17.jpg', 'malaysia18.jpg', 'malaysia19.jpg']
        },
        asiapacific: {
            title: 'Asia Pacific Conference',
            desc: 'On March 22, the 17th Asia Pacific Conference, a prominent medical conference, was held in Lahore. The event provided a platform for discussing the latest advancements in the pharmaceutical sector and engaging with industry leaders, facilitated independently.',
            images: ['asiapacific.jpg', 'asiapacific2.jpg']
        },
        biennial: {
            title: 'International Peads Conference Karachi',
            desc: 'The 26th Biennial Intern Peads Conference was held in Karachi on October 28, 2022, focusing on the latest advancements and research in pediatric care. The conference brought together leading experts and practitioners to share insights, discuss emerging trends, and enhance collaborative efforts in the field of pediatric medicine.',
            images: ['biennial.jpg', 'biennial2.jpg']
        }
    };

    const albumCards = document.querySelectorAll('.album-card');
    const albumPanel = document.getElementById('albumPanel');
    const albumTitle = document.getElementById('albumTitle');
    const albumDesc = document.getElementById('albumDesc');
    const galleryGrid = document.getElementById('galleryGrid');
    const closeAlbumBtn = document.getElementById('closeAlbumBtn');

    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxCaption = document.getElementById('lightboxCaption');

    let currentAlbumImages = [];
    let currentAlbumTitle = '';
    let slideIndex = 0;

    function renderSlide() {
        if (!lightboxImg || !currentAlbumImages.length) return;
        lightboxImg.src = currentAlbumImages[slideIndex];
        if (lightboxCaption) {
            lightboxCaption.textContent = `${currentAlbumTitle} (${slideIndex + 1} / ${currentAlbumImages.length})`;
        }
    }

    function openLightbox(idx) {
        if (!lightbox) return;
        slideIndex = idx;
        renderSlide();
        lightbox.classList.add('open');
        lightbox.setAttribute('aria-hidden', 'false');
        body.style.overflow = 'hidden';
    }

    function closeLightbox() {
        if (!lightbox) return;
        lightbox.classList.remove('open');
        lightbox.setAttribute('aria-hidden', 'true');
        body.style.overflow = '';
    }

    function changeSlide(step) {
        if (!currentAlbumImages.length) return;
        slideIndex = (slideIndex + step + currentAlbumImages.length) % currentAlbumImages.length;
        renderSlide();
    }

    function openAlbum(key) {
        const album = ALBUMS[key];
        if (!album || !albumPanel || !galleryGrid) return;

        albumCards.forEach((c) => c.classList.toggle('active', c.dataset.album === key));
        currentAlbumTitle = album.title;
        currentAlbumImages = album.images;

        if (albumTitle) albumTitle.textContent = album.title;
        if (albumDesc) albumDesc.textContent = album.desc;
        galleryGrid.innerHTML = '';

        album.images.forEach((src, idx) => {
            const thumb = document.createElement('div');
            thumb.className = 'gallery-thumb';
            thumb.innerHTML = `<img src="${src}" alt="${album.title} - Photo ${idx + 1}">`;
            thumb.addEventListener('click', () => openLightbox(idx));
            galleryGrid.appendChild(thumb);
        });

        albumPanel.hidden = false;
        albumPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    albumCards.forEach((card) => card.addEventListener('click', () => openAlbum(card.dataset.album)));
    if (closeAlbumBtn && albumPanel) {
        closeAlbumBtn.addEventListener('click', () => {
            albumPanel.hidden = true;
            albumCards.forEach((c) => c.classList.remove('active'));
        });
    }

    const closeLightboxBtn = document.getElementById('closeLightboxBtn');
    const prevSlideBtn = document.getElementById('prevSlideBtn');
    const nextSlideBtn = document.getElementById('nextSlideBtn');
    if (closeLightboxBtn) closeLightboxBtn.addEventListener('click', closeLightbox);
    if (prevSlideBtn) prevSlideBtn.addEventListener('click', () => changeSlide(-1));
    if (nextSlideBtn) nextSlideBtn.addEventListener('click', () => changeSlide(1));
    if (lightbox) {
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) closeLightbox();
        });
    }

    // 13. Single Escape Key Handler
    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        if (lightbox && lightbox.classList.contains('open')) return closeLightbox();
        if (productModal && productModal.classList.contains('open')) return closeProductModal();
        setDrawer(false);
    });
});




