import { Compass } from 'lucide-react-native';
import { ComingSoon } from '@/components/ComingSoon';

export default function Explore() {
  return (
    <ComingSoon
      title="Explore"
      Icon={Compass}
      blurb="Care guides, propagation tips and a searchable Leaf Catalog to grow your collection. On the way."
    />
  );
}
