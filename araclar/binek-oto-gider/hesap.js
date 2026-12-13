(function (root) {
  'use strict';
  function calculatePassengerCarExpense(year, grossTotalInput, vatInput, deductibleRatePercent) {
    if (!Number.isInteger(year) || year < 1900 || year > 9999) throw new Error('Geçerli bir dönem yılı girin.');
    const grossTotal = root.MFTTools.roundEven(grossTotalInput), vat = root.MFTTools.roundEven(vatInput);
    if (!Number.isFinite(grossTotal) || grossTotal < 0 || !Number.isFinite(vat) || vat < 0) throw new Error('Gider toplamı ve KDV sıfır veya daha büyük olmalıdır.');
    if (vat > grossTotal) throw new Error('Toplam KDV, KDV dahil genel gider toplamını aşamaz.');
    if (!Number.isFinite(deductibleRatePercent) || deductibleRatePercent < 1 || deductibleRatePercent > 100) throw new Error('Gider olarak dikkate alınacak oran %1 ile %100 arasında olmalıdır.');
    const deductibleRate = deductibleRatePercent / 100;
    const kkegRate = 1 - deductibleRate;
    const base = grossTotal - vat;
    const deductibleExpense = root.MFTTools.roundEven(base * deductibleRate);
    const kkegExpense = root.MFTTools.roundEven(base - deductibleExpense);
    const deductibleVAT = root.MFTTools.roundEven(vat * deductibleRate);
    const kkegVAT = root.MFTTools.roundEven(vat - deductibleVAT);
    const debitTotal = root.MFTTools.roundEven(deductibleExpense + kkegExpense + deductibleVAT + kkegVAT);
    const creditTotal = root.MFTTools.roundEven(grossTotal);
    return { year, grossTotal, vat, base, deductibleRatePercent, kkegRatePercent: kkegRate * 100, deductibleExpense, kkegExpense, deductibleVAT, kkegVAT, debitTotal, creditTotal };
  }
  root.calculatePassengerCarExpense = calculatePassengerCarExpense;
})(window);
