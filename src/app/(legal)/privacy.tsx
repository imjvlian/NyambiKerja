import LegalScreen from '@/components/LegalScreen';
import { sections } from '@/utils/privacy';

export default function PrivacyScreen() {
  return <LegalScreen document="privacy" sections={sections} />;
}
