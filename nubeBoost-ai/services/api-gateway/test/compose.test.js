const { composeReply, isMarketingOrAlert } = require('../src/marketing/compose');

describe('marketing composer', ()=>{
  test('isMarketingOrAlert recognizes known qtypes', ()=>{
    expect(isMarketingOrAlert('marketing_ads')).toBe(true);
    expect(isMarketingOrAlert('alerta_stock')).toBe(true);
    expect(isMarketingOrAlert('unknown_q')).toBe(false);
  });

  test('composeReply returns sensible defaults when metrics missing', ()=>{
    const out = composeReply('marketing_ads', {});
    expect(typeof out).toBe('string');
    expect(out.length).toBeGreaterThan(10);
  });

  test('composeReply includes ventas when present', ()=>{
    const out = composeReply('promo_performance', { ventas_totales: 1234.5 });
    expect(out).toMatch(/\$?1234(\.50)?|1234/);
  });
});
