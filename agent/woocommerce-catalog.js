/**
 * WOOCOMMERCE LIVE CATALOG & CONVERSION CARD GENERATOR
 * Fetches live products from brewyoursip.com (/wp-json/wc/store/v1/products)
 * with verified fallback data so every blog post embeds real Shop Now cards
 * (including low-friction ₹399-₹449 Trial Packs) instead of dead Shopify links.
 */

const axios = require('axios');

const FALLBACK_PRODUCTS = [
  {
    id: 36,
    name: "Darjeeling Loose Leaf Tea, First Flush | GI Tagged Spring Harvest",
    price: "₹1,349",
    permalink: "https://brewyoursip.com/product/first-flush-loose-darjeeling-tea/",
    image: "https://brewyoursip.com/wp-content/uploads/2026/10/first-flush-loose-darjeeling-tea.jpg",
    tags: ["darjeeling", "first flush", "spring", "himalayan", "muscatel", "orthodox", "brew", "bitterness"]
  },
  {
    id: 30,
    name: "Darjeeling Loose Leaf Tea, Second Flush | GI Tagged Muscatel Black Tea",
    price: "₹1,247",
    permalink: "https://brewyoursip.com/product/second-flush-darjeeling-tea/",
    image: "https://brewyoursip.com/wp-content/uploads/2026/10/second-flush-darjeeling-tea.jpg",
    tags: ["darjeeling", "second flush", "muscatel", "black tea"]
  },
  {
    id: 66,
    name: "Darjeeling Loose Leaf Tea Sampler | First Flush, Second Flush, Jasmine",
    price: "₹449",
    permalink: "https://brewyoursip.com/product/combo-3-darjeeling-estate-collection-trial-pack/",
    image: "https://brewyoursip.com/wp-content/uploads/2026/10/combo-3-darjeeling-estate-collection-trial-pack.jpg",
    tags: ["darjeeling", "sampler", "trial", "first flush", "second flush", "jasmine", "assam", "difference"]
  },
  {
    id: 59,
    name: "Strong Chai Leaves for Kadak Chai | Diamond Assam CTC Loose Leaf",
    price: "₹530",
    permalink: "https://brewyoursip.com/product/diamond-ctc-chai/",
    image: "https://brewyoursip.com/wp-content/uploads/2026/10/diamond-ctc-chai.jpg",
    tags: ["assam", "ctc", "chai", "kadak", "orthodox", "milk tea"]
  },
  {
    id: 64,
    name: "Loose Leaf Chai Tea Sampler | 3 Assam CTC Chai Leaves Trial Pack",
    price: "₹399",
    permalink: "https://brewyoursip.com/product/signature-chai-collection-ctc-series-trial-pack-ctc/",
    image: "https://brewyoursip.com/wp-content/uploads/2026/10/signature-chai-collection-ctc-series-trial-pack-ctc.jpg",
    tags: ["assam", "ctc", "chai", "masala", "sampler", "trial"]
  },
  {
    id: 32,
    name: "Loose Leaf Masala Chai | Special Spiced Chai Leaves, Kolkata Recipe",
    price: "₹569",
    permalink: "https://brewyoursip.com/product/special-masala-chai/",
    image: "https://brewyoursip.com/wp-content/uploads/2026/10/special-masala-chai.jpg",
    tags: ["masala chai", "chai", "spiced", "kolkata"]
  },
  {
    id: 33,
    name: "High Quality Loose Leaf Green Tea | Pearl Hand Rolled Green Tea",
    price: "₹715",
    permalink: "https://brewyoursip.com/product/pearl-green-tea/",
    image: "https://brewyoursip.com/wp-content/uploads/2026/10/pearl-green-tea.jpg",
    tags: ["pearl", "green tea", "brew", "bitterness", "whole leaf"]
  },
  {
    id: 34,
    name: "Jasmine Loose Leaf Tea | Real Blossom Scented Jasmine Green Tea",
    price: "₹770",
    permalink: "https://brewyoursip.com/product/jasmine-green-tea/",
    image: "https://brewyoursip.com/wp-content/uploads/2026/10/jasmine-green-tea.jpg",
    tags: ["jasmine", "green tea", "caffeine", "floral"]
  },
  {
    id: 65,
    name: "Loose Leaf Green Tea Sampler | 3 Whole Leaf Green Teas Trial Pack",
    price: "₹399",
    permalink: "https://brewyoursip.com/product/combo-2-green-tea-discovery-set-trial-pack/",
    image: "https://brewyoursip.com/wp-content/uploads/2026/10/combo-2-green-tea-discovery-set-trial-pack.jpg",
    tags: ["green tea", "pearl", "jasmine", "sampler", "trial", "brew", "bitterness"]
  },
  {
    id: 67,
    name: "Loose Leaf Tea Sampler, Heritage Trio | Green, Kahwa and Earl Grey",
    price: "₹449",
    permalink: "https://brewyoursip.com/product/trial-pack-combo-4-heritage-special-trio/",
    image: "https://brewyoursip.com/wp-content/uploads/2026/10/trial-pack-combo-4-heritage-special-trio.jpg",
    tags: ["sampler", "trial", "earl grey", "kahwa", "green tea", "assam", "darjeeling"]
  },
  {
    id: 60,
    name: "Earl Grey Loose Leaf Tea | Natural Bergamot Assam Black Tea",
    price: "₹950",
    permalink: "https://brewyoursip.com/product/classic-earl-grey-tea/",
    image: "https://brewyoursip.com/wp-content/uploads/2026/10/classic-earl-grey-tea-original.jpg",
    tags: ["assam", "orthodox", "earl grey", "black tea", "bergamot"]
  },
  {
    id: 29,
    name: "Loose Leaf White Tea with Saffron | Kashmiri Saffron White Tea",
    price: "₹749",
    permalink: "https://brewyoursip.com/product/saffron-white-tea/",
    image: "https://brewyoursip.com/wp-content/uploads/2026/10/saffron-white-tea.jpg",
    tags: ["white tea", "saffron", "antioxidants", "catechins"]
  }
];

async function fetchLiveWooProducts() {
  try {
    const res = await axios.get('https://www.brewyoursip.com/wp-json/wc/store/v1/products?per_page=20', {
      timeout: 8000
    });
    if (Array.isArray(res.data) && res.data.length > 0) {
      return res.data.map(p => {
        const unit = p.prices?.currency_minor_unit ?? 2;
        const val = p.prices?.price ? Math.round(Number(p.prices.price) / Math.pow(10, unit)) : '';
        const sym = p.prices?.currency_symbol || '₹';
        return {
          id: p.id,
          name: p.name,
          price: val ? `${sym}${val.toLocaleString('en-IN')}` : '',
          permalink: p.permalink,
          image: p.images?.[0]?.src || '',
          shortDescription: (p.short_description || '').replace(/<[^>]+>/g, '').trim(),
          inStock: p.is_in_stock !== false,
          tags: p.name.toLowerCase().split(/\s+/)
        };
      });
    }
  } catch (_) {}
  return FALLBACK_PRODUCTS;
}

function matchProductsForTopic(topicText, products = FALLBACK_PRODUCTS, limit = 2) {
  const q = (topicText || '').toLowerCase();
  const scored = products.map(p => {
    let score = 0;
    const haystack = `${p.name} ${(p.tags || []).join(' ')}`.toLowerCase();
    for (const word of q.split(/[^a-z0-9]+/).filter(w => w.length > 2)) {
      if (haystack.includes(word)) score += 3;
    }
    if (haystack.includes('sampler') || haystack.includes('trial')) score += 1; // Boost starter packs for higher conversion
    return { product: p, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const top = scored.filter(s => s.score > 0).slice(0, limit).map(s => s.product);
  if (top.length >= limit) return top;

  // Pad with popular sampler packs
  for (const fb of FALLBACK_PRODUCTS) {
    if (top.length >= limit) break;
    if (!top.some(t => t.permalink === fb.permalink)) top.push(fb);
  }
  return top;
}

function renderShopThisTeaSection(topicText, products = FALLBACK_PRODUCTS) {
  const picks = matchProductsForTopic(topicText, products, 2);
  if (!picks.length) return '';

  const cardsHtml = picks.map(p => `
    <div style="background:#ffffff; border:1px solid #d6cfc2; border-radius:10px; padding:1rem; display:flex; flex-direction:column; justify-content:space-between; gap:0.75rem;">
      ${p.image ? `<a href="${p.permalink}" style="display:block; overflow:hidden; border-radius:8px;"><img src="${p.image}" alt="${p.name}" style="width:100%; aspect-ratio:4/3; object-fit:cover; display:block;" /></a>` : ''}
      <div>
        <div style="font-size:0.95rem; font-weight:700; color:#1b4332; line-height:1.35; margin-bottom:0.35rem;">${p.name}</div>
        ${p.price ? `<div style="font-size:1.05rem; font-weight:700; color:#8c6239;">${p.price}</div>` : ''}
      </div>
      <a href="${p.permalink}" style="display:inline-block; text-align:center; background:#1b4332; color:#f6f3ec; text-decoration:none; font-weight:600; font-size:0.88rem; padding:0.65rem 1rem; border-radius:6px;">
        Shop Fresh Harvest &rarr;
      </a>
    </div>
  `).join('');

  return `
    <aside class="bys-shop-callout" style="background:#f4efe6; border:1px solid #d6cfc2; border-radius:12px; padding:1.5rem; margin:2.25rem 0;">
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:0.5rem; margin-bottom:1rem;">
        <h3 style="margin:0; font-size:1.15rem; color:#1b4332;">Taste Single-Estate Tea From This Guide</h3>
        <a href="https://brewyoursip.com/shop/" style="font-size:0.85rem; color:#8c6239; font-weight:600; text-decoration:underline;">View All Loose Leaf Teas &rarr;</a>
      </div>
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(230px, 1fr)); gap:1rem;">
        ${cardsHtml}
      </div>
    </aside>
  `;
}

module.exports = {
  FALLBACK_PRODUCTS,
  fetchLiveWooProducts,
  matchProductsForTopic,
  renderShopThisTeaSection
};
