(function (root) {
  'use strict';
  const fieldLimits = Object.freeze({
    paymentDate: 10, amountTL: 10, amountKurus: 2, number: 9, issueDate: 10, place: 20,
    paymentPlace: 30, consideration: 30, creditor: 42, creditorId: 11, creditorAddress: 50,
    amountWords: 43, kurusWords: 17, debtor: 50, address: 50,
    debtorId: 11, guarantor: 50, guarantorId: 11
  });
  function preparePromissoryNote(input) {
    const result = {};
    for (const [key, maxLength] of Object.entries(fieldLimits)) {
      const text = String(input[key] ?? '');
      result[key] = text.trim() ? text.slice(0, maxLength) : '.'.repeat(maxLength);
    }
    return result;
  }
  root.promissoryNoteFieldLimits = fieldLimits;
  root.preparePromissoryNote = preparePromissoryNote;
})(window);
