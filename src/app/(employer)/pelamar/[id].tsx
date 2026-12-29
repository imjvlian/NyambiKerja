import { useLocalSearchParams } from 'expo-router';
import { detailId } from '@/utils/detailRoutes';
import { Applicants } from '../applicants';

export default function ApplicantDetail() {
  const { id } = useLocalSearchParams();
  return <Applicants applicantId={detailId(id)} />;
}
