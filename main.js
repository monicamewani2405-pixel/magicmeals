    // Complete Product Database with Real Imagery (40 Products & Combos)
    // One shelf life for every product (client, 13 Nov 2026). Shown under the pincode box and in the specs list on every product page.
    const SHELF_LIFE = '12 Months';
    // The four how-to-prepare steps and the absorber note come from ONE place: how-to-prepare.js (client wording). No product has its own steps.
    const HOW_TO_PREPARE = window.HOW_TO_PREPARE;
    // Client rule: no spice-level label or chilli icon anywhere. The `spice` field stays in the product data; set this to true to show it again.
    const SHOW_SPICE_LEVEL = false;
    // The one WhatsApp number for the whole site (country code + number, digits only). Every [data-whatsapp] link is set from it.
    const WHATSAPP_NUMBER = '918009900966';
    document.querySelectorAll('a[data-whatsapp]').forEach(a => { a.href = 'https://wa.me/' + WHATSAPP_NUMBER; });
    const spiceIcon = (p, mild = '🌿 Mild') => p.spice === 'Spicy' ? '🌶️🌶️' : p.spice === 'Medium' ? '🌶️' : mild;
    // The name users see for the builder (route #byob, ids and classes keep the old short name). Static copies in index.html carry data-byob-label and are synced below.
    const BYOB_LABEL = 'Build Your Box';
    // Policy pages: copied word for word from magicmeals.shop into policies/<key>.html (source URL and date are in a comment at the top of each file).
    const POLICIES = {
      'privacy-policy': 'Privacy Policy',
      'terms-conditions': 'Terms & Conditions',
      'return-refund-policy': 'Return & Refund Policy',
      'delivery-policy': 'Delivery Policy'
    };
    const BASE_TITLE = document.title;
    document.querySelectorAll('[data-byob-label]').forEach(el => { el.textContent = BYOB_LABEL; if (el.hasAttribute('data-byob-aria')) el.setAttribute('aria-label', BYOB_LABEL); });
    const PRODUCTS = [
      {
        id: 'rajma-masala',
        title: 'Rajma Masala',
        category: 'Meals',
        price: 240,
        mrp: 240,
        img: 'pouch-art/rajma-masala-front-processed.png',
        imgBack: 'pouch-art/rajma-masala-back-processed.png',
        jain: false,
        spice: 'Medium',
        rating: 4.9,
        reviews: 168,
        weight: '95g net (makes 250g)',
        calories: '440 kcal',
        kcal: 440,
        protein: '12.90g',
        desc: 'Rich kidney beans slow-simmered in a robust onion, ginger, garlic, and tomato gravy infused with authentic Punjabi spices.'
      },
      {
        id: 'paneer-butter-masala',
        title: 'Paneer Butter Masala',
        category: 'Meals',
        price: 260,
        mrp: 260,
        img: 'pouch-art/paneer-butter-masala-front-processed.png',
        imgBack: 'pouch-art/paneer-butter-masala-back-processed.png',
        jain: false,
        spice: 'Medium',
        rating: 4.9,
        reviews: 215,
        weight: '83g net (makes 260g)',
        calories: '580 kcal',
        kcal: 580,
        protein: '15.58g',
        desc: 'Tender paneer cubes in a velvety tomato-butter gravy infused with rich cashew paste and aromatic kasuri methi.'
      },
      {
        id: 'paneer-bhurji',
        title: 'Paneer Bhurji',
        category: 'Meals',
        price: 278,
        mrp: 280,
        img: 'pouch-art/paneer-bhurji-front-processed.png',
        imgBack: 'pouch-art/paneer-bhurji-back-processed.png',
        jain: false,
        spice: 'Medium',
        rating: 4.9,
        reviews: 140,
        weight: '90g net (makes 250g)',
        calories: '510 kcal',
        kcal: 510,
        protein: '22.59g',
        desc: 'Crumbled cottage cheese sautéed with finely diced bell peppers, tomatoes, onions, and freshly ground Punjabi spices.'
      },
      {
        id: 'pind-ke-chhole',
        title: 'Pind Ke Chole',
        category: 'Meals',
        price: 178,
        mrp: 240,
        img: 'pouch-art/pind-ke-chhole-front-processed.png',
        imgBack: 'pouch-art/pind-ke-chhole-back-processed.png',
        jain: false,
        spice: 'Spicy',
        rating: 4.8,
        reviews: 104,
        weight: '70g net (makes 260g)',
        calories: '120 kcal',
        kcal: 120,
        protein: '5.35g',
        desc: 'Robust chickpeas simmered with roasted tea leaves, dried pomegranate seeds, and Punjabi garam masala.'
      },
      {
        id: 'pav-bhaji',
        title: 'Pav Bhaji',
        category: 'Meals',
        price: 199,
        mrp: 225,
        img: 'pouch-art/pav-bhaji-front-processed.png',
        imgBack: 'pouch-art/pav-bhaji-back-processed.png',
        jain: false,
        spice: 'Medium',
        rating: 4.9,
        reviews: 290,
        weight: '80g net (makes 250g)',
        calories: '435 kcal',
        kcal: 435,
        protein: '6.88g',
        desc: 'Mashed vegetable curry infused with authentic Mumbai tava masala and butter. Pair with toasted pav or roti.'
      },
      {
        id: 'bhindi-masala',
        title: 'Bhindi Masala',
        category: 'Meals',
        price: 230,
        mrp: 230,
        img: 'pouch-art/bhindi-masala-front-processed.png',
        imgBack: 'pouch-art/bhindi-masala-back-processed.png',
        jain: false,
        spice: 'Medium',
        rating: 4.8,
        reviews: 92,
        weight: '97g net (makes 220g)',
        calories: '460 kcal',
        kcal: 460,
        protein: '8.4g',
        desc: 'Crisp okra stir-fried with caramelized onions, roasted cumin, amchur (dry mango), and aromatic spices.'
      },
      {
        id: 'veg-kadhai',
        title: 'Veg Kadhai',
        category: 'Meals',
        price: 250,
        mrp: 255,
        img: 'pouch-art/veg-kadhai-front-processed.png',
        imgBack: 'pouch-art/veg-kadhai-back-processed.png',
        jain: false,
        spice: 'Spicy',
        rating: 4.7,
        reviews: 88,
        weight: '70g net (makes 260g)',
        calories: '430 kcal',
        kcal: 430,
        protein: '5.88g',
        desc: 'Assorted crisp vegetables and bell peppers tossed in a freshly pounded coriander and red chili kadhai masala.'
      },
      {
        id: 'veg-makhanwala',
        title: 'Veg Makhanwala',
        category: 'Meals',
        price: 250,
        mrp: 260,
        img: 'pouch-art/veg-makhanwala-front-processed.png',
        imgBack: 'pouch-art/veg-makhanwala-back-processed.png',
        jain: false,
        spice: 'Mild',
        rating: 4.9,
        reviews: 112,
        weight: '70g net (makes 260g)',
        calories: '390 kcal',
        kcal: 390,
        protein: '7.83g',
        desc: 'Garden fresh vegetables slow-cooked in a creamy, buttery tomato-cashew gravy with a hint of fragrant fenugreek.'
      },
      {
        id: 'moong-masala',
        title: 'Moong Masala',
        category: 'Meals',
        price: 190,
        mrp: 215,
        img: 'pouch-art/moong-masala-front-processed.png',
        imgBack: 'pouch-art/moong-masala-back-processed.png',
        jain: true,
        spice: 'Mild',
        rating: 4.8,
        reviews: 76,
        weight: '50g net (makes 240g)',
        calories: '150 kcal',
        kcal: 150,
        protein: '7.5g',
        desc: 'Whole green gram cooked in a light, spiced homestyle gravy. Rich in natural plant protein and dietary fiber.'
      },

      // Dals
      {
        id: 'dal-makhani',
        title: 'Dal Makhani',
        category: 'Dals',
        price: 225,
        mrp: 240,
        img: 'pouch-art/dal-makhani-front-processed.png',
        imgBack: 'pouch-art/dal-makhani-back-processed.png',
        jain: false,
        spice: 'Medium',
        rating: 4.8,
        reviews: 142,
        weight: '85g net (makes 270g)',
        calories: '460 kcal',
        kcal: 460,
        protein: '7.31g',
        desc: 'Slow-simmered black urad lentils cooked overnight with cream, butter, and gentle ginger-garlic seasoning.'
      },
      {
        id: 'dal-tadka',
        title: 'Dal Tadka',
        category: 'Dals',
        price: 185,
        mrp: 215,
        img: 'pouch-art/dal-tadka-front-processed.png',
        imgBack: 'pouch-art/dal-tadka-back-processed.png',
        jain: false,
        spice: 'Medium',
        rating: 4.9,
        reviews: 118,
        weight: '70g net (makes 260g)',
        calories: '284 kcal',
        kcal: 284,
        protein: '11.7g',
        desc: 'Yellow toor dal tempered with double-shot pure desi ghee, cumin, garlic, and Kashmiri red chilies.'
      },
      {
        id: 'dal-fry',
        title: 'Homestyle Yellow Dal Fry',
        category: 'Dals',
        price: 170,
        mrp: 205,
        img: 'pouch-art/dal-fry-front-processed.png',
        imgBack: 'pouch-art/dal-fry-back-processed.png',
        jain: true,
        spice: 'Mild',
        rating: 4.8,
        reviews: 95,
        weight: '60g net (makes 260g)',
        calories: '260 kcal',
        kcal: 260,
        protein: '10.6g',
        desc: 'Classic yellow lentils tempered with ghee, cumin seeds, tomatoes, and fresh coriander. Simple and comforting.'
      },
      {
        id: 'gujarati-dal',
        title: 'Gujarati Dal',
        category: 'Dals',
        price: 175,
        mrp: 205,
        img: 'pouch-art/gujarati-dal-front-processed.png',
        imgBack: 'pouch-art/gujarati-dal-back-processed.png',
        jain: false,   // client 13 Nov 2026: not Jain friendly
        spice: 'Sweet',
        rating: 4.9,
        reviews: 130,
        weight: '60g net (makes 260g)',
        calories: '210 kcal',
        kcal: 210,
        protein: '5.89g',
        desc: 'Sweet and tangy toor dal simmered with peanuts, jaggery, dried kokum, and whole cinnamon-clove tempering.'
      },

      // Rice & Khichdi
      {
        id: 'dal-khichdi',
        title: 'Dal Khichdi',
        category: 'Rice',
        price: 190,
        mrp: 220,
        img: 'pouch-art/dal-khichdi-front-processed.png',
        imgBack: 'pouch-art/dal-khichdi-back-processed.png',
        jain: false,
        spice: 'Mild',
        rating: 4.9,
        reviews: 184,
        weight: '67g net (makes 260g)',
        calories: '300 kcal',
        kcal: 300,
        protein: '8.13g',
        desc: 'Classic comforting yellow moong dal and basmati rice tempered with cumin and pure ghee. Feels like home in a bowl.'
      },
      {
        id: 'masala-khichdi-kadhi',
        title: 'Masala Khichdi with Kadhi',
        category: 'Rice',
        price: 170,
        mrp: 199,
        img: 'pouch-art/masala-khichdi-kadhi-front-processed.png',
        imgBack: 'pouch-art/masala-khichdi-kadhi-back-processed.png',
        jain: false,
        spice: 'Medium',
        rating: 4.8,
        reviews: 110,
        weight: '55g net (makes 280g)',
        calories: '200 kcal',
        protein: '6.1g',
        desc: 'Traditional spiced rice-lentil khichdi accompanied by sweet-tangy Gujarati yogurt kadhi.'
      },
      {
        id: 'veg-biryani',
        title: 'Veg Biryani',
        category: 'Rice',
        price: 240,
        mrp: 240,
        img: 'pouch-art/veg-biryani-front-processed.png',
        imgBack: 'pouch-art/veg-biryani-back-processed.png',
        jain: false,
        spice: 'Medium',
        rating: 4.7,
        reviews: 130,
        weight: '90g net (makes 270g)',
        calories: '450 kcal',
        kcal: 450,
        protein: '7.52g',
        desc: 'Long-grain fragrant basmati rice layered with garden vegetables, caramelized flavors, and whole aromatic spices.'
      },
      {
        id: 'jeera-rice',
        title: 'Jeera Rice',
        category: 'Rice',
        price: 150,
        mrp: 165,
        img: 'pouch-art/jeera-rice-front-processed.png',
        imgBack: 'pouch-art/jeera-rice-back-processed.png',
        jain: true,
        spice: 'Mild',
        rating: 4.8,
        reviews: 84,
        weight: '73g net (makes 250g)',
        calories: '290 kcal',
        kcal: 290,
        protein: '2.11g',
        desc: 'Fluffy long-grain aged basmati rice tempered with pure desi cow ghee and roasted royal cumin seeds.'
      },
      {
        id: 'tawa-pulao',
        title: 'Tawa Pulao',
        category: 'Rice',
        price: 220,
        mrp: 225,
        img: 'pouch-art/tawa-pulao-front-processed.png',
        imgBack: 'pouch-art/tawa-pulao-back-processed.png',
        jain: false,
        spice: 'Medium',
        rating: 4.8,
        reviews: 124,
        weight: '87g net (makes 260g)',
        calories: '360 kcal',
        kcal: 360,
        protein: '7.64g',
        desc: 'Basmati rice tossed on a high-heat iron griddle with fresh vegetables, pav bhaji masala, and butter.'
      },
      {
        id: 'fried-rice-manchurian',
        title: 'Fried Rice with Manchurian Gravy',
        category: 'Rice',
        price: 210,
        mrp: 245,
        img: 'pouch-art/fried-rice-manchurian-front-processed.png',
        imgBack: 'pouch-art/fried-rice-manchurian-back-processed.png',
        jain: false,
        spice: 'Spicy',
        rating: 4.7,
        reviews: 86,
        weight: '70g net (makes 280g)',
        calories: '275 kcal',
        protein: '7.4g',
        desc: 'Desi-Chinese wok rice tossed with scallions and paired with flavorful Manchurian gravy.'
      },
      {
        id: 'fried-rice',
        title: 'Desi Chinese Veg Fried Rice',
        category: 'Rice',
        price: 185,
        mrp: 205,
        img: 'pouch-art/fried-rice-front-processed.png',
        imgBack: 'pouch-art/fried-rice-back-processed.png',
        jain: false,
        spice: 'Medium',
        rating: 4.7,
        reviews: 78,
        weight: '70g net (makes 260g)',
        calories: '230 kcal',
        kcal: 230,
        protein: '4.7g',
        desc: 'Wok-tossed basmati rice with finely shredded cabbage, carrots, bell peppers, soy sauce, and white pepper.'
      },
      {
        id: 'schezwan-rice',
        title: 'Schezwan Fried Rice',
        category: 'Rice',
        price: 220,
        mrp: 225,
        img: 'pouch-art/schezwan-rice-front-processed.png',
        imgBack: 'pouch-art/schezwan-rice-back-processed.png',
        jain: false,
        spice: 'Spicy',
        rating: 4.8,
        reviews: 96,
        weight: '85g net (makes 260g)',
        calories: '315 kcal',
        kcal: 315,
        protein: '6.0g',
        desc: 'Wok rice tossed with authentic homemade red chili Schezwan sauce, ginger, and crunchy celery.'
      },
      {
        id: 'mexican-rice',
        title: 'Mexican Rice',
        category: 'Rice',
        price: 220,
        mrp: 230,
        img: 'pouch-art/mexican-rice-front-processed.png',
        imgBack: 'pouch-art/mexican-rice-back-processed.png',
        jain: false,
        spice: 'Medium',
        rating: 4.7,
        reviews: 65,
        weight: '70g net (makes 260g)',
        calories: '299 kcal',
        kcal: 299,
        protein: '4.2g',
        desc: 'Long-grain rice infused with ripe tomatoes, sweet corn, red kidney beans, bell peppers, and smoked paprika.'
      },

      // Breakfast
      {
        id: 'kanda-poha',
        title: 'Kanda Poha',
        category: 'Breakfast',
        price: 85,
        mrp: 140,
        img: 'pouch-art/kanda-poha-front-processed.png',
        imgBack: 'pouch-art/kanda-poha-back-processed.png',
        jain: false,
        spice: 'Mild',
        rating: 4.8,
        reviews: 98,
        weight: '100g net (makes 220g)',
        calories: '220 kcal',
        kcal: 220,
        protein: '5.0g',
        desc: 'Flattened rice tempered with crunchy peanuts, curry leaves, onions, and fresh lemon. Light yet satisfying.'
      },
      {
        id: 'jain-poha',
        title: 'Jain Poha',
        category: 'Breakfast',
        price: 95,
        mrp: 140,
        img: 'pouch-art/jain-poha-front-processed.png',
        imgBack: 'pouch-art/tex/jain-poha-back-800.webp',
        jain: true,
        spice: 'Mild',
        rating: 0,
        reviews: 0,
        weight: '100g net (makes 250g)',
        calories: '175 kcal',
        kcal: 175,
        protein: '2.6g',
        desc: 'Jain-friendly flattened rice poha with green chilli, lemon, cumin, mustard seed, turmeric and curry leaves. Just add hot water.'
      },
      {
        id: 'idli-sambar',
        title: 'Idli Sambar',
        category: 'Breakfast',
        price: 150,
        mrp: 165,
        img: 'pouch-art/idli-sambar-front-processed.png',
        imgBack: 'pouch-art/idli-sambar-back-processed.png',
        jain: false,   // client 13 Nov 2026: not Jain friendly
        spice: 'Mild',
        rating: 4.9,
        reviews: 160,
        weight: '55g net (makes 240g)',
        calories: '230 kcal',
        kcal: 230,
        protein: '4.0g',
        desc: 'Pillowy mini steamed idlis accompanied by aromatic vegetable lentil sambar. Authentic Udupi taste.'
      },
      {
        id: 'upma',
        title: 'Upma',
        category: 'Breakfast',
        price: 70,
        mrp: 140,
        img: 'pouch-art/upma-front-processed.png',
        imgBack: 'pouch-art/upma-back-processed.png',
        jain: false,
        spice: 'Mild',
        rating: 4.8,
        reviews: 90,
        weight: '60g net (makes 230g)',
        calories: '150 kcal',
        kcal: 150,
        protein: '2.19g',
        desc: 'Roasted semolina tempered with mustard seeds, curry leaves, ginger, cashews, and garden vegetables in pure ghee.'
      },
      {
        id: 'mumbai-misal',
        title: 'Mumbai Misal',
        category: 'Breakfast',
        price: 188,
        mrp: 210,
        img: 'pouch-art/mumbai-misal-front-processed.png',
        imgBack: 'pouch-art/mumbai-misal-back-processed.png',
        jain: false,
        spice: 'Spicy',
        rating: 4.9,
        reviews: 145,
        weight: '50g net (makes 260g)',
        calories: '250 kcal',
        kcal: 250,
        protein: '5g',
        desc: 'Sprouted moth beans simmered in a rassa (curry). Perfect with pav and crunchy farsan.'
      },

      // Soups
      {
        id: 'tomato-soup',
        title: 'Tomato Soup',
        category: 'Soups',
        price: 75,
        mrp: 120,
        img: 'pouch-art/tomato-soup-front-processed.png',
        imgBack: 'pouch-art/tomato-soup-back-processed.png',
        jain: false,
        spice: 'Mild',
        rating: 4.6,
        reviews: 75,
        weight: '30g net (makes 200ml)',
        calories: '100 kcal',
        kcal: 100,
        protein: '2.09g',
        desc: 'Silky farm-fresh tomato soup lightly seasoned with black pepper and aromatic herbs.'
      },
      {
        id: 'sweet-corn-soup',
        title: 'Sweet & Corn Soup',
        category: 'Soups',
        price: 75,
        mrp: 120,
        img: 'pouch-art/sweet-corn-soup-front-processed.png',
        imgBack: 'pouch-art/sweet-corn-soup-back-processed.png',
        jain: false,
        spice: 'Mild',
        rating: 4.8,
        reviews: 82,
        weight: '30g net (makes 220ml)',
        calories: '100 kcal',
        kcal: 100,
        protein: '0.89g',
        desc: 'Velvety soup loaded with crushed tender American sweet corn kernels, spring onions, and gentle white pepper.'
      },
      {
        id: 'hot-and-sour-soup',
        title: 'Hot & Sour Soup',
        category: 'Soups',
        price: 75,
        mrp: 120,
        img: 'pouch-art/hot-and-sour-soup-front-processed.png',
        imgBack: 'pouch-art/hot-and-sour-soup-back-processed.png',
        jain: false,
        spice: 'Spicy',
        rating: 4.7,
        reviews: 68,
        weight: '30g net (makes 220ml)',
        calories: '110 kcal',
        kcal: 110,
        protein: '1.04g',
        desc: 'Tangy soup infused with dark soy, vinegar, black pepper, shredded cabbage, carrots, and mushrooms.'
      },

      // Desserts
      {
        id: 'gajar-halwa',
        title: 'Gajar Halwa',
        category: 'Desserts',
        price: 195,
        mrp: 195,
        img: 'pouch-art/gajar-halwa-front-processed.png',
        imgBack: 'pouch-art/gajar-halwa-back-processed.png',
        jain: false,
        spice: 'Sweet',
        rating: 5.0,
        reviews: 240,
        weight: '85g net (makes 180g)',
        calories: '430 kcal',
        kcal: 430,
        protein: '4.79g',
        desc: 'Sweet winter carrots slow-cooked in pure cow ghee, whole milk mawa, cardamom, and roasted cashews.'
      },
      {
        id: 'aam-ras',
        title: 'Aam Ras',
        category: 'Desserts',
        price: 285,
        mrp: 285,
        img: 'pouch-art/aam-ras-front-processed.png',
        imgBack: 'pouch-art/aam-ras-back-processed.png',
        jain: true,
        spice: 'Sweet',
        rating: 4.9,
        reviews: 195,
        weight: '60g net (makes 200ml)',
        calories: '70 kcal',
        kcal: 70,
        protein: '0.22g',
        desc: '100% natural pulp crafted from authentic Ratnagiri Alphonso mangoes. Zero artificial essence.'
      },
      {
        id: 'rawa-sheera',
        title: 'Rawa Sheera',
        category: 'Desserts',
        price: 170,
        mrp: 170,
        img: 'pouch-art/rawa-sheera-front-processed.png',
        imgBack: 'pouch-art/rawa-sheera-back-processed.png',
        jain: true,
        spice: 'Sweet',
        rating: 4.9,
        reviews: 115,
        weight: '85g net (makes 190g)',
        calories: '284 kcal',
        kcal: 284,
        protein: '5.19g',
        desc: 'Golden roasted semolina simmered with pure cow ghee, milk, saffron strands, cardamom, and plump raisins.'
      },

      // Jain versions of single dishes that magicmeals.shop sells (price and text copied from there; Jain packs use the client's Jain mockups).
      // calories / protein per serving = the Nutrition panel printed on each pack (tools/sync-nutrition.py); no reviews yet.
      {
        id: 'jain-dal-khichdi',
        title: 'Jain Dal Khichdi',
        category: 'Rice',
        price: 195,
        mrp: 195,
        img: 'pouch-art/jain-dal-khichdi-front-processed.png',
        imgBack: 'pouch-art/jain-dal-khichdi-back-processed.png',
        jain: true,
        spice: 'Mild',
        rating: 0,
        reviews: 0,
        weight: '67g net (makes 250g)',
        calories: '290 kcal',
        kcal: 290,
        protein: '6.9g',
        desc: 'Enjoy wholesome comfort food with Jain Dal Khichdi by Magic Meals. Made without onion and garlic, this ready-to-eat sattvik meal is perfect for travel, office lunches, quick dinners, and healthy eating. Just add hot water and enjoy delicious homemade-style khichdi in minutes.'
      },
      {
        id: 'jain-dal-makhani',
        title: 'Jain Dal Makhani',
        category: 'Dals',
        price: 240,
        mrp: 240,
        img: 'pouch-art/jain-dal-makhani-front-processed.png',
        imgBack: 'pouch-art/jain-dal-makhani-back-processed.png',
        jain: true,
        spice: 'Medium',
        rating: 0,
        reviews: 0,
        weight: '85g net (makes 250g)',
        calories: '340 kcal',
        kcal: 340,
        protein: '11.7g',
        desc: 'Enjoy rich Punjabi flavors with Jain Dal Makhani by Magic Meals. Made without onion and garlic, this ready-to-eat sattvik curry is perfect for travel, office lunches, quick dinners, and instant meal cravings. Just add hot water and enjoy creamy dal makhani in minutes.'
      },
      {
        id: 'jain-masala-khichdi-kadhi',
        title: 'Jain Masala Khichdi Kadhi',
        category: 'Rice',
        price: 175,
        mrp: 175,
        img: 'pouch-art/jain-masala-khichdi-kadhi-front-processed.png',
        imgBack: 'pouch-art/jain-masala-khichdi-kadhi-back-processed.png',
        jain: true,
        spice: 'Medium',
        rating: 0,
        reviews: 0,
        weight: '55g net (makes 250g)',
        calories: '160 kcal',
        kcal: 160,
        protein: '1.68g',
        desc: 'Enjoy the comforting taste of Jain Masala Khichdi Kadhi by Magic Meals. Made without onion and garlic, this ready-to-eat sattvik meal combines flavorful masala khichdi with delicious kadhi for a wholesome Indian dining experience. Just add hot water and enjoy in minutes.'
      },
      {
        id: 'jain-paneer-bhurji',
        title: 'Jain Paneer Bhurji',
        category: 'Meals',
        price: 290,
        mrp: 290,
        img: 'pouch-art/jain-paneer-bhurji-front-processed.png',
        imgBack: 'pouch-art/jain-paneer-bhurji-back-processed.png',
        jain: true,
        spice: 'Medium',
        rating: 0,
        reviews: 0,
        weight: '90g net (makes 250g)',
        calories: '170 kcal',
        protein: '8.34g',
        desc: 'Enjoy rich flavors and wholesome goodness with Jain Paneer Bhurji by Magic Meals. Made without onion and garlic, this ready-to-eat sattvik meal is perfect for quick lunches, dinners, travel, and office meals. Just add hot water and enjoy authentic taste in minutes.'
      },
      {
        id: 'jain-paneer-butter-masala',
        title: 'Jain Paneer Butter Masala',
        category: 'Meals',
        price: 270,
        mrp: 270,
        img: 'pouch-art/jain-paneer-butter-masala-front-processed.png',
        imgBack: 'pouch-art/jain-paneer-butter-masala-back-processed.png',
        jain: true,
        spice: 'Medium',
        rating: 0,
        reviews: 0,
        weight: '83g net (makes 250g)',
        calories: '200 kcal',
        protein: '5.58g',
        desc: 'Enjoy rich restaurant-style flavor with Jain Paneer Butter Masala by Magic Meals. Made without onion and garlic, this ready-to-eat sattvik curry is perfect for quick meals, travel, office lunches, and dinner cravings. Just add hot water and enjoy authentic taste in minutes.'
      },
      {
        id: 'jain-pav-bhaji',
        title: 'Jain Pav Bhaji',
        category: 'Meals',
        price: 220,
        mrp: 220,
        img: 'pouch-art/jain-pav-bhaji-front-processed.png',
        imgBack: 'pouch-art/jain-pav-bhaji-back-processed.png',
        jain: true,
        spice: 'Medium',
        rating: 0,
        reviews: 0,
        weight: '80g net (makes 250g)',
        calories: '100 kcal',
        kcal: 100,
        protein: '2.14g',
        desc: 'Enjoy the iconic taste of Mumbai street food in a Jain-friendly version with Jain Pav Bhaji by Magic Meals. Made without onion and garlic, this ready-to-eat meal delivers rich flavor and convenience. Just add hot water and enjoy a delicious meal in minutes.'
      },
      {
        id: 'jain-pind-ke-chhole',
        title: 'Jain Pind Ke Chole',
        category: 'Meals',
        price: 260,
        mrp: 260,
        img: 'pouch-art/jain-pind-ke-chhole-front-processed.png',
        imgBack: 'pouch-art/jain-pind-ke-chhole-back-processed.png',
        jain: true,
        spice: 'Spicy',
        rating: 0,
        reviews: 0,
        weight: '70g net (makes 250g)',
        calories: '320 kcal',
        kcal: 320,
        protein: '12.6g',
        desc: 'Enjoy authentic Punjabi flavors with Jain Pind ke Chole by Magic Meals. Made without onion and garlic, this ready-to-eat sattvik curry is perfect for travel, office meals, quick lunches, and dinner cravings. Just add hot water and enjoy rich Indian taste in minutes.'
      },
      {
        id: 'jain-rajma-masala',
        title: 'Jain Rajma Masala',
        category: 'Meals',
        price: 235,
        mrp: 235,
        img: 'pouch-art/jain-rajma-masala-front-processed.png',
        imgBack: 'pouch-art/jain-rajma-masala-back-processed.png',
        jain: true,
        spice: 'Medium',
        rating: 0,
        reviews: 0,
        weight: '70g net (makes 250g)',
        calories: '100 kcal',
        kcal: 100,
        protein: '3.42g',
        desc: 'Enjoy the rich and comforting taste of Jain Rajma Masala by Magic Meals. Made without onion and garlic, this ready-to-eat sattvik curry is perfect for quick lunches, dinners, travel, and office meals. Just add hot water and enjoy authentic Indian flavors in minutes.'
      },
      {
        id: 'jain-schezwan-rice',
        title: 'Jain Schezwan Rice',
        category: 'Rice',
        price: 190,
        mrp: 190,
        img: 'pouch-art/jain-schezwan-rice-front-processed.png',
        imgBack: 'pouch-art/jain-schezwan-rice-back-processed.png',
        jain: true,
        spice: 'Spicy',
        rating: 0,
        reviews: 0,
        weight: '65g net (makes 250g)',
        calories: '240 kcal',
        kcal: 240,
        protein: '4.57g',
        desc: 'Enjoy Indo-Chinese flavors with Jain Schezwan Rice by Magic Meals. Made without onion and garlic, this ready-to-eat sattvik rice meal is perfect for travel, office lunches, quick dinners, and instant food cravings. Just add hot water and enjoy delicious schezwan rice in minutes.'
      },
      {
        id: 'jain-upma',
        title: 'Jain Upma',
        category: 'Breakfast',
        price: 80,
        mrp: 80,
        img: 'pouch-art/jain-upma-front-processed.png',
        imgBack: 'pouch-art/jain-upma-back-processed.png',
        jain: true,
        spice: 'Mild',
        rating: 0,
        reviews: 0,
        weight: '60g net (makes 250g)',
        calories: '150 kcal',
        kcal: 150,
        protein: '2.19g',
        desc: 'Enjoy a wholesome and quick meal with Jain Instant Upma by Magic Meals. Made without onion and garlic, this ready-to-eat sattvik breakfast is perfect for Jain diets, travel, and busy lifestyles. Just add hot water and enjoy authentic taste in minutes.'
      },
      {
        id: 'jain-veg-biryani',
        title: 'Jain Veg Biryani',
        category: 'Rice',
        price: 240,
        mrp: 240,
        img: 'pouch-art/jain-veg-biryani-front-processed.png',
        imgBack: 'pouch-art/jain-veg-biryani-back-processed.png',
        jain: true,
        spice: 'Medium',
        rating: 0,
        reviews: 0,
        weight: '90g net (makes 250g)',
        calories: '160 kcal',
        kcal: 160,
        protein: '2.62g',
        desc: 'Enjoy the rich aroma and authentic taste of Jain Veg Biryani by Magic Meals. Made without onion and garlic, this ready-to-eat sattvik rice meal is perfect for travel, office lunches, quick dinners, and instant food cravings. Just add hot water and enjoy flavorful biryani in minutes.'
      },
      {
        id: 'jain-veg-kadhai',
        title: 'Jain Veg Kadhai',
        category: 'Meals',
        price: 260,
        mrp: 260,
        img: 'pouch-art/jain-veg-kadhai-front-processed.png',
        imgBack: 'pouch-art/jain-veg-kadhai-back-processed.png',
        jain: true,
        spice: 'Spicy',
        rating: 0,
        reviews: 0,
        weight: '70g net (makes 250g)',
        calories: '430 kcal',
        kcal: 430,
        protein: '5.88g',
        desc: 'Enjoy bold Indian flavors with Jain Veg Kadhai by Magic Meals. Made without onion and garlic, this ready-to-eat sattvik curry is perfect for travel, office lunches, quick dinners, and instant meal cravings. Just add hot water and enjoy restaurant-style taste in minutes.'
      },
      {
        id: 'jain-veg-makhanwala',
        title: 'Jain Veg Makhanwala',
        category: 'Meals',
        price: 260,
        mrp: 260,
        img: 'pouch-art/jain-veg-makhanwala-front-processed.png',
        imgBack: 'pouch-art/jain-veg-makhanwala-back-processed.png',
        jain: true,
        spice: 'Mild',
        rating: 0,
        reviews: 0,
        weight: '70g net (makes 250g)',
        calories: '130 kcal',
        kcal: 130,
        protein: '2.30g',
        desc: 'Enjoy rich North Indian flavors with Jain Veg Makhanwala by Magic Meals. Made without onion and garlic, this ready-to-eat sattvik curry is perfect for travel, office meals, quick lunches, and dinner cravings. Just add hot water and enjoy delicious restaurant-style taste in minutes.'
      },
      // Meal Combos
      {
        id: 'south-indian-breakfast-combo',
        title: 'South Indian Breakfast Combo (Idli Sambar + Upma)',
        category: 'Combos',
        price: 200,
        mrp: 350,
        img: 'assets/combos/combo_idli_upma.jpg',
        jain: false,
        spice: 'Mild',
        rating: 4.9,
        reviews: 82,
        weight: '115g net (makes 470g)',
        calories: '385 kcal',
        protein: '6.2g',
        desc: 'Traditional morning pairing: 1x South Indian Idli Sambar (makes 250g) + 1x Homestyle Vegetable Upma (makes 220g).'
      },
      {
        id: 'maharashtrian-nashta-combo',
        title: 'Maharashtrian Nashta Combo (Kanda Poha + Mumbai Misal)',
        category: 'Combos',
        price: 235,
        mrp: 330,
        img: 'assets/combos/combo_poha_misal.jpg',
        jain: false,
        spice: 'Spicy',
        rating: 4.8,
        reviews: 69,
        weight: '150g net (makes 480g)',
        calories: '470 kcal',
        protein: '10.0g',
        desc: 'Classic Mumbai breakfast duo: 1x Homestyle Kanda Poha (makes 220g) + 1x Mumbai Misal (makes 260g).'
      },
      {
        id: 'fiesta-bowl-combo',
        title: 'Fiesta Bowl Combo (Sweet Corn Soup + Mexican Rice)',
        category: 'Combos',
        price: 265,
        mrp: 340,
        img: 'assets/combos/combo_soup_mexican_rice.jpg',
        jain: false,
        spice: 'Medium',
        rating: 4.8,
        reviews: 58,
        weight: '100g net (makes 480g)',
        calories: '403 kcal',
        protein: '5.1g',
        desc: 'Global flavors comfort set: 1x Creamy Sweet Corn Vegetable Soup (makes 220ml) + 1x Mexican Rice (makes 260g).'
      },
      {
        id: 'dinner-dessert-combo',
        title: 'Dinner & Dessert Combo (Dal Khichdi + Gajar Halwa)',
        category: 'Combos',
        price: 340,
        mrp: 370,
        img: 'assets/combos/combo_khichdi_gajar_halwa.jpg',
        jain: false,
        spice: 'Sweet',
        rating: 5.0,
        reviews: 104,
        weight: '152g net (makes 440g)',
        calories: '731 kcal',
        protein: '12.9g',
        desc: 'Ultimate comfort meal: 1x Pure Ghee Comforting Dal Khichdi (makes 260g) + 1x Slow-Cooked Winter Gajar Ka Halwa with mawa & cashews (makes 180g).'
      },
      {
        id: 'indo-chinese-feast-combo',
        title: 'Indo-Chinese Feast Combo (Hot & Sour Soup + Manchurian Fried Rice)',
        category: 'Combos',
        price: 255,
        mrp: 360,
        img: 'assets/combos/combo_hot_sour_manchurian.jpg',
        jain: false,
        spice: 'Spicy',
        rating: 4.8,
        reviews: 63,
        weight: '100g net (makes 500g)',
        calories: '381 kcal',
        protein: '8.4g',
        desc: 'Tangy and savory desi-Chinese combo: 1x Vegetable Hot & Sour Soup (makes 220ml) + 1x Wok Fried Rice with Manchurian Gravy (makes 280g).'
      },
      // Combos from the client's list. Price, text and photo are copied from magicmeals.shop; mrp = price (no markdown on the live store).
      // calories / protein = sum of its pouches' per-serving values (tools/sync-nutrition.py; a combo has no label of its own); no reviews yet.
      {
        id: 'north-indian-combo-paneer-butter-masala-jeera-rice-rawa-sheera',
        title: 'North Indian Combo (Paneer Butter Masala + Jeera Rice + Rawa Sheera)',
        category: 'Combos',
        price: 525,
        mrp: 525,
        img: 'assets/combos/north-indian-combo-paneer-butter-masala-jeera-rice-rawa-sheera.jpeg',
        jain: false,
        spice: 'Medium',
        rating: 0,
        reviews: 0,
        weight: '241g net (makes 650g)',
        calories: '1058 kcal',
        protein: '22.9g',
        desc: 'Enjoy a complete North Indian feast anytime, anywhere with the Magic Meals North Indian Combo featuring Paneer Butter Masala, Jeera Rice, and Rawa Sheera. This wholesome ready-to-eat combo combines a rich curry, aromatic rice, and a traditional dessert for a satisfying meal experience in minutes.'
      },
      {
        id: 'north-indian-combo-paneer-butter-masala-tawa-pulao-rawa-sheera',
        title: 'North Indian Combo (Paneer Butter Masala + Tawa Pulao + Rawa Sheera)',
        category: 'Combos',
        price: 585,
        mrp: 585,
        img: 'assets/combos/north-indian-combo-paneer-butter-masala-tawa-pulao-rawa-sheera.jpg',
        jain: false,
        spice: 'Medium',
        rating: 0,
        reviews: 0,
        weight: '255g net (makes 710g)',
        calories: '1127 kcal',
        protein: '28.4g',
        desc: 'Enjoy a restaurant-style North Indian meal at home or on the go with the Magic Meals North Indian Combo featuring creamy Paneer Butter Masala, flavorful Tawa Pulao, and soft, sweet Rawa Sheera dessert. A wholesome ready-to-eat combo meal perfect for lunch, dinner, travel, and office breaks.'
      },
      {
        id: 'north-indian-combo-paneer-butter-masala-veg-biryani-rawa-sheera',
        title: 'North Indian Combo (Paneer Butter Masala + Veg Biryani + Rawa Sheera)',
        category: 'Combos',
        price: 590,
        mrp: 590,
        img: 'assets/combos/north-indian-combo-paneer-butter-masala-veg-biryani-rawa-sheera.jpg',
        jain: false,
        spice: 'Medium',
        rating: 0,
        reviews: 0,
        weight: '258g net (makes 720g)',
        calories: '1218 kcal',
        protein: '28.3g',
        desc: 'Turn any day into a feast with the Magic Meals North Indian Combo featuring creamy Paneer Butter Masala, fragrant Veg Biryani, and soft, sweet Rawa Sheera dessert. A wholesome ready-to-eat combo meal perfect for lunch, dinner, travel, and indulgent cravings.'
      },
      {
        id: 'comfort-combo-rajma-masala-jeera-rice-gajar-halwa',
        title: 'Comfort Combo (Rajma Masala + Jeera Rice + Gajar Halwa)',
        category: 'Combos',
        price: 530,
        mrp: 530,
        img: 'assets/combos/comfort-combo-rajma-masala-jeera-rice-gajar-halwa.jpeg',
        jain: false,
        spice: 'Medium',
        rating: 0,
        reviews: 0,
        weight: '253g net (makes 650g)',
        calories: '1161 kcal',
        protein: '19.8g',
        desc: 'Enjoy the comforting flavors of North India with the Magic Meals Desi Lunch Box featuring rich Rajma Masala, aromatic Jeera Rice, and delicious Gajar Halwa dessert. A wholesome ready-to-eat combo meal perfect for lunch, travel, office, and instant hunger cravings.'
      },
      {
        id: 'comfort-combo-rajma-masala-tawa-pulao-gajar-halwa',
        title: 'Comfort Combo (Rajma Masala + Tawa Pulao + Gajar Halwa)',
        category: 'Combos',
        price: 590,
        mrp: 590,
        img: 'assets/combos/comfort-combo-rajma-masala-tawa-pulao-gajar-halwa.jpg',
        jain: false,
        spice: 'Medium',
        rating: 0,
        reviews: 0,
        weight: '267g net (makes 690g)',
        calories: '1230 kcal',
        protein: '25.3g',
        desc: 'Bring home-style comfort to any mealtime with the Magic Meals Comfort Combo featuring hearty Rajma Masala, flavorful Tawa Pulao, and delicious Gajar Halwa dessert. A wholesome ready-to-eat combo meal perfect for lunch, travel, office, and instant hunger cravings.'
      },
      {
        id: 'comfort-combo-rajma-masala-fried-rice-with-manchurian-gravy-gajar-halwa',
        title: 'Comfort Combo (Rajma Masala + Fried Rice with Manchurian Gravy + Gajar Halwa)',
        category: 'Combos',
        price: 580,
        mrp: 580,
        img: 'assets/combos/comfort-combo-rajma-masala-fried-rice-with-manchurian-gravy-gajar-halwa.jpg',
        jain: false,
        spice: 'Spicy',
        rating: 0,
        reviews: 0,
        weight: '250g net (makes 710g)',
        calories: '1146 kcal',
        protein: '25.1g',
        desc: 'Can’t pick between desi and Indo-Chinese? Get both with the Magic Meals Comfort Combo featuring hearty Rajma Masala, Fried Rice with Manchurian Gravy, and delicious Gajar Halwa dessert. A wholesome ready-to-eat combo meal perfect for lunch, travel, office, and instant hunger cravings.'
      },
      {
        id: 'homestyle-combo-veg-makhanwala-jeera-rice-gajar-halwa',
        title: 'Homestyle Combo (Veg Makhanwala + Jeera Rice + Gajar Halwa)',
        category: 'Combos',
        price: 535,
        mrp: 535,
        img: 'assets/combos/homestyle-combo-veg-makhanwala-jeera-rice-gajar-halwa.jpeg',
        jain: false,
        spice: 'Mild',
        rating: 0,
        reviews: 0,
        weight: '228g net (makes 650g)',
        calories: '1108 kcal',
        protein: '14.7g',
        desc: 'Savor the comforting taste of home with the Magic Meals Homestyle Combo featuring creamy Veg Makhanwala, aromatic Jeera Rice, and rich Gajar Halwa. A wholesome ready-to-eat Indian meal perfect for lunch, dinner, travel, office meals, and instant cravings.'
      },
      {
        id: 'homestyle-combo-veg-makhanwala-tawa-pulao-gajar-halwa',
        title: 'Homestyle Combo (Veg Makhanwala + Tawa Pulao + Gajar Halwa)',
        category: 'Combos',
        price: 599,
        mrp: 599,
        img: 'assets/combos/homestyle-combo-veg-makhanwala-tawa-pulao-gajar-halwa.jpg',
        jain: false,
        spice: 'Medium',
        rating: 0,
        reviews: 0,
        weight: '242g net (makes 700g)',
        calories: '1177 kcal',
        protein: '20.3g',
        desc: 'Get the feel of a home-cooked meal in minutes with the Magic Meals Homestyle Combo featuring rich Veg Makhanwala, flavorful Tawa Pulao, and sweet Gajar Halwa dessert. A wholesome ready-to-eat combo meal perfect for lunch, travel, office, and instant hunger cravings.'
      },
      {
        id: 'homestyle-combo-veg-makhanwala-veg-biryani-gajar-halwa',
        title: 'Homestyle Combo (Veg Makhanwala + Veg Biryani + Gajar Halwa)',
        category: 'Combos',
        price: 605,
        mrp: 605,
        img: 'assets/combos/homestyle-combo-veg-makhanwala-veg-biryani-gajar-halwa.jpg',
        jain: false,
        spice: 'Medium',
        rating: 0,
        reviews: 0,
        weight: '245g net (makes 710g)',
        calories: '1268 kcal',
        protein: '20.1g',
        desc: 'Bring a family-style spread to your table in minutes with the Magic Meals Homestyle Combo featuring rich Veg Makhanwala, fragrant Veg Biryani, and sweet Gajar Halwa dessert. A wholesome ready-to-eat combo meal perfect for lunch, dinner, travel, and instant hunger cravings.'
      },
      {
        id: 'street-style-combo-pav-bhaji-rawa-sheera',
        title: 'Street Style Combo (Pav Bhaji + Rawa Sheera)',
        category: 'Combos',
        price: 330,
        mrp: 330,
        img: 'assets/combos/street-style-combo-pav-bhaji-rawa-sheera.jpeg',
        jain: false,
        spice: 'Medium',
        rating: 0,
        reviews: 0,
        weight: '165g net (makes 400g)',
        calories: '719 kcal',
        protein: '12.1g',
        desc: 'Savor the perfect combination of Mumbai-style Pav Bhaji and delicious sweet Rawa Sheera with the Magic Meals Desi Lunch Box. A comforting ready-to-eat meal combo ideal for lunch, travel, office meals, and instant cravings.'
      },
      {
        id: 'protein-veg-combo-paneer-bhurji-jeera-rice-aam-ras',
        title: 'Protein Veg Combo (Paneer Bhurji + Jeera Rice + Aam Ras)',
        category: 'Combos',
        price: 645,
        mrp: 645,
        img: 'assets/combos/protein-veg-combo-paneer-bhurji-jeera-rice-aam-ras.jpeg',
        jain: false,
        spice: 'Medium',
        rating: 0,
        reviews: 0,
        weight: '223g net (makes 750g)',
        calories: '874 kcal',
        protein: '24.9g',
        desc: 'Enjoy a delicious and protein-rich Indian meal combo featuring Paneer Bhurji, aromatic Jeera Rice, and sweet refreshing Aamras. The Magic Meals Protein Veg Combo is perfect for lunch, dinner, travel, office meals, and instant hunger cravings.'
      },
      {
        id: 'protein-veg-combo-paneer-bhurji-veg-biryani-aam-ras',
        title: 'Protein Veg Combo (Paneer Bhurji + Veg Biryani + Aam Ras)',
        category: 'Combos',
        price: 720,
        mrp: 720,
        img: 'assets/combos/protein-veg-combo-paneer-bhurji-veg-biryani-aam-ras.jpg',
        jain: false,
        spice: 'Medium',
        rating: 0,
        reviews: 0,
        weight: '240g net (makes 720g)',
        calories: '1034 kcal',
        protein: '30.3g',
        desc: 'Power through your day with the Magic Meals Protein Veg Combo featuring protein-rich Paneer Bhurji, fragrant Veg Biryani, and sweet mango Aamras dessert. A wholesome ready-to-eat combo meal perfect for lunch, dinner, travel, office, and instant hunger cravings.'
      },
      {
        id: 'protein-veg-combo-paneer-bhurji-tawa-pulao-aam-ras',
        title: 'Protein Veg Combo (Paneer Bhurji + Tawa Pulao + Aam Ras)',
        category: 'Combos',
        price: 720,
        mrp: 720,
        img: 'assets/combos/protein-veg-combo-paneer-bhurji-tawa-pulao-aam-ras.jpg',
        jain: false,
        spice: 'Medium',
        rating: 0,
        reviews: 0,
        weight: '237g net (makes 710g)',
        calories: '943 kcal',
        protein: '30.4g',
        desc: 'Keep your energy up with the Magic Meals Protein Veg Combo featuring protein-rich Paneer Bhurji, flavorful Tawa Pulao, and sweet mango Aamras dessert. A wholesome ready-to-eat combo meal perfect for lunch, dinner, travel, office, and instant hunger cravings.'
      },
      {
        id: 'punjabi-swaad-combo-pind-ke-chole-jeera-rice-gajar-halwa',
        title: 'Punjabi Swaad Combo (Pind Ke Chole + Jeera Rice + Gajar Halwa)',
        category: 'Combos',
        price: 470,
        mrp: 470,
        img: 'assets/combos/punjabi-swaad-combo-pind-ke-chole-jeera-rice-gajar-halwa.jpeg',
        jain: false,
        spice: 'Spicy',
        rating: 0,
        reviews: 0,
        weight: '228g net (makes 650g)',
        calories: '834 kcal',
        protein: '12.2g',
        desc: 'Experience authentic Punjabi flavors with the Magic Meals Punjabi Swaad Combo featuring Pind Ke Chole, aromatic Jeera Rice, and delicious Gajar Halwa. A complete ready-to-eat vegetarian meal perfect for lunch, dinner, travel, office meals, and quick cravings.'
      },
      {
        id: 'punjabi-swaad-pind-ke-chole-tawa-pulao-gajar-halwa',
        title: 'Punjabi Swaad (Pind Ke Chole + Tawa Pulao + Gajar Halwa)',
        category: 'Combos',
        price: 535,
        mrp: 535,
        img: 'assets/combos/punjabi-swaad-pind-ke-chole-tawa-pulao-gajar-halwa.jpg',
        jain: false,
        spice: 'Spicy',
        rating: 0,
        reviews: 0,
        weight: '242g net (makes 700g)',
        calories: '903 kcal',
        protein: '17.8g',
        desc: 'Taste the bold, tangy flavors of Punjab with the Magic Meals Punjabi Swaad Combo featuring Pind Ke Chole, flavorful Tawa Pulao, and sweet Gajar Halwa dessert. A wholesome ready-to-eat combo meal perfect for lunch, travel, office, and instant hunger cravings.'
      },
      {
        id: 'punjabi-swaad-pind-ke-chole-veg-biryani-gajar-halwa',
        title: 'Punjabi Swaad (Pind Ke Chole + Veg Biryani + Gajar Halwa)',
        category: 'Combos',
        price: 540,
        mrp: 540,
        img: 'assets/combos/punjabi-swaad-pind-ke-chole-veg-biryani-gajar-halwa.jpg',
        jain: false,
        spice: 'Spicy',
        rating: 0,
        reviews: 0,
        weight: '245g net (makes 710g)',
        calories: '994 kcal',
        protein: '17.7g',
        desc: 'Enjoy the hearty flavors of Punjab with the Magic Meals Punjabi Swaad Combo featuring Pind Ke Chole, fragrant Veg Biryani, and sweet Gajar Halwa dessert. A wholesome ready-to-eat combo meal perfect for lunch, dinner, travel, office, and instant hunger cravings.'
      },
      {
        id: 'classic-dinner-combo-tomato-soup-dal-makhani-jeera-rice',
        title: 'Classic Dinner Combo (Tomato Soup + Dal Makhani + Jeera Rice)',
        category: 'Combos',
        price: 400,
        mrp: 400,
        img: 'assets/combos/classic-dinner-combo-tomato-soup-dal-makhani-jeera-rice.jpeg',
        jain: false,
        spice: 'Medium',
        rating: 0,
        reviews: 0,
        weight: '188g net (makes 830g)',
        calories: '853 kcal',
        protein: '11.5g',
        desc: 'Enjoy a wholesome and satisfying dinner with the Magic Meals Classic Dinner Combo. Featuring a comforting Tomato Soup, rich and creamy Dal Makhani, and aromatic Jeera Rice, this combo offers a complete restaurant-style meal that’s ready in minutes.'
      },
      {
        id: 'royal-combo-veg-biryani-rawa-sheera',
        title: 'Biryani Royale (Veg Biryani + Rawa Sheera)',
        category: 'Combos',
        price: 355,
        mrp: 355,
        img: 'assets/combos/royal-combo-veg-biryani-rawa-sheera.jpeg',
        jain: false,
        spice: 'Medium',
        rating: 0,
        reviews: 0,
        weight: '175g net (makes 400g)',
        calories: '734 kcal',
        protein: '12.7g',
        desc: 'Treat yourself to a flavorful royal meal with the Magic Meals Royal Combo featuring aromatic Veg Biryani paired with delicious Rawa Sheera. A satisfying ready-to-eat vegetarian combo perfect for lunch, dinner, travel, and festive cravings.'
      },
      {
        id: 'royal-combo-tawa-pulao-aam-ras',
        title: 'Royal Combo (Tawa Pulao + Aam Ras)',
        category: 'Combos',
        price: 455,
        mrp: 455,
        img: 'assets/combos/royal-combo-tawa-pulao-aam-ras.jpeg',
        jain: false,
        spice: 'Medium',
        rating: 0,
        reviews: 0,
        weight: '147g net (makes 500g)',
        calories: '429 kcal',
        protein: '7.9g',
        desc: 'Enjoy a delicious Indian feast with the Magic Meals Royal Combo featuring flavorful Tawa Pulav paired with rich and refreshing Aam Ras. A perfect ready-to-eat vegetarian combo crafted for quick meals, travel, and satisfying cravings.'
      },
      {
        id: 'comfort-night-combo-dal-fry-jeera-rice',
        title: 'Comfort Night Combo (Dal Fry + Jeera Rice)',
        category: 'Combos',
        price: 300,
        mrp: 300,
        img: 'assets/combos/comfort-night-combo-dal-fry-jeera-rice.jpeg',
        jain: true,
        spice: 'Mild',
        rating: 0,
        reviews: 0,
        weight: '133g net (makes 500g)',
        calories: '552 kcal',
        protein: '12.7g',
        desc: 'End your day with a simple, satisfying meal with the Magic Meals Comfort Night Combo, featuring Jain Dal Fry and Jeera Rice. This ready-to-eat combo combines wholesome lentils and aromatic cumin rice, making it the perfect comfort meal for dinner, travel, office lunches, hostel stays, and quick hunger cravings.'
      },
      // The three combos from the client's list that are not on magicmeals.shop: picture composed from the real pouch fronts,
      // description wording is ours (steps are the dishes' own). Prices confirmed by the client.
      {
        id: 'comfort-combo-rajma-masala-veg-biryani-gajar-halwa',
        title: 'Comfort Combo (Rajma Masala + Veg Biryani + Gajar Halwa)',
        category: 'Combos',
        price: 599,   // client price sheet, 2 Dec 2026
        mrp: 599,
        img: 'assets/combos/comfort-combo-rajma-masala-veg-biryani-gajar-halwa.jpg',
        jain: false,
        spice: 'Medium',
        rating: 0,
        reviews: 0,
        weight: '270g net (makes 700g)',
        calories: '1321 kcal',
        protein: '25.2g',
        desc: 'Enjoy a wholesome ready-to-eat meal with the Magic Meals Comfort Combo featuring Rajma Masala, Veg Biryani and Gajar Halwa. Just add hot water to each pouch and enjoy in minutes.'
      },
      {
        id: 'street-style-combo-pav-bhaji-tawa-pulao',
        title: 'Street Style Combo (Pav Bhaji + Tawa Pulao)',
        category: 'Combos',
        price: 380,   // confirmed by the client
        mrp: 380,
        img: 'assets/combos/street-style-combo-pav-bhaji-tawa-pulao.jpg',
        jain: false,
        spice: 'Medium',
        rating: 0,
        reviews: 0,
        weight: '167g net (makes 510g)',
        calories: '794 kcal',
        protein: '14.5g',
        desc: 'Enjoy a wholesome ready-to-eat meal with the Magic Meals Street Style Combo featuring Pav Bhaji and Tawa Pulao. Just add hot water to each pouch and enjoy in minutes.'
      },
      // Jain versions of combos that are sold on magicmeals.shop (price, photo and text copied from there). They use the Jain pouches
      // (pouch-art/jain-*-front-processed.png) and are flagged Jain Friendly. Calories / protein = sum of the single packs (derived).
      {
        id: 'jain-street-style-combo-pav-bhaji-rawa-sheera',
        title: 'Jain Street Style Combo (Pav Bhaji + Rawa Sheera)',
        category: 'Combos',
        price: 350,
        mrp: 350,
        img: 'assets/combos/jain-street-style-combo-pav-bhaji-rawa-sheera.jpg',
        jain: true,
        spice: 'Medium',
        rating: 0,
        reviews: 0,
        weight: '165g net (makes 400g)',
        calories: '380 kcal',
        protein: '7.3g',
        desc: 'Enjoy the flavors of India’s favorite street food with the Magic Meals Street Style Combo, featuring Jain Pav Bhaji and Rawa Sheera. This ready-to-eat combo brings together a rich Mumbai-style Pav Bhaji paired with a traditional sweet dessert, making it the perfect meal for travel, office lunches, hostel stays, and quick hunger cravings.'
      },
      {
        id: 'jain-protein-veg-combo-paneer-bhurji-jeera-rice-aam-ras',
        title: 'Jain Protein Veg Combo (Paneer Bhurji + Jeera Rice + Aam Ras)',
        category: 'Combos',
        price: 670,
        mrp: 670,
        img: 'assets/combos/jain-protein-veg-combo-paneer-bhurji-jeera-rice-aam-ras.jpg',
        jain: true,
        spice: 'Medium',
        rating: 0,
        reviews: 0,
        weight: '223g net (makes 750g)',
        calories: '530 kcal',
        protein: '10.7g',
        desc: 'Enjoy a wholesome and satisfying meal with the Magic Meals Protein Veg Combo, featuring Jain Paneer Bhurji, Jeera Rice, and Aamras. This ready-to-eat combo combines protein-rich paneer, aromatic cumin rice, and the refreshing sweetness of mango, making it the perfect meal for travel, office lunches, hostel stays, and quick dining solutions.'
      },
      {
        id: 'jain-royal-fusion-combo-schezwan-rice-aam-ras',
        title: 'Jain Royal Fusion Combo (Schezwan Rice + Aam Ras)',
        category: 'Combos',
        price: 360,
        mrp: 360,
        img: 'assets/combos/jain-royal-fusion-combo-schezwan-rice-aam-ras.jpg',
        jain: true,
        spice: 'Spicy',
        rating: 0,
        reviews: 0,
        weight: '125g net (makes 500g)',
        calories: '311 kcal',
        protein: '4.8g',
        desc: 'Enjoy a unique blend of Indo-Chinese flavors and refreshing mango goodness with the Magic Meals Royal Fusion Combo, featuring Jain Schezwan Rice and Aamras. This ready-to-eat combo offers the perfect balance of bold flavors and natural sweetness, making it ideal for travel, office lunches, hostel stays, camping, and quick meals on the go.'
      },
      {
        id: 'jain-classic-dinner-combo-dal-makhani-jeera-rice',
        title: 'Jain Classic Dinner Combo (Dal Makhani + Jeera Rice)',
        category: 'Combos',
        price: 360,
        mrp: 360,
        img: 'assets/combos/jain-classic-dinner-combo-dal-makhani-jeera-rice.jpg',
        jain: true,
        spice: 'Medium',
        rating: 0,
        reviews: 0,
        weight: '158g net (makes 500g)',
        calories: '628 kcal',
        protein: '13.8g',
        desc: 'Enjoy the timeless combination of Dal Makhani and Jeera Rice with the Magic Meals Classic Dinner Combo. This ready-to-eat meal brings together rich, creamy Jain Dal Makhani and fragrant Jeera Rice for a wholesome North Indian dining experience. Perfect for travel, office lunches, hostel stays, camping, and quick dinners at home.'
      },
      {
        id: 'jain-homestyle-combo-veg-makhanwala-jeera-rice-dal-fry',
        title: 'Jain Homestyle Combo (Veg Makhanwala + Jeera Rice + Dal Fry)',
        category: 'Combos',
        price: 525,
        mrp: 525,
        img: 'assets/combos/jain-homestyle-combo-veg-makhanwala-jeera-rice-dal-fry.jpg',
        jain: true,
        spice: 'Mild',
        rating: 0,
        reviews: 0,
        weight: '203g net (makes 770g)',
        calories: '685 kcal',
        protein: '15.0g',
        desc: 'Get the feel of a home-cooked thali in minutes with the Magic Meals Homestyle Combo featuring rich Veg Makhanwala, comforting Dal Fry, and aromatic Jeera Rice. A wholesome, Jain-friendly ready-to-eat combo meal perfect for lunch, dinner, travel, office, and instant hunger cravings.'
      },
      // More Jain combos added to magicmeals.shop on 4 Nov 2026 (price, photo and text copied from there). They use the Jain pouches
      // (pouch-art/jain-*-front-processed.png) and are flagged Jain Friendly. Calories / protein = sum of the single packs (derived).
      {
        id: 'jain-biryani-royale-veg-biryani-aam-ras',
        title: 'Jain Biryani Royale (Veg Biryani + Aam Ras)',
        category: 'Combos',
        price: 385,
        mrp: 385,
        img: 'assets/combos/jain-biryani-royale-veg-biryani-aam-ras.jpg',
        jain: true,
        spice: 'Medium',
        rating: 0,
        reviews: 0,
        weight: '150g net (makes 470g)',
        calories: '229 kcal',
        protein: '2.8g',
        desc: 'Treat yourself to the Magic Meals Biryani Royale featuring fragrant Veg Biryani and smooth, sweet Aam Ras dessert. A Jain-friendly ready-to-eat combo meal perfect for lunch, dinner, travel, and indulgent cravings.'
      },
      {
        id: 'jain-indo-chinese-combo-schezwan-rice-rawa-sheera',
        title: 'Jain Indo-Chinese Combo (Schezwan Rice + Rawa Sheera)',
        category: 'Combos',
        price: 325,
        mrp: 325,
        img: 'assets/combos/jain-indo-chinese-combo-schezwan-rice-rawa-sheera.jpg',
        jain: true,
        spice: 'Spicy',
        rating: 0,
        reviews: 0,
        weight: '150g net (makes 450g)',
        calories: '525 kcal',
        protein: '9.8g',
        desc: 'Satisfy your Indo-Chinese cravings with the Magic Meals Indo-Chinese Combo featuring Schezwan Rice and soft, sweet Rawa Sheera dessert to cool things down. A Jain-friendly ready-to-eat combo meal perfect for dinner, hostel nights, travel, and quick meals.'
      },
      {
        id: 'jain-light-comfort-combo-dal-khichdi-aam-ras',
        title: 'Jain Light & Comfort Combo (Dal Khichdi + Aam Ras)',
        category: 'Combos',
        price: 345,
        mrp: 345,
        img: 'assets/combos/jain-light-comfort-combo-dal-khichdi-aam-ras.jpg',
        jain: true,
        spice: 'Mild',
        rating: 0,
        reviews: 0,
        weight: '127g net (makes 460g)',
        calories: '360 kcal',
        protein: '7.1g',
        desc: 'Keep it light, warm, and comforting with the Magic Meals Light & Comfort Combo featuring wholesome Dal Khichdi and smooth, sweet Aam Ras. A Jain-friendly ready-to-eat combo meal perfect for light lunches, dinners, travel, and group tours.'
      },
      {
        id: 'jain-light-dinner-combo-dal-khichdi-moong-masala',
        title: 'Jain Light Dinner Combo (Dal Khichdi + Moong Masala)',
        category: 'Combos',
        price: 350,
        mrp: 350,
        img: 'assets/combos/jain-light-dinner-combo-dal-khichdi-moong-masala.jpg',
        jain: true,
        spice: 'Mild',
        rating: 0,
        reviews: 0,
        weight: '117g net (makes 500g)',
        calories: '440 kcal',
        protein: '14.4g',
        desc: 'Keep dinner light and wholesome with the Magic Meals Light Dinner Combo featuring comforting Dal Khichdi and Moong Masala. A Jain-friendly ready-to-eat combo meal perfect for easy dinners, hostel nights, travel, and simple comfort-food cravings.'
      },
      {
        id: 'jain-north-indian-combo-paneer-butter-masala-jeera-rice-rawa-sheera',
        title: 'Jain North Indian Combo (Paneer Butter Masala + Jeera Rice + Rawa Sheera)',
        category: 'Combos',
        price: 550,
        mrp: 550,
        img: 'assets/combos/jain-north-indian-combo-paneer-butter-masala-jeera-rice-rawa-sheera.jpg',
        jain: true,
        spice: 'Medium',
        rating: 0,
        reviews: 0,
        weight: '241g net (makes 690g)',
        calories: '774 kcal',
        protein: '12.9g',
        desc: 'Enjoy a complete North Indian feast anytime, anywhere with the Magic Meals Jain North Indian Combo featuring Jain Paneer Butter Masala, Jeera Rice, and Rawa Sheera. A wholesome, Jain-friendly ready-to-eat combo that brings together a rich curry, aromatic rice, and a traditional dessert for a satisfying meal in minutes.'
      },
      {
        id: 'jain-comfort-combo-rajma-masala-jeera-rice-rawa-sheera',
        title: 'Jain Comfort Combo (Rajma Masala + Jeera Rice + Rawa Sheera)',
        category: 'Combos',
        price: 500,
        mrp: 500,
        img: 'assets/combos/jain-comfort-combo-rajma-masala-jeera-rice-rawa-sheera.jpg',
        jain: true,
        spice: 'Medium',
        rating: 0,
        reviews: 0,
        weight: '228g net (makes 690g)',
        calories: '671 kcal',
        protein: '10.7g',
        desc: 'Enjoy the comforting flavors of North India with the Magic Meals Jain Comfort Combo featuring rich Jain Rajma Masala, aromatic Jeera Rice, and delicious Rawa Sheera dessert. A wholesome, Jain-friendly ready-to-eat combo meal perfect for lunch, travel, office, and instant hunger cravings.'
      },
      {
        id: 'jain-light-comfort-combo-dal-khichdi-rawa-sheera',
        title: 'Jain Light & Comfort Combo (Dal Khichdi + Rawa Sheera)',
        category: 'Combos',
        price: 330,
        mrp: 330,
        img: 'assets/combos/jain-light-comfort-combo-dal-khichdi-rawa-sheera.jpg',
        jain: true,
        spice: 'Mild',
        rating: 0,
        reviews: 0,
        weight: '152g net (makes 440g)',
        calories: '574 kcal',
        protein: '12.1g',
        desc: 'Keep it light, warm, and comforting with the Magic Meals Jain Light & Comfort Combo featuring wholesome Jain Dal Khichdi and warm, sweet Rawa Sheera. A Jain-friendly ready-to-eat combo meal perfect for light lunches, dinners, travel, and group tours.'
      },
      {
        id: 'jain-biryani-royale-veg-biryani-rawa-sheera',
        title: 'Jain Biryani Royale (Veg Biryani + Rawa Sheera)',
        category: 'Combos',
        price: 435,
        mrp: 435,
        img: 'assets/combos/jain-biryani-royale-veg-biryani-rawa-sheera.jpg',
        jain: true,
        spice: 'Medium',
        rating: 0,
        reviews: 0,
        weight: '175g net (makes 440g)',
        calories: '443 kcal',
        protein: '7.8g',
        desc: 'Treat yourself to the Magic Meals Biryani Royale featuring fragrant Jain Veg Biryani and warm, sweet Rawa Sheera dessert. A Jain-friendly ready-to-eat combo meal perfect for lunch, dinner, travel, and indulgent cravings.'
      },
      {
        id: 'jain-punjabi-swaad-combo-pind-ke-chole-jeera-rice-dal-fry',
        title: 'Jain Punjabi Swaad Combo (Pind Ke Chole + Jeera Rice + Dal Fry)',
        category: 'Combos',
        price: 525,
        mrp: 525,
        img: 'assets/combos/jain-punjabi-swaad-combo-pind-ke-chole-jeera-rice-dal-fry.jpg',
        jain: true,
        spice: 'Spicy',
        rating: 0,
        reviews: 0,
        weight: '203g net (makes 770g)',
        calories: '875 kcal',
        protein: '25.3g',
        desc: 'Taste the bold, tangy flavors of Punjab with the Magic Meals Punjabi Swaad Combo featuring Pind Ke Chole, aromatic Jeera Rice, and comforting Dal Fry. A wholesome, Jain-friendly ready-to-eat combo meal perfect for lunch, dinner, travel, office, and instant hunger cravings.'
      },
      // The regular (non-Jain) Desi Lunch Box from magicmeals.shop. Calories / protein = sum of the single packs (derived).
    ];

    // A product drafted or archived in Shopify admin is no longer returned by Shopify: stock-status.js reports it as hidden and it disappears from the whole site
    // (shop, home, combos, search, box builder, its own page). It comes back by itself when it is published again. Nothing is hidden if Shopify cannot be read.
    const ALL_PRODUCTS = PRODUCTS.slice();
    function applyHiddenProducts() {
      const st = window.MMStock;
      if (!st || !st.hidden) return false;
      const keep = ALL_PRODUCTS.filter(p => !st.hidden(p.id));
      if (keep.length === PRODUCTS.length && keep.every((p, i) => p === PRODUCTS[i])) return false;
      PRODUCTS.length = 0; keep.forEach(p => PRODUCTS.push(p));
      return true;
    }
    applyHiddenProducts();

    const CATEGORIES = ['Rice', 'Meals', 'Breakfast', 'Dals', 'Soups', 'Desserts', 'Combos', 'All'];

    // Customer reviews: the five testimonials published on the home page of magicmeals.shop (copied word for word on 2026-11-28).
    // They carry a first name and initial and nothing else: no star rating and no location are shown, because the live site shows none.
    const REVIEWS = [
      {
        name: 'Atul B',
        text: 'As a student living away from home, Magic Meals has honestly been a lifesaver. The food feels comforting, tastes familiar, and takes barely 5 minutes to prepare.'
      },
      {
        name: 'Bhavini V',
        text: 'I carried Magic Meals on my trip and was genuinely surprised by how good the food tasted. Lightweight, convenient, and actually satisfying.'
      },
      {
        name: 'Mehek',
        text: 'Late office nights are so much easier now. Instead of ordering unhealthy food, I just make a quick Magic Meal and I’m sorted.'
      },
      {
        name: 'Ajay S',
        text: 'The best part about Magic Meals is that it doesn’t feel like typical ready to eat food. The flavours feel authentic and comforting.'
      },
      {
        name: 'Sumit',
        text: 'Tried the Gajar Halwa and honestly didn’t expect it to taste this good. Warm, sweet, and perfect for cravings.'
      }
    ];

    
    // Valid Category List and URL/Storage Synchronization (Step 6)
    const VALID_CATEGORIES = ['All', 'Combos', 'Breakfast', 'Meals', 'Rice', 'Dals', 'Soups', 'Desserts'];

    function getInitialCategory() {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        let catParam = urlParams.get('category') || urlParams.get('cat');
        if (!catParam && location.hash) {
          const rawHash = location.hash.slice(1);
          const qIndex = rawHash.indexOf('?');
          if (qIndex !== -1) {
            const hashParams = new URLSearchParams(rawHash.slice(qIndex + 1));
            catParam = hashParams.get('category') || hashParams.get('cat');
          } else if (rawHash.startsWith('shop/')) {
            catParam = decodeURIComponent(rawHash.slice(5));
          }
        }
        if (catParam) {
          const match = VALID_CATEGORIES.find(c => c.toLowerCase() === catParam.toLowerCase().trim());
          if (match) return match;
        }
      } catch (e) {}

      try {
        const saved = sessionStorage.getItem('mm_selected_category');
        if (saved) {
          const match = VALID_CATEGORIES.find(c => c.toLowerCase() === saved.toLowerCase().trim());
          if (match) return match;
        }
      } catch (e) {}

      return 'All';
    }

    function setSelectedCategory(cat) {
      const match = VALID_CATEGORIES.find(c => c.toLowerCase() === (cat || '').toLowerCase().trim()) || 'All';
      State.selectedCategory = match;
      try {
        sessionStorage.setItem('mm_selected_category', match);
      } catch (e) {}
    }

    // Global App State
    const State = {
      view: 'home',
      productId: null,
      selectedCategory: getInitialCategory(),
      searchQuery: '',
      sortBy: 'popular',
      jainOnly: false,
      cart: {}, // format: { 'productId|packSize': quantity }
      byobBundles: {}, // format: { bundleKey: { title, meals, price, discount, size } }
      byobSize: 4,
      byobSlots: [],
      byobCategory: 'All',
      pdpPack: '1',
      pdpQty: 1,
      bannerSlide: 0
    };

    const $ = s => document.querySelector(s);
    const formatINR = n => '₹' + Number(n).toLocaleString('en-IN');

    // Pack sizes. Products listed in PACK_PRICES (pack-prices.js, copied from the old store) are sold as Single / Pack of 3 / 5 / 7 at exactly those prices;
    // combos have no pack options (Single only); a product without PACK_PRICES keeps Pack of 3 / Pack of 6 at the site's own price (8% / 15% off).
    function packPricesOf(product) { return (window.PACK_PRICES || {})[product.id] || null; }
    function packSizes(product) { return product.category === 'Combos' ? ['1'] : packPricesOf(product) ? ['1', '3', '5', '7'] : ['1', '3', '6']; }   // combos: one product, no pack options
    function packLabel(pack) { return pack === '1' ? 'Single Pouch' : 'Pack of ' + pack; }
    function calcPrice(product, packSize) {
      const copied = packPricesOf(product);
      if (copied && copied[packSize]) return copied[packSize];
      if (packSize === '3') return Math.round(product.price * 3 * 0.92);
      if (packSize === '6') return Math.round(product.price * 6 * 0.85);
      return product.price;
    }

    // ---- Analytics bridge (analytics.js): items in Google Analytics / Meta shape. Read-only; nothing here changes the cart or the page.
    const PACK_NAME = { '1': 'Single', '3': 'Pack of 3', '5': 'Pack of 5', '6': 'Pack of 6', '7': 'Pack of 7' };
    function trackLine(key, qty) {
      if (key.startsWith('BYOB')) {
        const b = (State.byobBundles || {})[key];
        return b ? { item_id: key, item_name: b.title || 'Build Your Box', item_category: 'Build Your Box', item_variant: (b.size || '') + ' meals', price: b.price, quantity: qty } : null;
      }
      const [id, pack] = key.split('|'), p = PRODUCTS.find(x => x.id === id);
      return p ? { item_id: p.id, item_name: p.title, item_category: p.category, item_variant: PACK_NAME[pack || '1'] || ('Pack of ' + pack), price: calcPrice(p, pack || '1'), quantity: qty } : null;
    }
    function trackCart() { return Object.entries(State.cart).filter(([, q]) => q > 0).map(([k, q]) => trackLine(k, q)).filter(Boolean); }
    function trackAdd(key, qty) { const it = trackLine(key, qty); if (it && window.MMTrack) window.MMTrack('add_to_cart', { items: [it] }); }
    window.MMAnalyticsData = {
      view: () => ({ view: State.view, productId: State.productId, category: State.selectedCategory }),
      product: id => { const p = PRODUCTS.find(x => x.id === id); return p ? trackLine(p.id + '|1', 1) : null; }
    };

    function getCartTotalCount() {
      return Object.values(State.cart).reduce((sum, q) => sum + q, 0);
    }

    function getCartSubtotal() {
      return Object.entries(State.cart).reduce((sum, [key, qty]) => {
        if (key.startsWith('BYOB') && State.byobBundles && State.byobBundles[key]) {
          return sum + (State.byobBundles[key].price * qty);
        }
        const [id, pack] = key.split('|');
        const p = PRODUCTS.find(x => x.id === id);
        return p ? sum + (calcPrice(p, pack) * qty) : sum;
      }, 0);
    }

    // ---- Free breakfast offer (config: SHOPIFY_CONFIG.freeOffer; styles: offers/offers.css)
    // Cart of `threshold` or more (full prices, NOT counting the free pouch itself) -> ONE Single pouch of Poha or Upma is free. Which pair is offered depends on what is in the cart:
    // only Jain dishes -> Jain Poha / Jain Upma; anything else -> Kanda Poha / Upma. The free pouch is the CHEAPEST of the four singles in the cart (Shopify's Buy X get Y
    // takes the cheapest too, so the site and the store always agree). None in the cart yet -> the drawer offers the choice. Off when a Build-Your-Own-Box is in the
    // cart (its own discount; the store keeps one code per visitor).
    const FREE_OFFER = Object.assign({ enabled: false, threshold: 999, automatic: false, title: 'Free breakfast', code: '', regular: [], jain: [] }, (window.SHOPIFY_CONFIG || {}).freeOffer || {});
    const FREE_OFFER_IDS = FREE_OFFER.regular.concat(FREE_OFFER.jain);
    // Jain cart = every dish in it is Jain-friendly. The Poha/Upma pouches themselves are not judged (so a chosen free pouch never flips the pair); a cart that holds only
    // those pouches is judged by them.
    function cartIsJain() {
      const ids = Object.keys(State.cart).filter(k => (State.cart[k] || 0) > 0 && !k.startsWith('BYOB')).map(k => k.split('|')[0]);
      const dishes = ids.filter(id => !FREE_OFFER_IDS.includes(id));
      const judged = (dishes.length ? dishes : ids).map(id => PRODUCTS.find(x => x.id === id)).filter(Boolean);
      return judged.length > 0 && judged.every(p => p.jain);
    }
    // A cart of ONLY desserts says nothing about whether the buyer eats Jain (a dessert is Jain or not whatever the meal is), so then all four pouches are offered.
    function cartOnlyDesserts() {
      const dishes = Object.keys(State.cart).filter(k => (State.cart[k] || 0) > 0 && !k.startsWith('BYOB')).map(k => k.split('|')[0]).filter(id => !FREE_OFFER_IDS.includes(id)).map(id => PRODUCTS.find(x => x.id === id)).filter(Boolean);
      return dishes.length > 0 && dishes.every(p => p.category === 'Desserts');
    }
    function freeOfferState() {
      const gross = getCartSubtotal();
      const hasBox = Object.keys(State.cart).some(k => k.startsWith('BYOB'));
      const unsure = cartOnlyDesserts();
      const jain = !unsure && cartIsJain();
      // the cheapest Poha / Upma single in the cart is the one that would be free
      let key = null, value = 0;
      FREE_OFFER_IDS.forEach(id => {
        const p = PRODUCTS.find(x => x.id === id);
        if (p && (State.cart[id + '|1'] || 0) > 0 && (!key || calcPrice(p, '1') < value)) { key = id + '|1'; value = calcPrice(p, '1'); }
      });
      // Shopify's Buy X get Y does not count the free pouch towards the spend: the REST of the cart must reach the threshold (checked live against the store)
      const base = gross - value;
      const out = { active: !!(FREE_OFFER.enabled && (FREE_OFFER.automatic || FREE_OFFER.code)) && !hasBox, gross, base, jain, unsure, ids: unsure ? FREE_OFFER.regular.concat(FREE_OFFER.jain) : jain ? FREE_OFFER.jain : FREE_OFFER.regular, reached: false, missing: Math.max(0, FREE_OFFER.threshold - base), key: null, value: 0, payable: gross };
      if (!out.active) return out;
      out.reached = base >= FREE_OFFER.threshold;
      if (!out.reached) return out;
      out.key = key; out.value = value; out.payable = gross - value;
      return out;
    }
    function getCartPayable() { return freeOfferState().payable; }
    window.MMOffer = { unlocked: () => freeOfferState().reached };
    window.MMProductThumb = id => { const p = PRODUCTS.find(x => x.id === id); return p ? thumbSrc(p.img) : ''; };   // small picture of a product (thank-you page after a payment)
    window.MMCartClear = () => { State.cart = {}; State.byobBundles = {}; State.byobSlots = []; renderCartDrawer(); };   // after a paid order (magic-checkout.js thank-you page)

    function renderFreeOfferBox(fd) {
      const box = document.getElementById('freeOfferBox');
      if (!box) return;
      if (!fd.active || fd.gross <= 0) { box.hidden = true; box.innerHTML = ''; return; }
      box.hidden = false;
      const kind = fd.jain ? 'Jain Poha or Upma' : 'Poha or Upma';
      if (!fd.reached) {
        const pct = Math.min(100, Math.round(fd.base / FREE_OFFER.threshold * 100));
        box.innerHTML = `<div class="fd-head"><span>🥣 Add <b>${formatINR(fd.missing)}</b> more to get a <b>FREE ${kind}</b></span></div><div class="fd-track"><div class="fd-fill" style="width:${pct}%"></div></div>`;
      } else {
        // unlocked: the pair for this cart is always offered. None in the cart -> "FREE · Add"; one is the free one -> it is ticked and the other says "Switch".
        const cur = fd.key ? fd.key.split('|')[0] : null;
        const shown = fd.ids.slice(); if (cur && !shown.includes(cur)) shown.push(cur);     // a pouch already in the cart stays visible even if it is from the other pair
        const opts = shown.map(id => PRODUCTS.find(x => x.id === id)).filter(Boolean).map(p => {
          const out = window.MMStock && window.MMStock.packSoldOut(p.id, '1');
          const isFree = p.id === cur;
          const go = out ? '' : isFree ? '✓ FREE' : cur ? 'FREE · Switch' : 'FREE · Add';
          return `<button type="button" class="fd-pick${isFree ? ' is-free' : ''}" data-fd-add="${p.id}"${out || isFree ? ' disabled' : ''}>
            <img src="${thumbSrc(p.img)}" alt="" decoding="async" onerror="this.src='cropped_logo.png'">
            <span class="fd-pick-name">${p.title}<small>${out ? 'Sold out right now' : isFree ? 'In your meal box, on us' : 'Single pouch'}</small></span>
            <span class="fd-pick-go"><s>${formatINR(calcPrice(p, '1'))}</s>${go}</span>
          </button>`;
        }).join('');
        const head = cur ? `🎉 <b>FREE ${kind}</b> unlocked! <b>${PRODUCTS.find(x => x.id === cur).title}</b> is on us: <b>${formatINR(fd.value)}</b> off. Want the other one? Switch below.` : `🎁 You unlocked a <b>FREE ${kind}</b>! Choose one:`;
        box.innerHTML = `<div class="fd-head"><span>${head}</span></div><div class="fd-track"><div class="fd-fill" style="width:100%"></div></div><div class="fd-list" style="margin-top:10px">${opts}</div>`;
      }
    }

    // Free pouch: add the chosen one; if another one is already the free one, it is swapped (one unit of it is replaced), never doubled.
    function chooseFreeItem(id) {
      const fd = freeOfferState();
      if (!FREE_OFFER_IDS.includes(id)) return;
      if (window.MMStock && window.MMStock.packSoldOut(id, '1')) { showToast('Sorry, this one is sold out right now.'); return; }
      const key = id + '|1';
      if (fd.key && fd.key !== key) {
        State.cart[fd.key] -= 1;
        if (State.cart[fd.key] <= 0) delete State.cart[fd.key];
      }
      State.cart[key] = (State.cart[key] || 0) + 1;
      renderCartDrawer();
      renderApp();
    }

    function getQtyInCart(productId) {
      return State.cart[productId + '|1'] || 0;
    }

    function filterProducts() {
      return PRODUCTS.filter(p => {
        if (State.jainOnly && !p.jain) return false;
        if (State.selectedCategory !== 'All' && p.category !== State.selectedCategory) return false;
        if (State.searchQuery && !p.title.toLowerCase().includes(State.searchQuery.toLowerCase())) return false;
        return true;
      }).sort((a, b) => {
        if (State.sortBy === 'price-low') return a.price - b.price;
        if (State.sortBy === 'price-high') return b.price - a.price;
        if (State.sortBy === 'rating') return b.rating - a.rating;
        return b.reviews - a.reviews;
      });
    }

    // Small spots (cards, BYOB, cart) use the 640x1000 lossless WebP copy of the product photo (pouch-art/cards/, built by tools/prep-scene.py);
    // the product page keeps the full-size original. Anything that is not a pouch-art front photo is returned unchanged.
    function thumbSrc(src) {
      const m = /^pouch-art\/([a-z0-9-]+)-front-processed\.png$/.exec(src || '');
      return m ? 'pouch-art/cards/' + m[1] + '-front-640.webp' : src;
    }

    function renderCard(p) {
      const q = getQtyInCart(p.id);
      const soldOut = !!(window.MMStock && window.MMStock.soldOut(p.id));   // live stock from Shopify (stock-status.js)
      const discount = p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;   // no markdown: show the price only
      return `
        <div class="product-card${soldOut ? ' is-soldout' : ''}" data-p="${p.id}">
          <div class="card-thumb">
            <img src="${thumbSrc(p.img)}" alt="${p.title}" loading="lazy" decoding="async" fetchpriority="low" onerror="this.src='cropped_logo.png'">
            <div class="card-badges">
              ${p.jain ? '<span class="badge-jain">Jain Friendly</span>' : ''}
              
            </div>
            ${soldOut ? '<span class="soldout-badge">Sold out</span>' : ''}
            <div class="veg-corner" title="100% Vegetarian"></div>
          </div>
          <div class="card-body">
            <div class="card-meta">
              ${p.reviews ? `<span class="card-rating">
                <svg viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                ${p.rating} (${p.reviews})
              </span>` : ''}
              ${SHOW_SPICE_LEVEL ? `<span class="card-spice">${spiceIcon(p)}</span>` : ''}
            </div>
            <h3 class="card-title">${p.title}</h3>
            <div class="card-weight">${p.weight}</div>
            <div class="card-price-row">
              <span class="card-price">${formatINR(p.price)}</span>
              ${discount > 0 ? `<span class="card-mrp">${formatINR(p.mrp)}</span>
              <span class="card-discount">${discount}% OFF</span>` : ''}
            </div>
            <div class="card-action">
              ${soldOut ? '<button type="button" class="btn-add btn-soldout" disabled aria-disabled="true">Sold out</button>' : q > 0 ? `
                <div class="qty-stepper">
                  <button data-minus="${p.id}" aria-label="Decrease quantity">−</button>
                  <span>${q} in box</span>
                  <button data-add="${p.id}" aria-label="Increase quantity">+</button>
                </div>
              ` : `
                <button class="btn-add" data-add="${p.id}">+ Add to Meal Box</button>
              `}
            </div>
          </div>
        </div>
      `;
    }

    // ---- Homepage sections 2 to 7 (markup here, styles in home-sections.css) ----
    const HS_CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    const HS_ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    const HS_CATS = [   // [collection, one line, tint token, ink token, name of the photo in assets/collections/ (two names = half and half)]
      ['Combos', 'Complete plates, one pack', '--brand-primary-tint', '--brand-primary-dark', ['combos-left', 'combos-right']],
      ['Breakfast', 'Poha, upma and more', '--tint-rajma-masala', '--ink-veg-biryani', ['breakfast']],
      ['Meals', 'Curries and sabzis', '--tint-paneer-butter-masala', '--ink-rajma-masala', ['meals']],
      ['Rice', 'Biryani, pulao, khichdi', '--tint-dal-makhani', '--ink-paneer-butter-masala', ['rice']],
      ['Dals', 'Everyday comfort', '--tint-dal-makhani', '--ink-dal-makhani', ['dals']],
      ['Soups', 'Warm and quick', '--tint-pav-bhaji', '--ink-pav-bhaji', ['soups']],
      ['Desserts', 'Halwa, aam ras', '--tint-paneer-butter-masala', '--ink-pav-bhaji', ['desserts']],
      ['All', 'The full menu', '--tint-veg-biryani', '--brand-primary', ['all']]
    ];

    // 2. The magic of freeze-drying: fresh next to freeze-dried (two matching photographs), then the three facts the site already stated
    function renderFreezeDrying() {
      const facts = [
        ['98<small>%</small>', 'Nutrient Retention', 'Unlike thermal canning which destroys vitamins, freeze-drying gently sublimates ice crystals without breaking food fibers.'],
        ['0<small>preservatives</small>', 'Zero Chemical Preservatives', 'Because there is 0% residual moisture, bacteria cannot survive naturally. 100% natural with no chemical preservatives.'],
        ['80<small>g to 260g</small>', 'Ultra Lightweight for Travel', 'An 80g featherweight pouch yields a generous 260g hearty meal once hot water is poured in. Fits easily into hand luggage.']
      ];
      return `
        <section id="freeze-drying" data-section="freeze-drying" class="fd">
          <div class="section-header">
            <h2 class="section-title">The Magic of Freeze-Drying</h2>
          </div>
          <p class="hs-lead">Only the moisture is taken out, so the food keeps its taste, its texture and its nutrition.</p>
          <div class="fd-wrap">
          <div class="fd-vs">
            <figure class="fd-side">
              <div class="fd-img"><img src="assets/freeze/fresh.webp" alt="Fresh vegetables and paneer after a few days: dull, soggy and watery, on a wooden spoon" width="800" height="800" loading="lazy" decoding="async"><span class="fd-chip">Fresh, a few days later</span></div>
              <figcaption><b>Soggy, dull and gone in days.</b><span>Fresh food is mostly water: heavy to carry and it starts to spoil within days.</span></figcaption>
            </figure>
            <span class="fd-vsbadge" aria-hidden="true">vs</span>
            <figure class="fd-side fd-side--dry">
              <div class="fd-img"><img src="assets/freeze/dry.webp" alt="Freeze-dried vegetables, paneer and rice on a wooden spoon" width="800" height="800" loading="lazy" decoding="async"><span class="fd-chip fd-chip--dry">Freeze-dried</span></div>
              <figcaption><b>Light, crisp and ready when you are.</b><span>Only the moisture is gone. 12 months on the shelf at room temperature.</span></figcaption>
            </figure>
          </div>
          <dl class="fd-facts">
            ${facts.map(f => `
              <div class="fd-fact">
                <dt class="fd-stat">${f[0]}</dt>
                <dd><b>${f[1]}</b><span>${f[2]}</span></dd>
              </div>`).join('')}
          </dl>
          </div>
        </section>`;
    }

    // 4. Our Collections: one row of circles, each showing a dish of that collection with its name underneath; a tap opens the shop on that collection
    function renderCategories() {
      const jain = p => !State.jainOnly || p.jain;
      const items = HS_CATS.map(([cat, line, tint, ink, ids]) => {
        const inCat = PRODUCTS.filter(p => (cat === 'All' || p.category === cat) && jain(p));
        if (!inCat.length) return '';
        const n = inCat.length, label = cat === 'All' ? 'All Meals' : cat, unit = cat === 'Combos' ? 'combos' : 'dishes';
        const food = id => `assets/collections/${id}.webp`;   // overhead food photo cut to fill the circle (tools/make-collection-photos.py)
        const circle = ids.length > 1
          ? `<span class="col-circle col-split"><img class="col-half col-half--l" src="${food(ids[0])}" alt="" loading="lazy" decoding="async"><img class="col-half col-half--r" src="${food(ids[1])}" alt="" loading="lazy" decoding="async"></span>`
          : `<span class="col-circle"><img class="col-photo" src="${food(ids[0])}" alt="" loading="lazy" decoding="async"></span>`;
        return `
          <a class="col-item" href="#shop?category=${cat}" data-go="shop" data-cat="${cat}" style="--c-tint: var(${tint}); --c-ink: var(${ink});" aria-label="${label}: ${n} ${unit}">
            ${circle}
            <span class="col-name">${label}</span>
            <span class="col-count">${n} ${unit}</span>
          </a>`;
      }).join('');
      return `
        <section id="categories" data-section="categories" class="cats">
          <div class="section-header">
            <h2 class="section-title">Our Collections</h2>
            <a class="view-all-link" data-go="shop" data-cat="All">See All Meals (${PRODUCTS.length}) →</a>
          </div>
          <div class="col-row" role="list">${items}</div>
        </section>`;
    }

    // 5. Most Loved: the 4 best sellers by sales (most-loved.js holds a placeholder list until orders exist)
    function mostLovedProducts(skipIds) {
      const ok = p => p.category !== 'Combos' && (!State.jainOnly || p.jain);
      const list = (window.MOST_LOVED_IDS || []).map(id => PRODUCTS.find(p => p.id === id)).filter(p => p && ok(p));
      const taken = new Set(list.map(p => p.id).concat(skipIds));
      PRODUCTS.filter(p => ok(p) && !taken.has(p.id)).forEach(p => { if (list.length < 4) list.push(p); });
      return list.slice(0, 4);
    }

    // 6. Why Magic Meals is different: a poster. A real photograph on one side, the story on the other. Only facts already on the About Us page.
    function renderWhyDifferent() {
      const points = [
        ['Real ingredients', 'Carefully selected, and recognisable from the first spoon to the last.'],
        ['No chemical preservatives', 'Only the moisture is taken out. 12 months shelf life at room temperature.'],
        ['Made for Indian kitchens', '100% vegetarian, with a full Jain range. FSSAI certified.'],
        ['Easy from the start', 'Free shipping above \u20b9499 and cash on delivery.']
      ];
      return `
        <section id="why-different" data-section="why-different" class="why">
          <div class="why-card">
            <figure class="why-photo">
              <img src="assets/story/mountain-meal.webp" alt="A steaming bowl of vegetable biryani on a wooden window ledge, snow-capped mountains behind" width="1024" height="1280" loading="lazy" decoding="async">
            </figure>
            <div class="why-body">
              <p class="hs-eyebrow">Why Magic Meals is different</p>
              <h2>Good food should always feel within reach.</h2>
              <p class="why-lead">Magic Meals is built on a simple idea: comfort, nourishment and a sense of reliability you can count on, even when you are far from a kitchen.</p>
              <p class="why-lead">We bring together carefully selected ingredients and freeze drying technology, so every meal keeps its real ingredients, authentic flavours and essential nutrition in their most natural form. Add boiling water, wait a few minutes, and sit down to a homestyle meal.</p>
              <ul class="why-points">
                ${points.map(pt => `<li><span class="why-tick">${HS_CHECK}</span><div><b>${pt[0]}</b><span>${pt[1]}</span></div></li>`).join('')}
              </ul>
              <a class="hs-btn" href="#about" data-go="about">Read our story ${HS_ARROW}</a>
            </div>
          </div>
        </section>`;
    }

    // 7. Travel Kits banner: three travel photographs (trek, train, desert road trip) and one button to the separate Travel Kits page (#travel-kits)
    function renderTravelBanner() {
      const places = [
        ['assets/travel/trek.webp', 'Mountain treks', 'A hiker sitting on a rock at sunrise with a hot meal, snow-capped peaks behind'],
        ['assets/travel/train.webp', 'Train journeys', 'A traveller with a hot meal on the window table of a train, green fields outside'],
        ['assets/travel/desert.webp', 'Road trips', 'Two friends with hot meals on the back of a camper van at a desert viewpoint at golden hour']
      ];
      return `
        <section id="travel-kits-banner" data-section="travel-kits" class="tk">
          <a class="tk-banner" href="#travel-kits" data-go="travel-kits" aria-label="Travel Kits">
            <div class="tk-text">
              <p class="hs-eyebrow">Travel Kits</p>
              <h2>Meals that <span>travel</span> with you</h2>
              <p>Complete combo meals in light pouches, ready wherever there is hot water. Jain combos included.</p>
              <span class="hs-btn">Shop Travel Kits ${HS_ARROW}</span>
            </div>
            <div class="tk-places">
              ${places.map(p => `<figure class="tk-place"><img src="${p[0]}" alt="${p[2]}" width="720" height="960" loading="lazy" decoding="async"></figure>`).join('')}
            </div>
          </a>
        </section>`;
    }

    // Travel Kits page: every combo, the Jain ones in their own group (the Jain switch does not hide anything here)
    function renderTravelKitsView() {
      const kits = PRODUCTS.filter(p => p.category === 'Combos');
      const regular = kits.filter(p => !p.jain), jain = kits.filter(p => p.jain);
      const group = (title, list) => list.length ? `
        <div class="tkp-group">
          <div class="section-header">
            <h2 class="section-title">${title}</h2>
            <span class="tkp-count">${list.length} kits</span>
          </div>
          <div class="product-grid">${list.map(renderCard).join('')}</div>
        </div>` : '';
      return `
        <section class="tkp" aria-labelledby="tkpTitle">
          <div class="tkp-hero">
            <p class="hs-eyebrow">Travel Kits</p>
            <h1 id="tkpTitle">Travel <span>Kits</span></h1>
            <p>Complete combo meals in light pouches, made for flights, trains, treks and hostel rooms. Add hot water and a full plate is ready in minutes.</p>
          </div>
          ${group('All Travel Kits', regular)}
          ${group('Jain Travel Kits', jain)}
        </section>`;
    }

    // Homepage "Customer Stories in Action": one card per video in reels-data.js (window.HOME_REELS); a click opens the pop-up player
    function reelCardHtml(r) {
      return `
              <div class="reel-card" data-video-id="${r.id}" title="Customer Review - ${r.tag}">
                <img src="thumb_${r.id}.jpg" alt="Magic Meals Customer Review" class="reel-thumb-img" loading="lazy" decoding="async">
                <div class="reel-top-overlay">
                  <div class="reel-brand-badge">
                    <img src="magic_meals_logo_saffron.png" alt="Magic Meals" class="reel-badge-logo">
                    <div class="reel-badge-info">
                      <span class="reel-badge-title">Customer Review</span>
                      <span class="reel-badge-channel">Magic Meals</span>
                    </div>
                  </div>
                </div>
                <div class="reel-shorts-badge">
                  <span>⚡ Shorts</span>
                </div>
                <div class="reel-center-play">
                  <div class="shorts-play-bubble">
                    <svg viewBox="0 0 24 24" width="28" height="28" fill="var(--white)"><polygon points="7 4 19 12 7 20 7 4"/></svg>
                  </div>
                </div>
                <div class="reel-bottom-overlay">
                  <span class="reel-dish-tag">${r.tag}</span>
                </div>
              </div>`;
    }

    // Home View
    function renderHomeView() {
      const bestSellers = PRODUCTS.filter(p => p.category !== 'Combos' && (!State.jainOnly || p.jain)).slice(0, 4);
      const mostLoved = mostLovedProducts(bestSellers.map(p => p.id));

      // the order of the homepage (client list, 1 Dec 2026): 1 animation, 2 freeze-drying, 3 best sellers, 4 categories, 5 most loved, 6 why different, 7 travel kits;
      // then the customer videos and written reviews that were already here
      return `
        <!-- 1. Home hero slot: filled by heroes/home.js (heroes/switcher.js). Do not touch. -->
        <section id="hero-slot" data-hero-root></section>
        <div id="hiw-slot"></div>

        <div id="homepageSheet" class="homepage-sheet">
        ${renderFreezeDrying()}

        <!-- 3. Best Sellers: 4 dishes -->
        <section id="best-sellers" data-section="best-sellers" style="margin-top:56px;">
          <div class="section-header">
            <h2 class="section-title">Best Sellers</h2>
            <a class="view-all-link" data-go="shop" data-cat="All">See All Meals (${PRODUCTS.length}) →</a>
          </div>
          <div class="product-grid">
            ${bestSellers.map(renderCard).join('')}
          </div>
        </section>

        ${renderCategories()}

        <!-- 5. Most Loved: 4 dishes (most-loved.js) -->
        <section id="most-loved" data-section="most-loved" style="margin-top:56px;">
          <div class="section-header">
            <h2 class="section-title">Most Loved</h2>
            <a class="view-all-link" data-go="shop" data-cat="All">Browse All Meals →</a>
          </div>
          <div class="product-grid">
            ${mostLoved.map(renderCard).join('')}
          </div>
        </section>

        ${renderWhyDifferent()}

        ${renderTravelBanner()}

        
        <!-- Customer Stories in Action -->
        <section class="customers-loved-section" style="margin-top:38px;">
          <div class="section-header">
            <h2 class="section-title">Customer Stories in Action</h2>
          </div>

          <div class="reel-wrapper">
            <button class="scroll-btn scroll-left" id="reelScrollLeft" aria-label="Previous customer review">&#10094;</button>
            <button class="scroll-btn scroll-right" id="reelScrollRight" aria-label="Next customer review">&#10095;</button>

            <div class="reel-container" id="youtubeReelsContainer">
              ${(window.HOME_REELS || []).map(reelCardHtml).join('')}
            </div>
          </div>
        </section>

        <!-- Customer Testimonials -->
          <section id="testimonials-section" style="margin-top:38px; padding-bottom:48px;">
            <div class="section-header reviews-head">
              <h2 class="section-title">Loved by Travelers & Students</h2>
              <div class="reviews-nav" role="group" aria-label="Browse reviews">
                <button type="button" class="reviews-arrow" data-reviews-nav="-1" aria-label="Previous reviews"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
                <button type="button" class="reviews-arrow" data-reviews-nav="1" aria-label="Next reviews"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
              </div>
            </div>
            <div class="reviews-scroll" tabindex="0" role="region" aria-label="Customer reviews">
              ${REVIEWS.map(r => `
                <div class="review-card">
                  <blockquote>"${r.text}"</blockquote>
                  <div class="reviewer-meta">
                    <div class="reviewer-avatar">${r.name.charAt(0)}</div>
                    <div>
                      <b>${r.name}</b>
                      ${r.loc ? `<small>${r.loc}</small>` : ''}
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          </section>
        </div>
      `;
    }

    // Shop Catalog View
    function renderShopView() {
      const list = filterProducts();
      return `
        <section style="padding: 18px 0;">
          <div class="section-header">
            <div>
              <h1 style="font-size:28px;">Shop Real Meals</h1>
              <p>${list.length} meal options available ${State.selectedCategory !== 'All' ? `• Category: <b style="color:var(--brand-primary);">${State.selectedCategory}</b>` : ''} ${State.jainOnly ? '• Jain Friendly Only' : ''}</p>
            </div>
          </div>

          <!-- Search & Filter Controls -->
          <div class="search-bar-wrap">
            <input type="search" id="catalogSearchInput" class="search-input" placeholder="Search by dish name (e.g. Khichdi, Paneer, Poha)..." value="${State.searchQuery}">
            <select id="catalogSortSelect" class="sort-select" aria-label="Sort dishes">
              <option value="popular" ${State.sortBy === 'popular' ? 'selected' : ''}>Most Popular</option>
              <option value="rating" ${State.sortBy === 'rating' ? 'selected' : ''}>Highest Rated ★</option>
              <option value="price-low" ${State.sortBy === 'price-low' ? 'selected' : ''}>Price: Low to High</option>
              <option value="price-high" ${State.sortBy === 'price-high' ? 'selected' : ''}>Price: High to Low</option>
            </select>
          </div>

          <!-- Category Filter Tabs & Jain Filter Chip -->
          <div class="shop-cat-tabs" style="display:flex; gap:8px; overflow-x:auto; padding-bottom:6px; margin: 12px 0 20px 0; -webkit-overflow-scrolling:touch; scrollbar-width:none; align-items:center;">
            <button type="button" class="jain-switch${State.jainOnly ? ' is-on' : ''}" role="switch" aria-checked="${State.jainOnly}" data-jain-toggle="true" id="shopJainFilterChip">
              <span class="jain-switch-label">Jain Only</span>
              <span class="jain-switch-track" aria-hidden="true"><span class="jain-switch-knob"></span></span>
            </button>
            <span style="width:1px; height:20px; background:var(--border); flex-shrink:0;"></span>
            ${['All', 'Combos', 'Breakfast', 'Meals', 'Rice', 'Dals', 'Soups', 'Desserts'].map(cat => {
              const isActive = State.selectedCategory === cat;
              return `
                <button type="button" class="cat-pill ${isActive ? 'active' : ''}" data-cat="${cat}" style="white-space:nowrap; padding:7px 16px; border-radius:999px; font-size:13px; font-weight:600; cursor:pointer; border:1px solid ${isActive ? 'var(--brand-primary)' : 'var(--border)'}; background:${isActive ? 'var(--brand-primary)' : 'var(--white)'}; color:${isActive ? '#ffffff' : 'var(--text-body)'}; transition:all 0.2s ease; display:inline-flex; align-items:center; gap:5px; box-shadow: ${isActive ? '0 2px 6px rgba(224,90,43,0.25)' : 'none'};">
                  ${cat === 'Combos' ? '🔥 Combos' : cat}
                </button>
              `;
            }).join('')}
          </div>

          <!-- Products Listing -->
          ${list.length > 0 ? `
            <div class="product-grid">
              ${list.map(renderCard).join('')}
            </div>
          ` : `
            <div style="text-align:center; padding: 48px 16px; background:var(--white); border-radius:16px; border:1px solid var(--border);">
              <div style="font-size:42px; margin-bottom:12px;">🥣</div>
              <h3 style="margin-bottom:6px;">No meals match your filter</h3>
              <p style="color:var(--text-muted); margin-bottom:16px;">Try clearing search terms or turning off the Jain filter to see all dishes.</p>
              <button class="btn sm" id="resetFiltersBtn">Reset Filters</button>
            </div>
          `}
        </section>
      `;
    }

    // Product Detail Page (PDP) View
    // The old store's description ends with its own "Preparation Instructions" (different steps per product). Every product now shows the shared
    // HOW_TO_PREPARE steps instead, so that list is cut out here and only each pouch's water amount is kept (a combo: one line per pouch).
    // product-descriptions.js itself is not edited.
    function waterFactsOnly(html) {
      const m = html.match(/<h[34]>(?:<strong>)?\s*Preparation Instructions\s*(?:<\/strong>)?<\/h[34]>/i);
      if (!m) {
        // 10 combos have no heading: after the benefit list each dish is a bold name followed by its own numbered steps (as <ol> or as text with <br>), to the end of the description
        const at = html.search(/Empty\s+content/i);
        const start = at < 0 ? -1 : html.lastIndexOf('<p><strong>', at);
        if (start < 0) return html;
        const found = [];
        html.slice(start).split(/(?=<p><strong>)/).forEach(chunk => {
          const nm = chunk.match(/<p><strong>([^<]*)/), w = chunk.match(/Add\s+(\d+)\s?ml\s+(?:of\s+)?(?:(boiling|hot|cold)\s+)?water/i);
          if (nm && w) found.push(`<strong>${nm[1].trim().replace(/^./, c => c.toUpperCase())}</strong>: ${w[1]} ml ${w[2] ? (w[2].toLowerCase() === 'cold' ? 'cold ' : 'boiling ') : ''}water`);
        });
        return html.slice(0, start) + (found.length ? `<h3>Water to add</h3><p>${found.join('<br>')}</p>` : '');
      }
      const tail = html.slice(m.index + m[0].length), lines = [], re = /(?:<p><strong>([^<]*)<\/strong><\/p>)?\s*<ol>([\s\S]*?)<\/ol>/gi;
      let x;
      while ((x = re.exec(tail))) {
        const w = x[2].match(/Add\s+(\d+)\s?ml\s+(hot|boiling|cold)\s+water/i);
        if (w) lines.push((x[1] ? `<strong>${x[1]}</strong>: ` : '') + `${w[1]} ml ${w[2].toLowerCase()} water`);
      }
      return html.slice(0, m.index) + (lines.length ? `<h3>Water to add</h3><p>${lines.join('<br>')}</p>` : '');
    }

    window.MM_waterFactsOnly = waterFactsOnly;   // shopify-content.js: a description edited in Shopify goes through the same water-first filter

    // the shared steps; Aam Ras is the one dish made with COLD water and a mixer (its pack says so), so it has its own wording (how-to-prepare.js coldSteps)
    function prepSteps(p) { return p.id === 'aam-ras' && HOW_TO_PREPARE.coldSteps ? HOW_TO_PREPARE.coldSteps : HOW_TO_PREPARE.steps; }

    function renderProductView() {
      const p = PRODUCTS.find(x => x.id === State.productId) || PRODUCTS[0];
      const stock = window.MMStock;   // live stock from Shopify (stock-status.js)
      const soldOut = !!(stock && stock.soldOut(p.id));
      // a sold-out pack cannot stay selected while another pack is still available
      if (!soldOut && stock && stock.packSoldOut(p.id, State.pdpPack)) { const open = packSizes(p).find(n => !stock.packSoldOut(p.id, n)); if (open) State.pdpPack = open; }
      const packPrice = calcPrice(p, State.pdpPack);
      const totalAmount = packPrice * State.pdpQty;
      const related = PRODUCTS.filter(x => x.category === p.category && x.id !== p.id).slice(0, 4);
      // description copied from the old live store (product-descriptions.js); a product without one keeps p.desc
      const liveDesc = (window.PRODUCT_DESCRIPTIONS || {})[p.id] || null;
      const descHtml = liveDesc && liveDesc.html ? waterFactsOnly(liveDesc.html) : '';
      // ingredients (product-ingredients.js): shown at the end of the Description; a combo lists the ingredients of each pouch
      const ingredientsHtml = window.MMIngredients ? window.MMIngredients.html(p, id => (PRODUCTS.find(x => x.id === id) || {}).title) : '';
      // combos: the same 3-column page as the singles (pdp/pdp-scene.js, flat mode): the pouches together instead of the 3D pouch,
      // then the vertical image cards. Images come from tools/compose-combo-gallery.py (pdp/combos/<id>/).
      // combos: tabs with the cooking video of each pouch (videos/video-facade.js), shown in the Preparation Guide in place of the generic clip
      const comboVideoHtml = (p.category === 'Combos' && window.MMVideo && window.MMVideo.comboHtml) ? window.MMVideo.comboHtml(p, ((window.COMBO_PDP || {})[p.id] || {}).dishes) : '';
      const comboStage = (p.category === 'Combos' && window.COMBO_PDP && window.COMBO_PDP[p.id]) ? `pdp/combos/${p.id}/stage.webp` : null;

      return `
        <div class="pdp-view${soldOut ? ' is-soldout' : ''}">
          <div class="pdp-back" data-go="shop">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m15 18-6-6 6-6"/></svg>
            Back to All Meals
          </div>

          <div class="pdp-layout">
            <!-- Product Gallery (Interactive Rotate Viewer) -->
            ${p.imgBack ? `
              <div class="pdp-gallery pdp-gallery-3d" id="pdpGallery3D">
                <div id="pdp3dCanvasContainer" class="pdp-3d-canvas-container" style="position:relative; width:min(100%, max(420px, calc(100svh - 200px))); height:auto; min-height:0; margin:0 auto; aspect-ratio:var(--pdp3d-ar, 1 / 1);">
                  <div class="pdp-3d-loading" id="pdp3dLoading" style="position:absolute; inset:0; display:flex; align-items:center; justify-content:center; background:var(--bg-warm, #FAF6F0); border-radius:16px; z-index:1;">
                    <img src="${p.img}" alt="${p.title}" style="max-height:78%; max-width:78%; padding:0; object-fit:contain;">
                  </div>
                </div>
                <div class="pdp-3d-hint">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg>
                  <span>Drag to rotate 360° (Front & Back)</span>
                </div>
                <div class="pdp-3d-controls">
                  <button type="button" class="pdp-3d-btn" onclick="window.snapPdp3d('front')">Front</button>
                  <button type="button" class="pdp-3d-btn" onclick="window.snapPdp3d('back')">Back</button>
                </div>
                <div class="card-badges">
                  ${p.jain ? '<span class="badge-jain">Jain Friendly</span>' : ''}
                </div>
                <div class="veg-corner"></div>
              </div>
            ` : comboStage ? `
              <div class="pdp-gallery pdp-gallery-flat" id="pdpGalleryFlat">
                <img class="pdp-flat-img" src="${comboStage}" alt="${p.title}" width="1200" height="1200">
                <div class="card-badges">
                  ${p.jain ? '<span class="badge-jain">Jain Friendly</span>' : ''}
                </div>
                <div class="veg-corner"></div>
              </div>
            ` : `
              <div class="pdp-gallery">
                <img src="${p.img}" alt="${p.title}" onerror="this.src='cropped_logo.png'">
                <div class="card-badges">
                  ${p.jain ? '<span class="badge-jain">Jain Friendly</span>' : ''}
                </div>
                <div class="veg-corner"></div>
              </div>
            `}

            <!-- Product Purchase Details -->
            <div class="pdp-info">
              <div class="pdp-badges-row">
                ${p.reviews ? `<span class="card-rating">
                  <svg viewBox="0 0 24 24" style="width:16px;height:16px;color:var(--rating);fill:var(--rating);"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                  <b>${p.rating}</b> (${p.reviews} verified customer reviews)
                </span>
                <span style="color:var(--text-muted);">•</span>` : ''}
                ${soldOut ? '<span class="pdp-soldout-note">Sold out</span>' : '<span style="font-size:13px; font-weight:600; color:var(--brand-primary);">In Stock • Ships in 24 hrs</span>'}
              </div>

              <h1 class="pdp-title">${p.title}</h1>
              <p class="pdp-desc">${liveDesc ? liveDesc.intro : p.desc}</p>
              ${liveDesc && liveDesc.specs.length ? `<dl class="pdp-specs">${liveDesc.specs.map(s => `<div><dt>${s[0]}</dt><dd>${s[0] === 'Shelf Life' ? SHELF_LIFE : s[1]}</dd></div>`).join('')}</dl>` : ''}

              <!-- Pack Variant Selector (not shown for combos: they have no pack options) -->
              ${packSizes(p).length > 1 ? `
              <div style="margin-top:6px;">
                <label style="font-size:13.5px; font-weight:700; color:var(--text); display:block; margin-bottom:6px;">Select Pack Size:</label>
                <div class="pack-selector" style="--packs:${packSizes(p).length}">
                  ${packSizes(p).map(n => `
                  <button class="pack-opt${stock && stock.packSoldOut(p.id, n) ? ' is-out' : ''}" data-pdp-pack="${n}" aria-pressed="${State.pdpPack === n}"${stock && stock.packSoldOut(p.id, n) ? ' disabled' : ''}>
                    <b>${n === '1' ? 'Single Pack' : 'Pack of ' + n}</b>
                    <span class="p-price">${formatINR(calcPrice(p, n))}</span>
                    ${n === '1' ? '<small style="color:var(--text-muted); font-size:11px;">Standard</small>'
                      : packPricesOf(p) ? `<small style="color:var(--text-muted); font-size:11px;">${formatINR(Math.round(calcPrice(p, n) / Number(n)))} each</small>`
                      : `<small class="savings">Save ${n === '3' ? 8 : 15}%</small>`}
                  </button>`).join('')}
                </div>
              </div>
              ` : ''}

              <!-- Quantity & Add to Cart -->
              <div class="pdp-action-bar">
                <div class="qty-stepper" style="width:130px; border-radius:12px;">
                  <button id="pdpQtyMinus" aria-label="Decrease quantity"${soldOut ? ' disabled' : ''}>−</button>
                  <span>${State.pdpQty}</span>
                  <button id="pdpQtyPlus" aria-label="Increase quantity"${soldOut ? ' disabled' : ''}>+</button>
                </div>
                <button class="btn" style="flex:1;" id="pdpAddToCartBtn"${soldOut ? ' disabled aria-disabled="true"' : ''}>
                  ${soldOut ? 'Sold out' : `Add to Meal Box • ${formatINR(totalAmount)}`}
                </button>
              </div>

              <!-- Pincode Delivery Check -->
              <div class="pincode-box">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color:var(--text-muted);"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                <input type="text" id="pincodeInput" placeholder="Enter Pincode for Delivery Time" maxlength="6" inputmode="numeric" autocomplete="postal-code" aria-label="PIN code">
                <button class="pincode-btn" id="checkPincodeBtn">Check</button>
              </div>
              <div id="pincodeResult" class="pincode-result" role="status" aria-live="polite" hidden></div>

              <!-- Nutrition & Meal Facts -->
              <ul class="pdp-facts-grid">
                <li class="pdp-fact-item">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
                  <span>Quick & Easy</span>
                </li>
                <li class="pdp-fact-item">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/></svg>
                  <span>Zero Preservatives</span>
                </li>
                <li class="pdp-fact-item">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/></svg>
                  <span>${SHELF_LIFE} Shelf Life</span>
                </li>
                <li class="pdp-fact-item">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                  <span>${p.calories ? 'Energy: ' + p.calories : 'Heat &amp; serve'}</span>
                </li>
              </ul>

              ${p.noWater ? '' : `
              <!-- Preparation Guide Accordion -->
              <div style="background:var(--white); border:1px solid var(--border); border-radius:14px; padding:16px;">
                <h4 id="pdpPrepTitle" style="margin-bottom:8px; display:flex; align-items:center; gap:6px;">
                  <span><span aria-hidden="true">🫕</span> How to Prepare:</span>
                </h4>
                <ol aria-labelledby="pdpPrepTitle" style="margin:0; padding-left:18px; font-size:13.5px; color:var(--text); line-height:1.7;">
                  ${prepSteps(p).map(st => `<li>${st.text}</li>`).join('')}
                </ol>
                <p class="pdp-prep-note">${HOW_TO_PREPARE.note}</p>
              </div>
              `}
              ${descHtml || ingredientsHtml ? `
                <section class="pdp-longdesc" aria-label="Description of ${p.title}">
                  <h2 class="pdp-longdesc-title">Description</h2>
                  <div class="pdp-longdesc-body"><div data-pdp-desc="${p.id}">${descHtml}</div><div data-pdp-ing>${ingredientsHtml}</div></div>
                </section>
              ` : ''}
            </div>
          </div>


          ${p.noWater ? '' : `
          <!-- How It Works Video & Prep Showcase -->
          <section class="pdp-hiw-section" aria-label="How Magic Meals Works">
            <div class="pdp-hiw-header">
              <span class="pdp-hiw-pill">Preparation Guide</span>
              <h2 class="pdp-hiw-title">See How Easy It Is: Ready in 5 Minutes</h2>
              <p class="pdp-hiw-subtitle">Just add boiling water. No cooking, no mess, zero chemical preservatives.</p>
            </div>

            <div class="pdp-hiw-grid">
              <!-- Left: Real Video Reel (a combo with cooking videos: one tab per pouch) -->
              ${comboVideoHtml ? `<div class="pdp-hiw-combo-video">${comboVideoHtml}</div>` : `<div class="pdp-hiw-video-card">
                ${(window.MMVideo && window.MMVideo.cardHtml(p)) || `<div class="pdp-hiw-video-soon" role="img" aria-label="Cooking video coming soon"><img src="cropped_logo.png" alt="" width="72" height="72"><b>Cooking video coming soon</b><span>Add hot water, wait a few minutes and enjoy.</span></div>`}
                <div class="pdp-hiw-video-tag">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                  <span>Real Preparation Video</span>
                </div>
              </div>`}

              <!-- Right: the four steps (same text as How to Prepare above; how-to-prepare.js) -->
              <div class="pdp-hiw-steps">
                ${prepSteps(p).map((st, n) => `
                <div class="pdp-hiw-step">
                  <div class="pdp-hiw-step-num">${n + 1}</div>
                  <div class="pdp-hiw-step-info">
                    <h4>${st.title}</h4>
                    <p>${st.text}</p>
                  </div>
                </div>`).join('')}

                <div class="pdp-hiw-perks">
                  <span>🌿 Zero Preservatives</span>
                </div>
              </div>
            </div>
          </section>
          `}

          <!-- Related Dishes -->
          ${related.length > 0 ? `
            <div style="margin-top:48px;">
              <div class="section-header">
                <div>
                  <h2>You Might Also Like</h2>
                  <p>Other popular dishes in ${p.category}</p>
                </div>
              </div>
              <div class="product-grid">
                ${related.map(renderCard).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      `;
    }

    function flyToSlot(sourceEl, slotEl) {
      if (!sourceEl || !slotEl || window.matchMedia('(prefers-reduced-motion: reduce)').matches || typeof gsap === 'undefined') {
        return;
      }
      const startRect = sourceEl.getBoundingClientRect();
      const destRect = slotEl.getBoundingClientRect();
      if (startRect.width === 0 || startRect.height === 0 || destRect.width === 0) return;

      const childImg = sourceEl.tagName === 'IMG' ? sourceEl : (sourceEl.querySelector && sourceEl.querySelector('img'));
      const imgSrc = childImg ? childImg.src : '';

      const flyer = document.createElement('div');
      flyer.className = 'fly-to-cart-clone';
      if (imgSrc) {
        const img = document.createElement('img');
        img.src = imgSrc;
        img.alt = 'Box Meal';
        flyer.appendChild(img);
      }
      const size = 52;
      const startX = startRect.left + (startRect.width - size) / 2;
      const startY = startRect.top + (startRect.height - size) / 2;
      const targetX = destRect.left + (destRect.width - size) / 2;
      const targetY = destRect.top + (destRect.height - size) / 2;

      Object.assign(flyer.style, {
        position: 'fixed',
        left: `${startX}px`,
        top: `${startY}px`,
        width: `${size}px`,
        height: `${size}px`,
        zIndex: '10000',
        pointerEvents: 'none',
        borderRadius: '14px',
        overflow: 'hidden',
        boxShadow: '0 8px 24px rgb(var(--black-rgb) / 0.25)',
        transformOrigin: 'center center'
      });
      document.body.appendChild(flyer);

      const deltaX = targetX - startX;
      const deltaY = targetY - startY;

      gsap.timeline({
        onComplete: () => flyer.remove()
      })
      .to(flyer, { x: deltaX, duration: 0.38, ease: 'power1.inOut' }, 0)
      .to(flyer, { y: deltaY, duration: 0.38, ease: 'power2.inOut' }, 0)
      .to(flyer, { scale: 0.88, duration: 0.38, ease: 'sine.inOut' }, 0);
    }

    // Build Your Own Box (BYOB) View
    function renderByobView() {
      const size = State.byobSize || 4;
      const is2Pack = size === 2;
      const is4Pack = size === 4;
      const is6Pack = size === 6;
      const totalSlots = size;
      const filledCount = State.byobSlots.length;
      const isFull = filledCount >= totalSlots;
      const slotsNeeded = totalSlots - filledCount;

      const categories = ['All', 'Rice', 'Meals', 'Breakfast', 'Dals', 'Soups', 'Desserts'];      // every non-combo category: boxes can hold any single dish
      const pantryMeals = PRODUCTS.filter(p => {
        if (p.category === 'Combos') return false;      // BYOB boxes are ready meals
        if (State.jainOnly && !p.jain) return false;
        if (State.byobCategory !== 'All' && p.category !== State.byobCategory) return false;
        return true;
      });

      const byobMeals = State.byobSlots.map(id => PRODUCTS.find(p => p.id === id)).filter(Boolean);
      const rawTotal = byobMeals.reduce((sum, p) => sum + p.price, 0);

      let boxName = '4-Pack Explorer Box';
      let discountPercent = 10;
      if (is2Pack) {
        boxName = '2-Pack Solo / Trekker Box';
        discountPercent = 5;
      } else if (is6Pack) {
        boxName = '6-Pack Travel Box';
        discountPercent = 15;
      }

      const discountAmt = isFull ? Math.round(rawTotal * (discountPercent / 100)) : 0;
      const finalTotal = rawTotal - discountAmt;
      const progressPercent = Math.min(100, Math.round((filledCount / totalSlots) * 100));

      const unlockMsg = isFull 
        ? (is6Pack ? '🎉 15% OFF Unlocked!' : is4Pack ? '🎉 10% OFF Unlocked!' : '🎉 5% OFF Unlocked!') 
        : `Add ${slotsNeeded} more ${slotsNeeded === 1 ? 'meal' : 'meals'} for ${discountPercent}% OFF`;

      return `
        <div class="byob-container">
          <div class="byob-header">
            <span class="byob-badge-pill">🍱 Custom Meal Builder</span>
            <h1 class="byob-title">${BYOB_LABEL}</h1>
            <p class="byob-subtitle">
              Pick your favorite homestyle freeze-dried dishes. Perfect for treks, hostels, and international flights!
            </p>

            <div class="byob-size-selector" role="group" aria-label="Select Box Size">
              <button type="button" class="byob-size-btn ${is2Pack ? 'active' : ''}" data-byob-size="2">
                <span>2-Pack Solo</span>
                <span class="byob-size-badge">Save 5%</span>
              </button>
              <button type="button" class="byob-size-btn ${is4Pack ? 'active' : ''}" data-byob-size="4">
                <span>4-Pack Box</span>
                <span class="byob-size-badge">Save 10%</span>
              </button>
              <button type="button" class="byob-size-btn ${is6Pack ? 'active' : ''}" data-byob-size="6">
                <span>6-Pack Travel</span>
                <span class="byob-size-badge">Save 15%</span>
              </button>
            </div>
          </div>

          <!-- Mobile Sticky Top Packing Tray (Trekkers / Travel Pack) -->
          <div class="byob-mobile-top-tray" id="byobMobileTopTray">
            <div class="byob-m-tray-header">
              <div class="byob-m-tray-title">
                <span>🎒</span>
                <b>Your Pack (${filledCount}/${totalSlots})</b>
                ${isFull ? '<span class="byob-m-ready-tag">Pack Ready!</span>' : ''}
              </div>
              <div class="byob-m-tray-actions">
                ${filledCount > 0 ? '<button type="button" class="byob-box-reset-btn" id="byobResetBtnMobile">Clear</button>' : ''}
              </div>
            </div>

            <div class="byob-m-slots-row slots-${totalSlots}">
              ${Array.from({ length: totalSlots }).map((_, i) => {
                const slotMealId = State.byobSlots[i];
                const meal = slotMealId ? PRODUCTS.find(x => x.id === slotMealId) : null;
                if (meal) {
                  return `
                    <div class="byob-m-slot filled" id="byobSlotMobile_${i}" data-byob-remove="${i}" title="Tap to remove ${meal.title}">
                      <img src="${thumbSrc(meal.img)}" alt="${meal.title}" decoding="async">
                      <button type="button" class="byob-m-slot-x" data-byob-remove="${i}" aria-label="Remove ${meal.title}">✕</button>
                    </div>
                  `;
                } else {
                  return `
                    <div class="byob-m-slot empty" id="byobSlotMobile_${i}">
                      <span class="byob-m-slot-num">${i + 1}</span>
                    </div>
                  `;
                }
              }).join('')}
            </div>

            <div class="byob-m-progress-wrap">
              <div class="byob-m-progress-bar">
                <div class="byob-m-progress-fill" style="width: ${progressPercent}%;"></div>
              </div>
              <div class="byob-m-progress-msg">
                ${unlockMsg}
              </div>
            </div>
          </div>

          <div class="byob-layout-grid">
            <!-- Left Column: Meal Shelf (Pantry) -->
            <div class="byob-pantry-col">
              <div class="byob-pantry-header">
                <div class="byob-cat-scroll" role="tablist">
                  <button type="button" class="jain-switch${State.jainOnly ? ' is-on' : ''}" role="switch" aria-checked="${State.jainOnly}" data-jain-toggle="true" id="byobJainSwitch">
                    <span class="jain-switch-label">Jain Only</span>
                    <span class="jain-switch-track" aria-hidden="true"><span class="jain-switch-knob"></span></span>
                  </button>
                  <span class="jain-switch-divider" aria-hidden="true"></span>
                  ${categories.map(cat => `
                    <button type="button" class="byob-cat-pill ${State.byobCategory === cat ? 'active' : ''}" data-byob-cat="${cat}">
                      ${cat === 'All' ? 'All Dishes' : cat}
                    </button>
                  `).join('')}
                </div>
                <div style="font-size:13px; color:var(--text-muted); font-weight:600;">
                  Showing ${pantryMeals.length} homestyle dishes
                </div>
              </div>

              <div class="byob-meals-grid">
                ${pantryMeals.map(p => {
                  const inBoxCount = State.byobSlots.filter(id => id === p.id).length;
                  const soldOut = !!(window.MMStock && window.MMStock.soldOut(p.id));
                  return `
                    <div class="byob-meal-card${soldOut ? ' is-soldout' : ''}" data-p="${p.id}">
                      <div class="byob-meal-thumb">
                        <img src="${thumbSrc(p.img)}" alt="${p.title}" loading="lazy" decoding="async" fetchpriority="low" onerror="this.src='cropped_logo.png'">
                        <div class="card-badges">
                          ${p.jain ? '<span class="badge-jain">Jain</span>' : ''}
                        </div>
                        ${soldOut ? '<span class="soldout-badge">Sold out</span>' : ''}
                        <div class="veg-corner"></div>
                      </div>
                      <div class="byob-meal-body">
                        <h3 class="byob-meal-title">${p.title}</h3>
                        <div class="byob-meal-meta">
                          <span>${p.weight}${SHOW_SPICE_LEVEL ? ' • ' + spiceIcon(p, '🌿') : ''}</span>
                          <span class="byob-meal-price">${formatINR(p.price)}</span>
                        </div>
                        ${soldOut ? '<button type="button" class="btn-byob-add btn-soldout" disabled aria-disabled="true">Sold out</button>' : `<button type="button" class="btn-byob-add ${inBoxCount > 0 ? 'in-box' : ''}" data-byob-add="${p.id}">
                          ${inBoxCount > 0 ? `✓ In Box (${inBoxCount})` : '+ Add to Box'}
                        </button>`}
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>

            <!-- Right Column: Sticky Box Carton (Desktop Only) -->
            <div class="byob-box-col">
              <div class="byob-box-carton" id="byobCarton">
                <div class="byob-box-header">
                  <div class="byob-box-name">
                    <span>📦</span>
                    <span>${boxName}</span>
                  </div>
                  ${filledCount > 0 ? `
                    <button type="button" class="byob-box-reset-btn" id="byobResetBtn">Clear Box</button>
                  ` : ''}
                </div>

                <!-- Box Slots Grid -->
                <div class="byob-slots-grid slots-${totalSlots}" id="byobSlotsGrid">
                  ${Array.from({ length: totalSlots }).map((_, i) => {
                    const slotMealId = State.byobSlots[i];
                    const meal = slotMealId ? PRODUCTS.find(x => x.id === slotMealId) : null;
                    if (meal) {
                      return `
                        <div class="byob-slot filled" id="byobSlot_${i}">
                          <img src="${thumbSrc(meal.img)}" alt="${meal.title}" decoding="async">
                          <div class="byob-slot-title-overlay">${meal.title}</div>
                          <button type="button" class="byob-slot-remove-btn" data-byob-remove="${i}" title="Remove dish" aria-label="Remove ${meal.title}">✕</button>
                        </div>
                      `;
                    } else {
                      return `
                        <div class="byob-slot empty" id="byobSlot_${i}">
                          <div class="byob-slot-num">${i + 1}</div>
                          <div class="byob-slot-label">Empty Slot</div>
                        </div>
                      `;
                    }
                  }).join('')}
                </div>

                <!-- Perks / Progress Meter -->
                <div class="byob-perk-box">
                  <div class="byob-perk-header">
                    <span>${unlockMsg}</span>
                    <span>${progressPercent}%</span>
                  </div>
                  <div class="byob-perk-track">
                    <div class="byob-perk-fill" style="width: ${progressPercent}%;"></div>
                  </div>
                </div>

                <!-- Price Breakdown -->
                <div class="byob-price-box">
                  <div class="byob-price-row">
                    <div>
                      ${isFull && discountAmt > 0 ? `<span class="byob-original-price">${formatINR(rawTotal)}</span>` : ''}
                      <span class="byob-final-price">${formatINR(finalTotal)}</span>
                    </div>
                    ${isFull && discountAmt > 0 ? `
                      <span class="byob-savings-tag">You Save ${formatINR(discountAmt)}</span>
                    ` : `
                      <span style="font-size:12px; color:var(--text-muted);">${filledCount}/${totalSlots} selected</span>
                    `}
                  </div>
                  ${is2Pack && isFull ? `
                    <div style="font-size:12px; color:var(--brand-primary); font-weight:700; margin-top:6px;">
                      🎒 Quick Pack for Weekend Treks & Solo Flights
                    </div>
                  ` : ''}
                </div>

                <!-- Add Box to Cart CTA -->
                <button type="button" class="byob-add-cart-btn" id="byobAddToCartBtn" ${!isFull ? 'disabled' : ''}>
                  ${isFull 
                    ? `Add Box to Cart • ${formatINR(finalTotal)} →` 
                    : `Add ${slotsNeeded} More ${slotsNeeded === 1 ? 'Meal' : 'Meals'}`}
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Mobile Dedicated Smart BYOB Bottom Action Bar -->
        <div class="byob-mobile-action-bar" id="byobMobileActionBar">
          <div class="byob-m-bar-info">
            <div class="byob-m-bar-count">
              <b>${filledCount}/${totalSlots} Packed</b>
              ${isFull && discountAmt > 0 ? `<span class="byob-savings-tag" style="margin-left:4px; font-size:10.5px; padding:2px 6px;">Save ${formatINR(discountAmt)}</span>` : ''}
            </div>
            <div class="byob-m-bar-price">
              ${isFull && discountAmt > 0 ? `<span class="byob-original-price" style="font-size:12px; margin-right:4px;">${formatINR(rawTotal)}</span>` : ''}
              <span class="byob-final-price" style="font-size:18px;">${formatINR(finalTotal)}</span>
            </div>
          </div>
          <button type="button" class="byob-m-bar-btn ${isFull ? 'active' : ''}" id="byobAddToCartBtnMobile" ${!isFull ? 'disabled' : ''}>
            ${isFull ? `Add Box to Cart • ${formatINR(finalTotal)} →` : `Pack ${slotsNeeded} More`}
          </button>
        </div>
      `;
    }

    // Main Render Function
    // Policy page: the title is the H1; the text is fetched from policies/<key>.html and put in as is.
    function renderPolicyView(key) {
      return `<article class="policy" aria-labelledby="policyTitle"><h1 id="policyTitle" class="policy-title">${POLICIES[key] || ''}</h1><div class="policy-body" id="policyBody"><p class="policy-loading">Loading…</p></div></article>`;
    }
    const POLICY_CACHE = {};
    function loadPolicy(key) {
      const show = html => { const el = document.getElementById('policyBody'); if (el && State.view === 'policy' && State.productId === key) el.innerHTML = html; };
      if (POLICY_CACHE[key]) { show(POLICY_CACHE[key]); return; }
      fetch(`policies/${key}.html`).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); })
        .then(html => { POLICY_CACHE[key] = html; show(html); })
        .catch(() => show('<p>This page could not be loaded. Please refresh and try again.</p>'));
    }

    function renderApp(isRouteChange = false) {
      const container = $('#app');
      if (container && isRouteChange) {
        container.classList.remove('view-swap-fade');
        void container.offsetWidth;
        container.classList.add('view-swap-fade');
      }
      if (window.PdpProto) window.PdpProto.unmount();   // PDP prototype: tear down the previous mount (observers, timers, listeners)
      let pdpProtoMounted = false;
      // Re-rendering Home (cart change, filter) must not rebuild the hero or the pinned scene: their DOM is carried over untouched
      let keptHero = null;
      if (State.view === 'home' && !isRouteChange && document.body.dataset.view === 'home') {
        const hs = container.querySelector('#hero-slot');
        if (hs && hs.firstElementChild) keptHero = { hero: hs, hiw: container.querySelector('#hiw-slot') };
      }
      if (State.view === 'home') {
        container.innerHTML = renderHomeView();
        if (keptHero) {
          const nh = container.querySelector('#hero-slot'), nw = container.querySelector('#hiw-slot');
          if (nh) nh.replaceWith(keptHero.hero);
          if (nw && keptHero.hiw) nw.replaceWith(keptHero.hiw);
        }
      } else if (State.view === 'shop') {
        container.innerHTML = renderShopView();
      } else if (State.view === 'product') {
        container.innerHTML = renderProductView();
        pdpProtoMounted = !!(window.PdpProto && window.PdpProto.mount(container, State.productId));   // PDP prototype: new layout only when PDP_SCENES has this product
        if (window.MMVideo) window.MMVideo.observe(container);   // cooking video: starts muted when the card scrolls into view (videos/video-facade.js)
      } else if (State.view === 'byob') {
        container.innerHTML = renderByobView();
      } else if (State.view === 'travel-kits') {
        container.innerHTML = renderTravelKitsView();
      } else if (State.view === 'about') {
        container.innerHTML = '<div id="about-slot"></div>';   // about.js draws the page on "app:rendered"
      } else if (State.view === 'profile') {
        container.innerHTML = '<div id="profile-slot"></div>';   // profile.js draws the page on "app:rendered"
      } else if (State.view === 'policy') {
        container.innerHTML = renderPolicyView(State.productId);
        loadPolicy(State.productId);
      }
      // browser tab title: the builder and the policy pages have their own, every other view keeps the site title
      document.title = State.view === 'policy' ? `${POLICIES[State.productId] || 'Policy'} | Magic Meals`
        : State.view === 'byob' ? `${BYOB_LABEL} | Magic Meals`
        : State.view === 'about' ? 'About Us | Magic Meals'
        : State.view === 'travel-kits' ? 'Travel Kits | Magic Meals' : BASE_TITLE;

      // Update Header State (Transparent on Home, Solid on Shop, Product & BYOB views)
      document.body.dataset.view = State.view;
      const siteHeader = document.getElementById('siteHeader');
      if (siteHeader) {
        if (State.view === 'home') {
          siteHeader.classList.remove('header-solid');
          updateHeaderTransparency();
        } else {
          siteHeader.classList.add('header-solid');
          siteHeader.classList.remove('is-scrolled');
        }
      }

      // Update Header Quick Links (Shop, Build Your Box)
      document.querySelectorAll('.header-quick-link').forEach(link => {
        const go = link.dataset.go;
        const cat = link.dataset.cat;
        if (go === 'byob' && State.view === 'byob') {
          link.classList.add('active');
        } else if (go === 'about' && State.view === 'about') {
          link.classList.add('active');
        } else if (State.view === 'shop' && (cat === State.selectedCategory || (cat === 'All' && !State.selectedCategory))) {
          link.classList.add('active');
        } else {
          link.classList.remove('active');
        }
      });

      // Update Mobile Drawer States (Shop, Build Your Box)
      document.querySelectorAll('.drawer-cat-btn').forEach(btn => {
        const go = btn.dataset.go;
        if (go === 'shop' && State.view === 'shop') {
          btn.classList.add('active');
        } else if (go === 'byob' && State.view === 'byob') {
          btn.classList.add('active');
        } else if (go === 'about' && State.view === 'about') {
          btn.classList.add('active');
        } else {
          btn.classList.remove('active');
        }
      });

      $('#jainToggleBtn')?.setAttribute('aria-pressed', State.jainOnly);

      renderCartDrawer();

      const currentProduct = PRODUCTS.find(x => x.id === State.productId);
      if (State.view === 'product' && currentProduct && currentProduct.imgBack) {
        if (pdpProtoMounted) currentPdpPouchProductId = null;   // PDP prototype re-created the canvas container: rebuild the viewer
        if (currentPdpPouchProductId !== currentProduct.id) {
          currentPdpPouchProductId = currentProduct.id;
          window._pdpUserInteracted = false;
          const pid = currentProduct.id;
          setTimeout(() => {
            loadPdp3dAssets().then(() => {
              // still on the same product page after the download?
              if (State.view === 'product' && State.productId === pid) initPdp3dPouch(currentProduct);
            }).catch((err) => { console.error('[pdp3d]', err); });
          }, 50);
        }
      } else {
        currentPdpPouchProductId = null;
        disposePdp3dPouch();
      }



      // Let feature modules (heroes/home.js) re-initialise after the SPA swaps the view
      document.dispatchEvent(new CustomEvent('app:rendered', { detail: { view: State.view, preserved: !!keptHero } }));
    }

    function updateHeaderTransparency() {
      const header = document.getElementById('siteHeader');
      if (!header || State.view !== 'home') return;
      // Threshold follows the mounted hero ([data-hero-root]); capped at the original 40px
      const heroRoot = document.querySelector('[data-hero-root]');
      const threshold = heroRoot ? Math.min(40, Math.max(0, heroRoot.offsetHeight - header.offsetHeight)) : 40;
      if (window.scrollY > threshold) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    }
    window.addEventListener('scroll', updateHeaderTransparency, { passive: true });

    // Minimum order: 0 = none (orders of any value are accepted; delivery below the free-delivery amount is charged at checkout).
    // A value above 0 in shopify-config.js disables the checkout button below it (shopify-connector.js refuses too).
    const MIN_ORDER_VALUE = Number((window.SHOPIFY_CONFIG || {}).minOrderValue) || 0;
    function applyMinOrderState(subtotal) {
      const btn = document.getElementById('checkoutBtn');
      if (!btn) return;
      const short = subtotal > 0 && subtotal < MIN_ORDER_VALUE;
      btn.disabled = short;
      btn.setAttribute('aria-disabled', short ? 'true' : 'false');
      let note = document.getElementById('minOrderNote');
      if (short) {
        if (!note) {
          note = document.createElement('p');
          note.id = 'minOrderNote';
          note.className = 'min-order-note';
          note.setAttribute('role', 'status');
          btn.parentNode.insertBefore(note, btn);
        }
        note.textContent = `Minimum order value is ${formatINR(MIN_ORDER_VALUE)}. Add ${formatINR(MIN_ORDER_VALUE - subtotal)} more to place your order.`;
      } else if (note) {
        note.remove();
      }
    }

    function renderCartDrawer() {
      const totalCount = getCartTotalCount();
      const fd = freeOfferState();
      const subtotal = fd.payable;
      const freeShipThreshold = 499;
      const leftForFreeShip = Math.max(0, freeShipThreshold - subtotal);
      const shipPercent = Math.min(100, Math.round((subtotal / freeShipThreshold) * 100));

      const badgeEl = $('#cartBadgeCount');
      if (badgeEl) badgeEl.textContent = totalCount > 99 ? '99+' : totalCount;
      $('#drawerItemCount').textContent = totalCount;

      if (leftForFreeShip === 0 && subtotal > 0) {
        $('#shippingMeterMsg').innerHTML = '🎉 You unlocked <b>FREE Express Delivery!</b>';
        $('#shippingMeterPercent').textContent = '100%';
      } else {
        $('#shippingMeterMsg').innerHTML = subtotal > 0 ? `Add <b>${formatINR(leftForFreeShip)}</b> more for <b>FREE delivery</b>` : `Free delivery on orders above ${formatINR(freeShipThreshold)}`;
        $('#shippingMeterPercent').textContent = `${shipPercent}%`;
      }
      applyMinOrderState(subtotal);
      $('#shippingBarFill').style.width = `${shipPercent}%`;

      const itemsList = $('#cartItemsList');
      const entries = Object.entries(State.cart);

      if (entries.length === 0) {
        itemsList.innerHTML = `
          <div style="text-align:center; padding: 48px 16px;">
            <div style="font-size:48px; margin-bottom:12px;">🛒</div>
            <h4 style="margin-bottom:6px;">Your Meal Box is Empty</h4>
            <p style="color:var(--text-muted); font-size:13.5px; margin-bottom:18px;">Pick your favorite homestyle dishes and fill your box!</p>
            <button class="btn sm" id="browseMealsBtn">Browse Meals</button>
          </div>
        `;
        $('#drawerFooter').style.display = 'none';
      } else {
        $('#drawerFooter').style.display = 'block';
        itemsList.innerHTML = entries.map(([key, qty]) => {
          if (key.startsWith('BYOB') && State.byobBundles && State.byobBundles[key]) {
            const bundle = State.byobBundles[key];
            const linePrice = bundle.price * qty;
            return `
              <div class="cart-item-row byob-cart-row">
                <div class="cart-item-thumb" style="background:var(--brand-primary-tint); display:grid; place-items:center; font-size:24px;">
                  🍱
                </div>
                <div class="cart-item-info">
                  <b>${bundle.title}</b>
                  <small style="color:var(--text-muted); font-size:11.5px; line-height:1.2; display:block; margin:2px 0;">${bundle.meals.join(', ')}</small>
                  <span class="item-price" style="color:var(--brand-primary);">${formatINR(linePrice)} <small style="color:var(--whatsapp-dark); font-weight:700;">(Saved ${formatINR(bundle.discount * qty)})</small></span>
                </div>
                <div class="qty-stepper" style="width:96px; min-height:34px;">
                  <button data-drawer-minus="${key}">−</button>
                  <span style="font-size:13px;">${qty}</span>
                  <button data-drawer-plus="${key}">+</button>
                </div>
              </div>
            `;
          }
          const [id, pack] = key.split('|');
          const p = PRODUCTS.find(x => x.id === id);
          if (!p) return '';
          const freeHere = key === fd.key ? fd.value : 0;
          const linePrice = calcPrice(p, pack) * qty - freeHere;
          const packName = p.category === 'Combos' ? 'Combo' : packLabel(pack);

          return `
            <div class="cart-item-row">
              <div class="cart-item-thumb">
                <img src="${thumbSrc(p.img)}" alt="${p.title}" decoding="async" onerror="this.src='cropped_logo.png'">
              </div>
              <div class="cart-item-info">
                <b>${p.title}</b>
                <small>${packName}</small>
                <span class="item-price">${freeHere ? `<s class="fd-was">${formatINR(linePrice + freeHere)}</s>` : ''}${freeHere && linePrice === 0 ? '<span class="fd-free">FREE</span>' : formatINR(linePrice)}${freeHere && qty > 1 ? ' <small class="fd-free-note">(1 free)</small>' : ''}</span>
              </div>
              <div class="qty-stepper" style="width:96px; min-height:34px;">
                <button data-drawer-minus="${key}">−</button>
                <span style="font-size:13px;">${qty}</span>
                <button data-drawer-plus="${key}">+</button>
              </div>
            </div>
          `;
        }).join('');
      }

      $('#cartSubtotalAmt').textContent = formatINR(subtotal);
      const showFree = fd.value > 0;
      $('#cartGrossRow').hidden = !showFree;
      $('#cartFreeRow').hidden = !showFree;
      $('#cartSubtotalLabel').textContent = showFree ? 'Total' : 'Subtotal';
      if (showFree) { $('#cartGrossAmt').textContent = formatINR(fd.gross); $('#cartFreeAmt').textContent = '−' + formatINR(fd.value); }
      renderFreeOfferBox(fd);
    }

    function navigateTo(view, productId = null, category = null) {
      State.view = view;
      State.productId = productId;
      if (view === 'shop') {
        if (category) {
          setSelectedCategory(category);
        }
      }
      if (view === 'product') {
        State.pdpPack = '1';
        State.pdpQty = 1;
      }
      closeCart();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      renderApp(true);
      try {
        let hash = view;
        if (view === 'product') {
          hash = `p-${productId}`;
        } else if (view === 'policy') {
          hash = productId;
        } else if (view === 'shop') {
          hash = State.selectedCategory !== 'All' ? `shop?category=${encodeURIComponent(State.selectedCategory)}` : 'shop';
        }
        if (location.hash !== `#${hash}`) {
          history.pushState(null, '', `#${hash}`);
        }
      } catch (e) {}
    }

    function toggleCart(open = null) {
      const drawer = $('#cartDrawer');
      const overlay = $('#drawerOverlay');
      const isOpen = open !== null ? open : !drawer.classList.contains('open');
      drawer.classList.toggle('open', isOpen);
      overlay.classList.toggle('open', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
      if (isOpen && window.MMTrack && getCartTotalCount() > 0) window.MMTrack('view_cart', { items: trackCart(), value: getCartSubtotal() });   // analytics.js
      if (isOpen && window.MagicDirect && (window.SHOPIFY_CONFIG || {}).directMagic) window.MagicDirect.warm();   // payment script + order service get ready before "Checkout" is pressed
    }

    
    
    
    // Auto-Rotating Promo Bar Logic
    function initPromoBar() {
      const slides = document.querySelectorAll('.promo-slide');
      if (!slides.length) return;
      let currentIdx = 0;
      let timer = null;
      if (!document.querySelector('.promo-slide.active')) slides[0].classList.add('active');   // the first message was hidden in Shopify: show the next one

      function showSlide(idx) {
        slides.forEach((s, i) => {
          s.classList.toggle('active', i === idx);
        });
        currentIdx = idx;
      }

      function nextSlide() {
        showSlide((currentIdx + 1) % slides.length);
      }

      function prevSlide() {
        showSlide((currentIdx - 1 + slides.length) % slides.length);
      }

      function startTimer() {
        clearInterval(timer);
        timer = setInterval(nextSlide, 3500);
      }

      function stopTimer() {
        clearInterval(timer);
      }

      const bar = document.getElementById('promoBar');
      if (bar) {
        bar.addEventListener('mouseenter', stopTimer);
        bar.addEventListener('mouseleave', startTimer);
      }

      const prevBtn = document.getElementById('promoPrevBtn');
      const nextBtn = document.getElementById('promoNextBtn');
      if (prevBtn) prevBtn.addEventListener('click', (e) => { e.stopPropagation(); prevSlide(); startTimer(); });
      if (nextBtn) nextBtn.addEventListener('click', (e) => { e.stopPropagation(); nextSlide(); startTimer(); });

      startTimer();
    }

    function openVideoModal(videoId) {
      const modal = document.getElementById('videoModalBackdrop');
      const iframe = document.getElementById('videoModalIframe');
      if (modal && iframe) {
        iframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
        modal.classList.add('open');
        document.body.style.overflow = 'hidden';
      }
    }

    function closeVideoModal() {
      const modal = document.getElementById('videoModalBackdrop');
      const iframe = document.getElementById('videoModalIframe');
      if (modal && iframe) {
        iframe.src = '';
        modal.classList.remove('open');
        document.body.style.overflow = '';
      }
    }

    let lastFocusedBeforeDrawer = null;

    function openMobileDrawer() {
      const drawer = document.getElementById('mobileDrawer');
      const backdrop = document.getElementById('mobileDrawerBackdrop');
      if (drawer && backdrop) {
        lastFocusedBeforeDrawer = document.activeElement;
        drawer.classList.add('open');
        backdrop.classList.add('open');
        document.body.style.overflow = 'hidden';
        document.documentElement.classList.add('menu-open');   // iPhone Safari ignores overflow:hidden on the body alone: the page itself is locked too (drawer.css)
        const closeBtn = document.getElementById('mobileMenuCloseBtn');
        if (closeBtn) closeBtn.focus();
      }
    }

    function closeMobileDrawer() {
      const drawer = document.getElementById('mobileDrawer');
      const backdrop = document.getElementById('mobileDrawerBackdrop');
      if (drawer && backdrop) {
        drawer.classList.remove('open');
        backdrop.classList.remove('open');
        document.body.style.overflow = '';
        document.documentElement.classList.remove('menu-open');
        if (lastFocusedBeforeDrawer && typeof lastFocusedBeforeDrawer.focus === 'function') {
          lastFocusedBeforeDrawer.focus();
        }
      }
    }

    function closeCart() {
      toggleCart(false);
    }

    function showToast(message) {
      const toast = $('#toast');
      if (!toast) return;
      toast.innerHTML = `<span>✓</span><span>${message}</span>`;
      toast.classList.add('show');
      clearTimeout(showToast.timer);
      showToast.timer = setTimeout(() => {
        toast.classList.remove('show');
      }, 2200);
    }

    function pulseCartIcon() {
      const destEl = document.getElementById('cartOpenBtn');
      const badge = document.getElementById('cartBadgeCount');

      if (destEl && typeof gsap !== 'undefined') {
        gsap.fromTo(destEl, 
          { scale: 1 }, 
          { scale: 1.25, duration: 0.16, yoyo: true, repeat: 1, ease: 'back.out(2)' }
        );
      }
      [badge].forEach(b => {
        if (b) {
          b.classList.remove('pop');
          void b.offsetWidth;
          b.classList.add('pop');
        }
      });
    }

    function flyToCart(sourceEl) {
      if (!sourceEl || window.matchMedia('(prefers-reduced-motion: reduce)').matches || typeof gsap === 'undefined') {
        pulseCartIcon();
        return;
      }

      // Target the header cart button (visible on all screens at top-right)
      const destEl = document.getElementById('cartOpenBtn');
      if (!destEl) {
        pulseCartIcon();
        return;
      }

      const startRect = sourceEl.getBoundingClientRect();
      const destRect = destEl.getBoundingClientRect();

      if (startRect.width === 0 || startRect.height === 0) {
        pulseCartIcon();
        return;
      }

      let imgSrc = '';
      if (sourceEl.tagName === 'IMG') {
        imgSrc = sourceEl.src;
      } else {
        const childImg = sourceEl.querySelector && sourceEl.querySelector('img');
        if (childImg) imgSrc = childImg.src;
      }

      const flyer = document.createElement('div');
      flyer.className = 'fly-to-cart-clone';

      if (imgSrc) {
        const img = document.createElement('img');
        img.src = imgSrc;
        img.alt = 'Flying Meal';
        flyer.appendChild(img);
      } else {
        flyer.innerHTML = `<span style="display:flex; align-items:center; justify-content:center; width:100%; height:100%; font-size:24px;">🍱</span>`;
      }

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const isMobile = vw <= 768;

      // Sizing calibrated for device viewports
      const startSize = isMobile ? 52 : 64;
      const startX = startRect.left + (startRect.width - startSize) / 2;
      const startY = startRect.top + (startRect.height - startSize) / 2;
      const targetX = destRect.left + (destRect.width - startSize) / 2;
      const targetY = destRect.top + (destRect.height - startSize) / 2;

      Object.assign(flyer.style, {
        position: 'fixed',
        left: `${startX}px`,
        top: `${startY}px`,
        width: `${startSize}px`,
        height: `${startSize}px`,
        zIndex: '10000',
        pointerEvents: 'none',
        borderRadius: '16px',
        overflow: 'hidden',
        boxShadow: '0 14px 34px rgb(var(--black-rgb) / 0.28), 0 0 16px rgb(var(--brand-primary-rgb) / 0.35)',
        transformOrigin: 'center center'
      });

      if (flyer.firstChild && flyer.firstChild.tagName === 'IMG') {
        Object.assign(flyer.firstChild.style, {
          width: '100%',
          height: '100%',
          objectFit: 'cover'
        });
      }

      document.body.appendChild(flyer);

      // Total distance vector
      const deltaX = targetX - startX;
      const deltaY = targetY - startY;

      // Safe viewport boundary clamps so flyer NEVER flies out of the screen
      const minSafeY = 48; // keep below top browser chrome & ticker
      const maxSafeY = vh - startSize - 16;

      // Calculate midpoint: smoothly arcs toward cart while strictly staying on screen
      let midAbsY;
      if (startY > targetY) {
        const directMidY = startY + deltaY * 0.55;
        const curveLift = Math.min(28, Math.max(0, (startY - minSafeY) * 0.12));
        midAbsY = Math.max(minSafeY, directMidY - curveLift);
      } else {
        const directMidY = startY + deltaY * 0.50;
        const curveDrop = Math.min(28, Math.max(0, (maxSafeY - startY) * 0.12));
        midAbsY = Math.min(maxSafeY, directMidY + curveDrop);
      }

      const midDeltaY = midAbsY - startY;
      const dur = 0.52;
      const tMid = 0.24;

      const tl = gsap.timeline({
        onComplete: () => {
          flyer.remove();
          pulseCartIcon();
        }
      });

      // Horizontal: continuous uninterrupted forward momentum across the full flight (NO MID-AIR PAUSE)
      tl.to(flyer, {
        x: deltaX,
        duration: dur,
        ease: 'power1.inOut'
      }, 0);

      // Vertical: arcs smoothly up to apex without stopping, then drops into the cart
      tl.to(flyer, {
        y: midDeltaY,
        duration: tMid,
        ease: 'sine.out'
      }, 0);

      tl.to(flyer, {
        y: deltaY,
        duration: dur - tMid,
        ease: 'power2.in'
      }, tMid);

      // Subtle dynamic tilt and scale down into the cart
      tl.to(flyer, {
        scale: 0.88,
        rotation: deltaX > 0 ? 8 : -8,
        duration: tMid,
        ease: 'sine.out'
      }, 0);

      tl.to(flyer, {
        scale: 0.28,
        opacity: 0.92,
        rotation: 0,
        duration: dur - tMid,
        ease: 'power2.in'
      }, tMid);
    }

    function flyToSlot(sourceEl, slotEl) {
      if (!sourceEl || !slotEl || window.matchMedia('(prefers-reduced-motion: reduce)').matches || typeof gsap === 'undefined') {
        return;
      }
      const startRect = sourceEl.getBoundingClientRect();
      const destRect = slotEl.getBoundingClientRect();
      if (startRect.width === 0 || destRect.width === 0) return;

      let imgSrc = '';
      if (sourceEl.tagName === 'IMG') imgSrc = sourceEl.src;
      else {
        const img = sourceEl.querySelector && sourceEl.querySelector('img');
        if (img) imgSrc = img.src;
      }

      const flyer = document.createElement('div');
      flyer.className = 'fly-to-cart-clone';
      if (imgSrc) {
        const img = document.createElement('img');
        img.src = imgSrc;
        flyer.appendChild(img);
      }
      const size = 52;
      const startX = startRect.left + (startRect.width - size) / 2;
      const startY = startRect.top + (startRect.height - size) / 2;
      const destX = destRect.left + (destRect.width - size) / 2;
      const destY = destRect.top + (destRect.height - size) / 2;

      Object.assign(flyer.style, {
        position: 'fixed',
        left: `${startX}px`,
        top: `${startY}px`,
        width: `${size}px`,
        height: `${size}px`,
        zIndex: '10000',
        pointerEvents: 'none',
        borderRadius: '12px',
        overflow: 'hidden',
        boxShadow: '0 8px 24px rgba(0,0,0,0.2)'
      });
      if (flyer.firstChild) {
        Object.assign(flyer.firstChild.style, { width: '100%', height: '100%', objectFit: 'cover' });
      }
      document.body.appendChild(flyer);

      gsap.to(flyer, {
        x: destX - startX,
        y: destY - startY,
        scale: 0.85,
        duration: 0.38,
        ease: 'power2.inOut',
        onComplete: () => {
          flyer.remove();
        }
      });
    }

    function modifyCart(itemKey, delta) {
      if (delta > 0 && window.MMStock && itemKey.indexOf('BYOB') !== 0) {
        const [soldId, soldPack] = itemKey.split('|');
        if (window.MMStock.packSoldOut(soldId, soldPack || '1')) { showToast('Sorry, this one is sold out right now.'); return; }
      }
      State.cart[itemKey] = (State.cart[itemKey] || 0) + delta;
      if (delta > 0) trackAdd(itemKey, delta);   // analytics.js
      if (State.cart[itemKey] <= 0) {
        delete State.cart[itemKey];
      }
      renderCartDrawer();
      renderApp();
    }

    document.addEventListener('click', e => {
      const target = e.target.closest('button, a, .reel-card, [data-go], [data-p], [data-cat], [data-byob-remove], [data-byob-add], [data-byob-size], [data-byob-cat], #mobileDrawerBackdrop');
      if (!target) return;

      // product page: tap-to-play cooking video (videos/video-facade.js)
      if (target.dataset.mmv && window.MMVideo) { window.MMVideo.play(target); return; }
      if (target.dataset.mmvSound !== undefined && window.MMVideo) { window.MMVideo.sound(target); return; }

      // home page: previous / next arrows of the reviews row (the row also scrolls by finger, mouse wheel, keyboard and its scroll bar)
      if (target.dataset.reviewsNav) {
        const row = document.querySelector('.reviews-scroll');
        if (row) {
          const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          const step = (row.querySelector('.review-card') || row).getBoundingClientRect().width + 14;
          row.scrollBy({ left: step * Number(target.dataset.reviewsNav), behavior: calm ? 'auto' : 'smooth' });
        }
        return;
      }

      const reelCard = target.closest('.reel-card');
      if (reelCard && reelCard.dataset.videoId) {
        openVideoModal(reelCard.dataset.videoId);
        return;
      }
      if (target.id === 'videoModalCloseBtn' || target.id === 'videoModalBackdrop') {
        closeVideoModal();
        return;
      }

      
      if (target.dataset.fdAdd) {          // cart drawer: "choose your free Poha / Upma"
        chooseFreeItem(target.dataset.fdAdd);
        showToast('Free pouch added to your meal box');
        return;
      }

      if (target.id === 'heroJainQuickBtn') {
        State.jainOnly = true;
        navigateTo('shop');
        showToast('Showing 100% Jain-friendly dishes');
        return;
      }

      if (target.id === 'mobileMenuOpenBtn') {
        openMobileDrawer();
        return;
      }
      if (target.id === 'mobileMenuCloseBtn' || target.id === 'mobileDrawerBackdrop') {
        closeMobileDrawer();
        return;
      }
      if (target.id === 'drawerProfileBtn' || target.closest('#drawerProfileBtn') || target.dataset.action === 'profile' || target.closest('[data-action="profile"]')) {
        closeMobileDrawer();
        if (window.MMAuth) window.MMAuth.open();   // auth.js: Sign In, or the profile when signed in
        return;
      }
      if (target.closest('#mobileDrawer') && (target.dataset.cat || target.dataset.go)) {
        closeMobileDrawer();
      }

      if (target.id === 'reelScrollLeft') {
        const reels = document.getElementById('youtubeReelsContainer');
        if (reels) reels.scrollBy({ left: -300, behavior: 'smooth' });
        return;
      }
      if (target.id === 'reelScrollRight') {
        const reels = document.getElementById('youtubeReelsContainer');
        if (reels) reels.scrollBy({ left: 300, behavior: 'smooth' });
        return;
      }

      // BYOB Box Size Toggle
      const byobSizeBtn = target.dataset.byobSize ? target : target.closest('[data-byob-size]');
      if (byobSizeBtn) {
        State.byobSize = parseInt(byobSizeBtn.dataset.byobSize, 10);
        if (State.byobSlots.length > State.byobSize) {
          State.byobSlots = State.byobSlots.slice(0, State.byobSize);
        }
        renderApp();
        return;
      }

      // BYOB Category Filter Pill
      if (target.dataset.byobCat) {
        State.byobCategory = target.dataset.byobCat;
        renderApp();
        return;
      }

      // BYOB Add Dish to Box
      if (target.dataset.byobAdd) {
        e.stopPropagation();
        const pId = target.dataset.byobAdd;
        if (window.MMStock && window.MMStock.soldOut(pId)) { showToast('Sorry, this dish is sold out right now.'); return; }
        if (State.byobSlots.length >= State.byobSize) {
          showToast(`Box is full (${State.byobSize}/${State.byobSize})! Complete your box or remove a dish.`);
          return;
        }
        const card = target.closest('.byob-meal-card');
        const img = card ? card.querySelector('.byob-meal-thumb img') : target;
        const nextSlotIdx = State.byobSlots.length;
        const isMobile = window.innerWidth <= 960;
        const slotEl = (isMobile ? document.getElementById(`byobSlotMobile_${nextSlotIdx}`) : null) 
          || document.getElementById(`byobSlot_${nextSlotIdx}`);
        if (slotEl) flyToSlot(img, slotEl);

        State.byobSlots.push(pId);
        renderApp();
        if (State.byobSlots.length >= State.byobSize) {
          const perkMsg = State.byobSize === 6 
            ? '🎉 6-Pack Box Ready! 15% OFF unlocked!' 
            : State.byobSize === 2 
              ? '🎉 2-Pack Ready! 5% OFF unlocked!' 
              : '🎉 4-Pack Box Ready! 10% OFF unlocked!';
          showToast(perkMsg);
        } else {
          showToast('Added dish to box!');
        }
        return;
      }

      // BYOB Remove Dish from Box
      const byobRemoveBtn = target.dataset.byobRemove !== undefined ? target : target.closest('[data-byob-remove]');
      if (byobRemoveBtn) {
        const idx = parseInt(byobRemoveBtn.dataset.byobRemove, 10);
        State.byobSlots.splice(idx, 1);
        renderApp();
        showToast('Removed dish from box');
        return;
      }

      // BYOB Clear Box (Desktop + Mobile)
      if (target.id === 'byobResetBtn' || target.id === 'byobResetBtnMobile') {
        State.byobSlots = [];
        renderApp();
        showToast('Box cleared');
        return;
      }

      // BYOB Add Complete Box to Cart (Desktop + Mobile)
      if (target.id === 'byobAddToCartBtn' || target.id === 'byobAddToCartBtnMobile') {
        if (State.byobSlots.length < State.byobSize) return;
        const size = State.byobSize;
        const is2Pack = size === 2;
        const is6Pack = size === 6;
        const discountPercent = is6Pack ? 15 : is2Pack ? 5 : 10;
        const byobMeals = State.byobSlots.map(id => PRODUCTS.find(p => p.id === id)).filter(Boolean);
        const rawTotal = byobMeals.reduce((sum, p) => sum + p.price, 0);
        const discountAmt = Math.round(rawTotal * (discountPercent / 100));
        const finalTotal = rawTotal - discountAmt;

        const boxTitle = is2Pack ? 'Custom 2-Pack Solo Box' : is6Pack ? 'Custom 6-Pack Travel Box' : 'Custom 4-Pack Explorer Box';
        const bundleKey = `BYOB-${size}-${Date.now()}|1`;
        State.byobBundles = State.byobBundles || {};
        State.byobBundles[bundleKey] = {
          title: boxTitle,
          meals: byobMeals.map(m => m.title),
          mealIds: byobMeals.map(m => m.id),
          price: finalTotal,
          discount: discountAmt,
          size: size
        };

        State.cart[bundleKey] = 1;
        trackAdd(bundleKey, 1);   // analytics.js
        const carton = document.getElementById('byobCarton') || target;
        flyToCart(carton);
        showToast(`Added ${boxTitle} to cart!`);
        renderCartDrawer();
        renderApp();
        setTimeout(() => toggleCart(true), 650);
        return;
      }

      if (target.dataset.p && !target.closest('.qty-stepper, .btn-add, .btn-byob-add')) {
        navigateTo('product', target.dataset.p);
        return;
      }

      if (target.dataset.add) {
        e.stopPropagation();
        const pId = target.dataset.add;
        if (window.MMStock && window.MMStock.soldOut(pId)) { showToast('Sorry, this dish is sold out right now.'); return; }
        const card = target.closest('.product-card');
        const img = card ? card.querySelector('.card-thumb img') : null;
        flyToCart(img || target);
        modifyCart(`${pId}|1`, 1);
        showToast('Meal added to box!');
        return;
      }

      if (target.dataset.minus) {
        e.stopPropagation();
        modifyCart(`${target.dataset.minus}|1`, -1);
        return;
      }

      if (target.dataset.drawerPlus) {
        modifyCart(target.dataset.drawerPlus, 1);
        return;
      }
      if (target.dataset.drawerMinus) {
        modifyCart(target.dataset.drawerMinus, -1);
        return;
      }

      if (target.dataset.cat) {
        e.preventDefault();
        setSelectedCategory(target.dataset.cat);
        navigateTo('shop', null, State.selectedCategory);
        return;
      }

      if (target.dataset.go) {
        e.preventDefault();
        navigateTo(target.dataset.go);
        return;
      }

      if (target.dataset.jainQuick) {
        State.jainOnly = true;
        navigateTo('shop');
        showToast('Filtered for 100% Jain meals');
        return;
      }

      if (target.id === 'jainToggleBtn' || target.closest('#jainToggleBtn') || target.dataset.jainToggle !== undefined || target.closest('[data-jain-toggle]')) {
        const sw = target.closest('.jain-switch');
        State.jainOnly = !State.jainOnly;
        showToast(State.jainOnly ? 'Showing Jain-friendly meals only' : 'Showing all vegetarian meals');
        if (sw && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {      // let the switch slide before the list is redrawn
          sw.classList.toggle('is-on', State.jainOnly); sw.setAttribute('aria-checked', String(State.jainOnly));
          setTimeout(renderApp, 170);
        } else renderApp();
        return;
      }

      if (target.id === 'cartOpenBtn') {
        toggleCart(true);
        return;
      }
      if (target.id === 'closeDrawerBtn') {
        closeCart();
        return;
      }
      if (target.id === 'browseMealsBtn') {
        closeCart();
        navigateTo('shop');
        return;
      }

      if (target.dataset.pdpPack) {
        if (window.MMStock && window.MMStock.packSoldOut(State.productId, target.dataset.pdpPack)) return;
        State.pdpPack = target.dataset.pdpPack;
        document.querySelectorAll('.pack-opt').forEach(btn => {
          btn.setAttribute('aria-pressed', btn.dataset.pdpPack === State.pdpPack ? 'true' : 'false');
        });
        const currentProduct = PRODUCTS.find(x => x.id === State.productId);
        if (currentProduct) {
          const packPrice = calcPrice(currentProduct, State.pdpPack);
          const totalAmount = packPrice * State.pdpQty;
          const addBtn = document.getElementById('pdpAddToCartBtn');
          if (addBtn) addBtn.textContent = `Add to Meal Box • ${formatINR(totalAmount)}`;
        }
        return;
      }

      if (target.id === 'pdpQtyPlus' || target.id === 'pdpQtyMinus') {
        if (target.id === 'pdpQtyPlus') State.pdpQty++;
        else State.pdpQty = Math.max(1, State.pdpQty - 1);
        const qtySpan = target.closest('.qty-stepper')?.querySelector('span');
        if (qtySpan) qtySpan.textContent = State.pdpQty;
        const currentProduct = PRODUCTS.find(x => x.id === State.productId);
        if (currentProduct) {
          const packPrice = calcPrice(currentProduct, State.pdpPack);
          const totalAmount = packPrice * State.pdpQty;
          const addBtn = document.getElementById('pdpAddToCartBtn');
          if (addBtn) addBtn.textContent = `Add to Meal Box • ${formatINR(totalAmount)}`;
        }
        return;
      }

      if (target.id === 'pdpAddToCartBtn') {
        if (window.MMStock && window.MMStock.packSoldOut(State.productId, State.pdpPack)) { showToast('Sorry, this is sold out right now.'); return; }
        const itemKey = `${State.productId}|${State.pdpPack}`;
        const pdpImg = document.querySelector('.pdp-gallery img');
        flyToCart(pdpImg || target);
        modifyCart(itemKey, State.pdpQty);
        showToast(`Added ${State.pdpQty}x to Meal Box!`);
        return;
      }

      if (target.id === 'checkPincodeBtn') {
        // courier answer through /api/pincode when it is set up, else the zone estimate from Mumbai (pincode.js)
        const pinValue = $('#pincodeInput').value;
        const box = $('#pincodeResult');
        box.textContent = 'Checking…';
        box.className = 'pincode-result';
        box.hidden = false;
        (window.MMPincode ? window.MMPincode.check(pinValue) : Promise.resolve({ ok: false, text: 'The delivery check is not available right now.' })).then(res => {
          const input = $('#pincodeInput'), out = $('#pincodeResult');
          if (!input || !out || input.value !== pinValue) return;          // the visitor changed the PIN or left the page meanwhile
          out.textContent = (res.ok ? '✓ ' : '') + res.text + (res.ok ? ' Free delivery on orders above ₹499.' : '');
          out.className = 'pincode-result ' + (res.ok ? 'is-ok' : 'is-warn');
          out.hidden = false;
        });
        return;
      }

      if (target.id === 'resetFiltersBtn') {
        State.searchQuery = '';
        setSelectedCategory('All');
        State.jainOnly = false;
        renderApp();
        try {
          history.replaceState(null, '', '#shop');
        } catch (e) {}
        return;
      }

      if (target.id === 'checkoutBtn') {
        handleShopifyCheckout();
        return;
      }
    });

    async function handleShopifyCheckout() {
      const btn = document.getElementById('checkoutBtn');
      if (!btn) return;

      const cfg = window.SHOPIFY_CONFIG || {};
      const shop = cfg.shopDomain || '1z10zd-y0.myshopify.com';
      const token = cfg.storefrontAccessToken;

      const cartEntries = Object.entries(State.cart);
      if (cartEntries.length === 0) {
        showToast('Your meal box is empty!');
        return;
      }
      if (getCartSubtotal() < MIN_ORDER_VALUE) {
        showToast(`Minimum order value is ${formatINR(MIN_ORDER_VALUE)}. Add ${formatINR(MIN_ORDER_VALUE - getCartSubtotal())} more.`);
        return;
      }

      if (window.MMTrack) window.MMTrack('begin_checkout', { items: trackCart(), value: getCartSubtotal() });   // analytics.js

      // Check if token is still placeholder
      if (!token || token.includes('PASTE_YOUR_PUBLIC_STOREFRONT_TOKEN') || token.trim() === '') {
        alert(
          '⚠️ Shopify Storefront Token Not Configured Yet!\n\n' +
          'Please open "shopify-config.js" in your project folder and paste your Public Storefront API Access Token.\n\n' +
          'Redirecting to your store admin in the meantime...'
        );
        window.open(`https://${shop}`, '_blank');
        return;
      }

      const originalText = btn.innerHTML;
      btn.disabled = true;
      btn.style.opacity = '0.75';
      btn.innerHTML = `
        <span style="display:inline-flex; align-items:center; justify-content:center; gap:8px;">
          <svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5" fill="none" style="animation: spin 0.8s linear infinite;"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
          Please wait...
        </span>
      `;

      try {
        // shopify-connector.js: exact product/pack/quantity/price match, checked against the live store. It never substitutes or drops a line.
        const result = await window.ShopifyConnector.checkout({
          cart: State.cart,
          byobBundles: State.byobBundles,
          getProduct: id => PRODUCTS.find(x => x.id === id),
          calcPrice,
          subtotal: getCartPayable(),                                   // after the free pouch: shopify-connector.js compares it with Shopify's own total
          discountCode: freeOfferState().value > 0 && !FREE_OFFER.automatic ? FREE_OFFER.code : '',   // an automatic discount needs no code
          autoOffer: freeOfferState().value > 0 && FREE_OFFER.automatic ? FREE_OFFER.title : '',
          offerValue: freeOfferState().value,
          onDirect: d => { if (window.MagicDirect) window.MagicDirect.prepare(d); }   // starts the payment order while the live check is still finishing (faster)
        });
        if (result.ok) {
          // Preferred: the Razorpay Magic window opens right here. If it cannot open, fall through to the store's cart page / plain checkout.
          if (result.direct && window.MagicDirect) {
            showToast('Opening secure checkout...');
            if (await window.MagicDirect.open(result.direct)) return;
          }
          showToast(result.cartUrl ? 'Opening your cart to complete the order...' : 'Redirecting to secure Shopify Checkout...');
          window.location.href = result.cartUrl || result.checkoutUrl;
          return;
        }
        alert('We could not open checkout because:\n\n• ' + result.problems.join('\n• ') + '\n\nNothing was charged. Fix your cart and try again.');
      } catch (err) {
        console.error('Shopify checkout error:', err);
        alert('Checkout error: ' + err.message + '\n\nNothing was charged. Please try again.');
      } finally {
        btn.disabled = false;
        btn.style.opacity = '1';
        btn.innerHTML = originalText;
        applyMinOrderState(getCartSubtotal());
      }
    }

    $('#drawerOverlay').addEventListener('click', closeCart);
    const mBackdrop = document.getElementById('mobileDrawerBackdrop');
    if (mBackdrop) mBackdrop.addEventListener('click', closeMobileDrawer);

    document.addEventListener('keydown', e => {
      const drawer = document.getElementById('mobileDrawer');
      const isDrawerOpen = drawer && drawer.classList.contains('open');

      if (e.key === 'Escape') {
        closeCart();
        closeMobileDrawer();
        closeVideoModal();
        return;
      }

      if (e.key === 'Tab' && isDrawerOpen) {
        const focusables = Array.from(drawer.querySelectorAll('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'));
        if (focusables.length > 0) {
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (e.shiftKey && (document.activeElement === first || !drawer.contains(document.activeElement))) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && (document.activeElement === last || !drawer.contains(document.activeElement))) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    });

    document.addEventListener('input', e => {
      if (e.target.id === 'catalogSearchInput') {
        State.searchQuery = e.target.value;
        const cursor = e.target.selectionStart;
        renderApp();
        const input = $('#catalogSearchInput');
        if (input) {
          input.focus();
          input.setSelectionRange(cursor, cursor);
        }
      }
    });

    document.addEventListener('change', e => {
      if (e.target.id === 'catalogSortSelect') {
        State.sortBy = e.target.value;
        renderApp();
      }
    });

    function initRoute() {
      const rawHash = (location.hash || '').slice(1);
      const qIndex = rawHash.indexOf('?');
      const hash = qIndex !== -1 ? rawHash.slice(0, qIndex) : rawHash;
      const hashParams = qIndex !== -1 ? new URLSearchParams(rawHash.slice(qIndex + 1)) : new URLSearchParams();
      const urlParams = new URLSearchParams(window.location.search);

      let catParam = urlParams.get('category') || urlParams.get('cat') || hashParams.get('category') || hashParams.get('cat');
      if (rawHash.startsWith('shop/')) {
        catParam = decodeURIComponent(rawHash.slice(5));
      }

      if (rawHash.startsWith('p-')) {
        const id = rawHash.slice(2);
        if (PRODUCTS.some(x => x.id === id)) {
          navigateTo('product', id);
          return;
        }
        // an old store / ad link whose name is slightly different (e.g. "paneer-bhurji-120g"): the product whose id it starts with, else the shop
        const near = PRODUCTS.filter(x => id.startsWith(x.id + '-')).sort((a, b) => b.id.length - a.id.length)[0];
        if (near) { navigateTo('product', near.id); return; }
        setSelectedCategory(getInitialCategory());
        navigateTo('shop', null, State.selectedCategory);
        return;
      }
      if (hash === 'shop' || rawHash.startsWith('shop')) {
        if (catParam) {
          setSelectedCategory(catParam);
        } else {
          setSelectedCategory(getInitialCategory());
        }
        navigateTo('shop', null, State.selectedCategory);
        return;
      }
      if (hash === 'byob') {
        navigateTo('byob');
        return;
      }
      if (hash === 'profile') {
        navigateTo('profile');
        return;
      }
      if (hash === 'about') {
        navigateTo('about');
        return;
      }
      if (hash === 'travel-kits') {
        navigateTo('travel-kits');
        return;
      }
      if (Object.prototype.hasOwnProperty.call(POLICIES, hash)) {
        navigateTo('policy', hash);
        return;
      }
      navigateTo('home');
    }

    function dropHiddenFromCart() {                // a saved cart can hold a dish that was drafted since
      Object.keys(State.cart).forEach(k => { if (!k.startsWith('BYOB') && !PRODUCTS.some(p => p.id === k.split('|')[0])) delete State.cart[k]; });
    }
    dropHiddenFromCart();
    initRoute();
    window.addEventListener('hashchange', initRoute);
    if (window.MMStock) window.MMStock.onChange(() => { applyHiddenProducts(); dropHiddenFromCart(); renderApp(); renderCartDrawer(); });   // stock-status.js: a dish sold out (or back) since the page loaded
    
      // Auth modal (open/close, tabs, forms, profile) lives in auth.js

      initPromoBar();

      // =========================================================================
      // 3D Stand-Up Pouch Interactive Viewer for Rajma Masala PDP
      // (Exclusively enabled when viewing this specific product)
      // =========================================================================
      var pdp3dScene = null;
      var pdp3dCamera = null;
      var pdp3dRenderer = null;
      var pdp3dAnimId = null;
      var pdp3dPouchGroup = null;
      var pdp3dIsSpinning = false;
      var pdp3dTargetRotY = null;
      var pdp3dTargetRotX = null;
      var pdp3dResizeObserver = null;
      var currentPdpPouchProductId = null;
      var pdpHookDispose = null;   // PDP hook: clears window.pouchViewer and its tween when the viewer is disposed

      window.snapPdp3d = function(view) {
        pdp3dIsSpinning = false;
        window._pdpUserInteracted = true;
        if (!pdp3dPouchGroup) return;
        const currentY = pdp3dPouchGroup.rotation.y;
        const twoPi = Math.PI * 2;
        if (view === 'front') {
          pdp3dTargetRotY = Math.round(currentY / twoPi) * twoPi;
        } else if (view === 'back') {
          pdp3dTargetRotY = (Math.round((currentY - Math.PI) / twoPi) * 2 + 1) * Math.PI;
        }
        pdp3dTargetRotX = 0;
      };

      // three.js and OrbitControls are only needed by the 3D viewer on product pages: load once, on demand (textures load per product, see initPdp3dPouch)
      let pdp3dAssetsPromise = null;
      function loadScriptOnce(src) {
        return new Promise((resolve, reject) => {
          const s = document.createElement('script');
          s.src = src;
          s.onload = resolve;
          s.onerror = () => reject(new Error('failed to load ' + src));
          document.head.appendChild(s);
        });
      }
      function loadPdp3dAssets() {
        if (window.THREE && window.THREE.OrbitControls) return Promise.resolve();
        if (!pdp3dAssetsPromise) {
          pdp3dAssetsPromise = loadScriptOnce('vendor/three.min.js').then(() => loadScriptOnce('vendor/OrbitControls.js'))
            .catch((err) => { pdp3dAssetsPromise = null; throw err; });
        }
        return pdp3dAssetsPromise;
      }
      // desktop on a good connection: fetch them quietly after the home page has finished, so product pages open instantly
      window.addEventListener('load', () => {
        const c = navigator.connection || {};
        if (c.saveData || window.innerWidth < 768 || (c.effectiveType && c.effectiveType !== '4g')) return;
        setTimeout(() => (window.requestIdleCallback || setTimeout)(() => { loadPdp3dAssets().catch(() => {}); }, { timeout: 8000 }), 6000);
      });

      function initPdp3dPouch(product) {
        disposePdp3dPouch();
        const isPdpProto = !!(window.PDP_SCENES && window.PDP_SCENES[(product || { id: State.productId }).id]);   // PDP hook: extras below only for prototype products
        let pdpHook = null;
        const container = document.getElementById('pdp3dCanvasContainer');
        if (!container || !window.THREE) return;
        if (!product) {
          product = PRODUCTS.find(x => x.id === State.productId);
        }
        if (!product) return;

        const rect = container.getBoundingClientRect();
        const width = rect.width || container.clientWidth || 420;
        const height = rect.height || container.clientHeight || 420;

        pdp3dScene = new THREE.Scene();

        pdp3dCamera = new THREE.PerspectiveCamera(32, width / height, 0.1, 50);
        pdp3dCamera.position.set(0, 0, 2.95);

        pdp3dRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
        pdp3dRenderer.setSize(width, height);
        pdp3dRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 900 ? 3 : 2));   // phones (DPR 3) were upscaled 1.5x at a cap of 2
        pdp3dRenderer.outputEncoding = THREE.sRGBEncoding;
        pdp3dRenderer.domElement.style.touchAction = 'pan-y';
        container.appendChild(pdp3dRenderer.domElement);

        // Pointer Drag & Inertia on Canvas
        let isDragging = false;
        let lastX = 0;
        let lastY = 0;
        let velY = 0;
        let velX = 0;

        const onPointerDown = (e) => {
          if (pdpHook) pdpHook.interact();   // PDP hook
          pdp3dIsSpinning = false;
          window._pdpUserInteracted = true;
          pdp3dTargetRotY = null;
          pdp3dTargetRotX = null;
          isDragging = true;
          lastX = e.clientX;
          lastY = e.clientY;
          velY = 0;
          velX = 0;
          try { pdp3dRenderer.domElement.setPointerCapture(e.pointerId); } catch (_) {}
        };

        const onPointerMove = (e) => {
          if (!isDragging || !pdp3dPouchGroup) return;
          const dx = e.clientX - lastX;
          const dy = e.clientY - lastY;
          lastX = e.clientX;
          lastY = e.clientY;
          velY = dx * 0.007;
          velX = dy * 0.005;
          pdp3dPouchGroup.rotation.y += velY;
          pdp3dPouchGroup.rotation.x = Math.max(-0.25, Math.min(0.25, pdp3dPouchGroup.rotation.x + velX));
        };

        const onPointerUp = (e) => {
          if (!isDragging) return;
          isDragging = false;
          try { pdp3dRenderer.domElement.releasePointerCapture(e.pointerId); } catch (_) {}
        };

        pdp3dRenderer.domElement.addEventListener('pointerdown', onPointerDown);
        pdp3dRenderer.domElement.addEventListener('pointermove', onPointerMove);
        pdp3dRenderer.domElement.addEventListener('pointerup', onPointerUp);
        pdp3dRenderer.domElement.addEventListener('pointercancel', onPointerUp);

        // Soft uniform lighting to preserve crisp contrast of printed packaging details
        const amb = new THREE.AmbientLight(0xffffff, 0.96);
        pdp3dScene.add(amb);
        const keyLight = new THREE.DirectionalLight(0xfffbf2, 0.22);
        keyLight.position.set(2, 4, 3);
        pdp3dScene.add(keyLight);
        const backFill = new THREE.DirectionalLight(0xf2f4ff, 0.22);
        backFill.position.set(-2, 2, -3);
        pdp3dScene.add(backFill);
        if (isPdpProto) {   // PDP: scene light (added, not replacing; exposure and colour space unchanged)
          const pdpRim = new THREE.DirectionalLight(0xffe8c8, 0.16);   // PDP: scene light (soft warm rim from behind right)
          pdpRim.position.set(2.5, 1.5, -2.5);
          pdp3dScene.add(pdpRim);
          const pdpFill = new THREE.DirectionalLight(0xffffff, 0.08);  // PDP: scene light (gentle fill from front left)
          pdpFill.position.set(-3, 0.5, 2);
          pdp3dScene.add(pdpFill);
        }

        // Ground shadow
        const shadowCanvas = document.createElement('canvas');
        shadowCanvas.width = 256;
        shadowCanvas.height = 256;
        const sCtx = shadowCanvas.getContext('2d');
        const grad = sCtx.createRadialGradient(128, 128, 5, 128, 128, 120);
        grad.addColorStop(0, 'rgba(0, 0, 0, 0.28)');
        grad.addColorStop(0.4, 'rgba(0, 0, 0, 0.12)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        sCtx.fillStyle = grad;
        sCtx.fillRect(0, 0, 256, 256);
        const sTex = new THREE.CanvasTexture(shadowCanvas);
        const shadowMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.9), new THREE.MeshBasicMaterial({ map: sTex, transparent: true, depthWrite: false }));
        shadowMesh.rotation.x = -Math.PI / 2;
        shadowMesh.position.y = -0.92;
        pdp3dScene.add(shadowMesh);

        // Textures: only this product's front and back, as separate WebP files (pouch-art/tex/<id>-front|back-1280|800.webp).
        // The pouch is ~80% of the canvas height; use the 800 file (pouch 1095px tall) unless the pouch needs more device pixels than that
        // (a larger file would be minified ~2x and mip-blended = soft); the product photo (#pdp3dLoading) shows until both are decoded.
        const texLoader = new THREE.TextureLoader();
        const pouchDevicePx = height * 0.8 * pdp3dRenderer.getPixelRatio();
        const texSize = pouchDevicePx <= 1150 ? '800' : '1280';
        const frontSrc = `pouch-art/tex/${product.id}-front-${texSize}.webp`;
        const backSrc = `pouch-art/tex/${product.id}-back-${texSize}.webp`;
        const maxAniso = Math.min(pdp3dRenderer.capabilities ? pdp3dRenderer.capabilities.getMaxAnisotropy() : 8, 8);

        const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        pdp3dIsSpinning = false;
        let texturesLoaded = 0;

        const onTextureLoaded = () => {
          texturesLoaded++;
          if (texturesLoaded >= 2) {
            const loadingEl = document.getElementById('pdp3dLoading');
            if (loadingEl) loadingEl.style.display = 'none';
            if (!prefersReducedMotion && !window._pdpUserInteracted) {
              if (pdp3dPouchGroup) pdp3dPouchGroup.rotation.y = 0;
              pdp3dIsSpinning = true;
            }
          }
        };

        // colour is dilated past the outline in the files, so premultiplyAlpha stays false (no dark/light fringe when filtered)
        const setTexParams = (t) => {
          t.encoding = THREE.sRGBEncoding;
          t.generateMipmaps = true;
          t.minFilter = THREE.LinearMipmapLinearFilter;
          t.magFilter = THREE.LinearFilter;
          t.anisotropy = maxAniso;
        };
        const texF = texLoader.load(frontSrc, onTextureLoaded);
        setTexParams(texF);
        const texB = texLoader.load(backSrc, onTextureLoaded);
        setTexParams(texB);

        // Pouch Geometry
        const POUCH_W = 1.16;
        const POUCH_H = 1.80;
        const MAX_BULGE = 0.22;

        function createGeo(isFront) {
          const segX = 40, segY = 56;
          const geo = new THREE.BufferGeometry();
          const pos = [], nrm = [], uvs = [], idx = [];

          for (let j = 0; j <= segY; j++) {
            const v = j / segY;
            const y = (v - 0.5) * POUCH_H;
            
            let vDepth = 0;
            if (v < 0.12) {
              vDepth = Math.sin((v / 0.12) * Math.PI * 0.5) * 0.85;
            } else if (v < 0.65) {
              const t = (v - 0.12) / (0.65 - 0.12);
              vDepth = 0.85 + 0.15 * Math.sin(t * Math.PI);
            } else {
              const t = (v - 0.65) / (1.0 - 0.65);
              vDepth = 0.05 + 0.80 * 0.5 * (1 + Math.cos(t * Math.PI));
            }

            for (let i = 0; i <= segX; i++) {
              const u = i / segX;
              const x = (u - 0.5) * POUCH_W;
              let hDepth = 0;
              const distFromCenter = Math.abs((u - 0.5) / 0.5);
              if (distFromCenter < 0.90) {
                hDepth = Math.cos((distFromCenter / 0.90) * Math.PI * 0.5);
              } else {
                hDepth = 0.0;
              }

              const sign = isFront ? 1 : -1;
              const z = sign * MAX_BULGE * vDepth * hDepth;
              pos.push(x, y, z);
              nrm.push(0, 0, sign);
              if (isFront) {
                uvs.push(u, v);
              } else {
                uvs.push(1.0 - u, v);
              }
            }
          }

          for (let j = 0; j < segY; j++) {
            for (let i = 0; i < segX; i++) {
              const a = j * (segX + 1) + i;
              const b = j * (segX + 1) + (i + 1);
              const c = (j + 1) * (segX + 1) + i;
              const d = (j + 1) * (segX + 1) + (i + 1);
              if (isFront) {
                idx.push(a, b, d, a, d, c);
              } else {
                idx.push(a, d, b, a, c, d);
              }
            }
          }

          geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
          geo.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
          geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
          geo.setIndex(idx);
          geo.computeVertexNormals();
          return geo;
        }

        const matF = new THREE.MeshStandardMaterial({ map: texF, roughness: 0.65, metalness: 0.01, transparent: true, alphaTest: 0.02 });
        const matB = new THREE.MeshStandardMaterial({ map: texB, roughness: 0.65, metalness: 0.01, transparent: true, alphaTest: 0.02 });

        pdp3dPouchGroup = new THREE.Group();
        pdp3dPouchGroup.add(new THREE.Mesh(createGeo(true), matF));
        pdp3dPouchGroup.add(new THREE.Mesh(createGeo(false), matB));
        pdp3dScene.add(pdp3dPouchGroup);

        // Fit the whole pouch in the canvas at any size or aspect: a 5% margin on top, and the bottom ~92px kept clear for the Front/Back buttons and the hint
        function fitPdp3dCamera(canvasH) {
          const fov = pdp3dCamera.fov * Math.PI / 180;
          const bottomReserve = Math.min(0.24, 92 / (canvasH || 420));
          const avail = 1 - bottomReserve - 0.05;                       // share of the canvas height the pouch may use
          const needW = (POUCH_W + 2 * MAX_BULGE) / 0.9;
          const visH = Math.max(POUCH_H / avail, needW / pdp3dCamera.aspect);
          pdp3dCamera.position.z = visH / 2 / Math.tan(fov / 2) + MAX_BULGE;
          pdp3dPouchGroup.position.y = (bottomReserve - 0.05) / 2 * visH;   // lift the pouch into the free area
          pdp3dCamera.updateProjectionMatrix();
        }
        fitPdp3dCamera(height);

        function loop() {
          pdp3dAnimId = requestAnimationFrame(loop);
          if (pdp3dIsSpinning && pdp3dPouchGroup) {
            pdp3dPouchGroup.rotation.y += 0.007;
          } else if (pdp3dTargetRotY !== null && pdp3dPouchGroup) {
            pdp3dPouchGroup.rotation.y += (pdp3dTargetRotY - pdp3dPouchGroup.rotation.y) * 0.12;
            if (pdp3dTargetRotX !== null) {
              pdp3dPouchGroup.rotation.x += (pdp3dTargetRotX - pdp3dPouchGroup.rotation.x) * 0.12;
            }
            if (Math.abs(pdp3dTargetRotY - pdp3dPouchGroup.rotation.y) < 0.003) {
              pdp3dPouchGroup.rotation.y = pdp3dTargetRotY;
              pdp3dTargetRotY = null;
              if (pdp3dTargetRotX !== null) {
                pdp3dPouchGroup.rotation.x = pdp3dTargetRotX;
                pdp3dTargetRotX = null;
              }
            }
          } else if (!isDragging && pdp3dPouchGroup) {
            if (Math.abs(velY) > 0.0001) {
              pdp3dPouchGroup.rotation.y += velY;
              velY *= 0.92;
            }
            if (Math.abs(velX) > 0.0001) {
              pdp3dPouchGroup.rotation.x = Math.max(-0.25, Math.min(0.25, pdp3dPouchGroup.rotation.x + velX));
              velX *= 0.92;
            }
          }
          if (pdpHook) pdpHook.tick();   // PDP hook
          if (pdp3dRenderer && pdp3dScene && pdp3dCamera) {
            pdp3dRenderer.render(pdp3dScene, pdp3dCamera);
          }
        }
        loop();

        // PDP hook: minimal viewer API for the PDP prototype (pdp/pdp-scene.js). Does not touch geometry, controls, textures or sizing.
        if (isPdpProto) {
          const changeCbs = [], interactCbs = [];
          let lastEmit = null, azTween = null;
          const azimuth = () => { const d = pdp3dPouchGroup ? pdp3dPouchGroup.rotation.y * 180 / Math.PI : 0; return ((d + 180) % 360 + 360) % 360 - 180; };
          const kill = () => { if (azTween) { azTween.kill(); azTween = null; } };
          pdpHook = {
            interact() { kill(); interactCbs.forEach(cb => cb()); },
            tick() {
              const a = pdp3dPouchGroup ? pdp3dPouchGroup.rotation.y : 0;
              if (a !== lastEmit) { lastEmit = a; const d = azimuth(); changeCbs.forEach(cb => cb(d)); }
            },
            dispose() { kill(); changeCbs.length = 0; interactCbs.length = 0; }
          };
          window.pouchViewer = {
            getAzimuth: azimuth,
            setAzimuth(deg, duration) {
              if (!pdp3dPouchGroup) return;
              kill();
              pdp3dIsSpinning = false; pdp3dTargetRotY = null; pdp3dTargetRotX = null; velY = 0; velX = 0;
              const g = pdp3dPouchGroup;
              const cur = g.rotation.y, tgt = deg * Math.PI / 180;
              const to = cur + ((tgt - cur + 3 * Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;   // shortest way round
              if (!duration || typeof gsap === 'undefined') { g.rotation.y = to; g.rotation.x = 0; return; }
              azTween = gsap.to(g.rotation, { y: to, x: 0, duration: duration, ease: 'power2.inOut', onComplete() { azTween = null; } });
            },
            onChange(cb) { changeCbs.push(cb); return () => { const i = changeCbs.indexOf(cb); if (i > -1) changeCbs.splice(i, 1); }; },
            onInteract(cb) { interactCbs.push(cb); return () => { const i = interactCbs.indexOf(cb); if (i > -1) interactCbs.splice(i, 1); }; }
          };
          pdpHookDispose = () => { pdpHook.dispose(); window.pouchViewer = undefined; };
          document.dispatchEvent(new CustomEvent('pdp:viewer'));
        }

        if (window.ResizeObserver) {
          pdp3dResizeObserver = new ResizeObserver(() => {
            if (!container || !pdp3dRenderer || !pdp3dCamera) return;
            const r = container.getBoundingClientRect();
            if (r.width > 0 && r.height > 0) {
              pdp3dCamera.aspect = r.width / r.height;
              fitPdp3dCamera(r.height);
              pdp3dRenderer.setSize(r.width, r.height);
            }
          });
          pdp3dResizeObserver.observe(container);
        }
      }

      function disposePdp3dPouch() {
        if (pdpHookDispose) { pdpHookDispose(); pdpHookDispose = null; }   // PDP hook
        if (pdp3dAnimId) {
          cancelAnimationFrame(pdp3dAnimId);
          pdp3dAnimId = null;
        }
        if (pdp3dResizeObserver) {
          pdp3dResizeObserver.disconnect();
          pdp3dResizeObserver = null;
        }
        if (pdp3dRenderer && pdp3dRenderer.domElement && pdp3dRenderer.domElement.parentNode) {
          pdp3dRenderer.domElement.parentNode.removeChild(pdp3dRenderer.domElement);
        }
        // free the GPU memory of this product's textures, geometry and materials
        if (pdp3dScene) {
          pdp3dScene.traverse((o) => {
            if (o.geometry) o.geometry.dispose();
            if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); }
          });
        }
        if (pdp3dRenderer) pdp3dRenderer.dispose();
        pdp3dScene = null;
        pdp3dCamera = null;
        pdp3dRenderer = null;
        pdp3dPouchGroup = null;
        pdp3dIsSpinning = false;
        pdp3dTargetRotY = null;
        pdp3dTargetRotX = null;
      }
