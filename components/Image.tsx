import { forwardRef } from 'react'
import type { ImgHTMLAttributes } from 'react'

export interface ImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src: string
  alt: string
  width?: number
  height?: number
}

export const Image = forwardRef<HTMLImageElement, ImageProps>(function Image(
  { src, alt, width, height, ...rest },
  ref
) {
  return <img ref={ref} src={src} alt={alt} width={width} height={height} {...rest} />
})

export default Image
