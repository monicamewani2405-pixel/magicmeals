/* =========================================================
   about.js: the #about page ("About Us").
   main.js only gives the route an empty <div id="about-slot">; this file fills it on "app:rendered" (same pattern as profile.js).
   The text is fixed (nothing from a customer or from Shopify goes into the HTML). Styles: about.css (.ab-*).
   Pictures: assets/about/about-us.webp (the brand poster from the old About page), the dry / wet / ready bowl photos of scenes/rajma-masala/,
   the pouch thumbnails of pouch-art/cards/. Paths go through window.MMA when the theme provides it (Shopify Files).
   Cleanup: the page lives inside #app, which main.js replaces on every route change; the one IntersectionObserver is dropped on the next render.
   ========================================================= */
(function () {
  'use strict';

  var observer = null;

  function asset(p) { return window.MMA ? window.MMA(p) : p; }
  function pouch(id) { return asset('pouch-art/cards/' + id + '-front-640.webp'); }

  // small line icons (24 x 24, drawn with the text colour)
  var ICON = {
    leaf: '<path d="M5 19c0-9 4-14 14-14 0 10-5 14-13 14"/><path d="M5 19c2-4 5-7 9-9"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    bag: '<path d="M6 8h12l1 12H5z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    shield: '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
    plane: '<path d="M22 2 11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>',
    cap: '<path d="M3 9l9-5 9 5-9 5z"/><path d="M7 11.5V16c0 1.5 2.5 3 5 3s5-1.5 5-3v-4.5"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    peak: '<path d="M3 20l6-11 4 7 3-5 5 9z"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>',
    truck: '<path d="M3 6h11v10H3z"/><path d="M14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    cash: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>',
    pin: '<path d="M12 21s-6-5.6-6-11a6 6 0 0 1 12 0c0 5.4-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>'
  };
  function icon(name, size) {
    var s = size || 22;
    return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[name] + '</svg>';
  }

  var STATS = [
    ['50+', 'Ready meals and combos to choose from'],
    ['Minutes', 'From pouch to plate, just add hot water'],
    ['12 months', 'Shelf life at room temperature'],
    ['Zero', 'Added preservatives or unnecessary additives']
  ];

  var STEPS = [
    ['Carefully selected ingredients', 'Every meal starts with real ingredients and a recipe that tastes the way home does.'],
    ['Gently freeze dried', 'Only the moisture is taken out. The food keeps its structure, its taste, its texture and its nutrition.'],
    ['Sealed in a light pouch', 'Easy to carry, simple to store and kept fresh without preservatives.'],
    ['Ready in minutes', 'Add hot water, wait a little, and sit down to a complete, satisfying meal.']
  ];

  var WHY = [
    ['leaf', 'Real ingredients', 'Carefully selected ingredients that stay recognisable, from the first spoon to the last.'],
    ['heart', 'Authentic flavour', 'Homestyle Indian recipes that taste familiar, comforting and properly seasoned.'],
    ['bag', 'Easy to carry and store', 'Light enough for a backpack, small enough for a hostel shelf, steady enough for a pantry.'],
    ['shield', 'Nothing you do not need', 'No added preservatives and no unnecessary additives. A short, honest list of what goes in.']
  ];

  var RANGE = [
    { label: 'Breakfast', sub: 'Poha, upma and more', id: 'kanda-poha', cat: 'Breakfast' },
    { label: 'Meals', sub: 'Curries and sabzis', id: 'rajma-masala', cat: 'Meals' },
    { label: 'Rice', sub: 'Biryani, pulao, khichdi', id: 'jeera-rice', cat: 'Rice' },
    { label: 'Dals', sub: 'Everyday comfort', id: 'dal-makhani', cat: 'Dals' },
    { label: 'Soups', sub: 'Warm and quick', id: 'tomato-soup', cat: 'Soups' },
    { label: 'Desserts', sub: 'Halwa, aam ras', id: 'gajar-halwa', cat: 'Desserts' },
    { label: 'Combos', sub: 'Complete plates', src: 'assets/combos/comfort-combo-rajma-masala-jeera-rice-gajar-halwa.jpeg', cat: 'Combos', photo: true },
    { label: 'Jain range', sub: 'Jain-friendly meals', id: 'jain-pav-bhaji', jain: true }
  ];

  var WHO = [
    ['plane', 'Travellers', 'A trusted companion for flights, trains and long road trips. Light, packable, ready wherever there is hot water.'],
    ['cap', 'Students and hostels', 'Real home flavours when the mess food is not it, and no kitchen needed.'],
    ['moon', 'Busy days and late nights', 'A proper meal in minutes instead of another round of instant noodles or takeaway.'],
    ['peak', 'Treks and the outdoors', 'Compact, light and dependable when you are far from a stove.']
  ];

  var TRUST = [
    ['check', 'FSSAI certified'],
    ['leaf', '100% vegetarian, with a Jain range'],
    ['truck', 'Free shipping above ₹499'],
    ['cash', 'Cash on delivery available']
  ];

  function html() {
    var out = [];

    // ---- hero ----
    out.push(
      '<section class="ab-hero ab-reveal" aria-labelledby="abTitle">' +
        '<div class="ab-hero-copy">' +
          '<p class="ab-eyebrow">Our story</p>' +
          '<h1 id="abTitle" class="ab-title">The taste of home, <span>ready in minutes.</span></h1>' +
          '<p class="ab-lead">Magic Meals brings together carefully selected ingredients and freeze drying to make real Indian meals that wait patiently in your bag, and taste like home whenever you are ready for them.</p>' +
          '<div class="ab-actions">' +
            '<a class="btn ab-btn" href="#shop" data-go="shop" data-cat="All">Shop all meals</a>' +
            '<a class="ab-btn-ghost" href="#byob" data-go="byob">Build your box</a>' +
          '</div>' +
          '<ul class="ab-chips" aria-label="Highlights"><li>100% vegetarian</li><li>Jain options</li><li>No added preservatives</li></ul>' +
        '</div>' +
        '<figure class="ab-hero-art"><img src="' + asset('assets/about/about-us.webp') + '" width="1254" height="1254" alt="Magic Meals pouches arranged on a wooden shelf: Fried Rice, Kanda Poha, Dal Makhani, Idli Sambar, Masala Khichdi Kadhi, Aam Ras, Rajma Masala, Jeera Rice, Bhindi Masala and Gajar Halwa" fetchpriority="high"></figure>' +
      '</section>'
    );

    // ---- numbers ----
    out.push('<section class="ab-stats ab-reveal" aria-label="Magic Meals in numbers"><ul>' + STATS.map(function (s) {
      return '<li><b>' + s[0] + '</b><span>' + s[1] + '</span></li>';
    }).join('') + '</ul></section>');

    // ---- story ----
    out.push(
      '<section class="ab-story ab-reveal" aria-labelledby="abStoryTitle">' +
        '<div class="ab-story-quote">' +
          '<p class="ab-eyebrow">Why we exist</p>' +
          '<h2 id="abStoryTitle">Food is more than just a daily need.</h2>' +
          '<blockquote>Quality, simplicity and trust.</blockquote>' +
        '</div>' +
        '<div class="ab-story-text">' +
          '<p>Magic Meals is built on a simple and thoughtful idea: good food should always feel within reach. It is comfort, nourishment, and a sense of reliability you can count on.</p>' +
          '<p>With that in mind we bring together carefully selected ingredients and advanced freeze drying technology, to create meals that keep real ingredients, authentic flavours and essential nutrition in their most natural form.</p>' +
          '<p>At its core, Magic Meals is about making everyday eating feel easier, without taking away from what truly matters. It is a modern approach to food that feels considered, dependable and always ready when you are.</p>' +
        '</div>' +
      '</section>'
    );

    // ---- how it is made ----
    out.push(
      '<section class="ab-process ab-reveal" aria-labelledby="abProcessTitle">' +
        '<div class="ab-head"><p class="ab-eyebrow">The technology</p><h2 id="abProcessTitle">From real ingredients to a pouch that keeps</h2>' +
        '<p>Freeze drying gently removes only moisture while the structure of the food stays intact. So every meal keeps its taste, texture and nutritional value, and what you eat is closer to freshly prepared food than to something processed.</p></div>' +
        '<ol class="ab-steps">' + STEPS.map(function (s, i) {
          return '<li><span class="ab-step-n">' + (i + 1) + '</span><h3>' + s[0] + '</h3><p>' + s[1] + '</p></li>';
        }).join('') + '</ol>' +
        '<div class="ab-bowls" role="group" aria-label="From dry to ready: Rajma Masala">' +
          [['dry.jpeg', 'Dry', 'The freeze-dried meal as it comes out of the pouch.'], ['wet.jpeg', 'Add hot water', 'Pour in hot water and give it a stir.'], ['ready.jpeg', 'Ready', 'A hot, complete meal in minutes.']].map(function (b, i) {
            return (i ? '<span class="ab-bowl-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>' : '') +
              '<figure><div class="ab-bowl-img"><img src="' + asset('scenes/rajma-masala/' + b[0]) + '" width="512" height="512" loading="lazy" alt="Rajma Masala: ' + b[1].toLowerCase() + '"></div><figcaption><b>' + b[1] + '</b><span>' + b[2] + '</span></figcaption></figure>';
          }).join('') +
        '</div>' +
      '</section>'
    );

    // ---- why ----
    out.push(
      '<section class="ab-why ab-reveal" aria-labelledby="abWhyTitle">' +
        '<div class="ab-head"><p class="ab-eyebrow">What you get</p><h2 id="abWhyTitle">Made to feel complete, not compromised</h2></div>' +
        '<ul class="ab-cards">' + WHY.map(function (w) {
          return '<li><span class="ab-ico">' + icon(w[0], 24) + '</span><h3>' + w[1] + '</h3><p>' + w[2] + '</p></li>';
        }).join('') + '</ul>' +
      '</section>'
    );

    // ---- the range ----
    out.push(
      '<section class="ab-range ab-reveal" aria-labelledby="abRangeTitle">' +
        '<div class="ab-head"><p class="ab-eyebrow">The range</p><h2 id="abRangeTitle">Fifty-plus meals, one simple idea</h2>' +
        '<p>Familiar favourites and plenty of variety, for different tastes and different occasions. Pick a shelf to start browsing.</p></div>' +
        '<ul class="ab-tiles">' + RANGE.map(function (r) {
          var attrs = r.jain ? 'href="#shop" data-jain-quick="1"' : 'href="#shop?category=' + r.cat + '" data-go="shop" data-cat="' + r.cat + '"';
          return '<li><a class="ab-tile' + (r.photo ? ' is-photo' : '') + '" ' + attrs + '><span class="ab-tile-img"><img src="' + (r.src ? asset(r.src) : pouch(r.id)) + '" width="640" height="640" loading="lazy" alt=""></span><span class="ab-tile-label">' + r.label + '</span><span class="ab-tile-sub">' + r.sub + '</span></a></li>';
        }).join('') + '</ul>' +
      '</section>'
    );

    // ---- who it is for ----
    out.push(
      '<section class="ab-who ab-reveal" aria-labelledby="abWhoTitle">' +
        '<div class="ab-head"><p class="ab-eyebrow">Meals made for life on the move</p><h2 id="abWhoTitle">A good meal, wherever the day takes you</h2></div>' +
        '<ul class="ab-cards ab-cards-who">' + WHO.map(function (w) {
          return '<li><span class="ab-ico">' + icon(w[0], 24) + '</span><h3>' + w[1] + '</h3><p>' + w[2] + '</p></li>';
        }).join('') + '</ul>' +
        '<figure class="ab-quote"><blockquote>As a student living away from home, Magic Meals has honestly been a lifesaver. The food feels comforting, tastes familiar, and takes barely 5 minutes to prepare.</blockquote><figcaption>Atul B, a Magic Meals customer</figcaption></figure>' +
      '</section>'
    );

    // ---- trust ----
    out.push('<section class="ab-trust ab-reveal" aria-label="Our promises"><ul>' + TRUST.map(function (t) {
      return '<li><span class="ab-ico ab-ico-sm">' + icon(t[0], 20) + '</span>' + t[1] + '</li>';
    }).join('') + '</ul></section>');

    // ---- closing call ----
    out.push(
      '<section class="ab-cta ab-reveal" aria-labelledby="abCtaTitle">' +
        '<div class="ab-cta-copy"><h2 id="abCtaTitle">Ready when you are.</h2><p>Stock the shelf, pack the bag, and keep a proper meal one kettle away.</p>' +
        '<div class="ab-actions"><a class="ab-btn-light" href="#shop" data-go="shop" data-cat="All">Shop all meals</a><a class="ab-btn-line" href="#byob" data-go="byob">Build your box</a></div></div>' +
        '<ul class="ab-contact">' +
          '<li><span class="ab-ico ab-ico-light">' + icon('chat', 20) + '</span><div><b>WhatsApp</b><a href="https://wa.me/918009900966" target="_blank" rel="noopener noreferrer">+91 80099 00966</a></div></li>' +
          '<li><span class="ab-ico ab-ico-light">' + icon('mail', 20) + '</span><div><b>Email</b><a href="mailto:magicmeals.shop@gmail.com">magicmeals.shop@gmail.com</a></div></li>' +
          '<li><span class="ab-ico ab-ico-light">' + icon('pin', 20) + '</span><div><b>Find us</b><span>307, D Wing, 3rd Floor, Marathon Monte Plaza, Madan Mohan Malavia Road, Mulund (W), Mumbai 400080</span></div></li>' +
        '</ul>' +
      '</section>'
    );

    return '<div class="ab">' + out.join('') + '</div>';
  }

  // soft fade-up as each block scrolls into view (opacity + transform only; none of it when the visitor prefers reduced motion or has no IntersectionObserver)
  function reveal(root) {
    var items = root.querySelectorAll('.ab-reveal');
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calm || !('IntersectionObserver' in window)) { items.forEach(function (el) { el.classList.add('is-in'); }); return; }
    root.classList.add('ab-anim');
    observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); observer.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el, i) { if (i === 0) el.classList.add('is-in'); else observer.observe(el); });
  }

  function mount() {
    var slot = document.getElementById('about-slot');
    if (!slot) return;
    slot.innerHTML = html();
    reveal(slot.firstElementChild);
  }

  document.addEventListener('app:rendered', function (e) {
    if (observer) { observer.disconnect(); observer = null; }          // the previous page (and its elements) is gone
    if (e.detail && e.detail.view === 'about') mount();
  });
})();
