import { WalletForm, type WalletModalProps } from './WalletForm';

export function WalletWithdrawModal({ visible, ...props }: WalletModalProps) {
  return visible ? <WalletForm mode="withdraw" {...props} /> : null;
}
