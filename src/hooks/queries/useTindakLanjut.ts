import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { tindakLanjutService } from '@/services/tindak-lanjut'

export function useTindakLanjut(params?: Parameters<typeof tindakLanjutService.getAll>[0]) {
  return useQuery({
    queryKey: ['tindak-lanjut', params ? JSON.stringify(params) : undefined],
    queryFn: () => tindakLanjutService.getAll(params),
  })
}

export function useTindakLanjutById(id: string) {
  return useQuery({
    queryKey: ['tindak-lanjut', id],
    queryFn: () => tindakLanjutService.getById(id),
    enabled: !!id,
  })
}

export function useMyTugas(userId?: string) {
  return useQuery({
    queryKey: ['tindak-lanjut', 'my-tugas', userId],
    queryFn: () => tindakLanjutService.getMyTugas(userId!),
    enabled: !!userId,
  })
}

export function useTindakLanjutByKeputusan(keputusanId: string) {
  return useQuery({
    queryKey: ['tindak-lanjut', 'by-keputusan', keputusanId],
    queryFn: () => tindakLanjutService.getByKeputusan(keputusanId),
    enabled: !!keputusanId,
  })
}

export function useCreateTindakLanjut() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Parameters<typeof tindakLanjutService.create>[0]) =>
      tindakLanjutService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tindak-lanjut'] })
    },
  })
}

export function useUpdateTindakLanjut() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof tindakLanjutService.update>[1] }) =>
      tindakLanjutService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tindak-lanjut'] })
    },
  })
}

export function useDeleteTindakLanjut() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => tindakLanjutService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tindak-lanjut'] })
    },
  })
}

export function useTimelineTindakLanjut(tindakLanjutId: string) {
  return useQuery({
    queryKey: ['timeline', tindakLanjutId],
    queryFn: () => tindakLanjutService.getTimeline(tindakLanjutId),
    enabled: !!tindakLanjutId,
  })
}

export function useGlobalTimeline() {
  return useQuery({
    queryKey: ['timeline', 'global'],
    queryFn: () => tindakLanjutService.getGlobalTimeline(),
    refetchInterval: 30000,
  })
}

export function useKomentar(tindakLanjutId: string) {
  return useQuery({
    queryKey: ['komentar', tindakLanjutId],
    queryFn: () => tindakLanjutService.getKomentar(tindakLanjutId),
    enabled: !!tindakLanjutId,
  })
}

export function useCreateKomentar() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Parameters<typeof tindakLanjutService.createKomentar>[0]) =>
      tindakLanjutService.createKomentar(data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['komentar', variables.tindak_lanjut_id] })
    },
  })
}

export function useLampiranTindakLanjut(tindakLanjutId: string) {
  return useQuery({
    queryKey: ['lampiran-tl', tindakLanjutId],
    queryFn: () => tindakLanjutService.getLampiran(tindakLanjutId),
    enabled: !!tindakLanjutId,
  })
}
