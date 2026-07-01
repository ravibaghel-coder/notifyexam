import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin@123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@notifyexam.com' },
    update: {},
    create: {
      name: 'Admin User',
      email: 'admin@notifyexam.com',
      password: adminPassword,
      role: 'ADMIN',
    },
  });
  console.log('✅ Admin user created:', admin.email);

  // Create categories
  const categories = await Promise.all([
    prisma.category.upsert({ where: { slug: 'ssc' }, update: {}, create: { name: 'SSC', slug: 'ssc', icon: '📋' } }),
    prisma.category.upsert({ where: { slug: 'railway' }, update: {}, create: { name: 'Railway', slug: 'railway', icon: '🚂' } }),
    prisma.category.upsert({ where: { slug: 'upsc' }, update: {}, create: { name: 'UPSC', slug: 'upsc', icon: '🏛️' } }),
    prisma.category.upsert({ where: { slug: 'banking' }, update: {}, create: { name: 'Banking', slug: 'banking', icon: '🏦' } }),
    prisma.category.upsert({ where: { slug: 'police' }, update: {}, create: { name: 'Police', slug: 'police', icon: '👮' } }),
    prisma.category.upsert({ where: { slug: 'defence' }, update: {}, create: { name: 'Defence', slug: 'defence', icon: '🎖️' } }),
    prisma.category.upsert({ where: { slug: 'teaching' }, update: {}, create: { name: 'Teaching', slug: 'teaching', icon: '📚' } }),
    prisma.category.upsert({ where: { slug: 'state-psc' }, update: {}, create: { name: 'State PSC', slug: 'state-psc', icon: '🗺️' } }),
  ]);
  console.log('✅ Categories created:', categories.length);

  // Create sample exams
  const sscCategory = categories[0];
  const railwayCategory = categories[1];
  const bankingCategory = categories[3];

  const exam1 = await prisma.exam.upsert({
    where: { slug: 'ssc-cgl-2024-1704067200000' },
    update: {},
    create: {
      title: 'SSC CGL 2024',
      slug: 'ssc-cgl-2024-1704067200000',
      department: 'Staff Selection Commission',
      categoryId: sscCategory.id,
      vacancies: 17727,
      salary: '₹25,500 - ₹1,51,100',
      qualification: 'graduation',
      ageMin: 18,
      ageMax: 32,
      gender: 'ALL',
      states: [],
      applicationStart: new Date('2024-06-24'),
      applicationEnd: new Date('2024-07-24'),
      examDate: new Date('2024-09-09'),
      officialWebsite: 'https://ssc.nic.in',
      status: 'ACTIVE',
      description: 'Combined Graduate Level Examination for various Group B and C posts in Central Government departments.',
    },
  });

  const exam2 = await prisma.exam.upsert({
    where: { slug: 'rrb-ntpc-2024-1704067200001' },
    update: {},
    create: {
      title: 'RRB NTPC 2024',
      slug: 'rrb-ntpc-2024-1704067200001',
      department: 'Railway Recruitment Board',
      categoryId: railwayCategory.id,
      vacancies: 11558,
      salary: '₹19,900 - ₹35,400',
      qualification: 'graduation',
      ageMin: 18,
      ageMax: 33,
      gender: 'ALL',
      states: [],
      applicationStart: new Date('2024-09-14'),
      applicationEnd: new Date('2024-10-13'),
      examDate: new Date('2024-12-15'),
      officialWebsite: 'https://www.rrbcdg.gov.in',
      status: 'ACTIVE',
      description: 'Non-Technical Popular Categories recruitment for various posts in Indian Railways.',
    },
  });

  const exam3 = await prisma.exam.upsert({
    where: { slug: 'ibps-po-2024-1704067200002' },
    update: {},
    create: {
      title: 'IBPS PO 2024',
      slug: 'ibps-po-2024-1704067200002',
      department: 'Institute of Banking Personnel Selection',
      categoryId: bankingCategory.id,
      vacancies: 4455,
      salary: '₹36,000 - ₹63,840',
      qualification: 'graduation',
      ageMin: 20,
      ageMax: 30,
      gender: 'ALL',
      states: [],
      applicationStart: new Date('2024-08-01'),
      applicationEnd: new Date('2024-08-21'),
      examDate: new Date('2024-10-19'),
      officialWebsite: 'https://www.ibps.in',
      status: 'UPCOMING',
      description: 'Probationary Officer recruitment for various public sector banks.',
    },
  });

  // Add results
  await prisma.result.upsert({
    where: { id: 'seed-result-1' },
    update: {},
    create: {
      id: 'seed-result-1',
      examId: exam1.id,
      title: 'SSC CGL 2024 Tier 1 Result',
      pdfUrl: 'https://ssc.nic.in/result/ssc-cgl-2024-tier1.pdf',
    },
  });

  // Add admit cards
  await prisma.admitCard.upsert({
    where: { id: 'seed-card-1' },
    update: {},
    create: {
      id: 'seed-card-1',
      examId: exam2.id,
      title: 'RRB NTPC 2024 Admit Card',
      pdfUrl: 'https://rrbcdg.gov.in/admit-card/ntpc-2024.pdf',
    },
  });

  console.log('✅ Sample exams, results, and admit cards created');
  console.log('🎉 Seeding complete!');
  console.log('\n📧 Admin credentials:');
  console.log('   Email: admin@notifyexam.com');
  console.log('   Password: admin@123');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
