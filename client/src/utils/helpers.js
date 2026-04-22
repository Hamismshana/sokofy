// utils/helpers.js

export const formatTZS = (amount) =>
  new Intl.NumberFormat('sw-TZ', {
    style: 'currency',
    currency: 'TZS',
    maximumFractionDigits: 0,
  }).format(amount);

export const formatDate = (dateStr) =>
  new Date(dateStr).toLocaleDateString('en-TZ', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

export const formatFileSize = (bytes) => {
  if (!bytes) return '';
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
};

export const getCategoryLabel = (cat) => {
  const map = {
    ebook: '📚 eBook',
    course: '🎓 Course',
    template: '📋 Template',
    software: '💻 Software',
    music: '🎵 Music',
    video: '🎬 Video',
    other: '📦 Other',
  };
  return map[cat] || cat;
};

export const getWhatsAppLink = (product, appUrl) => {
  const url = `${appUrl}/p/${product.slug}`;
  const price = formatTZS(product.price);
  const msg = encodeURIComponent(
    `🛍️ *${product.title}*\n\n💰 Bei: ${price}\n\n🔗 Nunua hapa: ${url}\n\n_Powered by Sokofy_`
  );
  return `https://wa.me/?text=${msg}`;
};

export const truncate = (str, n = 80) =>
  str && str.length > n ? str.substring(0, n) + '…' : str;

export const getApiError = (err) =>
  err?.response?.data?.message || err?.message || 'Something went wrong.';
