import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { masterDataService } from '@/services/master-data'

export function useUnitKerja() {
  return useQuery({
    queryKey: ['master-data', 'unit-kerja'],
    queryFn: () => masterDataService.getUnitKerja(),
  })
}

export function useCreateUnitKerja() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Parameters<typeof masterDataService.createUnitKerja>[0]) =>
      masterDataService.createUnitKerja(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['master-data', 'unit-kerja'] }),
  })
}

export function useUpdateUnitKerja() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof masterDataService.updateUnitKerja>[1] }) =>
      masterDataService.updateUnitKerja(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['master-data', 'unit-kerja'] }),
  })
}

export function useDeleteUnitKerja() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => masterDataService.deleteUnitKerja(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['master-data', 'unit-kerja'] }),
  })
}

export function useJabatan() {
  return useQuery({
    queryKey: ['master-data', 'jabatan'],
    queryFn: () => masterDataService.getJabatan(),
  })
}

export function useCreateJabatan() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Parameters<typeof masterDataService.createJabatan>[0]) =>
      masterDataService.createJabatan(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['master-data', 'jabatan'] }),
  })
}

export function useUpdateJabatan() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof masterDataService.updateJabatan>[1] }) =>
      masterDataService.updateJabatan(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['master-data', 'jabatan'] }),
  })
}

export function useDeleteJabatan() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => masterDataService.deleteJabatan(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['master-data', 'jabatan'] }),
  })
}

export function useKategoriRapat() {
  return useQuery({
    queryKey: ['master-data', 'kategori-rapat'],
    queryFn: () => masterDataService.getKategoriRapat(),
  })
}

export function useCreateKategoriRapat() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Parameters<typeof masterDataService.createKategoriRapat>[0]) =>
      masterDataService.createKategoriRapat(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['master-data', 'kategori-rapat'] }),
  })
}

export function useUpdateKategoriRapat() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof masterDataService.updateKategoriRapat>[1] }) =>
      masterDataService.updateKategoriRapat(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['master-data', 'kategori-rapat'] }),
  })
}

export function useDeleteKategoriRapat() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => masterDataService.deleteKategoriRapat(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['master-data', 'kategori-rapat'] }),
  })
}

export function usePrioritas() {
  return useQuery({
    queryKey: ['master-data', 'prioritas'],
    queryFn: () => masterDataService.getPrioritas(),
  })
}

export function useStatus() {
  return useQuery({
    queryKey: ['master-data', 'status'],
    queryFn: () => masterDataService.getStatus(),
  })
}
