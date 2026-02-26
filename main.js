/* ═══════════════════════════════════════════════════════════════════
   NOIR KITCHEN — Main Application
   Scrollytelling Engine, Menu, AI Recommender, Navigation
   ═══════════════════════════════════════════════════════════════════ */

// ─── Menu Data ───────────────────────────────────────────────────────
const menuData = {
    starters: [
        { name: 'Wagyu Beef Tartare', price: 42, desc: 'Japanese A5 wagyu, quail egg yolk, black truffle, crispy shallots, caper berries', tags: ['signature', 'bold'], icon: '🥩' },
        { name: 'Burrata & Heirloom Tomato', price: 24, desc: 'Creamy burrata, vine-ripened heirloom tomatoes, aged balsamic, basil oil, fleur de sel', tags: ['vegetarian', 'light'], icon: '🍅' },
        { name: 'Lobster Bisque', price: 28, desc: 'Maine lobster, cognac cream, tarragon oil, lobster claw garnish', tags: ['seafood', 'umami'], icon: '🦞' },
        { name: 'Tuna Crudo', price: 32, desc: 'Yellowfin tuna, yuzu ponzu, avocado mousse, tobiko, micro cilantro', tags: ['seafood', 'light'], icon: '🐟' },
        { name: 'Foie Gras Torchon', price: 38, desc: 'Sauternes-poached foie gras, toasted brioche, fig compote, Maldon salt', tags: ['signature', 'bold'], icon: '🍞' },
        { name: 'Roasted Bone Marrow', price: 26, desc: 'Grass-fed beef marrow, gremolata, grilled sourdough, pickled shallots', tags: ['bold', 'umami'], icon: '🦴' }
    ],
    mains: [
        { name: 'Pan-Seared Chilean Sea Bass', price: 48, desc: 'Wild-caught sea bass, saffron beurre blanc, braised fennel, heirloom carrots', tags: ['seafood', 'signature'], icon: '🐟' },
        { name: 'Truffle Risotto', price: 34, desc: 'Arborio rice, black truffle, aged parmesan, wild mushroom duxelles, truffle oil', tags: ['vegetarian', 'umami'], icon: '🍄' },
        { name: 'Dry-Aged Ribeye', price: 52, desc: '45-day dry-aged prime ribeye, bone marrow butter, roasted garlic jus, pommes purée', tags: ['bold', 'signature'], icon: '🥩' },
        { name: 'Rack of Lamb', price: 46, desc: 'New Zealand rack, herb crust, mint pesto, fondant potato, port wine reduction', tags: ['bold'], icon: '🍖' },
        { name: 'Duck Breast à l\'Orange', price: 40, desc: 'Moulard duck breast, blood orange gastrique, confit leg croquette, roasted endive', tags: ['signature'], icon: '🦆' },
        { name: 'Wild Mushroom Ravioli', price: 30, desc: 'Handmade pasta, porcini & chanterelle filling, sage brown butter, pine nuts', tags: ['vegetarian', 'umami'], icon: '🥟' }
    ],
    desserts: [
        { name: 'Noir Chocolate Soufflé', price: 18, desc: 'Valrhona dark chocolate, Madagascar vanilla crème anglaise — 20 min preparation', tags: ['signature', 'sweet'], icon: '🍫' },
        { name: 'Crème Brûlée', price: 15, desc: 'Tahitian vanilla bean custard, caramelized sugar crust, seasonal berries', tags: ['sweet'], icon: '🍮' },
        { name: 'Tarte Tatin', price: 16, desc: 'Caramelized apple tart, calvados cream, vanilla bean ice cream', tags: ['sweet'], icon: '🍎' },
        { name: 'Lemon Posset', price: 14, desc: 'Meyer lemon cream, shortbread crumble, fresh raspberries, lavender syrup', tags: ['light', 'sweet'], icon: '🍋' },
        { name: 'Cheese Selection', price: 22, desc: 'Curated artisanal cheeses, honeycomb, candied walnuts, quince paste', tags: ['bold'], icon: '🧀' }
    ],
    drinks: [
        { name: 'Noir Martini', price: 19, desc: 'Activated charcoal gin, dry vermouth, lemon twist, edible gold leaf', tags: ['signature'], icon: '🍸' },
        { name: 'Sommelier\'s Wine Pairing', price: 45, desc: 'Five curated wines perfectly paired with your tasting menu courses', tags: ['wine'], icon: '🍷' },
        { name: 'Espresso Martini', price: 17, desc: 'Belvedere vodka, fresh espresso, Kahlúa, vanilla syrup', tags: ['bold'], icon: '☕' },
        { name: 'French 75', price: 18, desc: 'London dry gin, fresh lemon, champagne, sugar cube', tags: ['light'], icon: '🥂' },
        { name: 'Aged Negroni', price: 20, desc: 'Barrel-aged for 30 days — gin, Campari, sweet vermouth, orange peel', tags: ['bold', 'signature'], icon: '🥃' },
        { name: 'Mocktail — Garden Spritz', price: 12, desc: 'Cucumber, elderflower, tonic, fresh mint, lime — alcohol free', tags: ['light', 'vegetarian'], icon: '🌿' }
    ]
};

// ─── AI Recommendation Engine ────────────────────────────────────────
const aiRecommendations = {
    bold: { title: 'Bold & Powerful', dishes: ['Wagyu Beef Tartare', 'Dry-Aged Ribeye', 'Noir Chocolate Soufflé', 'Aged Negroni'] },
    light: { title: 'Light & Refreshing', dishes: ['Burrata & Heirloom Tomato', 'Pan-Seared Chilean Sea Bass', 'Lemon Posset', 'French 75'] },
    umami: { title: 'Umami Journey', dishes: ['Roasted Bone Marrow', 'Truffle Risotto', 'Cheese Selection', 'Aged Negroni'] },
    sweet: { title: 'Sweet Indulgence', dishes: ['Foie Gras Torchon', 'Duck Breast à l\'Orange', 'Noir Chocolate Soufflé', 'Espresso Martini'] },
    spicy: { title: 'Spice & Fire', dishes: ['Tuna Crudo', 'Rack of Lamb', 'Crème Brûlée', 'Noir Martini'] },
    seafood: { title: 'Ocean\'s Finest', dishes: ['Lobster Bisque', 'Pan-Seared Chilean Sea Bass', 'Lemon Posset', 'French 75'] },
    vegetarian: { title: 'Garden to Table', dishes: ['Burrata & Heirloom Tomato', 'Wild Mushroom Ravioli', 'Tarte Tatin', 'Mocktail — Garden Spritz'] },
    wine: { title: 'Wine Lover\'s Evening', dishes: ['Foie Gras Torchon', 'Rack of Lamb', 'Cheese Selection', 'Sommelier\'s Wine Pairing'] }
};

// ─── DOM Ready ───────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    initLoader();
    initNavbar();
    initParticles();
    initScrollAnimations();
    initMenu();
    initAIRecommender();
    initCounters();
});

// ─── Loader ──────────────────────────────────────────────────────────
function initLoader() {
    const loader = document.getElementById('loader');
    window.addEventListener('load', () => {
        setTimeout(() => {
            loader.classList.add('hidden');
            document.body.style.overflow = '';
            // Trigger hero animations after loader
            animateHero();
        }, 2200);
    });
    document.body.style.overflow = 'hidden';
}

// ─── Hero Animation ──────────────────────────────────────────────────
function animateHero() {
    const fadeEls = document.querySelectorAll('[data-scroll-fade]');
    gsap.fromTo(fadeEls,
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 1, stagger: 0.15, ease: 'power3.out', delay: 0.2 }
    );
}

// ─── Navbar ──────────────────────────────────────────────────────────
function initNavbar() {
    const nav = document.getElementById('navbar');
    const toggle = document.getElementById('navToggle');
    const links = document.getElementById('navLinks');

    window.addEventListener('scroll', () => {
        nav.classList.toggle('scrolled', window.scrollY > 80);
    });

    if (toggle) {
        toggle.addEventListener('click', () => {
            toggle.classList.toggle('active');
            links.classList.toggle('open');
        });

        // Close mobile nav on link click
        links.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                toggle.classList.remove('active');
                links.classList.remove('open');
            });
        });
    }
}

// ─── Hero Particles ──────────────────────────────────────────────────
function initParticles() {
    const container = document.getElementById('heroParticles');
    if (!container) return;

    for (let i = 0; i < 30; i++) {
        const p = document.createElement('div');
        p.className = 'hero-particle';
        p.style.left = Math.random() * 100 + '%';
        p.style.top = Math.random() * 100 + '%';
        p.style.animationDelay = Math.random() * 6 + 's';
        p.style.animationDuration = (4 + Math.random() * 4) + 's';
        p.style.width = p.style.height = (2 + Math.random() * 3) + 'px';
        container.appendChild(p);
    }
}

// ─── Scroll Animations (GSAP ScrollTrigger) ──────────────────────────
function initScrollAnimations() {
    gsap.registerPlugin(ScrollTrigger);

    // Reveal on scroll
    const revealElements = document.querySelectorAll('[data-scroll-reveal]');
    revealElements.forEach((el, i) => {
        ScrollTrigger.create({
            trigger: el,
            start: 'top 85%',
            once: true,
            onEnter: () => {
                gsap.to(el, {
                    opacity: 1,
                    y: 0,
                    duration: 0.8,
                    delay: i % 3 * 0.1, // stagger within visible group
                    ease: 'power3.out',
                    onStart: () => el.classList.add('revealed')
                });
            }
        });
    });

    // Parallax on story image
    const storyImage = document.querySelector('.story-image');
    if (storyImage) {
        gsap.to(storyImage, {
            y: -60,
            scrollTrigger: {
                trigger: '.section-story',
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1
            }
        });
    }

    // Parallax hero background
    gsap.to('.hero-bg', {
        y: 200,
        scrollTrigger: {
            trigger: '.section-hero',
            start: 'top top',
            end: 'bottom top',
            scrub: 1
        }
    });

    // CTA section scale effect
    const ctaContent = document.querySelector('.cta-content');
    if (ctaContent) {
        gsap.fromTo(ctaContent,
            { scale: 0.9, opacity: 0 },
            {
                scale: 1, opacity: 1,
                scrollTrigger: {
                    trigger: '.section-cta',
                    start: 'top 70%',
                    end: 'top 30%',
                    scrub: 1
                }
            }
        );
    }

    // Experience cards stagger
    const expCards = document.querySelectorAll('.exp-card');
    expCards.forEach((card, i) => {
        gsap.fromTo(card,
            { opacity: 0, y: 60, rotateX: 10 },
            {
                opacity: 1, y: 0, rotateX: 0,
                duration: 0.8,
                delay: i * 0.1,
                scrollTrigger: {
                    trigger: card,
                    start: 'top 85%',
                    once: true
                }
            }
        );
    });

    // Testimonials stagger
    const testCards = document.querySelectorAll('.test-card');
    testCards.forEach((card, i) => {
        gsap.fromTo(card,
            { opacity: 0, y: 50, scale: 0.95 },
            {
                opacity: 1, y: 0, scale: 1,
                duration: 0.7,
                delay: i * 0.12,
                scrollTrigger: {
                    trigger: card,
                    start: 'top 85%',
                    once: true
                }
            }
        );
    });

    // Menu items entrance
    ScrollTrigger.create({
        trigger: '.menu-grid',
        start: 'top 80%',
        once: true,
        onEnter: () => animateMenuItems()
    });
}

function animateMenuItems() {
    const items = document.querySelectorAll('.menu-item');
    gsap.fromTo(items,
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, ease: 'power3.out' }
    );
}

// ─── Counter Animation ───────────────────────────────────────────────
function initCounters() {
    const counters = document.querySelectorAll('[data-count]');
    counters.forEach(counter => {
        const target = parseInt(counter.getAttribute('data-count'));
        ScrollTrigger.create({
            trigger: counter,
            start: 'top 85%',
            once: true,
            onEnter: () => {
                gsap.to(counter, {
                    duration: 2,
                    ease: 'power2.out',
                    onUpdate: function () {
                        const progress = this.progress();
                        let val = Math.round(target * progress);
                        if (target >= 1000) {
                            counter.textContent = (val / 1000).toFixed(val >= 10000 ? 0 : 1) + 'K+';
                        } else {
                            counter.textContent = val + '+';
                        }
                    }
                });
            }
        });
    });
}

// ─── Menu Rendering ──────────────────────────────────────────────────
let currentCategory = 'starters';

function initMenu() {
    renderMenu(currentCategory);

    const tabs = document.querySelectorAll('.menu-tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentCategory = tab.getAttribute('data-cat');
            renderMenu(currentCategory);
        });
    });
}

function renderMenu(category) {
    const grid = document.getElementById('menuGrid');
    if (!grid) return;

    const dishes = menuData[category] || [];
    grid.innerHTML = dishes.map(dish => `
    <div class="menu-item">
      <div class="menu-item-top">
        <span class="menu-item-name">${dish.icon} ${dish.name}</span>
        <span class="menu-item-price">$${dish.price}</span>
      </div>
      <p class="menu-item-desc">${dish.desc}</p>
      <div class="menu-item-tags">
        ${dish.tags.map(tag => `<span class="menu-item-tag ${tag === 'vegetarian' ? 'veg' : ''}">${tag}</span>`).join('')}
      </div>
    </div>
  `).join('');

    // Animate new items in
    requestAnimationFrame(() => animateMenuItems());
}

// ─── AI Recommender ──────────────────────────────────────────────────
function initAIRecommender() {
    const tags = document.querySelectorAll('.ai-tag');
    const btn = document.getElementById('aiRecommendBtn');
    const resultDiv = document.getElementById('aiResult');
    const selectedPrefs = new Set();

    tags.forEach(tag => {
        tag.addEventListener('click', () => {
            const pref = tag.getAttribute('data-pref');
            tag.classList.toggle('active');
            if (selectedPrefs.has(pref)) {
                selectedPrefs.delete(pref);
            } else {
                selectedPrefs.add(pref);
            }
        });
    });

    if (btn) {
        btn.addEventListener('click', () => {
            if (selectedPrefs.size === 0) {
                resultDiv.style.display = 'block';
                resultDiv.innerHTML = `<h4>🤖 Please select at least one preference</h4><p>Choose your flavor preferences above and I'll craft the perfect menu for you!</p>`;
                return;
            }

            // Collect recommended dishes from all selected preferences
            const dishSet = new Set();
            const allDishes = [...menuData.starters, ...menuData.mains, ...menuData.desserts, ...menuData.drinks];

            selectedPrefs.forEach(pref => {
                const rec = aiRecommendations[pref];
                if (rec) rec.dishes.forEach(d => dishSet.add(d));
            });

            // Find full dish info
            const recommended = [];
            dishSet.forEach(name => {
                const dish = allDishes.find(d => d.name === name);
                if (dish) recommended.push(dish);
            });

            // Limit to 4 best matches
            const final = recommended.slice(0, 4);
            const prefNames = Array.from(selectedPrefs).join(' + ');

            resultDiv.style.display = 'block';
            resultDiv.innerHTML = `
        <h4>🤖 AI Recommends for "${prefNames}"</h4>
        <p>Based on your preferences, here's your personalized tasting journey:</p>
        ${final.map(d => `
          <div class="ai-dish">
            <div class="ai-dish-icon">${d.icon}</div>
            <div class="ai-dish-info">
              <div class="ai-dish-name">${d.name}</div>
              <div class="ai-dish-desc">${d.desc}</div>
            </div>
            <div class="ai-dish-price">$${d.price}</div>
          </div>
        `).join('')}
      `;

            // Animate result
            gsap.fromTo(resultDiv, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' });
        });
    }
}
