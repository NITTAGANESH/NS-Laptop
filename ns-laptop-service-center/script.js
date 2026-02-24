/* ============================================
   NS LAPTOP SERVICE CENTER — SCRIPT
   All functionality: booking, tracking, carousel,
   FAQ accordion, navbar, animations, toast
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

    // ============================
    // NAVBAR — scroll effect & mobile toggle
    // ============================
    const navbar     = document.getElementById('navbar');
    const navToggle  = document.getElementById('navToggle');
    const navLinks   = document.getElementById('navLinks');
    const navAnchors = navLinks.querySelectorAll('a');

    window.addEventListener('scroll', () => {
        navbar.classList.toggle('scrolled', window.scrollY > 60);
        // Back-to-top button
        document.getElementById('backToTop').classList.toggle('visible', window.scrollY > 500);
    });

    navToggle.addEventListener('click', () => {
        navToggle.classList.toggle('open');
        navLinks.classList.toggle('open');
    });

    // Close mobile menu on link click
    navAnchors.forEach(a => {
        a.addEventListener('click', () => {
            navToggle.classList.remove('open');
            navLinks.classList.remove('open');
        });
    });

    // Active link highlighting
    const sections = document.querySelectorAll('section[id], footer[id]');
    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(sec => {
            const top = sec.offsetTop - 120;
            if (window.scrollY >= top) current = sec.getAttribute('id');
        });
        navAnchors.forEach(a => {
            a.classList.toggle('active', a.getAttribute('href') === `#${current}`);
        });
    });

    // ============================
    // BACK TO TOP
    // ============================
    document.getElementById('backToTop').addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // ============================
    // SCROLL ANIMATIONS — IntersectionObserver
    // ============================
    const animateElements = document.querySelectorAll('.animate-in');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const delay = entry.target.dataset.delay || 0;
                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, delay * 120);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    animateElements.forEach(el => observer.observe(el));

    // ============================
    // BOOKING FORM
    // ============================
    const bookForm     = document.getElementById('bookForm');
    const confirmModal = document.getElementById('confirmModal');
    const generatedId  = document.getElementById('generatedId');
    const copyIdBtn    = document.getElementById('copyIdBtn');
    const closeModal   = document.getElementById('closeModal');

    function generateBookingId() {
        const num = Math.floor(10000 + Math.random() * 90000);
        return `NS-${num}`;
    }

    function getBookings() {
        return JSON.parse(localStorage.getItem('nsBookings') || '[]');
    }

    function saveBooking(booking) {
        const bookings = getBookings();
        bookings.push(booking);
        localStorage.setItem('nsBookings', JSON.stringify(bookings));
    }

    bookForm.addEventListener('submit', (e) => {
        e.preventDefault();

        // Basic validation
        const name     = document.getElementById('custName').value.trim();
        const email    = document.getElementById('custEmail').value.trim();
        const phone    = document.getElementById('custPhone').value.trim();
        const device   = document.getElementById('deviceModel').value.trim();
        const service  = document.getElementById('serviceType').value;
        const priority = document.getElementById('priority').value;
        const issue    = document.getElementById('issueDesc').value.trim();

        if (!name || !email || !phone || !device || !service || !issue) {
            showToast('⚠️ Please fill in all required fields.');
            return;
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showToast('⚠️ Please enter a valid email address.');
            return;
        }

        // Phone validation (at least 10 digits)
        const phoneDigits = phone.replace(/\D/g, '');
        if (phoneDigits.length < 10) {
            showToast('⚠️ Please enter a valid phone number (at least 10 digits).');
            return;
        }

        // Show loader
        const btnText   = document.querySelector('#bookBtn .btn-text');
        const btnLoader = document.querySelector('#bookBtn .btn-loader');
        btnText.style.display   = 'none';
        btnLoader.style.display = 'inline-block';

        // Simulate a small delay for realism
        setTimeout(() => {
            const bookingId = generateBookingId();
            const booking = {
                id: bookingId,
                name,
                email,
                phone,
                device,
                service,
                priority,
                issue,
                status: 'Booked',
                date: new Date().toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                })
            };

            saveBooking(booking);

            // Reset form
            bookForm.reset();
            btnText.style.display   = 'inline';
            btnLoader.style.display = 'none';

            // Show confirmation modal
            generatedId.textContent = bookingId;
            confirmModal.style.display = 'flex';
        }, 800);
    });

    // Copy booking ID
    copyIdBtn.addEventListener('click', () => {
        const id = generatedId.textContent;
        navigator.clipboard.writeText(id).then(() => {
            showToast('✅ Booking ID copied to clipboard!');
        }).catch(() => {
            // Fallback
            const textarea = document.createElement('textarea');
            textarea.value = id;
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            showToast('✅ Booking ID copied!');
        });
    });

    // Close modal
    closeModal.addEventListener('click', () => {
        confirmModal.style.display = 'none';
    });

    confirmModal.addEventListener('click', (e) => {
        if (e.target === confirmModal) confirmModal.style.display = 'none';
    });

    // ============================
    // TRACK SERVICE
    // ============================
    const trackForm   = document.getElementById('trackForm');
    const trackResult = document.getElementById('trackResult');
    const trackError  = document.getElementById('trackError');

    trackForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const inputId = document.getElementById('trackId').value.trim().toUpperCase();

        trackResult.style.display = 'none';
        trackError.style.display  = 'none';

        if (!inputId) {
            showToast('⚠️ Please enter a booking ID.');
            return;
        }

        const bookings = getBookings();
        const booking  = bookings.find(b => b.id === inputId);

        if (!booking) {
            trackError.style.display = 'block';
            return;
        }

        // Populate result
        document.getElementById('resultBookingId').textContent = booking.id;
        document.getElementById('resultName').textContent      = booking.name;
        document.getElementById('resultDevice').textContent    = booking.device;
        document.getElementById('resultService').textContent   = booking.service;
        document.getElementById('resultIssue').textContent     = booking.issue;
        document.getElementById('resultPriority').textContent  = booking.priority;
        document.getElementById('resultDate').textContent      = booking.date;

        const statusBadge = document.getElementById('resultStatus');
        statusBadge.textContent = booking.status;
        statusBadge.className   = 'track-status-badge status-booked';

        // Reset progress steps
        document.querySelectorAll('.progress-step').forEach(step => {
            step.classList.remove('completed');
        });
        // Mark first step as completed (Booked)
        document.querySelector('.progress-step[data-step="booked"]').classList.add('completed');

        trackResult.style.display = 'block';
    });

    // ============================
    // TESTIMONIAL CAROUSEL
    // ============================
    const track     = document.getElementById('testimonialTrack');
    const cards     = track.querySelectorAll('.testimonial-card');
    const dotsContainer = document.getElementById('carouselDots');
    const prevBtn   = document.getElementById('carouselPrev');
    const nextBtn   = document.getElementById('carouselNext');
    let currentSlide = 0;
    let autoPlayInterval;

    // Create dots
    cards.forEach((_, i) => {
        const dot = document.createElement('div');
        dot.classList.add('dot');
        if (i === 0) dot.classList.add('active');
        dot.addEventListener('click', () => goToSlide(i));
        dotsContainer.appendChild(dot);
    });

    function goToSlide(index) {
        currentSlide = index;
        track.style.transform = `translateX(-${index * 100}%)`;
        dotsContainer.querySelectorAll('.dot').forEach((d, i) => {
            d.classList.toggle('active', i === index);
        });
    }

    function nextSlide() {
        goToSlide((currentSlide + 1) % cards.length);
    }

    function prevSlide() {
        goToSlide((currentSlide - 1 + cards.length) % cards.length);
    }

    nextBtn.addEventListener('click', () => { nextSlide(); resetAutoPlay(); });
    prevBtn.addEventListener('click', () => { prevSlide(); resetAutoPlay(); });

    function startAutoPlay() {
        autoPlayInterval = setInterval(nextSlide, 5000);
    }

    function resetAutoPlay() {
        clearInterval(autoPlayInterval);
        startAutoPlay();
    }

    startAutoPlay();

    // ============================
    // FAQ ACCORDION
    // ============================
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
        const questionBtn = item.querySelector('.faq-question');
        questionBtn.addEventListener('click', () => {
            const isOpen = item.classList.contains('open');

            // Close all others
            faqItems.forEach(i => i.classList.remove('open'));

            if (!isOpen) {
                item.classList.add('open');
            }
        });
    });

    // ============================
    // TOAST NOTIFICATION
    // ============================
    const toastEl = document.getElementById('toast');
    let toastTimeout;

    function showToast(message) {
        clearTimeout(toastTimeout);
        toastEl.textContent = message;
        toastEl.classList.add('show');
        toastTimeout = setTimeout(() => {
            toastEl.classList.remove('show');
        }, 3000);
    }

    // Make showToast available globally for debugging
    window.showToast = showToast;

});
