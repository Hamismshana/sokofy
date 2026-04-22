/**
 * Generate a shareable WhatsApp link for a product
 * @param {object} product - Product document
 * @param {string} baseUrl - Frontend URL
 */
const generateWhatsAppLink = (product, baseUrl) => {
  const productUrl = `${baseUrl}/p/${product.slug}`;
  const price = new Intl.NumberFormat('sw-TZ', {
    style: 'currency',
    currency: 'TZS',
    maximumFractionDigits: 0,
  }).format(product.price);

  const message = encodeURIComponent(
    `🛍️ *${product.title}*\n\n` +
      `${product.description ? product.description.substring(0, 100) + '...' : ''}\n\n` +
      `💰 Bei: ${price}\n\n` +
      `🔗 Nunua hapa: ${productUrl}\n\n` +
      `_Powered by Sokofy_`
  );

  return `https://wa.me/?text=${message}`;
};

/**
 * Generate a direct product share URL
 */
const getProductShareUrl = (slug, baseUrl) => {
  return `${baseUrl}/p/${slug}`;
};

module.exports = { generateWhatsAppLink, getProductShareUrl };
