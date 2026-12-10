import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { HttpStatus } from '@nestjs/common';
import { ContentStatus } from '../../common/enums/content-status.enum';
import { TestimonialsController } from './testimonials.controller';
import { TestimonialsService } from './testimonials.service';

describe('TestimonialsController', () => {
  it('delegates public, CRUD, trash, and restore endpoints to TestimonialsService', async () => {
    const sampleTestimonial = {
      id: '11111111-1111-4111-8111-111111111111',
      clientName: 'Aarav Mehta',
      projectName: 'Serene Villa',
      message: 'Outstanding design and delivery.',
      clientImageUrl: 'https://cdn.example.com/testimonials/client.webp',
      testimonialImageUrl: 'https://cdn.example.com/testimonials/project.webp',
      status: ContentStatus.PUBLISHED,
      deletedAt: null,
    };
    const paginated = {
      data: [sampleTestimonial],
      meta: { total: 1, page: 1, limit: 20, totalPages: 1 },
    };

    const calls: string[] = [];
    const mockService = {
      findAllPublic: async () => {
        calls.push('findAllPublic');
        return [sampleTestimonial];
      },
      create: async () => {
        calls.push('create');
        return sampleTestimonial;
      },
      findAll: async () => {
        calls.push('findAll');
        return paginated;
      },
      findDeleted: async () => {
        calls.push('findDeleted');
        return paginated;
      },
      findOne: async (id: string) => {
        calls.push(`findOne:${id}`);
        return sampleTestimonial;
      },
      update: async (id: string) => {
        calls.push(`update:${id}`);
        return sampleTestimonial;
      },
      restore: async (id: string) => {
        calls.push(`restore:${id}`);
        return sampleTestimonial;
      },
      remove: async (id: string) => {
        calls.push(`remove:${id}`);
      },
    } as unknown as TestimonialsService;

    const controller = new TestimonialsController(mockService);

    assert.deepEqual(await controller.findAllPublic(), {
      statusCode: HttpStatus.OK,
      data: [sampleTestimonial],
    });

    assert.deepEqual(
      await controller.create({
        clientName: 'Aarav Mehta',
        message: 'Outstanding design and delivery.',
      }),
      { statusCode: HttpStatus.CREATED, data: sampleTestimonial },
    );

    assert.deepEqual(await controller.findAll({}), {
      statusCode: HttpStatus.OK,
      ...paginated,
    });

    assert.deepEqual(await controller.findDeleted({}), {
      statusCode: HttpStatus.OK,
      ...paginated,
    });

    assert.deepEqual(await controller.findOne(sampleTestimonial.id), {
      statusCode: HttpStatus.OK,
      data: sampleTestimonial,
    });

    assert.deepEqual(
      await controller.update(sampleTestimonial.id, {
        projectName: 'Updated Villa',
      }),
      { statusCode: HttpStatus.OK, data: sampleTestimonial },
    );

    assert.deepEqual(await controller.restore(sampleTestimonial.id), {
      statusCode: HttpStatus.OK,
      data: sampleTestimonial,
    });

    assert.deepEqual(await controller.remove(sampleTestimonial.id), {
      statusCode: HttpStatus.OK,
    });

    assert.deepEqual(calls, [
      'findAllPublic',
      'create',
      'findAll',
      'findDeleted',
      `findOne:${sampleTestimonial.id}`,
      `update:${sampleTestimonial.id}`,
      `restore:${sampleTestimonial.id}`,
      `remove:${sampleTestimonial.id}`,
    ]);
  });
});
