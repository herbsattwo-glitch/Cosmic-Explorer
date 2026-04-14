// ============================================
// 🌌 COSMIC EXPLORER - MAIN SCRIPT
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    // ========== PLANET DATA ==========
    const planetData = {
        sun: {
            name: "The Sun",
            icon: "☀️",
            subtitle: "OUR STELLAR ANCHOR",
            diameter: "1,391,000 km",
            distance: "0 (Center)",
            day: "25-35 Earth days",
            year: "N/A",
            moons: "0 (8 planets!)",
            temp: "5,500°C (surface)",
            description: "The Sun is a G-type main-sequence star that makes up 99.86% of the mass of the entire Solar System. It's a nearly perfect sphere of hot plasma, generating energy through nuclear fusion of hydrogen into helium in its core.",
            fact: "The Sun loses about 4 million tons of mass every second through nuclear fusion, yet it has enough fuel to last another 5 billion years. Every second, it converts 600 million tons of hydrogen into helium!"
        },
        mercury: {
            name: "Mercury",
            icon: "☿️",
            subtitle: "THE SWIFT MESSENGER",
            diameter: "4,879 km",
            distance: "57.9 million km",
            day: "176 Earth days",
            year: "88 Earth days",
            moons: "0",
            temp: "-180°C to 430°C",
            description: "Mercury is the smallest planet and closest to the Sun. Despite being nearest to our star, it's not the hottest planet — that title belongs to Venus. Mercury has virtually no atmosphere to retain heat.",
            fact: "A year on Mercury (88 days) is shorter than a single day on Mercury (176 days). So you'd celebrate two birthdays before lunch!"
        },
        venus: {
            name: "Venus",
            icon: "♀️",
            subtitle: "THE VEILED INFERNO",
            diameter: "12,104 km",
            distance: "108.2 million km",
            day: "243 Earth days",
            year: "225 Earth days",
            moons: "0",
            temp: "465°C (average)",
            description: "Venus is Earth's 'evil twin' — similar in size but with a crushing atmosphere 90 times denser than Earth's. Its thick clouds of sulfuric acid create a runaway greenhouse effect, making it the hottest planet in our solar system.",
            fact: "Venus rotates backwards compared to most planets, and so slowly that its day is longer than its year. The Sun rises in the west and sets in the east!"
        },
        earth: {
            name: "Earth",
            icon: "🌍",
            subtitle: "THE PALE BLUE DOT",
            diameter: "12,742 km",
            distance: "149.6 million km",
            day: "24 hours",
            year: "365.25 days",
            moons: "1 (Luna)",
            temp: "15°C (average)",
            description: "Earth is the only known planet to harbor life. With 71% of its surface covered by water and a protective magnetic field, it exists in the perfect 'Goldilocks zone' — not too hot, not too cold.",
            fact: "Earth is the only planet not named after a Greek or Roman god. Also, it's technically not a perfect sphere — it bulges at the equator due to its rotation, making it an 'oblate spheroid'!"
        },
        mars: {
            name: "Mars",
            icon: "♂️",
            subtitle: "THE RED FRONTIER",
            diameter: "6,779 km",
            distance: "227.9 million km",
            day: "24.6 hours",
            year: "687 Earth days",
            moons: "2 (Phobos & Deimos)",
            temp: "-65°C (average)",
            description: "Mars captivates humanity as a potential second home. Its red color comes from iron oxide (rust) covering its surface. It hosts Olympus Mons, the largest volcano in the solar system, standing 72,000 feet tall.",
            fact: "Mars has the largest dust storms in the solar system — they can last for months and cover the entire planet! Sunsets on Mars appear blue due to fine dust particles in the atmosphere."
        },
        jupiter: {
            name: "Jupiter",
            icon: "♃",
            subtitle: "THE GAS TITAN",
            diameter: "139,820 km",
            distance: "778.5 million km",
            day: "9.9 hours",
            year: "11.86 Earth years",
            moons: "95 (and counting)",
            temp: "-110°C (cloud tops)",
            description: "Jupiter is the largest planet — so massive that all other planets could fit inside it. Its Great Red Spot is a storm larger than Earth that has been raging for at least 400 years. Jupiter acts as a cosmic shield, deflecting asteroids away from the inner planets.",
            fact: "Jupiter's moon Europa likely has more water under its icy surface than all of Earth's oceans combined. It's one of the top candidates for finding extraterrestrial life in our solar system!"
        },
        saturn: {
            name: "Saturn",
            icon: "🪐",
            subtitle: "THE RINGED WONDER",
            diameter: "116,460 km",
            distance: "1.43 billion km",
            day: "10.7 hours",
            year: "29.46 Earth years",
            moons: "146 (and counting)",
            temp: "-140°C (cloud tops)",
            description: "Saturn's magnificent ring system spans up to 282,000 km but is remarkably thin — averaging only about 10 meters thick. The rings are made of billions of particles of ice and rock, ranging from tiny grains to house-sized boulders.",
            fact: "Saturn is so light that it would float in water (if you could find a bathtub big enough)! Its density is only 0.687 g/cm³ — less than water's 1.0 g/cm³."
        },
        uranus: {
            name: "Uranus",
            icon: "⛢",
            subtitle: "THE ICE GIANT",
            diameter: "50,724 km",
            distance: "2.87 billion km",
            day: "17.2 hours",
            year: "84 Earth years",
            moons: "28",
            temp: "-224°C",
            description: "Uranus is unique among planets — it rotates on its side with an axial tilt of 98°, likely due to a collision with an Earth-sized object long ago. This means each pole gets 42 years of continuous sunlight followed by 42 years of darkness.",
            fact: "Uranus's atmosphere contains hydrogen sulfide — the compound that gives rotten eggs their terrible smell. If you could somehow stand in its clouds, you'd be frozen AND disgusted!"
        },
        neptune: {
            name: "Neptune",
            icon: "♆",
            subtitle: "THE DARK WANDERER",
            diameter: "49,244 km",
            distance: "4.5 billion km",
            day: "16.1 hours",
            year: "165 Earth years",
            moons: "16",
            temp: "-214°C",
            description: "Neptune is the windiest planet in the solar system, with jet streams reaching speeds of 2,100 km/h. It was the first planet found through mathematical prediction rather than direct observation, discovered in 1846.",
            fact: "Neptune has only completed ONE full orbit around the Sun since it was discovered in 1846. Its first complete orbit since discovery was completed in 2011 — a 165-year journey!"
        }
    };

    // ========== REFERENCES ==========
    const universe = document.getElementById('universe');
    const solarSystem = document.getElementById('solar-system');
    const infoPanel = document.getElementById('info-panel');
    const warpTunnel = document.getElementById('warp-tunnel');
    const blackHole = document.getElementById('black-hole');
    const secretInput = document.getElementById('secret-input');
    const starsBack = document.getElementById('stars-back');
    const starsMid = document.getElementById('stars-mid');
    const starsFront = document.getElementById('stars-front');

    let currentZoom = 1;
    let currentPlanet = null;
    let secretBuffer = '';
    let blackHoleActive = false;

    // ========== GENERATE STARS ==========
    function generateStars(container, count, minSize, maxSize, className = '') {
        for (let i = 0; i < count; i++) {
            const star = document.createElement('div');
            star.className = `star ${className}`;
            const size = minSize + Math.random() * (maxSize - minSize);
            star.style.width = `${size}px`;
            star.style.height = `${size}px`;
            star.style.left = `${Math.random() * 100}%`;
            star.style.top = `${Math.random() * 100}%`;
            star.style.animation = `${Math.random() > 0.5 ? 'twinkle' : 'twinkle-fast'} ${2 + Math.random() * 5}s ${Math.random() * 5}s infinite alternate`;
            star.style.opacity = 0.1 + Math.random() * 0.9;

            // Color variety
            const colorRoll = Math.random();
            if (colorRoll > 0.92) star.classList.add('blue');
            else if (colorRoll > 0.85) star.classList.add('gold');
            else if (colorRoll > 0.82) star.classList.add('red');

            container.appendChild(star);
        }
    }

    generateStars(starsBack, 200, 1, 2);
    generateStars(starsMid, 150, 1, 2.5);
    generateStars(starsFront, 100, 1.5, 3);

    // ========== PARALLAX MOUSE MOVEMENT ==========
    let mouseX = 0, mouseY = 0;
    let targetMouseX = 0, targetMouseY = 0;

    document.addEventListener('mousemove', (e) => {
        targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
        targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    });

    function updateParallax() {
        mouseX += (targetMouseX - mouseX) * 0.05;
        mouseY += (targetMouseY - mouseY) * 0.05;

        starsBack.style.transform = `translate(${mouseX * 10}px, ${mouseY * 10}px)`;
        starsMid.style.transform = `translate(${mouseX * 20}px, ${mouseY * 20}px)`;
        starsFront.style.transform = `translate(${mouseX * 35}px, ${mouseY * 35}px)`;

        requestAnimationFrame(updateParallax);
    }
    updateParallax();

    // ========== SHOOTING STARS ==========
    function createShootingStar() {
        const star = document.createElement('div');
        star.className = 'shooting-star';
        star.style.left = `${Math.random() * 80}%`;
        star.style.top = `${Math.random() * 50}%`;
        star.style.transform = `rotate(${30 + Math.random() * 20}deg)`;
        star.style.width = `${50 + Math.random() * 100}px`;

        document.getElementById('shooting-stars').appendChild(star);

        setTimeout(() => star.remove(), 1200);
    }

    setInterval(() => {
        if (Math.random() > 0.6) createShootingStar();
    }, 3000);

    // ========== PLANET CLICK HANDLERS ==========
    document.querySelectorAll('.celestial-body').forEach(body => {
        body.addEventListener('click', (e) => {
            e.stopPropagation();
            const planetId = body.dataset.planet;
            if (planetId && planetData[planetId]) {
                navigateToPlanet(planetId);
            }
        });
    });

    // ========== NAV BUTTONS ==========
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.dataset.target;
            if (target && planetData[target]) {
                navigateToPlanet(target);
            }
        });
    });

    // ========== NAVIGATE TO PLANET ==========
    function navigateToPlanet(planetId) {
        if (currentPlanet === planetId) return;

        // Warp effect
        triggerWarp();

        // Update active nav
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        const activeBtn = document.querySelector(`.nav-btn[data-target="${planetId}"]`);
        if (activeBtn) activeBtn.classList.add('active');

        currentPlanet = planetId;

        setTimeout(() => {
            showInfo(planetId);
        }, 400);
    }

    // ========== WARP EFFECT ==========
    function triggerWarp() {
        // Screen flash
        const flash = document.createElement('div');
        flash.className = 'screen-flash';
        document.body.appendChild(flash);
        setTimeout(() => flash.remove(), 500);

        // Warp rings
        warpTunnel.classList.add('active');
        setTimeout(() => {
            warpTunnel.classList.remove('active');
        }, 1200);
    }

    // ========== SHOW INFO ==========
    function showInfo(planetId) {
        const data = planetData[planetId];
        if (!data) return;

        document.getElementById('info-icon').textContent = data.icon;
        document.getElementById('info-title').textContent = data.name;
        document.getElementById('info-subtitle').textContent = data.subtitle;
        document.getElementById('stat-diameter').textContent = data.diameter;
        document.getElementById('stat-distance').textContent = data.distance;
        document.getElementById('stat-day').textContent = data.day;
        document.getElementById('stat-year').textContent = data.year;
        document.getElementById('stat-moons').textContent = data.moons;
        document.getElementById('stat-temp').textContent = data.temp;
        document.getElementById('info-description').textContent = data.description;
        document.getElementById('info-fact').textContent = data.fact;

        // Re-trigger stat animations
        document.querySelectorAll('.info-stat').forEach(stat => {
            stat.style.animation = 'none';
            stat.offsetHeight; // Force reflow
            stat.style.animation = '';
        });

        infoPanel.classList.remove('hidden');
    }

    // ========== CLOSE INFO ==========
    document.getElementById('close-info').addEventListener('click', () => {
        infoPanel.classList.add('hidden');
        currentPlanet = null;
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    });

    // Close on clicking empty space
    universe.addEventListener('click', (e) => {
        if (e.target === universe || e.target.classList.contains('star-layer') || e.target.classList.contains('star')) {
            infoPanel.classList.add('hidden');
            currentPlanet = null;
            document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        }
    });

    // ========== ZOOM CONTROLS ==========
    document.getElementById('zoom-in').addEventListener('click', () => {
        currentZoom = Math.min(currentZoom + 0.3, 4);
        applyZoom();
    });

    document.getElementById('zoom-out').addEventListener('click', () => {
        currentZoom = Math.max(currentZoom - 0.3, 0.3);
        applyZoom();
    });

    document.getElementById('zoom-reset').addEventListener('click', () => {
        currentZoom = 1;
        applyZoom();
    });

    // Scroll zoom
    universe.addEventListener('wheel', (e) => {
        e.preventDefault();
        if (e.deltaY < 0) {
            currentZoom = Math.min(currentZoom + 0.15, 4);
        } else {
            currentZoom = Math.max(currentZoom - 0.15, 0.3);
        }
        applyZoom();
    }, { passive: false });

    function applyZoom() {
        solarSystem.style.transform = `translate(-50%, -50%) scale(${currentZoom})`;
        document.getElementById('zoom-level').textContent = `${currentZoom.toFixed(1)}x`;
    }

    // ========== BLACK HOLE EASTER EGG ==========
    document.addEventListener('keydown', (e) => {
        secretBuffer += e.key.toLowerCase();

        // Keep only last 15 characters
        if (secretBuffer.length > 15) {
            secretBuffer = secretBuffer.slice(-15);
        }

        if (secretBuffer.includes('blackhole') || secretBuffer.includes('black hole')) {
            secretBuffer = '';
            toggleBlackHole();
        }
    });

    function toggleBlackHole() {
        blackHoleActive = !blackHoleActive;

        if (blackHoleActive) {
            blackHole.classList.remove('hidden');

            // Suck in effect — add gravitational pull animation to stars
            document.body.style.transition = 'filter 2s ease';
            document.body.style.filter = 'contrast(1.2) saturate(1.5)';

            // Spawn particles being sucked in
            spawnBlackHoleParticles();

            // Auto-dismiss after 8 seconds
            setTimeout(() => {
                if (blackHoleActive) toggleBlackHole();
            }, 8000);
        } else {
            blackHole.classList.add('hidden');
            document.body.style.filter = '';
        }
    }

    function spawnBlackHoleParticles() {
        if (!blackHoleActive) return;

        for (let i = 0; i < 3; i++) {
            const particle = document.createElement('div');
            particle.style.cssText = `
                position: fixed;
                width: ${2 + Math.random() * 4}px;
                height: ${2 + Math.random() * 4}px;
                background: ${['#ff6600', '#ffcc00', '#ff3300', '#ff9900'][Math.floor(Math.random() * 4)]};
                border-radius: 50%;
                z-index: 199;
                pointer-events: none;
                left: ${Math.random() * 100}vw;
                top: ${Math.random() * 100}vh;
                transition: all 2s cubic-bezier(0.55, 0.055, 0.675, 0.19);
            `;
            document.body.appendChild(particle);

            requestAnimationFrame(() => {
                particle.style.left = '50%';
                particle.style.top = '50%';
                particle.style.opacity = '0';
                particle.style.transform = 'scale(0)';
            });

            setTimeout(() => particle.remove(), 2500);
        }

        if (blackHoleActive) {
            setTimeout(spawnBlackHoleParticles, 200);
        }
    }

    // ========== KEYBOARD SHORTCUTS ==========
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            infoPanel.classList.add('hidden');
            currentPlanet = null;
            document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        }

        // Number keys 1-9 for planets
        const numKey = parseInt(e.key);
        if (numKey >= 0 && numKey <= 8) {
            const planets = ['sun', 'mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
            navigateToPlanet(planets[numKey]);
        }
    });

    // ========== TOUCH SUPPORT ==========
    let touchStartY = 0;
    universe.addEventListener('touchstart', (e) => {
        touchStartY = e.touches[0].clientY;
    });

    universe.addEventListener('touchmove', (e) => {
        const delta = touchStartY - e.touches[0].clientY;
        if (Math.abs(delta) > 10) {
            if (delta > 0) {
                currentZoom = Math.min(currentZoom + 0.05, 4);
            } else {
                currentZoom = Math.max(currentZoom - 0.05, 0.3);
            }
            applyZoom();
            touchStartY = e.touches[0].clientY;
        }
    });

    // ========== INITIAL ANIMATION ==========
    setTimeout(() => {
        // Gentle zoom-in on load
        solarSystem.style.transform = 'translate(-50%, -50%) scale(0.5)';
        setTimeout(() => {
            solarSystem.style.transform = 'translate(-50%, -50%) scale(1)';
        }, 100);
    }, 300);

    // Initial shooting star burst
    setTimeout(() => {
        for (let i = 0; i < 3; i++) {
            setTimeout(createShootingStar, i * 400);
        }
    }, 1000);

    console.log('%c🌌 COSMIC EXPLORER LOADED', 'color: #00d4ff; font-size: 20px; font-family: monospace; font-weight: bold;');
    console.log('%cTry typing "blackhole" for a surprise!', 'color: #a855f7; font-size: 12px;');
});