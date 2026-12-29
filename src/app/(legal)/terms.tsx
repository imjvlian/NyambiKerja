import LegalScreen from '@/components/LegalScreen';

import { sections } from '@/utils/terms';

export default function TermsScreen() {
  return <LegalScreen document="terms" sections={sections} />;
}
