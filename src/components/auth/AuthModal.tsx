import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { LoginForm } from './LoginForm'
import { RegisterForm } from './RegisterForm'
import { useAuthModal } from '@/context/AuthModalContext'

export function AuthModal() {
  const { isOpen, mode, closeModal, switchMode } = useAuthModal()

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) closeModal() }}>
      <DialogContent className="sm:max-w-[650px] bg-[#1a1a2e] border-none rounded-2xl shadow-2xl shadow-purple-500/20 backdrop-blur-md">
        {/* Visually hidden but accessible titles */}
        <DialogTitle className="sr-only">
          {mode === 'login' ? 'Anmelden' : 'Registrieren'}
        </DialogTitle>
        <DialogDescription className="sr-only">
          {mode === 'login'
            ? 'Melde dich bei deinem Bloghead-Konto an'
            : 'Erstelle ein neues Bloghead-Konto'}
        </DialogDescription>

        {mode === 'login' ? (
          <LoginForm onSwitchToRegister={() => switchMode('register')} />
        ) : (
          <RegisterForm onSwitchToLogin={() => switchMode('login')} />
        )}
      </DialogContent>
    </Dialog>
  )
}
