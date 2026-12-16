import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UserRole as PrismaUserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { UserRole } from '../../common/enums/user-role.enum';
import { buildPaginatedResult } from '../../common/interfaces/paginated.interface';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

export type CreateUserInput = {
  fullName: string;
  email: string;
  passwordHash?: string;
  password?: string;
  role?: string;
};

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateUserDto | CreateUserInput) {
    const email = input.email.trim().toLowerCase();
    const existing = await this.findByEmail(email);
    if (existing) {
      throw new ConflictException(`User with email "${email}" already exists`);
    }

    let passwordHash: string;
    if ('password' in input && input.password) {
      passwordHash = await bcrypt.hash(input.password, 10);
    } else if ('passwordHash' in input && input.passwordHash) {
      passwordHash = input.passwordHash;
    } else {
      throw new BadRequestException('Password is required');
    }

    const rawRole = (input.role ?? UserRole.ADMIN).trim().toUpperCase();
    if (!Object.values(UserRole).includes(rawRole as UserRole)) {
      throw new BadRequestException(
        `Invalid role "${input.role}". Allowed roles: ${Object.values(UserRole).join(', ')}`,
      );
    }

    const saved = await this.prisma.user.create({
      data: {
        fullName: input.fullName.trim(),
        email,
        passwordHash,
        role: rawRole as PrismaUserRole,
      },
    });

    const { passwordHash: _hash, ...safe } = saved;
    return safe;
  }

  findByEmail(email: string) {
    return this.prisma.user.findFirst({
      where: { email, deletedAt: null },
    });
  }

  findById(id: string) {
    return this.prisma.user.findFirst({
      where: { id, deletedAt: null },
    });
  }

  async findAll(query: PaginationQueryDto = {}, onlyDeleted = false) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const search = query.search?.trim();
    const where = {
      ...(onlyDeleted ? { deletedAt: { not: null } } : { deletedAt: null }),
      ...(search && {
        OR: [
          { fullName: { contains: search, mode: 'insensitive' as const } },
          { email: { contains: search, mode: 'insensitive' as const } },
        ],
      }),
    };

    const [users, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        where,
        select: {
          id: true,
          fullName: true,
          role: true,
          email: true,
          createdAt: true,
          updatedAt: true,
          deletedAt: true,
        },
        orderBy: onlyDeleted ? { deletedAt: 'desc' } : { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.user.count({ where }),
    ]);

    return buildPaginatedResult(users, total, page, limit);
  }

  findDeleted(query: PaginationQueryDto = {}) {
    return this.findAll(query, true);
  }

  async findOneSafe(id: string) {
    const user = await this.findById(id);
    if (!user) throw new NotFoundException('User not found');
    const { passwordHash: _passwordHash, ...safe } = user;
    return safe;
  }

  async update(id: string, dto: UpdateUserDto) {
    const user = await this.findById(id);
    if (!user) throw new NotFoundException('User not found');

    const data: {
      email?: string;
      fullName?: string;
      role?: PrismaUserRole;
      passwordHash?: string;
    } = {};

    if (dto.email) {
      const email = dto.email.trim().toLowerCase();
      if (email !== user.email) {
        const existing = await this.findByEmail(email);
        if (existing && existing.id !== id) {
          throw new ConflictException(
            `User with email "${email}" already exists`,
          );
        }
        data.email = email;
      }
    }

    if (dto.fullName) {
      data.fullName = dto.fullName.trim();
    }

    if (dto.role) {
      const rawRole = dto.role.trim().toUpperCase();
      if (!Object.values(UserRole).includes(rawRole as UserRole)) {
        throw new BadRequestException(
          `Invalid role "${dto.role}". Allowed roles: ${Object.values(UserRole).join(', ')}`,
        );
      }
      data.role = rawRole as PrismaUserRole;
    }

    if (dto.password) {
      data.passwordHash = await bcrypt.hash(dto.password, 10);
    }

    const saved = await this.prisma.user.update({
      where: { id },
      data,
    });
    const { passwordHash: _hash, ...safe } = saved;
    return safe;
  }

  async restore(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    if (!user.deletedAt) {
      throw new BadRequestException('User is not deleted');
    }

    const restored = await this.prisma.user.update({
      where: { id },
      data: { deletedAt: null },
    });
    const { passwordHash: _passwordHash, ...safe } = restored;
    return safe;
  }

  async remove(id: string) {
    const user = await this.findById(id);
    if (!user) throw new NotFoundException('User not found');
    await this.prisma.user.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
