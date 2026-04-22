const isDev = process.env.NODE_ENV !== 'production';

const logger = {
  info: (...args) => {
    if (isDev) console.log('ℹ️ ', ...args);
  },
  error: (...args) => {
    console.error('❌', ...args);
  },
  warn: (...args) => {
    console.warn('⚠️ ', ...args);
  },
  success: (...args) => {
    console.log('✅', ...args);
  },
};

module.exports = logger;
