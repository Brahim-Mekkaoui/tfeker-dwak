const { PrismaClient } = require('@prisma/client');

// Initialisation du client Prisma pour SQLite
const prisma = new PrismaClient({
  log: ['error', 'warn'],
});

// Test de connexion au démarrage
async function testConnection() {
  try {
    await prisma.$connect();
    console.log('✅ Database connected successfully (SQLite)');
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    process.exit(1);
  }
}

testConnection();

module.exports = prisma;
