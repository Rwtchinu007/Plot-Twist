// Realistic demo data, shaped exactly like normalized cart lines. Shown at /cart?demo=1
// and used as recommendation fallbacks when the product catalogue is empty.

const img = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=600&q=70`;
const inr = (amount) => ({ amount, currency: "INR" });

const teeVariants = [
  { _id: "v_tee_bk_m", attributes: { Size: "M", Color: "Black" }, stock: 14, price: inr(799) },
  { _id: "v_tee_bk_l", attributes: { Size: "L", Color: "Black" }, stock: 9, price: inr(799) },
  { _id: "v_tee_wh_m", attributes: { Size: "M", Color: "White" }, stock: 6, price: inr(799) },
  { _id: "v_tee_wh_l", attributes: { Size: "L", Color: "White" }, stock: 0, price: inr(799) },
];

const hoodieVariants = [
  { _id: "v_hd_ol_s", attributes: { Size: "S", Color: "Olive" }, stock: 4, price: inr(1899) },
  { _id: "v_hd_ol_m", attributes: { Size: "M", Color: "Olive" }, stock: 2, price: inr(1899) },
  { _id: "v_hd_gr_m", attributes: { Size: "M", Color: "Grey" }, stock: 7, price: inr(1899) },
];

const cargoVariants = [
  { _id: "v_cg_32", attributes: { Size: "32", Color: "Beige" }, stock: 11, price: inr(1499) },
  { _id: "v_cg_34", attributes: { Size: "34", Color: "Beige" }, stock: 5, price: inr(1499) },
];

const jacketVariants = [
  { _id: "v_jk_m", attributes: { Size: "M", Color: "Indigo" }, stock: 0, price: inr(2799) },
  { _id: "v_jk_l", attributes: { Size: "L", Color: "Indigo" }, stock: 0, price: inr(2799) },
];

export const MOCK_CART = [
  {
    _id: "demo_1",
    product: {
      _id: "demo_p_tee",
      title: "Oversized Heavyweight Tee",
      images: [{ url: img("photo-1521572163474-6864f9cf17ab") }],
      price: inr(799),
      mrp: 1299, // discounted → strike-through + % OFF
      brand: "Snitch Essentials",
      seller: "Snitch Retail Pvt Ltd",
      variants: teeVariants,
    },
    variant: teeVariants[0],
    quantity: 2,
    addedPrice: inr(799),
  },
  {
    _id: "demo_2",
    product: {
      _id: "demo_p_hoodie",
      title: "Relaxed Fleece Hoodie",
      images: [{ url: img("photo-1556821840-3a63f95609a7") }],
      price: inr(1899),
      mrp: 2499,
      brand: "Snitch",
      seller: "Urban Threads",
      variants: hoodieVariants,
    },
    variant: hoodieVariants[1], // only 2 left → low-stock warning
    quantity: 1,
    addedPrice: inr(1999), // price dropped since it was added → price-changed notice
  },
  {
    _id: "demo_3",
    product: {
      _id: "demo_p_cargo",
      title: "Utility Cargo Pants",
      images: [{ url: img("photo-1624378439575-d8705ad7ae80") }],
      price: inr(1499),
      brand: "Snitch Street",
      seller: "Snitch Retail Pvt Ltd",
      variants: cargoVariants,
    },
    variant: cargoVariants[0],
    quantity: 1,
    addedPrice: inr(1499),
  },
  {
    _id: "demo_4",
    product: {
      _id: "demo_p_jacket",
      title: "Washed Denim Trucker Jacket",
      images: [{ url: img("photo-1551537482-f2075a1d41f2") }],
      price: inr(2799),
      mrp: 3499,
      brand: "Snitch Denim",
      seller: "Blue Loom Co.",
      variants: jacketVariants,
    },
    variant: jacketVariants[0], // out of stock → dimmed, excluded from total
    quantity: 1,
    addedPrice: inr(2799),
  },
];

export const MOCK_RECOMMENDATIONS = [
  { _id: "rec_1", title: "Ribbed Knit Polo", images: [{ url: img("photo-1586790170083-2f9ceadc732d") }], price: inr(1199), variants: [] },
  { _id: "rec_2", title: "Linen Resort Shirt", images: [{ url: img("photo-1596755094514-f87e34085b2c") }], price: inr(1399), variants: [] },
  { _id: "rec_3", title: "Straight Fit Chinos", images: [{ url: img("photo-1473966968600-fa801b869a1a") }], price: inr(1599), variants: [] },
  { _id: "rec_4", title: "Varsity Bomber", images: [{ url: img("photo-1591047139829-d91aecb6caea") }], price: inr(2999), variants: [] },
  { _id: "rec_5", title: "Graphic Box Tee", images: [{ url: img("photo-1583743814966-8936f5b7be1a") }], price: inr(699), variants: [] },
  { _id: "rec_6", title: "Canvas Low Sneakers", images: [{ url: img("photo-1525966222134-fcfa99b8ae77") }], price: inr(2199), variants: [] },
];
