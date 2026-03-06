import { useEffect, useMemo } from 'react'
import { Clock, CheckCircle2, CheckCheck, XCircle } from 'lucide-react'
import { PageHeader } from '@/components/ui/page-header'
import { EmptyState } from '@/components/ui/empty-state'
import { Skeleton } from '@/components/ui/skeleton'
import { TabNavigation, type TabConfig } from '@/components/ui/TabNavigation'
import { BookingCard } from '@/components/booking'
import { useUserBookings, useProviderBookings } from '@/hooks/queries'
import { useTabNavigation } from '@/hooks/useTabNavigation'

function BookingSkeletonList() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="rounded-lg border p-4 space-y-3">
          <div className="flex justify-between">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-5 w-20" />
          </div>
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-64" />
        </div>
      ))}
    </div>
  )
}

export function BookingsPage() {
  const {
    data: sentBookings = [],
    isLoading: sentLoading,
  } = useUserBookings()
  const {
    data: receivedBookings = [],
    isLoading: receivedLoading,
  } = useProviderBookings()

  const { activeTab } = useTabNavigation('pending')

  useEffect(() => {
    document.title = 'Bookings | Bloghead'
    return () => {
      document.title = 'Bloghead'
    }
  }, [])

  // Combine sent and received bookings
  const allBookings = useMemo(() => {
    return [...sentBookings, ...receivedBookings]
  }, [sentBookings, receivedBookings])

  // Filter bookings by status
  const filteredBookings = useMemo(() => {
    const statusMap: Record<string, string[]> = {
      pending: ['PENDING'],
      confirmed: ['ACCEPTED'],
      completed: ['COMPLETED'],
      cancelled: ['CANCELLED', 'DECLINED'],
    }

    const statuses = statusMap[activeTab] || []
    return allBookings.filter((booking) => statuses.includes(booking.status))
  }, [allBookings, activeTab])

  // Count bookings by status for badge display
  const counts = useMemo(() => {
    return {
      pending: allBookings.filter((b) => b.status === 'PENDING').length,
      confirmed: allBookings.filter((b) => b.status === 'ACCEPTED').length,
      completed: allBookings.filter((b) => b.status === 'COMPLETED').length,
      cancelled: allBookings.filter((b) => ['CANCELLED', 'DECLINED'].includes(b.status)).length,
    }
  }, [allBookings])

  const tabs: TabConfig[] = [
    { id: 'pending', label: 'Pending', icon: Clock, count: counts.pending },
    { id: 'confirmed', label: 'Confirmed', icon: CheckCircle2, count: counts.confirmed },
    { id: 'completed', label: 'Completed', icon: CheckCheck, count: counts.completed },
    { id: 'cancelled', label: 'Cancelled', icon: XCircle, count: counts.cancelled },
  ]

  const isLoading = sentLoading || receivedLoading

  // Determine view type based on booking direction
  const getViewType = (booking: typeof allBookings[0]) => {
    // If booking is in receivedBookings, user is the provider
    return receivedBookings.some((b) => b.id === booking.id) ? 'provider' : 'fan'
  }

  return (
    <div className="space-y-6" data-testid="bookings-page">
      <PageHeader
        title="Bookings"
        description="Manage your booking requests"
      />

      <div className="flex gap-6">
        {/* Sidebar Navigation (desktop) / Horizontal tabs (mobile) */}
        <div className="hidden lg:block lg:w-64 flex-shrink-0">
          <TabNavigation tabs={tabs} defaultTab="pending" variant="sidebar" />
        </div>

        <div className="lg:hidden w-full">
          <TabNavigation tabs={tabs} defaultTab="pending" variant="horizontal" />
        </div>

        {/* Content Area */}
        <div className="flex-1 min-w-0">
          {isLoading ? (
            <BookingSkeletonList />
          ) : filteredBookings.length === 0 ? (
            <EmptyState
              icon={tabs.find((t) => t.id === activeTab)?.icon || Clock}
              title={`No ${activeTab} bookings`}
              description={
                activeTab === 'pending'
                  ? 'When you send or receive booking requests, they will appear here.'
                  : activeTab === 'confirmed'
                  ? 'Accepted booking requests will appear here.'
                  : activeTab === 'completed'
                  ? 'Completed bookings will appear here.'
                  : 'Cancelled or declined bookings will appear here.'
              }
            />
          ) : (
            <div className="space-y-4" role="tabpanel" id={`${activeTab}-panel`}>
              {filteredBookings.map((booking) => (
                <BookingCard
                  key={booking.id}
                  booking={booking}
                  viewType={getViewType(booking)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default BookingsPage
