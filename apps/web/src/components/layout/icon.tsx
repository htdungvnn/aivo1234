type IconProps = {
  name: string
  className?: string
  size?: number
}

export function Icon({ name, className = '', size }: IconProps) {
  return (
    <span
      aria-hidden="true"
      className={`icon ${className}`}
      style={size ? { fontSize: `${size}px` } : undefined}
    >
      {name}
    </span>
  )
}
