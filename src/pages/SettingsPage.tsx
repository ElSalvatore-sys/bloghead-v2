/**
 * Settings Page
 * Tabbed layout: Profile | Notifications | Security | Preferences
 */

import { useEffect } from 'react'
import { User, Bell, Shield, Settings } from 'lucide-react'
import {
  useCurrentProfile,
  useUpdateProfile,
  useUploadAvatar,
} from '@/hooks'
import { isAbortError } from '@/lib/errors'
import { useZodForm } from '@/lib/forms/use-zod-form'
import {
  updateProfileSchema,
  type UpdateProfileInput,
} from '@/lib/validations'
import { PageHeader } from '@/components/ui/page-header'
import { TabNavigation, type TabConfig } from '@/components/ui/TabNavigation'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { Separator } from '@/components/ui/separator'
import { AvatarUpload } from '@/components/upload/AvatarUpload'
import { useTabNavigation } from '@/hooks/useTabNavigation'
import { AlertCircle } from 'lucide-react'

export function SettingsPage() {
  const { activeTab } = useTabNavigation('profile')

  const { data: profile, isLoading, isError, error } = useCurrentProfile()
  const updateProfile = useUpdateProfile()
  const uploadAvatar = useUploadAvatar()

  // Profile form
  const profileForm = useZodForm(updateProfileSchema, {
    defaultValues: {
      first_name: '',
      last_name: '',
      display_name: '',
      bio: '',
      city: '',
      website: '',
      phone: '',
    },
  })

  // Populate profile form when data loads
  useEffect(() => {
    if (profile) {
      profileForm.reset({
        first_name: profile.first_name || '',
        last_name: profile.last_name || '',
        display_name: profile.display_name || '',
        bio: profile.bio || '',
        city: profile.city || '',
        website: profile.website || '',
        phone: profile.phone || '',
      })
    }
  }, [profile, profileForm])

  const onProfileSubmit = (data: UpdateProfileInput) => {
    updateProfile.mutate(data)
  }

  const handleAvatarUpload = async (file: File) => {
    uploadAvatar.mutate(file)
  }

  const tabs: TabConfig[] = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'preferences', label: 'Preferences', icon: Settings },
  ]

  const bioValue = profileForm.watch('bio') ?? ''

  // Loading state
  if (isLoading) {
    return (
      <div data-testid="settings-page" className="space-y-6">
        <PageHeader
          title="Settings"
          description="Manage your account settings"
        />
        <LoadingSpinner fullScreen={false} />
      </div>
    )
  }

  // Error state (skip abort errors from StrictMode)
  if (isError && !isAbortError(error)) {
    return (
      <div data-testid="settings-page" className="space-y-6">
        <PageHeader
          title="Settings"
          description="Manage your account settings"
        />
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Failed to load profile</AlertTitle>
          <AlertDescription>
            {error?.message ?? 'Please try again'}
          </AlertDescription>
        </Alert>
      </div>
    )
  }

  const displayName = [profile?.first_name, profile?.last_name]
    .filter(Boolean)
    .join(' ')

  return (
    <div data-testid="settings-page" className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage your account settings"
      />

      <div className="flex gap-6">
        {/* Sidebar Navigation (desktop) / Horizontal tabs (mobile) */}
        <div className="hidden lg:block lg:w-64 flex-shrink-0">
          <TabNavigation tabs={tabs} defaultTab="profile" variant="sidebar" />
        </div>

        <div className="lg:hidden w-full">
          <TabNavigation tabs={tabs} defaultTab="profile" variant="horizontal" />
        </div>

        {/* Content Area */}
        <div className="flex-1 min-w-0">
          {/* ──── Profile Tab ──── */}
          {activeTab === 'profile' && (
            <div role="tabpanel" id="profile-panel" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Profile</CardTitle>
                  <CardDescription>
                    Update your personal information and avatar
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Avatar upload */}
                  <div className="flex justify-center">
                    <AvatarUpload
                      currentAvatarUrl={profile?.avatar_url}
                      onUpload={handleAvatarUpload}
                      uploading={uploadAvatar.isPending}
                      userName={displayName}
                    />
                  </div>

                  <Separator />

                  {/* Profile form */}
                  <form
                    onSubmit={profileForm.handleSubmit(onProfileSubmit)}
                    className="space-y-4"
                    data-testid="settings-form"
                  >
                    <div className="space-y-2">
                      <Label htmlFor="display_name">Display name</Label>
                      <Input
                        id="display_name"
                        placeholder="How others see you"
                        data-testid="settings-display-name"
                        {...profileForm.register('display_name')}
                      />
                      {profileForm.formState.errors.display_name && (
                        <p className="text-sm text-destructive">
                          {profileForm.formState.errors.display_name.message}
                        </p>
                      )}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="first_name">First name</Label>
                        <Input
                          id="first_name"
                          data-testid="settings-first-name"
                          {...profileForm.register('first_name')}
                        />
                        {profileForm.formState.errors.first_name && (
                          <p className="text-sm text-destructive">
                            {profileForm.formState.errors.first_name.message}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="last_name">Last name</Label>
                        <Input
                          id="last_name"
                          data-testid="settings-last-name"
                          {...profileForm.register('last_name')}
                        />
                        {profileForm.formState.errors.last_name && (
                          <p className="text-sm text-destructive">
                            {profileForm.formState.errors.last_name.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="bio">Bio</Label>
                      <Textarea
                        id="bio"
                        placeholder="Tell us about yourself..."
                        rows={4}
                        maxLength={500}
                        data-testid="settings-bio"
                        {...profileForm.register('bio')}
                      />
                      <p className="text-xs text-muted-foreground text-right">
                        {bioValue.length}/500
                      </p>
                      {profileForm.formState.errors.bio && (
                        <p className="text-sm text-destructive">
                          {profileForm.formState.errors.bio.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="city">City</Label>
                      <Input
                        id="city"
                        placeholder="Your location"
                        data-testid="settings-city"
                        {...profileForm.register('city')}
                      />
                      {profileForm.formState.errors.city && (
                        <p className="text-sm text-destructive">
                          {profileForm.formState.errors.city.message}
                        </p>
                      )}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="website">Website</Label>
                        <Input
                          id="website"
                          type="url"
                          placeholder="https://..."
                          data-testid="settings-website"
                          {...profileForm.register('website')}
                        />
                        {profileForm.formState.errors.website && (
                          <p className="text-sm text-destructive">
                            {profileForm.formState.errors.website.message}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone</Label>
                        <Input
                          id="phone"
                          type="tel"
                          placeholder="+49..."
                          data-testid="settings-phone"
                          {...profileForm.register('phone')}
                        />
                        {profileForm.formState.errors.phone && (
                          <p className="text-sm text-destructive">
                            {profileForm.formState.errors.phone.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => profileForm.reset()}
                        disabled={!profileForm.formState.isDirty}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        disabled={
                          updateProfile.isPending || !profileForm.formState.isDirty
                        }
                      >
                        {updateProfile.isPending ? 'Saving...' : 'Save Changes'}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </div>
          )}

          {/* ──── Notifications Tab ──── */}
          {activeTab === 'notifications' && (
            <div role="tabpanel" id="notifications-panel" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Email Notifications</CardTitle>
                  <CardDescription>
                    Manage how you receive email notifications
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <Bell className="h-12 w-12 text-muted-foreground/50 mb-4" />
                    <h3 className="text-lg font-semibold">
                      Notification preferences coming soon
                    </h3>
                    <p className="text-muted-foreground mt-1">
                      You'll be able to customize email and push notifications
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* ──── Security Tab ──── */}
          {activeTab === 'security' && (
            <div role="tabpanel" id="security-panel" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Password & Security</CardTitle>
                  <CardDescription>
                    Manage your password and security settings
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <Shield className="h-12 w-12 text-muted-foreground/50 mb-4" />
                    <h3 className="text-lg font-semibold">
                      Security settings coming soon
                    </h3>
                    <p className="text-muted-foreground mt-1">
                      Password change, 2FA, and active sessions will be available here
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* ──── Preferences Tab ──── */}
          {activeTab === 'preferences' && (
            <div role="tabpanel" id="preferences-panel" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Preferences</CardTitle>
                  <CardDescription>
                    Customize your experience
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <Settings className="h-12 w-12 text-muted-foreground/50 mb-4" />
                    <h3 className="text-lg font-semibold">
                      Preferences coming soon
                    </h3>
                    <p className="text-muted-foreground mt-1">
                      Language, timezone, theme, and accessibility settings
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default SettingsPage
