(function (root) {
  'use strict';
  function calculateExchangeDifference(currency, balanceInput, rateInput, currentTLInput) {
    if (!['USD', 'EUR'].includes(currency)) throw new Error('Döviz cinsini USD veya EUR olarak seçin.');
    const balance = root.MFTTools.roundEven(balanceInput), rate = rateInput, currentTL = root.MFTTools.roundEven(currentTLInput);
    if (!Number.isFinite(balance) || balance < 0 || !Number.isFinite(currentTL) || currentTL < 0) throw new Error('Döviz ve TL bakiyeleri sıfır veya daha büyük olmalıdır.');
    if (!Number.isFinite(rate) || rate <= 0) throw new Error('Döviz kuru sıfırdan büyük olmalıdır.');
    const calculatedTL = root.MFTTools.roundEven(balance * rate);
    const difference = root.MFTTools.roundEven(currentTL - calculatedTL);
    return { currency, balance, rate, currentTL, calculatedTL, difference };
  }
  root.calculateExchangeDifference = calculateExchangeDifference;
})(window);
