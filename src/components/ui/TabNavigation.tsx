import { type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useTabNavigation } from '@/hooks/useTabNavigation'

export interface TabConfig {
  id: string           // URL param value (e.g., 'pending')
  label: string        // Display text (e.g., 'Pending')
  icon?: LucideIcon    // Optional icon component
  count?: number       // Optional badge count (e.g., unread messages)
}

interface TabNavigationProps {
  tabs: TabConfig[]
  defaultTab?: string  // Falls back to first tab if not specified
  variant?: 'sidebar' | 'horizontal'  // Auto-responsive if not specified
  className?: string
}

/**
 * TabNavigation Component
 *
 * Bridebook-style tab navigation using query parameters (?tab=tabId)
 * - Responsive: Vertical sidebar (≥1024px), horizontal bar (<1024px)
 * - URL-driven: Tab state persists in URL, works with browser back/forward
 * - Badge counts: Shows notification counts on tabs (e.g., unread messages)
 *
 * @example
 * ```tsx
 * const tabs: TabConfig[] = [
 *   { id: 'pending', label: 'Pending', icon: Clock, count: 5 },
 *   { id: 'confirmed', label: 'Confirmed', icon: CheckCircle2 },
 * ]
 *
 * <TabNavigation tabs={tabs} defaultTab="pending" />
 *
 * {activeTab === 'pending' && <PendingBookings />}
 * {activeTab === 'confirmed' && <ConfirmedBookings />}
 * ```
 */
export function TabNavigation({
  tabs,
  defaultTab,
  variant,
  className,
}: TabNavigationProps) {
  const { activeTab, setActiveTab } = useTabNavigation(defaultTab || tabs[0].id)

  // Determine layout variant
  const isSidebar = variant === 'sidebar' || (!variant && typeof window !== 'undefined' && window.innerWidth >= 1024)
  const isHorizontal = variant === 'horizontal' || (!variant && typeof window !== 'undefined' && window.innerWidth < 1024)

  return (
    <nav
      className={cn(
        'flex gap-2',
        isSidebar && 'flex-col border-r border-border pr-4',
        isHorizontal && 'flex-row overflow-x-auto pb-2 border-b border-border scrollbar-hide',
        className
      )}
      role="tablist"
      aria-label="Navigation tabs"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon
        const isActive = activeTab === tab.id

        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-150',
              'text-left font-medium text-sm',
              'hover:bg-muted/50',
              isActive && 'bg-primary/10 text-primary hover:bg-primary/15',
              !isActive && 'text-muted-foreground',
              isSidebar && 'w-full',
              isHorizontal && 'flex-shrink-0 whitespace-nowrap'
            )}
            role="tab"
            aria-selected={isActive}
            aria-controls={`${tab.id}-panel`}
          >
            {Icon && <Icon className="w-5 h-5 flex-shrink-0" />}
            <span className="flex-1">{tab.label}</span>
            {typeof tab.count === 'number' && tab.count > 0 && (
              <span
                className={cn(
                  'px-2 py-0.5 rounded-full text-xs font-semibold',
                  isActive && 'bg-primary text-primary-foreground',
                  !isActive && 'bg-muted text-muted-foreground'
                )}
              >
                {tab.count > 99 ? '99+' : tab.count}
              </span>
            )}
          </button>
        )
      })}
    </nav>
  )
}
