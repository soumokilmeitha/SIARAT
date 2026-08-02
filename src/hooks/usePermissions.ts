import { useAuthStore } from '@/stores/authStore'

export type Permission =
  | 'manage_users'
  | 'manage_rapat'
  | 'manage_tindak_lanjut'
  | 'manage_master_data'
  | 'view_all'
  | 'update_progress'
  | 'approve'
  | 'comment'
  | 'export_laporan'
  | 'upload_dokumen'

const rolePermissions: Record<string, Permission[]> = {
  super_admin: [
    'manage_users',
    'manage_rapat',
    'manage_tindak_lanjut',
    'manage_master_data',
    'view_all',
    'update_progress',
    'approve',
    'comment',
    'export_laporan',
    'upload_dokumen',
  ],
  admin: [
    'manage_users',
    'manage_rapat',
    'manage_tindak_lanjut',
    'manage_master_data',
    'view_all',
    'update_progress',
    'approve',
    'comment',
    'export_laporan',
    'upload_dokumen',
  ],
  pimpinan: [
    'view_all',
    'approve',
    'comment',
    'export_laporan',
  ],
  pic: [
    'view_all',
    'update_progress',
    'comment',
    'upload_dokumen',
  ],
  viewer: [
    'view_all',
  ],
}

export function usePermissions() {
  const user = useAuthStore((state) => state.user)

  const can = (permission: Permission): boolean => {
    if (!user) return false
    const permissions = rolePermissions[user.role] || []
    return permissions.includes(permission)
  }

  return { can, role: user?.role }
}
