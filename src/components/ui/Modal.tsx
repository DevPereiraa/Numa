import { useEffect, useId, useRef, type FormEvent, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { useI18n } from '@/hooks/useI18n'
import { Button, IconButton } from './Button'

interface Props { title: string; onClose: () => void; children: ReactNode; footer?: ReactNode; wide?: boolean; onSubmit?: () => void }

/** Native dialog: focus stays inside, Escape closes, focus returns to the trigger. */
export function Modal({ title, onClose, children, footer, wide, onSubmit }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  const { t } = useI18n()
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (!dialog.open) dialog.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
      dialog.close()
    }
  }, [])
  const submit = (e: FormEvent) => {
    e.preventDefault()
    e.stopPropagation()
    onSubmit?.()
  }
  const inner = (
    <>
      <header className="modal__head">
        <h2 id={id}>{title}</h2>
        <IconButton label={t.common.close} look="plain" small tip="none" onClick={onClose}><X size={18} /></IconButton>
      </header>
      <div className="modal__body">{children}</div>
      {footer && <footer className="modal__foot">{footer}</footer>}
    </>
  )
  return (
    <dialog
      ref={ref}
      className={`modal ${wide ? 'modal--wide' : ''}`}
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onMouseDown={(e) => e.target === ref.current && onClose()}
    >
      {onSubmit ? <form onSubmit={submit} style={{ display: 'contents' }} noValidate>{inner}</form> : inner}
    </dialog>
  )
}

/** Cancel + Save footer used by every editor */
export function SaveFooter({ onClose, label, extra }: { onClose: () => void; label?: string; extra?: ReactNode }) {
  const { t } = useI18n()
  return (
    <>
      {extra}
      <Button variant="ghost" onClick={onClose}>{t.common.cancel}</Button>
      <Button variant="primary" type="submit">{label ?? t.common.save}</Button>
    </>
  )
}

export function ConfirmModal({ title, text, action, onConfirm, onClose }: { title: string; text?: string; action: string; onConfirm: () => void; onClose: () => void }) {
  const { t } = useI18n()
  return (
    <Modal title={title} onClose={onClose} footer={<><Button variant="ghost" onClick={onClose}>{t.common.cancel}</Button><Button variant="danger" onClick={() => { onConfirm(); onClose() }}>{action}</Button></>}>
      <p className="muted">{text ?? t.common.confirmDelete}</p>
    </Modal>
  )
}
