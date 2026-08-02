import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { rapatService } from '@/services/rapat'

export function useRapat(params?: Parameters<typeof rapatService.getAll>[0]) {
  return useQuery({
    queryKey: ['rapat', params ? JSON.stringify(params) : undefined],
    queryFn: () => rapatService.getAll(params),
  })
}

export function useRapatById(id: string) {
  return useQuery({
    queryKey: ['rapat', id],
    queryFn: () => rapatService.getById(id),
    enabled: !!id,
  })
}

export function useCreateRapat() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Parameters<typeof rapatService.create>[0]) => rapatService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rapat'] })
    },
  })
}

export function useUpdateRapat() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof rapatService.update>[1] }) =>
      rapatService.update(id, data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['rapat'] })
      queryClient.invalidateQueries({ queryKey: ['rapat', variables.id] })
    },
  })
}

export function useDeleteRapat() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => rapatService.delete(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: ['rapat'] })
      queryClient.removeQueries({ queryKey: ['rapat', id] })
    },
  })
}

export function useAgenda(rapatId: string) {
  return useQuery({
    queryKey: ['agenda', rapatId],
    queryFn: () => rapatService.getAgenda(rapatId),
    enabled: !!rapatId,
  })
}

export function useKeputusan(rapatId: string) {
  return useQuery({
    queryKey: ['keputusan', rapatId],
    queryFn: () => rapatService.getKeputusan(rapatId),
    enabled: !!rapatId,
  })
}

export function useCreateAgenda() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Parameters<typeof rapatService.createAgenda>[0]) =>
      rapatService.createAgenda(data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['agenda', variables.rapat_id] })
    },
  })
}

export function useUpdateAgenda() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof rapatService.updateAgenda>[1] }) =>
      rapatService.updateAgenda(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agenda'] })
    },
  })
}

export function useDeleteAgenda() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => rapatService.deleteAgenda(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agenda'] })
    },
  })
}

export function useCreateKeputusan() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Parameters<typeof rapatService.createKeputusan>[0]) =>
      rapatService.createKeputusan(data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['keputusan', variables.rapat_id] })
    },
  })
}

export function useUpdateKeputusan() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof rapatService.updateKeputusan>[1] }) =>
      rapatService.updateKeputusan(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['keputusan'] })
    },
  })
}

export function useDeleteKeputusan() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => rapatService.deleteKeputusan(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['keputusan'] })
    },
  })
}

export function usePesertaRapat(rapatId: string) {
  return useQuery({
    queryKey: ['peserta-rapat', rapatId],
    queryFn: () => rapatService.getPeserta(rapatId),
    enabled: !!rapatId,
  })
}
