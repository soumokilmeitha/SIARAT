import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { STATUS_TINDAK_LANJUT, PRIORITAS } from '@/config/constants'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date | null | undefined, format: 'short' | 'long' | 'full' = 'short'): string {
  if (!date) return '-'
  const d = new Date(date)
  if (isNaN(d.getTime())) return '-'
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: format === 'short' ? 'short' : 'long',
    day: 'numeric',
  }
  if (format === 'full') {
    options.hour = '2-digit'
    options.minute = '2-digit'
  }
  return d.toLocaleDateString('id-ID', options)
}

export function formatTime(time: string): string {
  const [hours, minutes] = time.split(':')
  return `${hours}:${minutes}`
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount)
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export function getStatusColor(status: string): string {
  const colorMap: Record<string, string> = {
    [STATUS_TINDAK_LANJUT.BELUM_MULAI]: '#6B7280',
    [STATUS_TINDAK_LANJUT.BERJALAN]: '#3B82F6',
    [STATUS_TINDAK_LANJUT.PENDING]: '#EAB308',
    [STATUS_TINDAK_LANJUT.REVISI]: '#F97316',
    [STATUS_TINDAK_LANJUT.VERIFIKASI]: '#8B5CF6',
    [STATUS_TINDAK_LANJUT.SELESAI]: '#22C55E',
    [STATUS_TINDAK_LANJUT.DIBATALKAN]: '#EF4444',
  }
  return colorMap[status] || '#6B7280'
}

export function getPriorityColor(priority: string): string {
  const colorMap: Record<string, string> = {
    [PRIORITAS.RENDAH]: '#22C55E',
    [PRIORITAS.SEDANG]: '#EAB308',
    [PRIORITAS.TINGGI]: '#F97316',
    [PRIORITAS.URGENT]: '#EF4444',
  }
  return colorMap[priority] || '#6B7280'
}

export function getDaysRemaining(deadline: string | Date): number {
  const now = new Date()
  const deadlineDate = new Date(deadline)
  const diff = deadlineDate.getTime() - now.getTime()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

export function getRoleLabel(role: string): string {
  const labels: Record<string, string> = {
    super_admin: 'Super Admin',
    admin: 'Administrator',
    pimpinan: 'Pimpinan',
    pic: 'PIC',
    viewer: 'Viewer',
  }
  return labels[role] || role
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str
  return str.slice(0, length) + '...'
}

export function generateNomorRapat(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const random = Math.floor(Math.random() * 1000)
    .toString()
    .padStart(3, '0')
  return `RPT/${year}${month}${day}/${random}`
}
