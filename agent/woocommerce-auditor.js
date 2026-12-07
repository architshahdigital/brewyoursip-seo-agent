/**
 * WOOCOMMERCE STORE & GSC CONVERSION AUDITOR
 * Audits live WooCommerce products on brewyoursip.com and combines them
 * with Google Search Console queries to surface high-ROI CTR & traffic wins.
 */

const { fetchLiveWooProducts } = require('./woocommerce-catalog');

async function runWooAndGscAudit(gscInsights = null) {
  const products = await fetchLiveWooProducts();

  const productIssues = [];
  for (const p of products) {
    const descLen = (p.shortDescription || '').length;
    if (!p.image) {
      productIssues.push({ product: p.name, issue: 'Missing product image', url: p.permalink });
    }
    if (descLen > 0 && descLen < 60) {
      productIssues.push({ product: p.name, issue: `Short description only ${descLen} chars (add brewing + tasting notes)`, url: p.permalink });
    }
    if (p.inStock === false) {
      productIssues.push({ product: p.name, issue: 'Product marked out of stock', url: p.permalink });
    }
  }

  const gscOpportunities = [];
  const rows = (gscInsights && Array.isArray(gscInsights.topQueries)) ? gscInsights.topQueries : [];
  for (const r of rows) {
    if (r.position >= 1 && r.position <= 5 && r.impressions >= 10 && r.ctr < 8) {
      gscOpportunities.push({
        type: 'LOW_CTR_TOP5',
        query: r.query,
        position: r.position,
        impressions: r.impressions,
        ctr: `${r.ctr}%`,
        action: `Optimize Yoast SEO Title & Meta Description for "${r.query}" with price/fresh-harvest hook to boost CTR.`
      });
    } else if (r.position > 10 && r.position <= 25 && /tea|chai|darjeeling|assam/i.test(r.query)) {
      gscOpportunities.push({
        type: 'PAGE2_QUICK_WIN',
        query: r.query,
        position: r.position,
        impressions: r.impressions,
        ctr: `${r.ctr}%`,
        action: `Publish/boost dedicated guide + internal product links for "${r.query}" to push from Page 2 to Page 1.`
      });
    }
  }

  return {
    auditedAt: new Date().toISOString(),
    totalProductsScanned: products.length,
    productIssuesCount: productIssues.length,
    productIssues: productIssues.slice(0, 10),
    gscOpportunities
  };
}

module.exports = {
  runWooAndGscAudit
};
