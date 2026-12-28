const fastify = require('fastify')({ logger: true });
const cors = require('@fastify/cors');
const helmet = require('@fastify/helmet');

fastify.register(helmet);
fastify.register(cors, {
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  exposedHeaders: ['Content-Range', 'X-Content-Range'],
  credentials: true,
});

const routes = require('./routes');
fastify.register(routes, { prefix: '/api' });

const port = Number(process.env.PORT) || 3000;

const start = async () => {
  try {
    await fastify.listen({ port, host: '0.0.0.0' });
    console.log(`Server started on port ${port}`);
  } catch (err) {
    fastify.log.error(err);
    console.error(err);
    process.exit(1);
  }
};

start();
