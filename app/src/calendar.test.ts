import type { Entry } from './db';
import { colorLevel, dailyTotals, lookBack } from './calendar';

const e = (occurredAt: number, intensity: number): Entry => ({
  id: String(occurredAt),
  occurredAt,
  intensity,
  durationMin: null,
  tags: ['unknown'],
  reflection: null,
});

describe('lịch cường độ', () => {
  it('đổi tổng ra mức theo ngưỡng cố định', () => {
    expect([0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 20].map(colorLevel)).toEqual([0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5]);
  });

  it('cộng cường độ các Entry cùng ngày, bỏ Entry khác năm', () => {
    const totals = dailyTotals(
      [
        e(new Date(2026, 2, 4, 1).getTime(), 1),
        e(new Date(2026, 2, 4, 23).getTime(), 5),
        e(new Date(2026, 2, 5, 0, 30).getTime(), 2),
        e(new Date(2025, 2, 4, 12).getTime(), 4),
      ],
      2026,
    );
    expect(totals[2][3]).toBe(6);
    expect(totals[2][4]).toBe(2);
    expect(totals.flat().reduce((a, b) => a + b)).toBe(8);
  });
});

describe('nhìn lại', () => {
  const now = new Date(2026, 5, 30, 12).getTime();
  const at = (day: number, hour: number, tags: string[]): Entry => ({
    ...e(new Date(2026, 5, day, hour).getTime(), 3),
    tags,
  });

  it('ẩn khi chưa đủ lần khóc trong 90 ngày', () => {
    expect(lookBack([at(1, 23, ['work']), at(2, 23, ['work']), e(new Date(2025, 0, 1).getTime(), 3)], now)).toBeNull();
  });

  it('lấy chuyện lặp lại và khung giờ nhiều nhất, bỏ unknown', () => {
    const r = lookBack([at(1, 23, ['work']), at(2, 22, ['work', 'family']), at(3, 2, ['unknown'])], now);
    expect(r).toEqual({ count: 3, tags: ['work'], period: 'evening' });
  });

  it('không nêu gì khi không có gì lặp lại', () => {
    const r = lookBack([at(1, 1, ['work']), at(2, 8, ['family']), at(3, 14, ['love'])], now);
    expect(r).toEqual({ count: 3, tags: [], period: null });
  });
});
