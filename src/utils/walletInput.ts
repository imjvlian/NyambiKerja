export const MIN_WITHDRAWAL = 10000;
export const TOP_UP_METHODS = ['QRIS', 'Virtual Account', 'E-Wallet'];
export const WITHDRAWAL_METHODS = ['Bank BCA', 'Bank BRI', 'Bank BNI', 'DANA', 'OVO', 'GoPay'];

export function parseWalletAmount(value: string) {
  // Only accept whole rupiah, optionally grouped with Indonesian thousands separators.
  const input = value.trim();
  if (!/^(?:[1-9]\d*|[1-9]\d{0,2}(?:\.\d{3})+)$/.test(input)) return 0;
  const amount = Number(input.replaceAll('.', ''));
  return Number.isSafeInteger(amount) ? amount : 0;
}

export function maskedDestination(method: string, digits: string) {
  if (!WITHDRAWAL_METHODS.includes(method) || !/^\d{4}$/.test(digits)) return '';
  return method + ' •••• ' + digits;
}

export function validTopUp(amount: number, method: string, balance: number) {
  return Number.isSafeInteger(balance) && balance >= 0 && Number.isSafeInteger(amount)
    && amount > 0 && Number.isSafeInteger(balance + amount) && TOP_UP_METHODS.includes(method);
}

export function validWithdrawal(amount: number, maskedTarget: string, balance: number) {
  if (!Number.isSafeInteger(balance) || !Number.isSafeInteger(amount)
      || amount < MIN_WITHDRAWAL || amount > balance || !maskedTarget) return false;
  return WITHDRAWAL_METHODS.some(method => maskedDestination(method, maskedTarget.slice(-4)) === maskedTarget);
}
