'use strict';
/* PM2 fallback khi chạy trên máy cá nhân:
   pm2 start ecosystem.config.js
   pm2 save
   (Windows: pm2-startup / pm2-installer để tự chạy sau reboot)
*/
module.exports = {
  apps: [{
    name: 'my-vietnam',
    script: 'server.js',
    cwd: __dirname,
    instances: 1,
    autorestart: true,
    max_memory_restart: '300M',
    env: { NODE_ENV: 'production' }
  }]
};
