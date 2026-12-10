import { useEffect, useRef, type ComponentProps } from "react"

interface ImagePreviewProps extends Omit<ComponentProps<"img">, "ref" | "src"> {
  file: Blob
}

export function ImagePreview({ file, alt = "", ...props }: ImagePreviewProps) {
  const imageRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const image = imageRef.current
    if (!image) return

    const previewUrl = URL.createObjectURL(file)
    image.src = previewUrl

    return () => {
      image.removeAttribute("src")
      URL.revokeObjectURL(previewUrl)
    }
  }, [file])

  return <img ref={imageRef} alt={alt} {...props} />
}
