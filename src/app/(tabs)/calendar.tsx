import { CalendarDays } from 'lucide-react-native';
import { ComingSoon } from '@/components/ComingSoon';

export default function Calendar() {
  return (
    <ComingSoon
      title="Calendar"
      Icon={CalendarDays}
      blurb="A month view of every watering and journal note across your collection. Building this next."
    />
  );
}
