import { motion } from 'framer-motion';

function SkeletonPulse({ className }: { className?: string }) {
  return (
    <motion.div
      animate={{ opacity: [0.5, 1, 0.5] }}
      transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
      className={`bg-muted rounded-lg ${className}`}
    />
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden">
      <SkeletonPulse className="aspect-square w-full rounded-none" />
      <div className="p-4 space-y-3">
        <SkeletonPulse className="h-3 w-16" />
        <SkeletonPulse className="h-4 w-full" />
        <SkeletonPulse className="h-3 w-3/4" />
        <div className="flex items-center justify-between pt-1">
          <SkeletonPulse className="h-6 w-24" />
          <SkeletonPulse className="h-9 w-9 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="min-h-screen pt-20">
      <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-8">
        <div className="grid md:grid-cols-2 gap-12">
          <SkeletonPulse className="aspect-square w-full rounded-2xl" />
          <div className="space-y-6">
            <SkeletonPulse className="h-4 w-20" />
            <SkeletonPulse className="h-10 w-3/4" />
            <SkeletonPulse className="h-4 w-32" />
            <SkeletonPulse className="h-12 w-48" />
            <div className="space-y-3">
              <SkeletonPulse className="h-4 w-full" />
              <SkeletonPulse className="h-4 w-5/6" />
              <SkeletonPulse className="h-4 w-4/6" />
            </div>
            <div className="flex gap-3">
              <SkeletonPulse className="h-14 flex-1 rounded-xl" />
              <SkeletonPulse className="h-14 w-14 rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function TableRowSkeleton({ cols = 6 }: { cols?: number }) {
  return (
    <tr className="border-b border-border">
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-5 py-4">
          <SkeletonPulse className="h-4 w-full" />
        </td>
      ))}
    </tr>
  );
}
