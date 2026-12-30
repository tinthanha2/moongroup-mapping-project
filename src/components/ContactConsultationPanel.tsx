import { useState, type FormEvent } from 'react'
import { CheckCircle2, RotateCcw, Send } from 'lucide-react'

type ProjectScope = 'room_a' | 'room_b' | 'both'

const SCOPE_OPTIONS: { id: ProjectScope; label: string }[] = [
  { id: 'room_a', label: 'Panorama 180° & Sa bàn' },
  { id: 'room_b', label: 'Immersive 360°' },
  { id: 'both', label: 'Trọn bộ 2 giải pháp' },
]

interface SubmittedInquiry {
  fullName: string
  contact: string
  scopeLabel: string
  note: string
}

export function ContactConsultationPanel() {
  const [fullName, setFullName] = useState('')
  const [contact, setContact] = useState('')
  const [scope, setScope] = useState<ProjectScope>('both')
  const [note, setNote] = useState('')
  const [errors, setErrors] = useState<{ fullName?: string; contact?: string }>({})
  const [submitted, setSubmitted] = useState<SubmittedInquiry | null>(null)

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const trimmedName = fullName.trim()
    const trimmedContact = contact.trim()
    const nextErrors: { fullName?: string; contact?: string } = {}

    if (trimmedName.length < 2) {
      nextErrors.fullName = 'Vui lòng nhập họ và tên của bạn.'
    }
    if (trimmedContact.length < 6) {
      nextErrors.contact = 'Vui lòng nhập số điện thoại hoặc email liên hệ.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    const scopeLabel =
      SCOPE_OPTIONS.find((item) => item.id === scope)?.label ?? 'Trọn bộ 2 phòng'

    setErrors({})
    setSubmitted({
      fullName: trimmedName,
      contact: trimmedContact,
      scopeLabel,
      note: note.trim(),
    })
  }

  const handleReset = () => {
    setSubmitted(null)
    setFullName('')
    setContact('')
    setNote('')
    setScope('both')
    setErrors({})
  }

  return (
    <section
      aria-label="Biểu mẫu đăng ký tư vấn kỹ thuật phòng chiếu"
      onWheel={(e) => e.stopPropagation()}
      className="pointer-events-auto studio-panel w-full max-w-[404px] max-h-[calc(100dvh-10.5rem)] overflow-y-auto rounded-2xl p-6"
    >
      {submitted ? (
        <div role="status" aria-live="polite" className="space-y-4">
          <div className="flex items-start gap-3">
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-accent-sensor"
              aria-hidden="true"
            />
            <div>
              <h2 className="font-display text-lg font-semibold leading-snug text-ink-primary">
                Đã ghi nhận yêu cầu tư vấn
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                Đội ngũ kỹ thuật MoonGroup — Mapping Project đã lưu thông tin dự án của bạn và sẽ gửi sơ đồ bố trí cùng cấu hình thiết bị phù hợp qua kênh bạn đăng ký.
              </p>
            </div>
          </div>

          <dl className="divide-y divide-border-subtle border-y border-border-subtle text-xs">
            <div className="flex items-baseline justify-between gap-4 py-2.5">
              <dt className="text-ink-muted">Người liên hệ</dt>
              <dd className="text-right font-medium text-ink-primary">{submitted.fullName}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-2.5">
              <dt className="text-ink-muted">Điện thoại / Email</dt>
              <dd className="text-right font-mono-tech text-accent-optical">{submitted.contact}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-2.5">
              <dt className="text-ink-muted">Hạng mục</dt>
              <dd className="text-right font-medium text-accent-primary">{submitted.scopeLabel}</dd>
            </div>
            {submitted.note && (
              <div className="space-y-1 py-2.5">
                <dt className="text-ink-muted">Yêu cầu mặt bằng</dt>
                <dd className="leading-relaxed text-ink-secondary">{submitted.note}</dd>
              </div>
            )}
          </dl>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-surface-subtle px-4 py-2 text-xs font-medium text-ink-primary transition-colors hover:bg-surface-hover cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Gửi thêm yêu cầu mới</span>
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <h2 className="font-display text-lg font-semibold leading-snug text-ink-primary">
              Đăng ký tư vấn kỹ thuật
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
              Bạn hãy để lại thông tin dự án để đội ngũ kỹ thuật lập sơ đồ bố trí máy chiếu và dự toán cấu hình phù hợp với mặt bằng.
            </p>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="contact-full-name" className="block text-xs font-medium text-ink-primary">
              Họ và tên <span className="text-accent-primary">*</span>
            </label>
            <input
              id="contact-full-name"
              name="fullName"
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value)
                if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }))
              }}
              aria-invalid={Boolean(errors.fullName)}
              aria-describedby={errors.fullName ? 'contact-full-name-error' : undefined}
              placeholder="Ví dụ: Nguyễn Minh Anh"
              className="min-h-10 w-full rounded-lg border border-border-subtle bg-canvas/90 px-3 py-2 text-sm text-ink-primary placeholder:text-ink-muted transition-colors focus:border-accent-primary focus:outline-none"
            />
            {errors.fullName && (
              <p id="contact-full-name-error" className="text-xs text-accent-danger">
                {errors.fullName}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="contact-channel" className="block text-xs font-medium text-ink-primary">
              Số điện thoại hoặc Email <span className="text-accent-primary">*</span>
            </label>
            <input
              id="contact-channel"
              name="contact"
              type="text"
              autoComplete="email"
              value={contact}
              onChange={(e) => {
                setContact(e.target.value)
                if (errors.contact) setErrors((prev) => ({ ...prev, contact: undefined }))
              }}
              aria-invalid={Boolean(errors.contact)}
              aria-describedby={errors.contact ? 'contact-channel-error' : undefined}
              placeholder="Nhập số điện thoại hoặc email làm việc"
              className="min-h-10 w-full rounded-lg border border-border-subtle bg-canvas/90 px-3 py-2 text-sm text-ink-primary placeholder:text-ink-muted transition-colors focus:border-accent-primary focus:outline-none"
            />
            {errors.contact && (
              <p id="contact-channel-error" className="text-xs text-accent-danger">
                {errors.contact}
              </p>
            )}
          </div>

          <fieldset className="space-y-1.5">
            <legend className="text-xs font-medium text-ink-primary">Hạng mục quan tâm</legend>
            <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-canvas/85 p-1 ring-1 ring-inset ring-border-subtle">
              {SCOPE_OPTIONS.map((opt) => {
                const active = scope === opt.id
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setScope(opt.id)}
                    className={`min-h-9 rounded-lg px-2 py-1.5 text-center text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-ink-primary text-ink-inverse font-semibold'
                        : 'text-ink-secondary hover:bg-surface-hover hover:text-ink-primary'
                    }`}
                  >
                    {opt.label}
                  </button>
                )
              })}
            </div>
          </fieldset>

          <div className="space-y-1.5">
            <label htmlFor="contact-note" className="block text-xs font-medium text-ink-primary">
              Mô tả mặt bằng hoặc yêu cầu
            </label>
            <textarea
              id="contact-note"
              name="note"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Diện tích phòng dự kiến, kích thước sa bàn hoặc thời gian triển khai..."
              className="w-full resize-none rounded-lg border border-border-subtle bg-canvas/90 px-3 py-2 text-sm text-ink-primary placeholder:text-ink-muted transition-colors focus:border-accent-primary focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-accent-primary px-4 py-2.5 text-xs font-semibold text-ink-inverse transition-opacity hover:opacity-90 cursor-pointer"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Gửi yêu cầu tư vấn</span>
          </button>

          <p className="text-xs leading-relaxed text-ink-muted">
            Hệ thống tiếp nhận yêu cầu trực tiếp và chuyển tới bộ phận thiết kế kỹ thuật phòng chiếu.
          </p>
        </form>
      )}
    </section>
  )
}
