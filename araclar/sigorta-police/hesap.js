(function (root) {
  'use strict';
  const DAY = 86400000;
  function partsAt(stamp) {
    const date = new Date(stamp);
    return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate(), stamp };
  }
  function calculateInsurance(startValue, endValue, amount) {
    const start = root.MFTTools.parseDate(startValue), end = root.MFTTools.parseDate(endValue);
    if (!start || !end) throw new Error('Başlangıç ve bitiş tarihlerini geçerli biçimde girin.');
    if (end.stamp < start.stamp) throw new Error('Bitiş tarihi başlangıç tarihinden önce olamaz.');
    if (!Number.isFinite(amount) || amount < 0) throw new Error('Poliçe tutarı sıfır veya daha büyük olmalıdır.');
    amount = root.MFTTools.roundEven(amount);
    const totalDays = Math.round((end.stamp - start.stamp) / DAY) + 1;
    const dailyAmount = amount / totalDays;
    const years = [];
    let cursor = start.stamp, allocated = 0;
    while (cursor <= end.stamp) {
      const year = new Date(cursor).getUTCFullYear();
      const yearStart = cursor;
      const yearEnd = Math.min(end.stamp, root.MFTTools.dateStamp(year, 12, 31));
      const days = Math.round((yearEnd - yearStart) / DAY) + 1;
      const isLast = yearEnd === end.stamp;
      const yearAmount = isLast ? root.MFTTools.roundAway(amount - allocated) : root.MFTTools.roundAway(amount * days / totalDays);
      allocated = root.MFTTools.roundAway(allocated + yearAmount);
      const months = [];
      let monthCursor = yearStart;
      while (monthCursor <= yearEnd) {
        const date = new Date(monthCursor), month = date.getUTCMonth();
        const monthEnd = Math.min(yearEnd, root.MFTTools.dateStamp(year, month + 2, 0));
        const monthDays = Math.round((monthEnd - monthCursor) / DAY) + 1;
        const monthStartParts = partsAt(root.MFTTools.dateStamp(year, month + 1, 1));
        const monthAmount = root.MFTTools.roundAway(dailyAmount * monthDays);
        months.push({ year, month: month + 1, label: new Intl.DateTimeFormat('tr-TR', { month: 'long', timeZone: 'UTC' }).format(new Date(monthStartParts.stamp)), days: monthDays, amount: monthAmount });
        monthCursor = monthEnd + DAY;
      }
      const monthSum = root.MFTTools.roundAway(months.reduce((sum, row) => sum + row.amount, 0));
      months[months.length - 1].amount = root.MFTTools.roundAway(months[months.length - 1].amount + yearAmount - monthSum);
      years.push({ year, days, amount: yearAmount, months });
      cursor = yearEnd + DAY;
    }
    return { start, end, amount, totalDays, dailyAmount, years };
  }
  root.calculateInsurance = calculateInsurance;
})(window);
