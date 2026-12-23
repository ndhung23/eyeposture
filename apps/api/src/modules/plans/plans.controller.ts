import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Controller('plans')
export class PlansController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async listActivePlans() {
    const plans = await this.prisma.subscriptionPlan.findMany({
      where: { isActive: true },
      orderBy: { priceVnd: 'asc' },
    });

    return plans.map((p) => ({
      ...p,
      priceUsd: p.priceUsd.toString(),
    }));
  }
}
