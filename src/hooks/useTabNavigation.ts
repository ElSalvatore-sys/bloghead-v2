import { useSearchParams } from 'react-router-dom'

/**
 * Hook for managing tab navigation via URL query parameters
 * Pattern: ?tab=tabId
 *
 * @param defaultTab - The tab to show when no ?tab= param is present
 * @returns { activeTab, setActiveTab }
 */
export function useTabNavigation(defaultTab: string) {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab = searchParams.get('tab') || defaultTab

  const setActiveTab = (tabId: string) => {
    setSearchParams({ tab: tabId })
  }

  return { activeTab, setActiveTab }
}
