import { PrismaClient, PlanInterval, Tier } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const plans: Array<{
    id: string;
    tier: Tier;
    interval: PlanInterval;
    nameVi: string;
    nameEn: string;
    priceVnd: number;
    priceUsd: string;
    maxDevices: number;
  }> = [
    {
      id: 'FREE',
      tier: Tier.FREE,
      interval: PlanInterval.free,
      nameVi: 'Gói Miễn Phí',
      nameEn: 'Free Plan',
      priceVnd: 0,
      priceUsd: '0.00',
      maxDevices: 1,
    },
    {
      id: 'PRO_MONTH',
      tier: Tier.PRO,
      interval: PlanInterval.month,
      nameVi: 'Gói Cá nhân (1 Tháng)',
      nameEn: 'Pro Personal (1 Month)',
      priceVnd: 19000,
      priceUsd: '0.99',
      maxDevices: 3,
    },
    {
      id: 'PRO_YEAR',
      tier: Tier.PRO,
      interval: PlanInterval.year,
      nameVi: 'Gói Cá nhân (1 Năm)',
      nameEn: 'Pro Personal (1 Year)',
      priceVnd: 199000,
      priceUsd: '9.99',
      maxDevices: 3,
    },
    {
      id: 'PRO_LIFETIME',
      tier: Tier.PRO,
      interval: PlanInterval.lifetime,
      nameVi: 'Gói Cá nhân (Trọn đời)',
      nameEn: 'Pro Personal (Lifetime)',
      priceVnd: 299000,
      priceUsd: '19.99',
      maxDevices: 3,
    },
    {
      id: 'FAMILY_MONTH',
      tier: Tier.FAMILY,
      interval: PlanInterval.month,
      nameVi: 'Gói Gia đình (1 Tháng - 5 thiết bị)',
      nameEn: 'Family Plan (1 Month - 5 devices)',
      priceVnd: 49000,
      priceUsd: '4.99',
      maxDevices: 5,
    },
    {
      id: 'FAMILY_YEAR',
      tier: Tier.FAMILY,
      interval: PlanInterval.year,
      nameVi: 'Gói Gia đình (1 Năm - 5 thiết bị)',
      nameEn: 'Family Plan (1 Year - 5 devices)',
      priceVnd: 299000,
      priceUsd: '19.99',
      maxDevices: 5,
    },
  ];

  for (const plan of plans) {
    await prisma.subscriptionPlan.upsert({
      where: { id: plan.id },
      update: plan,
      create: plan,
    });
  }

  console.log(`Seeded ${plans.length} subscription plans.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
