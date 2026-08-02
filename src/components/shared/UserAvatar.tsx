import { useState } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { getInitials } from '@/lib/utils'
import { cn } from '@/lib/utils'

interface UserAvatarProps {
  name: string
  avatarUrl?: string | null
  className?: string
  size?: 'sm' | 'md' | 'lg'
}

const sizeMap = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-20 w-20 text-2xl',
}

export function UserAvatar({ name, avatarUrl, className, size = 'md' }: UserAvatarProps) {
  const [imgError, setImgError] = useState(false)
  const hasValidImage = !!avatarUrl && !imgError

  return (
    <Avatar className={cn(sizeMap[size], className)}>
      {hasValidImage && (
        <AvatarImage
          src={avatarUrl!}
          alt={name}
          onError={() => setImgError(true)}
          className="object-cover"
        />
      )}
      <AvatarFallback className={cn(
        'font-semibold bg-gradient-to-br from-primary/20 to-primary/10 text-primary',
        size === 'lg' && 'text-lg'
      )}>
        {getInitials(name)}
      </AvatarFallback>
    </Avatar>
  )
}
