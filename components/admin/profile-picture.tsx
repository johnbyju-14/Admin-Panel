"use client"

import { useState, useEffect } from "react"

interface ProfilePictureProps {
  src?: string | null
  name?: string | null
  size?: number
}

export default function ProfilePicture({ src, name, size = 40 }: ProfilePictureProps) {
  const [imageError, setImageError] = useState(false)
  const [imageLoaded, setImageLoaded] = useState(false)
  const [imageSrc, setImageSrc] = useState<string | null>(null)

  const displayName = name || "?"
  const initials = displayName.charAt(0).toUpperCase()

  useEffect(() => {
    if (src) {
      // Reset error state when src changes
      setImageError(false)
      setImageLoaded(false)
      setImageSrc(src)
    }
  }, [src])

  // If no src or image failed to load, show initials
  if (!src || !imageSrc || imageError) {
    return (
      <div
        className="rounded-full bg-muted flex items-center justify-center text-muted-foreground font-medium flex-shrink-0"
        style={{ width: size, height: size }}
      >
        {initials}
      </div>
    )
  }

  // Use regular img tag with crossOrigin and referrerPolicy to handle CORS
  return (
    <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
      {!imageLoaded && (
        <div
          className="absolute inset-0 rounded-full bg-muted flex items-center justify-center text-muted-foreground font-medium z-10"
          style={{ width: size, height: size }}
        >
          {initials}
        </div>
      )}
      <img
        src={imageSrc}
        alt={displayName}
        onError={() => {
          setImageError(true)
          setImageLoaded(false)
        }}
        onLoad={() => {
          setImageLoaded(true)
        }}
        crossOrigin="anonymous"
        referrerPolicy="no-referrer"
        className={`rounded-full object-cover ${imageLoaded ? "opacity-100 z-20" : "opacity-0"} transition-opacity`}
        style={{ width: size, height: size }}
      />
    </div>
  )
}

