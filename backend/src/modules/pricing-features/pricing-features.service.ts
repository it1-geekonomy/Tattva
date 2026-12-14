import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class PricingFeaturesService {
  constructor(private readonly prisma: PrismaService) {}
}
