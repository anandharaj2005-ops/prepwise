const { animate, scroll, inView, stagger, spring } = Motion;

document.addEventListener('DOMContentLoaded', () => {


    // --- Dropdown Logic ---
    const dropdowns = document.querySelectorAll('.dropdown');

    dropdowns.forEach(dropdown => {
        const btn = dropdown.querySelector('.dropdown-btn');
        if (btn) {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                // Close other dropdowns
                dropdowns.forEach(d => {
                    if (d !== dropdown) d.classList.remove('active');
                });
                dropdown.classList.toggle('active');
            });
        }
    });

    // Close dropdowns when clicking outside
    document.addEventListener('click', () => {
        dropdowns.forEach(dropdown => dropdown.classList.remove('active'));
    });

    // --- Mobile Navigation Toggle ---
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navLinks.classList.toggle('active');
            document.body.classList.toggle('menu-open'); // Optional: prevent scrolling
        });

        // Close menu when a link is clicked
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navLinks.classList.remove('active');
                document.body.classList.remove('menu-open');
            });
        });
    }

    // --- Motion Animation System ---
    
    // 1. Neo-brutalist "Pop" Buttons
    function initMagneticButtons() {
        const primaryBtns = document.querySelectorAll('.btn:not(.no-hover)');
        
        primaryBtns.forEach(btn => {
            btn.addEventListener('mouseenter', () => {
                animate(btn, {
                    scale: 1.05
                }, { type: "spring", stiffness: 400, damping: 20 });
            });
            
            btn.addEventListener('mouseleave', () => {
                animate(btn, { scale: 1 }, { type: "spring", stiffness: 400, damping: 20 });
            });
        });
    }




    // Initialize all motion features
    initMagneticButtons();
    





    // --- Hero Text Scroll Fade Effect ---
    const heroTextOverlay = document.querySelector('.hero-text-overlay');
    if (heroTextOverlay) {
        window.addEventListener('scroll', () => {
            const scrollY = window.scrollY;
            const fadeDistance = 450; // Slower fade (was 300)

            // Calculate opacity: 1 at top, 0 at fadeDistance
            let progress = scrollY / fadeDistance;
            progress = Math.min(1, Math.max(0, progress));

            const opacity = 1 - progress;
            const blur = progress * 10; // Blur up to 10px

            heroTextOverlay.style.opacity = opacity;
            // No blur for neo-brutalist, keep it crisp
            // heroTextOverlay.style.filter = `blur(${blur}px)`;

            // Optimization: Hide completely if invisible to avoid paint
            heroTextOverlay.style.visibility = opacity <= 0 ? 'hidden' : 'visible';
        });
    }

    // --- Carousel Active Detection ---
    const carouselTrack = document.querySelector('.carousel-track');
    const cards = document.querySelectorAll('.card');

    if (carouselTrack && cards.length > 0) {
        const carouselObserverOptions = {
            root: carouselTrack,
            threshold: 0.5, // Trigger when 50% visible, essentially center
            rootMargin: "0px -40% 0px -40%" // Narrow the detection area to the center
        };

        const carouselObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    // Remove active from all others
                    cards.forEach(c => c.classList.remove('active'));
                    // Add active to current
                    entry.target.classList.add('active');
                }
            });
        }, carouselObserverOptions);

        cards.forEach(card => carouselObserver.observe(card));

        // Optional: Auto-center first card on load if not already
        // cards[0].scrollIntoView({ behavior: 'smooth', inline: 'center' });

        // --- Auto Scroll Logic ---
        let isPaused = false;

        // Pause on hover/touch
        carouselTrack.addEventListener('mouseenter', () => isPaused = true);
        carouselTrack.addEventListener('mouseleave', () => isPaused = false);
        carouselTrack.addEventListener('touchstart', () => isPaused = true);
        carouselTrack.addEventListener('touchend', () => isPaused = false);

        setInterval(() => {
            if (!isPaused) {
                const cardWidth = cards[0].offsetWidth;
                // Get gap from CSS, fallback to 32px
                const gapStyle = window.getComputedStyle(carouselTrack).gap;
                const gap = gapStyle ? parseInt(gapStyle) : 32;
                const scrollAmount = cardWidth + gap;

                // Get scroll position and check boundaries
                const currentScroll = Math.ceil(carouselTrack.scrollLeft);
                const maxScroll = carouselTrack.scrollWidth - carouselTrack.offsetWidth;

                // Check if last card is active (reached end)
                const lastCard = cards[cards.length - 1];
                if (lastCard.classList.contains('active')) {
                    // Reset to start
                    carouselTrack.scrollTo({ left: 0, behavior: 'smooth' });
                } else {
                    // Scroll to next
                    carouselTrack.scrollBy({ left: scrollAmount, behavior: 'smooth' });
                }
            }
        }, 3000); // Scroll every 3 seconds
    }

    // Removal of Cursor Particle System


    // --- Notifications System ---
    const notifBell = document.getElementById('notifBell');
    const notifDropdown = document.getElementById('notifDropdown');
    const notifList = document.getElementById('notifList');
    const notifBadge = document.getElementById('notifBadge');
    const markAllReadBtn = document.getElementById('markAllRead');

    if (notifBell) {
        notifBell.addEventListener('click', (e) => {
            e.stopPropagation();
            notifDropdown.classList.toggle('show');
            const isExpanded = notifDropdown.classList.contains('show');
            notifBell.setAttribute('aria-expanded', isExpanded);
        });

        // Close when clicking outside
        document.addEventListener('click', (e) => {
            if (!notifDropdown.contains(e.target) && e.target !== notifBell) {
                notifDropdown.classList.remove('show');
                notifBell.setAttribute('aria-expanded', 'false');
            }
        });

        async function updateNotifications() {
            try {
                const response = await fetch('/api/notifications');
                const data = await response.json();

                if (data.length > 0) {
                    notifList.innerHTML = '';
                    let unreadCount = 0;

                    data.forEach(notif => {
                        if (!notif.is_read) unreadCount++;

                        const item = document.createElement('a');
                        item.href = notif.link || '#';
                        item.className = `notif-item ${notif.is_read ? '' : 'unread'}`;
                        item.innerHTML = `
                            <p>${notif.message}</p>
                            <span class="notif-time">${new Date(notif.timestamp).toLocaleString()}</span>
                        `;

                        item.addEventListener('click', async (e) => {
                            if (!notif.is_read) {
                                await fetch(`/api/notifications/read/${notif.id}`, { method: 'POST' });
                            }
                        });

                        notifList.appendChild(item);
                    });

                    if (unreadCount > 0) {
                        notifBadge.textContent = unreadCount;
                        notifBadge.style.display = 'block';
                    } else {
                        notifBadge.style.display = 'none';
                    }
                } else {
                    notifList.innerHTML = '<div class="notif-empty">No new notifications</div>';
                    notifBadge.style.display = 'none';
                }
            } catch (err) {
                console.error('Error fetching notifications:', err);
            }
        }

        // Initial fetch and poll every 60 seconds
        updateNotifications();
        setInterval(updateNotifications, 60000);

        if (markAllReadBtn) {
            markAllReadBtn.addEventListener('click', async () => {
                const unreadItems = document.querySelectorAll('.notif-item.unread');
                for (const item of unreadItems) {
                    // This is a bit inefficient, but simple for now
                    // Ideally, backend supports mark-all-read
                    item.click();
                }
                setTimeout(updateNotifications, 500);
            });
        }
    }

    // --- Accessibility Suite ---
    const accessToggle = document.getElementById('accessibilityToggle');
    if (accessToggle) {
        // Load preference
        if (localStorage.getItem('highContrast') === 'enabled') {
            document.body.classList.add('high-contrast');
        }

        accessToggle.addEventListener('click', () => {
            const isEnabled = document.body.classList.toggle('high-contrast');
            localStorage.setItem('highContrast', isEnabled ? 'enabled' : 'disabled');
            
            // Announce to screen readers
            const status = isEnabled ? 'High Contrast Mode Enabled' : 'High Contrast Mode Disabled';
            const liveRegion = document.getElementById('aria-live-status') || createLiveRegion();
            liveRegion.textContent = status;
        });
    }

    function createLiveRegion() {
        const region = document.createElement('div');
        region.id = 'aria-live-status';
        region.setAttribute('aria-live', 'polite');
        region.setAttribute('aria-atomic', 'true');
        region.style.position = 'absolute';
        region.style.width = '1px';
        region.style.height = '1px';
        region.style.padding = '0';
        region.style.margin = '-1px';
        region.style.overflow = 'hidden';
        region.style.clip = 'rect(0,0,0,0)';
        region.style.whiteSpace = 'nowrap';
        region.style.border = '0';
        document.body.appendChild(region);
        return region;
    }

    // Skip to main content keyboard support
    const skipBtn = document.createElement('a');
    skipBtn.href = '#main-content';
    skipBtn.textContent = 'Skip to main content';
    skipBtn.className = 'skip-link';
    document.body.insertBefore(skipBtn, document.body.firstChild);
    
    // Add ID to container for skip link
    const mainContainer = document.querySelector('.container');
    if (mainContainer) mainContainer.id = 'main-content';

    // --- Live Community Stats ---
    const statElements = {
        seekers: document.getElementById('stat-seekers'),
        hired: document.getElementById('stat-hired'),
        interviews: document.getElementById('stat-interviews')
    };

    function animateNumber(el, target) {
        if (!el) return;
        const current = parseInt(el.textContent) || 0;
        const duration = 2000; // 2 seconds
        const start = performance.now();

        function update(timestamp) {
            const progress = Math.min((timestamp - start) / duration, 1);
            const value = Math.floor(progress * (target - current) + current);
            el.textContent = value.toLocaleString() + (el.id === 'stat-hired' ? '' : '+');
            if (progress < 1) {
                requestAnimationFrame(update);
            } else {
                el.textContent = target.toLocaleString() + (el.id === 'stat-hired' ? '' : '+');
            }
        }
        requestAnimationFrame(update);
    }

    async function fetchLiveStats() {
        try {
            const response = await fetch('/api/stats');
            const data = await response.json();
            if (data.error) throw new Error(data.error);

            for (const key in statElements) {
                if (statElements[key] && data[key] !== undefined) {
                    const target = parseInt(data[key]);
                    const current = parseInt(statElements[key].getAttribute('data-target')) || 0;
                    
                    if (target !== current || statElements[key].textContent === '0') {
                        animateNumber(statElements[key], target);
                        statElements[key].setAttribute('data-target', target);
                    }
                }
            }
        } catch (err) {
            console.error('Error fetching live stats:', err);
        }
    }

    // Initialize stats if on landing page
    if (statElements.seekers) {
        fetchLiveStats();
        // Poll every 30 seconds
        setInterval(fetchLiveStats, 30000);
    }

    // --- Aesthetic Scroll Animations ---
    const revealElements = document.querySelectorAll('.reveal-on-scroll');
    
    if (typeof inView === 'undefined') {
        console.warn('Motion library (inView) not detected. Revealing elements immediately.');
        revealElements.forEach(el => el.classList.add('active'));
    } else {
        revealElements.forEach(el => {
            inView(el, (info) => {
                // Always activate the element itself
                el.classList.add('active');

                // Handle Staggering if data-stagger is set
                if (el.hasAttribute('data-stagger')) {
                    const children = el.querySelectorAll('.stagger-item');
                    children.forEach((child, i) => {
                        setTimeout(() => {
                            child.classList.add('active');
                        }, i * 150); // Premium 150ms stagger
                    });
                }
                
                // Return a cleanup function so it only triggers once
                return () => {}; 
            }, { amount: 0.1 }); // Trigger when 10% is visible
        });
    }
}); // End of DOMContentLoaded
