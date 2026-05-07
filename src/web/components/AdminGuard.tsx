import { useEffect } from 'react';
import { useLocation } from 'wouter';
import { useSession } from '../lib/auth-client';
import { Loader2 } from 'lucide-react';

interface AdminGuardProps {
  children: React.ReactNode;
}

export default function AdminGuard({ children }: AdminGuardProps) {
  const { data: session, isPending } = useSession();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isPending && !session) {
      setLocation('/sign-in');
    }
  }, [session, isPending, setLocation]);

  if (isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center"
        style={{ background: 'radial-gradient(ellipse at center, #0f0f1f, #050508)' }}>
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 gradient-bg rounded-2xl flex items-center justify-center animate-pulse">
            <span className="text-white font-display font-black text-xl">M</span>
          </div>
          <Loader2 size={20} className="text-primary animate-spin" />
        </div>
      </div>
    );
  }

  if (!session) return null;

  return <>{children}</>;
}
