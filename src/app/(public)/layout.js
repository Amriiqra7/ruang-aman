import { DisguiseProvider } from '@/context/DisguiseContext';
import PublicShell from '@/components/common/PublicShell';

export default function PublicLayout({ children }) {
  return (
    <DisguiseProvider>
      <PublicShell>{children}</PublicShell>
    </DisguiseProvider>
  );
}
