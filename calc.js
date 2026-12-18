/* منطق محاسبه قیمت واحد — بدون وابستگی به DOM، قابل تست با node */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Calc = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // factor: ضریب تبدیل به کوچک‌ترین واحد همان بُعد
  const UNITS = {
    g:   { label: 'گرم',        dim: 'weight', factor: 1 },
    kg:  { label: 'کیلوگرم',    dim: 'weight', factor: 1000 },
    ml:  { label: 'میلی‌لیتر',  dim: 'volume', factor: 1 },
    l:   { label: 'لیتر',       dim: 'volume', factor: 1000 },
    pcs: { label: 'عدد',        dim: 'count',  factor: 1 },
    cm:  { label: 'سانتی‌متر',  dim: 'length', factor: 1 },
    m:   { label: 'متر',        dim: 'length', factor: 100 },
  };

  // واحد مرجع برای نمایش قیمت در هر بُعد
  const DIMS = {
    weight: { label: 'وزن',   refLabel: 'کیلوگرم', refFactor: 1000 },
    volume: { label: 'حجم',   refLabel: 'لیتر',    refFactor: 1000 },
    count:  { label: 'تعداد', refLabel: 'عدد',     refFactor: 1 },
    length: { label: 'طول',   refLabel: 'متر',     refFactor: 100 },
  };

  // تبدیل ارقام فارسی/عربی و جداکننده‌ها به عدد
  function parseNum(v) {
    if (typeof v === 'number') return isFinite(v) ? v : NaN;
    if (v == null) return NaN;
    let s = String(v).trim();
    if (!s) return NaN;
    s = s
      .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
      .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
      .replace(/[٬,،\s]/g, '')
      .replace(/٫/g, '.');
    if (!/^\d*\.?\d+$|^\d+\.$/.test(s)) return NaN;
    return Number(s);
  }

  // قیمت هر واحد مرجع برای یک کالا؛ null اگر ورودی ناقص یا نامعتبر باشد
  function unitPrice(item) {
    const unit = UNITS[item.unit];
    if (!unit) return null;
    const price = parseNum(item.price);
    const qty = parseNum(item.qty);
    const packs = item.packs === '' || item.packs == null ? 1 : parseNum(item.packs);
    if (!(price >= 0) || !(qty > 0) || !(packs > 0)) return null;
    const dim = DIMS[unit.dim];
    const base = qty * packs * unit.factor;
    return { dim: unit.dim, perRef: (price / base) * dim.refFactor };
  }

  // گروه‌بندی بر اساس بُعد، مرتب‌سازی از ارزان به گران و محاسبه درصد اختلاف
  function compare(items) {
    const buckets = {};
    items.forEach((it, index) => {
      const r = unitPrice(it);
      if (!r) return;
      (buckets[r.dim] = buckets[r.dim] || []).push({ index, id: it.id, name: it.name, perRef: r.perRef });
    });
    const groups = Object.keys(buckets).map((dim) => {
      const rows = buckets[dim].sort((a, b) => a.perRef - b.perRef);
      const best = rows[0].perRef;
      rows.forEach((r) => {
        r.extraPct = best > 0 ? (r.perRef / best - 1) * 100 : 0;
        r.isBest = r.perRef === best;
        r.barPct = r.perRef > 0 ? (best / r.perRef) * 100 : 100;
      });
      return { dim, label: DIMS[dim].label, refLabel: DIMS[dim].refLabel, rows };
    });
    return { groups };
  }

  return { UNITS, DIMS, parseNum, unitPrice, compare };
});
