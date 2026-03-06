import { Link } from 'react-router-dom'
import { Heart, Music, Building2, Calendar } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import { TabNavigation, type TabConfig } from '@/components/ui/TabNavigation'
import { ArtistCard } from '@/components/discovery/ArtistCard'
import { VenueCard } from '@/components/discovery/VenueCard'
import {
  useFavoriteArtistsEnriched,
  useFavoriteVenuesEnriched,
} from '@/hooks/queries'
import { useTabNavigation } from '@/hooks/useTabNavigation'

export function FavoritesPage() {
  const { activeTab } = useTabNavigation('artists')

  const artists = useFavoriteArtistsEnriched()
  const venues = useFavoriteVenuesEnriched()

  // TODO: Add events favorites when events feature is implemented
  const events = { data: [], isLoading: false }

  const tabs: TabConfig[] = [
    { id: 'artists', label: 'Artists', icon: Music, count: artists.data?.length },
    { id: 'venues', label: 'Venues', icon: Building2, count: venues.data?.length },
    { id: 'events', label: 'Events', icon: Calendar, count: events.data?.length },
  ]

  return (
    <div className="space-y-6" data-testid="favorites-page">
      <div className="flex items-center gap-3">
        <Heart className="h-8 w-8 text-red-500" />
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Favorites</h1>
          <p className="text-muted-foreground">
            Your saved artists, venues, and events
          </p>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Sidebar Navigation (desktop) / Horizontal tabs (mobile) */}
        <div className="hidden lg:block lg:w-64 flex-shrink-0">
          <TabNavigation tabs={tabs} defaultTab="artists" variant="sidebar" />
        </div>

        <div className="lg:hidden w-full">
          <TabNavigation tabs={tabs} defaultTab="artists" variant="horizontal" />
        </div>

        {/* Content Area */}
        <div className="flex-1 min-w-0">
          {/* Artists Tab */}
          {activeTab === 'artists' && (
            <div role="tabpanel" id="artists-panel">
              {artists.isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Skeleton key={i} className="h-[280px]" />
                  ))}
                </div>
              ) : artists.data?.length ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {artists.data.map((artist) => (
                    <ArtistCard key={artist.id} artist={artist} />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <Music className="h-12 w-12 text-muted-foreground/50 mb-4" />
                  <h3 className="text-lg font-semibold">
                    No favorite artists yet
                  </h3>
                  <p className="text-muted-foreground mt-1 mb-4">
                    Discover amazing artists and save them here
                  </p>
                  <Button asChild>
                    <Link to="/artists">Browse Artists</Link>
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Venues Tab */}
          {activeTab === 'venues' && (
            <div role="tabpanel" id="venues-panel">
              {venues.isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Skeleton key={i} className="h-[280px]" />
                  ))}
                </div>
              ) : venues.data?.length ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {venues.data.map((venue) => (
                    <VenueCard key={venue.id} venue={venue} />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <Building2 className="h-12 w-12 text-muted-foreground/50 mb-4" />
                  <h3 className="text-lg font-semibold">
                    No favorite venues yet
                  </h3>
                  <p className="text-muted-foreground mt-1 mb-4">
                    Find your perfect venue and save it here
                  </p>
                  <Button asChild>
                    <Link to="/venues">Browse Venues</Link>
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Events Tab */}
          {activeTab === 'events' && (
            <div role="tabpanel" id="events-panel">
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <Calendar className="h-12 w-12 text-muted-foreground/50 mb-4" />
                <h3 className="text-lg font-semibold">
                  Events feature coming soon
                </h3>
                <p className="text-muted-foreground mt-1">
                  You'll be able to favorite upcoming events and get notified
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default FavoritesPage
