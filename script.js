/* ==========================================================================
   ROMANTIC CELEBRATION APP - 6 MONTHS ANNIVERSARY
   ========================================================================== */

// Global Application State
let musicPlaying = false;
let audio = null;
let typedLetterActive = false;
let surpriseTriggered = false;
let fireflies = [];
let modalHearts = [];

document.addEventListener('DOMContentLoaded', () => {
    // Configuration
    const anniversaryDate = new Date('2026-02-13T00:00:00'); // Dynamic Counter Start Date
    const musicUrl = 'song.mp3';

    // Initialize Page Loading Screen
    initLoader();

    // Initialize Custom Cursors & Particle Effects
    initCursorTrail();
    initEffectsCanvas();

    // Initialize Smooth Scrolling (Lenis) & GSAP Animations
    initScrollAndGsap();

    // Initialize Three.js Starfield
    initThreeStarfield();

    // Initialize Music Player Controls
    initMusicPlayer(musicUrl);

    // Initialize Interactive Diary Drawer
    initDiaryDrawer();

    // Initialize Live Timer Counter
    initLoveCounter(anniversaryDate);

    // Initialize Gallery Lightbox
    initGalleryLightbox();

    // Initialize 3D Envelope and Handwritten Letter
    initLoveLetter();

    // Initialize Surprise Section
    initSurpriseSection();

    // Initialize Floating Love Notes
    initFloatingNotes();

    // Initialize Keyboard Easter Egg
    initEasterEgg();
});

/* ==========================================================================
   1. LOADING SCREEN SYSTEM
   ========================================================================== */
function initLoader() {
    let progress = 0;
    const progressEl = document.getElementById('loaderProgress');
    const percentEl = document.getElementById('loaderPercentage');
    const loaderContainer = document.getElementById('loader');

    const interval = setInterval(() => {
        // Fast progress increment that slows down near the end
        const increment = Math.max(1, Math.floor((100 - progress) * 0.15) + Math.floor(Math.random() * 5));
        progress += increment;

        if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
            
            // Wait slightly at 100% for smooth visual transition
            setTimeout(() => {
                loaderContainer.style.opacity = '0';
                loaderContainer.style.pointerEvents = 'none';
                
                // Trigger entry animations for Hero
                triggerHeroAnimations();
            }, 600);
        }

        progressEl.style.width = `${progress}%`;
        percentEl.innerText = `${progress}%`;
    }, 45);
}

function triggerHeroAnimations() {
    gsap.timeline()
        .from('.hero-card-container', {
            opacity: 0,
            y: 40,
            duration: 1.5,
            ease: 'power3.out'
        })
        .from('.hero-subtitle', {
            opacity: 0,
            scale: 0.9,
            duration: 1,
            ease: 'back.out(1.5)'
        }, '-=1.0')
        .from('.hero-title', {
            opacity: 0,
            y: 20,
            duration: 1,
            ease: 'power2.out'
        }, '-=0.8')
        .from('.hero-paragraph', {
            opacity: 0,
            y: 20,
            duration: 1,
            ease: 'power2.out'
        }, '-=0.7')
        .from('#beginBtn', {
            opacity: 0,
            y: 15,
            duration: 1,
            ease: 'back.out(1.7)'
        }, '-=0.5')
        .from('.scroll-down-indicator', {
            opacity: 0,
            duration: 0.8
        }, '-=0.3');
}

/* ==========================================================================
   2. THREE.JS STARFIELD BACKGROUND
   ========================================================================== */
let threeScene, threeCamera, threeRenderer, starPoints;

function initThreeStarfield() {
    const container = document.getElementById('bg-webgl-container');
    if (!container) return;

    // Create scene, camera, renderer
    threeScene = new THREE.Scene();
    threeCamera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 1, 1000);
    threeCamera.position.z = 5;

    threeRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    threeRenderer.setSize(window.innerWidth, window.innerHeight);
    threeRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(threeRenderer.domElement);

    // Build star coordinates
    const starsCount = 2500;
    const starGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(starsCount * 3);
    const colors = new Float32Array(starsCount * 3);

    const starPalette = [
        new THREE.Color(0xffffff), // Creamy white
        new THREE.Color(0xffb6c1), // Soft pink
        new THREE.Color(0xd8b4fe), // Lavender glow
        new THREE.Color(0xffd700)  // Gold sparkle
    ];

    for (let i = 0; i < starsCount * 3; i += 3) {
        // Distribute in a spherical container
        const radius = 600;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos((Math.random() * 2) - 1);

        positions[i] = radius * Math.sin(phi) * Math.cos(theta);
        positions[i+1] = radius * Math.sin(phi) * Math.sin(theta);
        positions[i+2] = radius * Math.cos(phi);

        // Assign beautiful color tones
        const col = starPalette[Math.floor(Math.random() * starPalette.length)];
        colors[i] = col.r;
        colors[i+1] = col.g;
        colors[i+2] = col.b;
    }

    starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    starGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Custom programmatical circular star texture
    const starCanvas = document.createElement('canvas');
    starCanvas.width = 16;
    starCanvas.height = 16;
    const ctx = starCanvas.getContext('2d');
    const grad = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.3, 'rgba(255, 255, 255, 0.8)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 16, 16);

    const starTexture = new THREE.CanvasTexture(starCanvas);

    const starMaterial = new THREE.PointsMaterial({
        size: 2.2,
        map: starTexture,
        transparent: true,
        vertexColors: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });

    starPoints = new THREE.Points(starGeometry, starMaterial);
    threeScene.add(starPoints);

    // Animation Loop
    function animate() {
        requestAnimationFrame(animate);
        
        // Slow rotation to give celestial space feel
        starPoints.rotation.y += 0.0004;
        starPoints.rotation.x += 0.00015;
        
        threeRenderer.render(threeScene, threeCamera);
    }
    animate();

    // Window Resize handler
    window.addEventListener('resize', () => {
        threeCamera.aspect = window.innerWidth / window.innerHeight;
        threeCamera.updateProjectionMatrix();
        threeRenderer.setSize(window.innerWidth, window.innerHeight);
    });

    // Mouse Parallax effect
    document.addEventListener('mousemove', (e) => {
        const mouseX = (e.clientX - window.innerWidth / 2) * 0.0005;
        const mouseY = (e.clientY - window.innerHeight / 2) * 0.0005;
        gsap.to(starPoints.rotation, {
            y: mouseX,
            x: mouseY,
            duration: 2.5,
            ease: 'power2.out'
        });
    });
}

/* ==========================================================================
   3. CURSOR HEART TRAILS
   ========================================================================== */
function initCursorTrail() {
    const canvas = document.getElementById('cursorTrailCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    let trails = [];
    const maxTrails = 45;

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    // Track mouse coordinate
    let mouse = { x: -100, y: -100, active: false };

    document.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        mouse.active = true;
        
        // Spawn particle occasionally
        if (Math.random() < 0.35) {
            spawnHeartParticle(mouse.x, mouse.y);
        }
    });

    document.addEventListener('mouseleave', () => {
        mouse.active = false;
    });

    function spawnHeartParticle(x, y) {
        trails.push({
            x: x,
            y: y,
            size: Math.random() * 8 + 4,
            speedX: (Math.random() - 0.5) * 1.5,
            speedY: -Math.random() * 1.2 - 0.6,
            alpha: 1.0,
            decay: Math.random() * 0.015 + 0.01,
            angle: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 0.05,
            color: `rgba(255, ${Math.floor(Math.random() * 80) + 110}, ${Math.floor(Math.random() * 60) + 160}, `
        });
    }

    // Custom Path Drawer for Heart in Canvas
    function drawHeart(c, x, y, size) {
        c.beginPath();
        c.moveTo(x, y + size / 4);
        c.quadraticCurveTo(x, y, x + size / 2, y);
        c.quadraticCurveTo(x + size, y, x + size, y + size / 3);
        c.quadraticCurveTo(x + size, y + (size * 2) / 3, x + size / 2, y + size);
        c.quadraticCurveTo(x, y + (size * 2) / 3, x, y + size / 3);
        c.quadraticCurveTo(x, y, x, y + size / 4);
        c.closePath();
        c.fill();
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        for (let i = trails.length - 1; i >= 0; i--) {
            const p = trails[i];
            p.x += p.speedX;
            p.y += p.speedY;
            p.alpha -= p.decay;
            p.angle += p.rotSpeed;
            
            if (p.alpha <= 0) {
                trails.splice(i, 1);
                continue;
            }

            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.angle);
            ctx.fillStyle = p.color + p.alpha + ')';
            ctx.shadowBlur = 10;
            ctx.shadowColor = 'rgba(255, 117, 151, 0.4)';
            drawHeart(ctx, -p.size/2, -p.size/2, p.size);
            ctx.restore();
        }
        
        requestAnimationFrame(animate);
    }
    animate();
}

/* ==========================================================================
   4. EFFECTS CANVAS (SURPRISE FIREFLIES & MODAL HEARTS)
   ========================================================================== */
function initEffectsCanvas() {
    const canvas = document.getElementById('effectsCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    // Heart Drawer helper
    function drawHeart(c, x, y, size) {
        c.beginPath();
        c.moveTo(x, y + size / 4);
        c.quadraticCurveTo(x, y, x + size / 2, y);
        c.quadraticCurveTo(x + size, y, x + size, y + size / 3);
        c.quadraticCurveTo(x + size, y + (size * 2) / 3, x + size / 2, y + size);
        c.quadraticCurveTo(x, y + (size * 2) / 3, x, y + size / 3);
        c.quadraticCurveTo(x, y, x, y + size / 4);
        c.closePath();
        c.fill();
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Update & Render Fireflies
        for (let i = fireflies.length - 1; i >= 0; i--) {
            const f = fireflies[i];
            // Brownian wandering movement
            f.x += Math.sin(f.angle) * f.speed + (Math.random() - 0.5) * 0.5;
            f.y += Math.cos(f.angle) * f.speed + (Math.random() - 0.5) * 0.5;
            f.angle += (Math.random() - 0.5) * 0.15;
            f.pulseAngle += 0.03;
            
            // Soft glowing pulse opacity
            f.glow = f.minGlow + Math.abs(Math.sin(f.pulseAngle)) * (f.maxGlow - f.minGlow);

            // Screen boundaries
            if (f.x < 0) f.x = canvas.width;
            if (f.x > canvas.width) f.x = 0;
            if (f.y < 0) f.y = canvas.height;
            if (f.y > canvas.height) f.y = 0;

            ctx.save();
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 215, 0, ${f.glow})`;
            ctx.shadowBlur = f.size * 5;
            ctx.shadowColor = '#ffd700';
            ctx.fill();
            ctx.restore();
        }

        // Update & Render Lightbox Modal Hearts
        for (let i = modalHearts.length - 1; i >= 0; i--) {
            const h = modalHearts[i];
            h.x += h.speedX;
            h.y += h.speedY;
            h.alpha -= h.decay;
            h.scale = Math.max(0.1, h.scale - 0.002);

            if (h.alpha <= 0) {
                modalHearts.splice(i, 1);
                continue;
            }

            ctx.save();
            ctx.translate(h.x, h.y);
            ctx.fillStyle = `rgba(255, 117, 151, ${h.alpha})`;
            ctx.shadowBlur = 8;
            ctx.shadowColor = 'rgba(255, 117, 151, 0.5)';
            drawHeart(ctx, -h.size/2 * h.scale, -h.size/2 * h.scale, h.size * h.scale);
            ctx.restore();
        }

        requestAnimationFrame(animate);
    }
    animate();
}

// Spawn fireflies on surprise triggers
function triggerFireflies() {
    fireflies = [];
    const count = 75;
    for (let i = 0; i < count; i++) {
        fireflies.push({
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
            size: Math.random() * 2.5 + 1.2,
            speed: Math.random() * 0.4 + 0.2,
            angle: Math.random() * Math.PI * 2,
            pulseAngle: Math.random() * Math.PI,
            minGlow: 0.1,
            maxGlow: 0.85,
            glow: 0.5
        });
    }
}

/* ==========================================================================
   5. LENIS SMOOTH SCROLL & GSAP TRIGGERS
   ========================================================================== */
let lenisInstance;

function initScrollAndGsap() {
    gsap.registerPlugin(ScrollTrigger);

    // Initialize Lenis
    lenisInstance = new Lenis({
        duration: 1.4,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        infinite: false
    });

    // Sync Lenis scroll events with ScrollTrigger
    lenisInstance.on('scroll', ScrollTrigger.update);
    
    gsap.ticker.add((time) => {
        lenisInstance.raf(time * 1000);
    });
    
    gsap.ticker.lagSmoothing(0);

    // Scroll Down Button click
    const beginBtn = document.getElementById('beginBtn');
    const scrollDownBtn = document.getElementById('scrollDownBtn');
    const counterSection = document.getElementById('counterSection');
    
    const scrollToCounter = () => {
        lenisInstance.scrollTo(counterSection, { offset: -20, duration: 1.8 });
    };

    if (beginBtn) beginBtn.addEventListener('click', scrollToCounter);
    if (scrollDownBtn) scrollDownBtn.addEventListener('click', scrollToCounter);

    // Timeline Scroll Progress Line
    gsap.to('#timelineProgressLine', {
        height: '100%',
        ease: 'none',
        scrollTrigger: {
            trigger: '.timeline-wrapper',
            start: 'top 35%',
            end: 'bottom 65%',
            scrub: true
        }
    });

    // Animate Timeline Cards in scroll
    const timelineCards = document.querySelectorAll('.timeline-card');
    timelineCards.forEach((card, index) => {
        ScrollTrigger.create({
            trigger: card,
            start: 'top 85%',
            onEnter: () => card.classList.add('active'),
            once: true
        });
    });

    // Reason Card Hover reactive coordinates
    const reasonCards = document.querySelectorAll('.reason-card');
    reasonCards.forEach(card => {
        const glow = card.querySelector('.card-glow');
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            glow.style.transform = `translate(${x - 125}px, ${y - 125}px) scale(1.2)`;
        });
    });

    // Final Scene moon rise, shooting stars & constellation drawing trigger
    const finalSection = document.getElementById('finalSection');
    
    ScrollTrigger.create({
        trigger: finalSection,
        start: 'top 40%',
        onEnter: () => {
            triggerFinalSectionTransitions();
        }
    });
}

function triggerFinalSectionTransitions() {
    // 1. Moon Rise
    const moon = document.getElementById('moonElement');
    gsap.to(moon, {
        y: -180,
        duration: 4.5,
        ease: 'power2.out'
    });

    // 2. Draw Constellations SVG Lines
    const constLines = document.querySelectorAll('.constellation-line');
    constLines.forEach((line) => {
        gsap.to(line, {
            strokeDashoffset: 0,
            duration: 3,
            ease: 'power1.inOut'
        });
    });

    // 3. Fade in Constellation Stars
    const constStars = document.querySelectorAll('.constellation-star');
    gsap.to(constStars, {
        opacity: 1,
        scale: 1,
        duration: 1.5,
        stagger: 0.1,
        ease: 'back.out(2)'
    });

    // 4. Trigger Shooting Stars Loop
    triggerShootingStars();

    // 5. Fade In Final texts and Heartbeat logo
    setTimeout(() => {
        document.getElementById('finalQuoteText').classList.add('active');
    }, 1200);

    setTimeout(() => {
        document.getElementById('finalHeadingText').classList.add('active');
        document.getElementById('finalHeart').classList.add('active');
        
        // Soft final confetti
        confetti({
            particleCount: 40,
            spread: 60,
            origin: { y: 0.85 }
        });
    }, 2500);
}

function triggerShootingStars() {
    const container = document.getElementById('shootingStarsContainer');
    if (!container) return;

    function spawnStar() {
        const star = document.createElement('div');
        star.className = 'shooting-star';
        
        // Random coords and trajectory
        const startX = Math.random() * (window.innerWidth * 0.8) + (window.innerWidth * 0.1);
        const startY = Math.random() * (window.innerHeight * 0.4);
        const length = Math.random() * 120 + 80;
        
        star.style.left = `${startX}px`;
        star.style.top = `${startY}px`;
        star.style.width = `${length}px`;
        
        container.appendChild(star);

        gsap.timeline({
            onComplete: () => {
                star.remove();
                // Schedule next shooting star randomly
                setTimeout(spawnStar, Math.random() * 6000 + 4000);
            }
        })
        .to(star, {
            x: -250,
            y: 250,
            opacity: 1,
            duration: 1.2,
            ease: 'sine.out'
        })
        .to(star, {
            opacity: 0,
            duration: 0.4,
            ease: 'sine.in'
        }, '-=0.4');
    }

    // Initial shooting star spawns
    setTimeout(spawnStar, 2000);
    setTimeout(spawnStar, 6000);
}

/* ==========================================================================
   6. MUSIC PLAYER SYSTEM
   ========================================================================== */
function initMusicPlayer(trackUrl) {
    const btn = document.getElementById('musicToggleBtn');
    const disc = document.getElementById('vinylDisc');
    const widget = document.getElementById('musicWidget');
    const statusText = widget.querySelector('.music-status-text');

    audio = new Audio(trackUrl);
    audio.loop = true;
    audio.volume = 0.55;

    btn.addEventListener('click', () => {
        toggleMusic();
    });
}

function toggleMusic(playOnly = false) {
    const widget = document.getElementById('musicWidget');
    const statusText = widget.querySelector('.music-status-text');

    if (playOnly && musicPlaying) return;

    if (playOnly || !musicPlaying) {
        // Play
        audio.play().then(() => {
            musicPlaying = true;
            widget.classList.add('music-playing');
            statusText.innerText = "Playing Our Song";
            
            // Soft notifications glow
            gsap.to('.vinyl-disc-container', { scale: 1.1, duration: 0.3 });
        }).catch(err => {
            console.log("Audio play deferred waiting for interaction: ", err);
        });
    } else {
        // Pause
        audio.pause();
        musicPlaying = false;
        widget.classList.remove('music-playing');
        statusText.innerText = "Play Our Song";
        gsap.to('.vinyl-disc-container', { scale: 1.0, duration: 0.3 });
    }
}

/* ==========================================================================
   7. SECRET LOVE NOTES DRAWER
   ========================================================================== */
function initDiaryDrawer() {
    const toggleBtn = document.getElementById('drawerToggleBtn');
    const closeBtn = document.getElementById('closeDrawerBtn');
    const drawer = document.getElementById('diaryDrawer');

    if (!toggleBtn || !closeBtn || !drawer) return;

    toggleBtn.addEventListener('click', () => {
        drawer.classList.add('open');
    });

    closeBtn.addEventListener('click', () => {
        drawer.classList.remove('open');
    });

    // Close when clicking outside content
    document.addEventListener('click', (e) => {
        if (!drawer.contains(e.target) && !toggleBtn.contains(e.target) && drawer.classList.contains('open')) {
            drawer.classList.remove('open');
        }
    });
}

/* ==========================================================================
   8. LOVE COUNTER CLOCK
   ========================================================================== */
function initLoveCounter(startDate) {
    const daysVal = document.getElementById('daysVal');
    const hoursVal = document.getElementById('hoursVal');
    const minutesVal = document.getElementById('minutesVal');
    const secondsVal = document.getElementById('secondsVal');

    function updateClock() {
        const now = new Date();
        const diffMs = now - startDate;

        if (diffMs < 0) return; // Future date safeguard

        const totalSeconds = Math.floor(diffMs / 1000);
        const days = Math.floor(totalSeconds / (3600 * 24));
        const hours = Math.floor((totalSeconds % (3600 * 24)) / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        // Animate count change
        updateValue(daysVal, days);
        updateValue(hoursVal, hours);
        updateValue(minutesVal, minutes);
        updateValue(secondsVal, seconds);
    }

    function updateValue(element, newVal) {
        const formatted = String(newVal).padStart(2, '0');
        if (element.innerText !== formatted) {
            // Animate transition
            gsap.timeline()
                .to(element, { 
                    y: -10, 
                    opacity: 0, 
                    duration: 0.2, 
                    ease: 'power1.in', 
                    onComplete: () => {
                        element.innerText = formatted;
                    }
                })
                .to(element, { y: 0, opacity: 1, duration: 0.2, ease: 'power1.out' });
        }
    }

    updateClock();
    setInterval(updateClock, 1000);
}

/* ==========================================================================
   9. GALLERY LIGHTBOX MODAL
   ========================================================================== */
function initGalleryLightbox() {
    const items = document.querySelectorAll('.gallery-item');
    const modal = document.getElementById('galleryModal');
    const overlay = document.getElementById('modalOverlay');
    const closeBtn = document.getElementById('modalCloseBtn');
    const modalImage = document.getElementById('modalImage');
    const modalTitle = document.getElementById('modalTitle');
    const modalDesc = document.getElementById('modalDesc');

    items.forEach(item => {
        item.addEventListener('click', () => {
            const img = item.querySelector('.gallery-img');
            const h4 = item.querySelector('.gallery-info h4');
            const p = item.querySelector('.gallery-info p');

            modalImage.src = img.src;
            modalTitle.innerText = h4.innerText;
            modalDesc.innerText = p.innerText;

            modal.classList.add('open');
            lenisInstance.stop(); // Stop scroll when open

            // Trigger floating hearts burst inside lightbox
            triggerModalHearts();
        });
    });

    const closeModal = () => {
        modal.classList.remove('open');
        lenisInstance.start(); // Resume scroll
    };

    overlay.addEventListener('click', closeModal);
    closeBtn.addEventListener('click', closeModal);
}

function triggerModalHearts() {
    modalHearts = [];
    const container = document.getElementById('modalHeartsContainer');
    if (!container) return;

    // We generate hearts in the effects Canvas
    const canvasRect = document.getElementById('effectsCanvas').getBoundingClientRect();
    const centerX = canvasRect.width / 2;
    const centerY = canvasRect.height / 2;

    const count = 35;
    for (let i = 0; i < count; i++) {
        modalHearts.push({
            x: centerX + (Math.random() - 0.5) * 150,
            y: centerY + (Math.random() - 0.5) * 100,
            size: Math.random() * 15 + 8,
            speedX: (Math.random() - 0.5) * 3,
            speedY: -Math.random() * 2.5 - 1.5,
            alpha: 1.0,
            decay: Math.random() * 0.015 + 0.008,
            scale: 1.0
        });
    }
}

/* ==========================================================================
   10. LOVE LETTER ENVELOPE & WRITING
   ========================================================================== */
function initLoveLetter() {
    const envelope = document.getElementById('letterEnvelope');
    const textContainer = document.getElementById('letterTextBox');

    const lines = [
        "Every day with you has been a gift.",
        "These six months have been filled with laughter, comfort, adventures, silly moments, late-night conversations, and memories that I never want to forget.",
        "Thank you for being patient with me, believing in me, making me smile, and making my life brighter just by being in it.",
        "No matter where life takes us, I hope we continue making beautiful memories together.",
        "Happy 6 Months, my love.",
        "I love you more than words can ever truly express.",
        "❤️"
    ];

    envelope.addEventListener('click', () => {
        if (!envelope.classList.contains('open')) {
            envelope.classList.add('open');
            
            // Soft sound trigger on envelope click
            toggleMusic(true);

            if (!typedLetterActive) {
                typedLetterActive = true;
                setTimeout(() => {
                    typeLetter(lines, textContainer);
                }, 800); // Wait for flap rotate + slide animations
            }
        }
    });
}

function typeLetter(lines, container) {
    container.innerHTML = ''; // Reset container
    let lineIndex = 0;

    function writeLine() {
        if (lineIndex < lines.length) {
            const p = document.createElement('p');
            p.style.opacity = '0';
            container.appendChild(p);
            
            let charIndex = 0;
            const text = lines[lineIndex];

            // For heart icon line (last line)
            if (text === "❤️") {
                p.innerHTML = "❤️";
                p.style.fontSize = "1.8rem";
                p.style.textAlign = "center";
                gsap.to(p, { opacity: 1, scale: 1.2, duration: 0.8, ease: 'back.out(2)' });
                lineIndex++;
                setTimeout(writeLine, 1000);
                return;
            }

            function writeChar() {
                if (charIndex < text.length) {
                    p.innerText += text[charIndex];
                    charIndex++;
                    // Custom humanized typing delay
                    const delay = text[charIndex - 1] === ',' || text[charIndex - 1] === '.' ? 350 : 45;
                    setTimeout(writeChar, delay);
                } else {
                    lineIndex++;
                    // Delay before starting next line
                    setTimeout(writeLine, 600);
                }
            }
            
            // Fade line container in
            gsap.to(p, { opacity: 1, duration: 0.3 });
            writeChar();
        }
    }

    writeLine();
}

/* ==========================================================================
   11. SURPRISE SECTION - CONFETTI & FIREFLIES
   ========================================================================== */
function initSurpriseSection() {
    const btn = document.getElementById('surpriseHeartBtn');
    const card = document.getElementById('surpriseRevealCard');

    btn.addEventListener('click', () => {
        if (!surpriseTriggered) {
            surpriseTriggered = true;
            
            // 1. Double celebration confetti burst
            confetti({
                particleCount: 180,
                spread: 90,
                origin: { y: 0.6 }
            });
            setTimeout(() => {
                confetti({
                    particleCount: 100,
                    spread: 120,
                    origin: { y: 0.5 }
                });
            }, 300);

            // 2. Play/Unmute Sound
            toggleMusic(true);

            // 3. Spawn Fireflies in effects Canvas
            triggerFireflies();

            // 4. Reveal glass response card
            card.classList.remove('hidden');
            setTimeout(() => {
                card.classList.add('visible');
            }, 100);

            // 5. Pulsing scaling effect on click
            gsap.to(btn, {
                scale: 1.3,
                duration: 0.2,
                yoyo: true,
                repeat: 1,
                ease: 'power1.inOut'
            });
        } else {
            // Re-trigger confetti on successive clicks
            confetti({
                particleCount: 80,
                spread: 70,
                origin: { y: 0.6 }
            });
        }
    });
}

/* ==========================================================================
   12. FLOATING LOVE NOTES
   ========================================================================== */
function initFloatingNotes() {
    const notes = [
        "I miss your smile.",
        "You are my safe place.",
        "My favorite notification.",
        "My happiest hello.",
        "My forever favorite.",
        "My best decision.",
        "You make my world brighter."
    ];

    // Spawn floating notes recursively every few seconds
    function spawnNote() {
        const randNote = notes[Math.floor(Math.random() * notes.length)];
        const bubble = document.createElement('div');
        bubble.className = 'love-note-bubble';
        
        // Injects small pink heart icon badge inside bubble
        bubble.innerHTML = `<span>💖</span> ${randNote}`;
        
        // Random Horizontal spawn
        const startX = Math.random() * (window.innerWidth - 220);
        bubble.style.left = `${startX}px`;
        bubble.style.bottom = `-50px`;
        
        document.body.appendChild(bubble);

        // Calculate slow drifting duration
        const duration = Math.random() * 8 + 12;

        gsap.timeline({
            onComplete: () => {
                bubble.remove();
            }
        })
        .to(bubble, {
            y: -window.innerHeight - 150,
            x: `+=${(Math.random() - 0.5) * 150}`,
            opacity: 1,
            duration: duration,
            ease: 'none'
        })
        .to(bubble, {
            opacity: 0,
            duration: 2
        }, `-=2.5`);
    }

    // Set initial delay, then schedule recurring loops
    setTimeout(() => {
        spawnNote();
        setInterval(spawnNote, 7000);
    }, 4000);
}

/* ==========================================================================
   13. KEYBOARD EASTER EGG (AKSA)
   ========================================================================== */
function initEasterEgg() {
    const targetWord = "love";
    let inputSequence = "";

    document.addEventListener('keydown', (e) => {
        // Collect characters
        const key = e.key.toLowerCase();
        if (key.length === 1) {
            inputSequence += key;
            if (inputSequence.length > targetWord.length) {
                inputSequence = inputSequence.slice(-targetWord.length);
            }

            if (inputSequence === targetWord) {
                triggerEasterEggFlash();
            }
        }
    });
}

function triggerEasterEggFlash() {
    const overlay = document.getElementById('easterEggOverlay');
    overlay.classList.add('active');
    
    // Play music if not playing
    toggleMusic(true);

    // Multi colored celebration confetti burst
    const end = Date.now() + (3 * 1000); // 3 seconds
    
    (function frame() {
        confetti({
            particleCount: 5,
            angle: 60,
            spread: 55,
            origin: { x: 0 }
        });
        confetti({
            particleCount: 5,
            angle: 120,
            spread: 55,
            origin: { x: 1 }
        });

        if (Date.now() < end) {
            requestAnimationFrame(frame);
        }
    }());

    setTimeout(() => {
        overlay.classList.remove('active');
    }, 4500);
}
