import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash('Admin@123', 10);
  const userPassword = await bcrypt.hash('User@123', 10);

  await prisma.user.upsert({
    where: { email: 'admin@eventpass.com' },
    update: { role: 'ADMIN' },
    create: {
      name: 'Admin User',
      email: 'admin@eventpass.com',
      password: adminPassword,
      role: 'ADMIN',
    },
  });

  await prisma.user.upsert({
    where: { email: 'user@eventpass.com' },
    update: {},
    create: {
      name: 'Priya Goyal',
      email: 'user@eventpass.com',
      password: userPassword,
      role: 'USER',
    },
  });

  const events = [
    {
      eventCode: 'EVT-101',
      name: 'Coldplay Live in Mumbai',
      venue: 'DY Patil Stadium, Mumbai',
      category: 'concert',
      dateTime: new Date('2027-02-15T19:00:00.000Z'),
      ticketPrice: 4500,
      seatsAvailable: 120,
    },
    {
      eventCode: 'EVT-102',
      name: 'React India Summit',
      venue: 'Taj Convention Centre, Goa',
      category: 'conference',
      dateTime: new Date('2027-03-10T10:00:00.000Z'),
      ticketPrice: 2500,
      seatsAvailable: 80,
    },
    {
      eventCode: 'EVT-103',
      name: 'IPL Final Showdown',
      venue: 'Narendra Modi Stadium, Ahmedabad',
      category: 'sports',
      dateTime: new Date('2027-05-25T19:30:00.000Z'),
      ticketPrice: 3000,
      seatsAvailable: 200,
    },
    {
      eventCode: 'EVT-104',
      name: 'Hamilton Theatre Night',
      venue: 'NCPA Theatre, Mumbai',
      category: 'theatre',
      dateTime: new Date('2027-01-20T18:30:00.000Z'),
      ticketPrice: 1800,
      seatsAvailable: 2,
    },
  ];

  for (const event of events) {
    await prisma.event.upsert({
      where: { eventCode: event.eventCode },
      update: {},
      create: event,
    });
  }

  console.log('Seed completed: Admin, User, and 4 upcoming events created.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });