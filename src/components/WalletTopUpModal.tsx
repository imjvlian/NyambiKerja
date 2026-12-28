import { WalletForm, type WalletModalProps } from './WalletForm';

export function WalletTopUpModal({ visible, ...props }: WalletModalProps) {
  return visible ? <WalletForm mode="topup" {...props} /> : null;
}
