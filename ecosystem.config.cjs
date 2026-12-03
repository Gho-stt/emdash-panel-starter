// PM2 – utrzymuje stronę przy życiu i restartuje ją po awarii lub restarcie serwera.
// Start: pm2 start ecosystem.config.cjs && pm2 save
module.exports = {
  apps: [
    {
      name: 'strona',
      script: './dist/server/entry.mjs',
      node_args: '--env-file=.env',
      env: { HOST: '127.0.0.1', PORT: 4321, NODE_ENV: 'production' },
      max_memory_restart: '400M',
    },
  ],
};
