import { useRef, type KeyboardEvent, type ReactNode } from 'react'

export interface TabItem {
  id: string
  label: ReactNode
  /** Plain-text name, used for the accessible label when `label` is decorative. */
  name?: string
}

/**
 * A tab strip with the standard keyboard model: Left/Right (and Up/Down) move
 * between tabs, Home and End jump to the first and last, and only the selected
 * tab is in the Tab order. The panel is rendered by the caller with
 * `id={`${prefix}-panel`}` and `aria-labelledby={`${prefix}-tab-${value}`}`.
 */
export default function Tabs({
  prefix,
  label,
  items,
  value,
  onChange,
  className = '',
  tabClassName,
}: {
  prefix: string
  label: string
  items: TabItem[]
  value: string
  onChange: (id: string) => void
  className?: string
  tabClassName: (selected: boolean) => string
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const index = items.findIndex((item) => item.id === value)
    let next = index
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % items.length
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + items.length) % items.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = items.length - 1
    else return
    event.preventDefault()
    onChange(items[next].id)
    refs.current[next]?.focus()
  }
  return (
    <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className={className}>
      {items.map((item, i) => {
        const selected = item.id === value
        return (
          <button
            key={item.id}
            ref={(el) => {
              refs.current[i] = el
            }}
            id={`${prefix}-tab-${item.id}`}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={`${prefix}-panel`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(item.id)}
            className={tabClassName(selected)}
          >
            {item.label}
          </button>
        )
      })}
    </div>
  )
}
