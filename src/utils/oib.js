function validateOibChecksum(oib) {
  if (!/^\d{11}$/.test(oib)) return false;

  let control = 10;
  for (let i = 0; i < 10; i += 1) {
    control = (control + Number(oib[i])) % 10;
    if (control === 0) control = 10;
    control = (control * 2) % 11;
  }

  let checkDigit = 11 - control;
  if (checkDigit === 10) checkDigit = 0;

  return checkDigit === Number(oib[10]);
}

function normalizeOib(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function validateOib(value) {
  const oib = normalizeOib(value);
  if (!/^\d{11}$/.test(oib)) {
    return { valid: false, oib, error: 'OIB mora imati točno 11 znamenki.' };
  }
  if (!validateOibChecksum(oib)) {
    return { valid: false, oib, error: 'OIB nije ispravan (kontrolna znamenka).' };
  }
  return { valid: true, oib, error: null };
}

module.exports = {
  normalizeOib,
  validateOib,
  validateOibChecksum,
};
