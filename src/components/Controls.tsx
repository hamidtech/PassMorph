import { useState, type ReactNode } from 'react'
import { Icon } from './Icon'

export function Toggle({ checked, onChange, children }: {
  checked: boolean; onChange: (checked: boolean) => void; children: ReactNode
}) {
  return <label className="option-row">
    <span>{children}</span>
    <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
    <i aria-hidden="true" />
  </label>
}

export function NumberField({ label, value, min, max, onChange }: {
  label: string; value: number; min: number; max: number; onChange: (value: number) => void
}) {
  return <label className="field">{label}
    <input type="number" required min={min} max={max} value={Number.isNaN(value) ? '' : value}
      onChange={(event) => onChange(event.target.valueAsNumber)} />
  </label>
}

export function SecretField({ label, value, onChange, maxLength, hint, visible = false }: {
  label: string; value: string; onChange: (value: string) => void; maxLength: number; hint?: string; visible?: boolean
}) {
  return <label className="field">{label}
    <input type={visible ? 'text' : 'password'} value={value} maxLength={maxLength}
      autoComplete="off" spellCheck={false} autoCapitalize="none" dir="auto"
      onChange={(event) => onChange(event.target.value)} />
    {hint && <small>{hint}</small>}
  </label>
}

export function SecretResult({ value, label, visible, scrollable = false, actions }: {
  value: string; label: string; visible: boolean; scrollable?: boolean; actions?: ReactNode
}) {
  const [feedback, setFeedback] = useState('')
  return <div className="secret-result">
    <div className="secret-actions">
      <span className="password-value" dir="auto" tabIndex={scrollable ? 0 : undefined}
        aria-label={visible ? label : label + ' hidden'}>
        {visible ? value : '••••••••••••'}
      </span>
      <button className="icon-button copy-button" type="button" title={`Copy ${label.toLowerCase()}`}
        aria-label={`Copy ${label.toLowerCase()}`} onClick={async () => {
          try {
            await navigator.clipboard.writeText(value)
            setFeedback('Copied to clipboard.')
          } catch {
            setFeedback('Clipboard unavailable. Show the result and copy it manually.')
          }
        }}><Icon name="copy" /></button>
      {actions}
    </div>
    {feedback && <small role="status">{feedback}</small>}
  </div>
}
