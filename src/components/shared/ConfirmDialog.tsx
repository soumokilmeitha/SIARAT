import { AlertDialog } from '@/components/ui/alert-dialog'

interface ConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  onConfirm: () => void
  confirmText?: string
  variant?: 'default' | 'destructive'
}

export function ConfirmDialog(props: ConfirmDialogProps) {
  return <AlertDialog {...props} />
}
