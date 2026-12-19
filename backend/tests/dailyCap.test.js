import { describe, it, expect, beforeEach } from 'vitest';
import { resetDailyCap, incrementDailyCount, isDailyCapReached } from '../src/engine/dailyCap.js';

describe('Daily LLM cap counter', () => {
  beforeEach(() => resetDailyCap());

  it('is not reached before limit', () => {
    expect(isDailyCapReached()).toBe(false);
    incrementDailyCount();
    expect(isDailyCapReached()).toBe(false);
  });

  it('is reached after 500 increments', () => {
    for (let i = 0; i < 500; i++) incrementDailyCount();
    expect(isDailyCapReached()).toBe(true);
  });
});