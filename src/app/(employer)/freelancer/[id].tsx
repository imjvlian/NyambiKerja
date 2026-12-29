import { useLocalSearchParams } from 'expo-router';
import { ConnectedProjects } from '@/components/ConnectedProjects';
import { detailId } from '@/utils/detailRoutes';

export default function FreelancerDetail() {
  const { id } = useLocalSearchParams();
  const target = detailId(id);
  return <ConnectedProjects key={target} browse freelancerId={target} />;
}
