import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  it('returns health status ok', () => {
    const controller = new AppController(new AppService());
    const result = controller.getHealth();
    assert.equal(result.status, 'ok');
    assert.ok(Date.parse(result.timestamp));
  });
});
