import { useId, type InputHTMLAttributes, type ReactElement, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes, cloneElement } from 'react'
import { Check, ChevronDown } from 'lucide-react'

/** Label + control + hint. The control receives the id that links them. */
export function Field({ label, hint, error, children }: { label: ReactNode; hint?: ReactNode; error?: string; children: ReactElement<{ id?: string; 'aria-describedby'?: string; 'aria-invalid'?: boolean }> }) {
  const id = useId()
  const describedBy = error || hint ? `${id}-d` : undefined
  return (
    <div className="field">
      <label className="label" htmlFor={id}>{label}</label>
      {cloneElement(children, { id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined })}
      {(error || hint) && <span id={describedBy} className={error ? 'error' : 'hint'}>{error ?? hint}</span>}
    </div>
  )
}
export const Input = ({ className = '', ...rest }: InputHTMLAttributes<HTMLInputElement>) => <input className={`input ${className}`} {...rest} />
export const Textarea = ({ className = '', ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea className={`input ${className}`} {...rest} />

interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'onChange'> { options: { value: string; label: string }[]; onChange: (value: string) => void }
export const Select = ({ options, onChange, ...rest }: SelectProps) => (
  <span className="select">
    <select className="input" onChange={(e) => onChange(e.target.value)} {...rest}>
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
    <ChevronDown size={16} aria-hidden />
  </span>
)
export const Switch = ({ checked, onChange, label, text }: { checked: boolean; onChange: (v: boolean) => void; label: ReactNode; text?: ReactNode }) => (
  <button type="button" role="switch" aria-checked={checked} className="switch" onClick={() => onChange(!checked)}>
    <span>{label}{text && <span className="hint" style={{ display: 'block' }}>{text}</span>}</span>
    <span className="switch__track" />
  </button>
)
export const CheckItem = ({ checked, onChange, children, disabled }: { checked: boolean; onChange: () => void; children: ReactNode; disabled?: boolean }) => (
  <button type="button" role="checkbox" aria-checked={checked} className="check" onClick={onChange} disabled={disabled}>
    <span className="check__box"><Check size={15} strokeWidth={3} /></span>
    <span className="check__text grow">{children}</span>
  </button>
)
