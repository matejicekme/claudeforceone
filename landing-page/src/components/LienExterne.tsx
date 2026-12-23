import type { ComponentProps } from 'react'

export function LienExterne(props: ComponentProps<'a'>) {
  return <a {...props} target="_blank" rel="noopener noreferrer" />
}
