export const INITIAL_CATEGORIES = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    name: "Kondapalli Toys",
    slug: "kondapalli-toys",
    description: "GI-tagged hand-carved wooden toys crafted from sacred Tella Poniki wood by artisan families in Kondapalli village, Andhra Pradesh.",
    image_url: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80",
    sort_order: 1,
    is_active: true
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    name: "Etikoppaka Toys",
    slug: "etikoppaka-toys",
    description: "GI-tagged lacquered wooden treasures, hand-turned on traditional wooden lathes and coated with non-toxic natural vegetable dyes.",
    image_url: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80",
    sort_order: 2,
    is_active: true
  },
  {
    id: "33333333-3333-4333-8333-333333333333",
    name: "Mysore Agarbatti",
    slug: "mysore-agarbatti",
    description: "Heritage hand-rolled aromatic incense made from pure Mysore sandalwood, night-blooming jasmine, royal rose, and earthy vetiver.",
    image_url: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=800&q=80",
    sort_order: 3,
    is_active: true
  }
];

export const INITIAL_PRODUCTS = [
  {
    id: "a1111111-1111-4111-8111-111111111111",
    name: "Dancing Bullock Cart (Ambari)",
    slug: "dancing-bullock-cart-ambari",
    category_id: "11111111-1111-4111-8111-111111111111",
    description: "Intricately carved Kondapalli Ambari Bullock Cart depicting traditional royal processions. Hand-painted with vibrant natural mineral pigments on lightweight Tella Poniki soft wood.",
    price: 1850,
    sale_price: 1499,
    stock: 24,
    images: [
      { url: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80", type: "image" },
      { url: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80", type: "image" }
    ],
    variants: [
      {
        name: "Size",
        options: [
          { label: "Classic (8 inch)", price_delta: 0 },
          { label: "Grand Royal (12 inch)", price_delta: 450 }
        ]
      }
    ],
    craft_story: "Crafted by master artisan Sri Satyanarayana in Kondapalli village. Each piece undergoes 6 stages: wood seasoning, rough shaping, carving, lime pasting, smoothing, and mineral painting.",
    origin: "Kondapalli, Andhra Pradesh",
    material: "Tella Poniki Wood & Mineral Pigments",
    is_featured: true,
    is_active: true,
    badge: "GI Tagged"
  },
  {
    id: "a2222222-2222-4222-8222-222222222222",
    name: "Dasavatharam Toy Set (10 Avatars)",
    slug: "dasavatharam-toy-set",
    category_id: "11111111-1111-4111-8111-111111111111",
    description: "Complete set of 10 divine incarnations of Lord Vishnu. A cherished heritage heirloom for Golu festivals and traditional home decor.",
    price: 3800,
    sale_price: 3299,
    stock: 12,
    images: [
      { url: "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=800&q=80", type: "image" }
    ],
    variants: [
      {
        name: "Finish",
        options: [
          { label: "Traditional Pigment Painting", price_delta: 0 },
          { label: "Antiqued Gold Polish", price_delta: 350 }
        ]
      }
    ],
    craft_story: "Every avatar is individually carved with distinct iconographic details adhering to ancient Shilpa Shastra guidelines passed down through 400 years.",
    origin: "Kondapalli, Andhra Pradesh",
    material: "Tella Poniki Softwood",
    is_featured: true,
    is_active: true,
    badge: "Heritage Collectible"
  },
  {
    id: "a3333333-3333-4333-8333-333333333333",
    name: "Lacquered Spinning Tops (Set of 3)",
    slug: "lacquered-spinning-tops-set",
    category_id: "22222222-2222-4222-8222-222222222222",
    description: "Smooth, glossy, child-safe spinning tops hand-turned on a wooden lathe in Etikoppaka. Coated with organic lac derived from trees mixed with turmeric and madder root dyes.",
    price: 750,
    sale_price: 599,
    stock: 50,
    images: [
      { url: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80", type: "image" }
    ],
    variants: [
      {
        name: "Color Trio",
        options: [
          { label: "Peacock & Turmeric", price_delta: 0 },
          { label: "Vermilion & Indigo", price_delta: 0 }
        ]
      }
    ],
    craft_story: "Etikoppaka artisans apply colored lac while the wood spins rapidly on the lathe. The friction generates natural heat that melts the lac onto the wood, sealing it into a brilliant luster.",
    origin: "Etikoppaka, Visakhapatnam, AP",
    material: "Ankudi Wood & Natural Lac",
    is_featured: true,
    is_active: true,
    badge: "100% Non-Toxic"
  },
  {
    id: "a4444444-4444-4444-8444-444444444444",
    name: "Heritage Kumkum Box (Bharani)",
    slug: "heritage-kumkum-box-bharani",
    category_id: "22222222-2222-4222-8222-222222222222",
    description: "Elegant spherical vermilion container with tight-fitting threaded lid. Lustrous natural lacquer finish with signature peacock and turmeric rings.",
    price: 490,
    sale_price: null,
    stock: 35,
    images: [
      { url: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80", type: "image" }
    ],
    variants: [
      {
        name: "Size",
        options: [
          { label: "Small (2.5 inch)", price_delta: 0 },
          { label: "Medium (3.5 inch)", price_delta: 120 }
        ]
      }
    ],
    craft_story: "A sacred household item given as traditional wedding gifts, symbolizing prosperity and good fortune.",
    origin: "Etikoppaka, Andhra Pradesh",
    material: "Softwood & Natural Lacquer",
    is_featured: false,
    is_active: true,
    badge: "Artisan Favorite"
  },
  {
    id: "a5555555-5555-4555-8555-555555555555",
    name: "Pure Mysore Sandalwood Incense Sticks (100g)",
    slug: "pure-mysore-sandalwood-incense",
    category_id: "33333333-3333-4333-8333-333333333333",
    description: "Hand-rolled agarbatti enriched with genuine GI-tagged Mysore Sandalwood oil and natural fragrant resins. Slow-burning with a soothing, meditative aroma.",
    price: 650,
    sale_price: 549,
    stock: 80,
    images: [
      { url: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=800&q=80", type: "image" }
    ],
    variants: [
      {
        name: "Pack Size",
        options: [
          { label: "100g (Approx 70 sticks)", price_delta: 0 },
          { label: "250g Value Box", price_delta: 700 }
        ]
      }
    ],
    craft_story: "Rolled by hand by women artisans in Mysore using age-old formulas consisting of sandalwood powder, jigat binder, and natural halmaddi resin.",
    origin: "Mysore, Karnataka",
    material: "Mysore Sandalwood & Halmaddi Resin",
    is_featured: true,
    is_active: true,
    badge: "GI Tagged"
  },
  {
    id: "a6666666-6666-4666-8666-666666666666",
    name: "Royal Jasmine & Vetiver Agarbatti Collection",
    slug: "royal-jasmine-vetiver-agarbatti",
    category_id: "33333333-3333-4333-8333-333333333333",
    description: "Twin pack of hand-rolled incense featuring fresh night-blooming Madurai jasmine and cooling Khus (Vetiver) root extracts.",
    price: 580,
    sale_price: 499,
    stock: 60,
    images: [
      { url: "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80", type: "image" }
    ],
    variants: [
      {
        name: "Fragrance Duo",
        options: [
          { label: "Jasmine & Vetiver", price_delta: 0 },
          { label: "Jasmine & Royal Rose", price_delta: 50 }
        ]
      }
    ],
    craft_story: "Blended with pure essential oils derived from steam distillation of fresh hand-picked flowers.",
    origin: "Mysore, Karnataka",
    material: "Natural Floral Oils & Bamboo Stick",
    is_featured: false,
    is_active: true,
    badge: "Hand-rolled"
  }
];

export const INITIAL_BANNERS = [
  {
    id: "b1111111-1111-4111-8111-111111111111",
    title: "Hand-Carved Kondapalli Wooden Treasures",
    subtitle: "Sacred Tella Poniki wood toys crafted by GI-certified heritage artisan families.",
    image_url: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=1000&q=80",
    cta_text: "Shop Kondapalli",
    cta_link: "/shop?category=kondapalli-toys",
    theme_style: "turmeric",
    sort_order: 1,
    is_active: true
  },
  {
    id: "b2222222-2222-4222-8222-222222222222",
    title: "Lustrous Etikoppaka Lacquerware",
    subtitle: "Vibrant non-toxic wooden creations turned on lathes using natural vegetable dyes.",
    image_url: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1000&q=80",
    cta_text: "Explore Etikoppaka",
    cta_link: "/shop?category=etikoppaka-toys",
    theme_style: "peacock",
    sort_order: 2,
    is_active: true
  },
  {
    id: "b3333333-3333-4333-8333-333333333333",
    title: "Pure Mysore Sandalwood & Floral Incense",
    subtitle: "Immerse your space in centuries-old hand-rolled aromatic bliss.",
    image_url: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=1000&q=80",
    cta_text: "Discover Agarbatti",
    cta_link: "/shop?category=mysore-agarbatti",
    theme_style: "bark",
    sort_order: 3,
    is_active: true
  }
];

export const INITIAL_COUPONS = [
  {
    id: "c1111111-1111-4111-8111-111111111111",
    code: "HERITAGE10",
    discount_type: "percent",
    discount_value: 10,
    min_order_amount: 999,
    max_uses: 500,
    current_uses: 0,
    expires_at: "2026-12-31T23:59:59Z",
    is_active: true
  }
];

export const INITIAL_POPUPS = [
  {
    id: "p1111111-1111-4111-8111-111111111111",
    title: "Welcome to Crafted Roots!",
    description: "Get 10% OFF your first order of authentic Indian heritage handicrafts.",
    image_url: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=600&q=80",
    coupon_code: "HERITAGE10",
    delay_seconds: 3,
    is_active: true
  }
];

export const INITIAL_SETTINGS = {
  id: 1,
  store_name: "Crafted Roots",
  tagline: "Authentic Indian Heritage Handicrafts",
  logo_url: "",
  active_theme: "turmeric",
  announcement_text: "✨ Free Shipping across India on orders over ₹1,499 | Authentic GI-Tagged Handicrafts Direct from Artisan Families",
  is_announcement_active: true,
  contact_email: "artisans@craftedroots.in",
  contact_phone: "+91 98765 43210",
  whatsapp_number: "919876543210",
  address: "Crafted Roots Artisan Collective, Kondapalli Highway, Vijayawada, Andhra Pradesh 520001",
  shipping_flat_rate: 99,
  free_shipping_threshold: 1499,
  enable_cod: true,
  about_html: `<p>Crafted Roots is dedicated to reviving and preserving India's ancient craft legacies by building direct bridges between traditional artisan families and conscious patrons worldwide.</p>`
};

export const INITIAL_REVIEWS = [];
