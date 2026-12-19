process.env.NODE_ENV ??= 'production';
const { env } = await import('./env.js');
const { createSite } = await import('./site.js');

const server = await createSite(env.settings);
server.listen(env.port, () => console.log(`EcomLabel Crop runs on port ${env.port}`));
for (const signal of ['SIGTERM', 'SIGINT']) process.on(signal, () => server.close(() => process.exit()));
