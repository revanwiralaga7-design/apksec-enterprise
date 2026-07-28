import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const hashed = await bcrypt.hash('password123', 10);

  const user = await prisma.user.upsert({
    where: { email: 'security@company.com' },
    update: {},
    create: {
      email: 'security@company.com',
      name: 'Sarah Chen',
      password: hashed,
      role: 'SECURITY_ANALYST',
      emailVerified: true,
    },
  });

  await prisma.project.upsert({
    where: { slug: 'banksecure-mobile' },
    update: {},
    create: {
      name: 'BankSecure Mobile',
      slug: 'banksecure-mobile',
      description: 'Production banking application',
      ownerId: user.id,
      tags: ['production', 'banking'],
    },
  });

  console.log('✅ Production seed completed');
}

main()
  .catch((e) => console.error(e))
  .finally(() => prisma.$disconnect());
