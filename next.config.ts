/** next.config.js */
module.exports = {
  async rewrites() {
    return [
      {
        source: '/api/proxy/:path*',
        destination: 'https://binhdinh.ttgt.vn/:path*',
      },
    ];
  },
};
