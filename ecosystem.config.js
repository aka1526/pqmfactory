// PM2 process file: `pm2 start ecosystem.config.js` (see pm2-start.bat).
// Runs `next start` directly through node, since `pm2 start npm` does not work on Windows.
module.exports = {
  apps: [
    {
      name: "pqmfactory",
      cwd: __dirname,
      script: "node_modules/next/dist/bin/next",
      args: "start -p 5000",
      env: { NODE_ENV: "production" },
      autorestart: true,
      restart_delay: 5000,
      max_restarts: 20,
      out_file: "logs/out.log",
      error_file: "logs/error.log",
      time: true,
    },
  ],
};
