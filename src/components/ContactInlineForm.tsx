'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { Check } from 'lucide-react';
import { GOALS, trackGoal } from '@/src/analytics';

/** true — всё дошло, false — заявка дошла, а файл нет. */
async function sendToTelegram(
  name: string,
  contact: string,
  description?: string,
  file?: File | null,
): Promise<boolean> {
  const body = new FormData();
  body.append('name', name);
  body.append('contact', contact);
  if (description) body.append('description', description);
  if (file) body.append('files', file, file.name);

  const response = await fetch('/api/contact', { method: 'POST', body });
  if (!response.ok) throw new Error('API error');
  const { failedFiles } = (await response.json()) as { failedFiles?: string[] };
  return !failedFiles?.length;
}

const BASE = {
  form: 'flex h-full flex-col gap-3.5',
  field: 'w-full rounded-[12px] px-5 py-4 text-[16px] leading-6 tracking-[-0.02em] text-white placeholder:text-white/40 transition-colors focus:outline-none',
  textarea: 'min-h-[110px] flex-1 resize-none',
  button:
    'shrink-0 cursor-pointer rounded-[40px] px-8 py-3.5 text-[14px] leading-6 font-semibold tracking-[-0.02em] transition-all disabled:pointer-events-none disabled:opacity-50',
};

// lime — форма внутри лаймовой карточки на главной: тёмные поля и кнопка.
const TONES = {
  dark: {
    field: 'border border-white/40 bg-transparent focus:border-lime-fg',
    button: 'bg-lime text-onlime hover:bg-lime/90 hover:shadow-[0_4px_24px_rgba(210,249,73,0.3)]',
    success: 'text-lime-fg',
    error: 'text-red-400',
    consent: 'text-white/60 group-hover:text-white/80',
    box: 'border-lime bg-lime',
    boxOff: 'border-white/40 bg-white/[0.04] group-hover:border-white/70',
    check: 'text-ink',
  },
  lime: {
    field: 'border border-transparent bg-ink focus:border-white/40',
    button: 'bg-ink text-lime-fg hover:bg-ink/85',
    success: 'text-ink',
    error: 'text-red-700',
    consent: 'text-ink/70 group-hover:text-ink',
    box: 'border-ink bg-ink',
    boxOff: 'border-ink/40 group-hover:border-ink',
    check: 'text-lime-fg',
  },
};

interface ContactInlineFormProps {
  description?: string;
  file?: File | null;
  /** Откуда отправлена заявка: форма живёт и на главной, и в калькуляторе. */
  place?: 'home' | 'calculator';
  tone?: keyof typeof TONES;
}

export function ContactInlineForm({ description: attachedDescription, file, place = 'home', tone = 'dark' }: ContactInlineFormProps) {
  const { t } = useTranslation();
  const c = TONES[tone];
  const STYLES = {
    ...BASE,
    field: `${BASE.field} ${c.field}`,
    button: `${BASE.button} ${c.button}`,
    success: `text-[14px] leading-6 font-medium ${c.success}`,
    error: `text-[14px] leading-6 font-medium ${c.error}`,
  };
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    taskDescription: '',
    agreed: false,
  });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'fileFailed' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.agreed) return;

    setStatus('loading');
    trackGoal(GOALS.contactFormSubmit, {
      place,
      withBrief: Boolean(formData.taskDescription || attachedDescription),
      withFile: Boolean(file),
    });

    const combinedDescription = [attachedDescription, formData.taskDescription].filter(Boolean).join('\n\n');

    try {
      const delivered = await sendToTelegram(formData.name || t('contact.name'), formData.phone, combinedDescription, file);
      setStatus(delivered ? 'success' : 'fileFailed');
      setFormData({ name: '', phone: '', taskDescription: '', agreed: false });
      trackGoal(GOALS.contactFormSuccess, { place });
    } catch {
      setStatus('error');
      trackGoal(GOALS.contactFormError, { place });
    }
  };

  return (
    <form onSubmit={handleSubmit} className={STYLES.form}>
      {/* 1-я строка: [Имя] [Номер телефона*] */}
      <div className="grid gap-3 sm:grid-cols-2">
        <input
          type="text"
          placeholder={t('contact.name')}
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className={STYLES.field}
          autoComplete="name"
        />
        <input
          type="tel"
          placeholder={t('contact.phone')}
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          className={STYLES.field}
          required
          autoComplete="tel"
        />
      </div>

      {/* 2-я строка под этим: [Описание задачи] */}
      <textarea
        placeholder={t('contact.taskDescription')}
        value={formData.taskDescription}
        onChange={(e) => setFormData({ ...formData, taskDescription: e.target.value })}
        className={`${STYLES.field} ${STYLES.textarea}`}
        rows={4}
      />

      {status === 'success' && (
        <p role="status" className={STYLES.success}>
          {t('contact.sent')}
        </p>
      )}
      {status === 'fileFailed' && (
        <p role="alert" className={STYLES.error}>
          {t('contact.fileFailed')}
        </p>
      )}
      {status === 'error' && (
        <p role="alert" className={STYLES.error}>
          {t('contact.sendError')}
        </p>
      )}

      {/* 3-я строка под этим: [  ] Я согласен с ......      Отправить */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pt-1">
        <label className="group flex cursor-pointer items-center gap-3 select-none">
          <span
            className={`relative flex size-5 shrink-0 items-center justify-center rounded-[6px] border transition-all ${
              formData.agreed ? c.box : c.boxOff
            }`}
          >
            <input
              type="checkbox"
              checked={formData.agreed}
              onChange={(e) => setFormData({ ...formData, agreed: e.target.checked })}
              className="sr-only"
              required
            />
            {formData.agreed && <Check className={`size-3.5 stroke-[3] ${c.check}`} />}
          </span>
          <span className={`text-[13px] leading-5 transition-colors ${c.consent}`}>
            {t('contact.consent')}{' '}
            <Link href="/privacy" target="_blank" className="underline underline-offset-2">
              {t('contact.consentPolicy')}
            </Link>
          </span>
        </label>

        <button
          type="submit"
          disabled={status === 'loading'}
          className={STYLES.button}
        >
          {status === 'loading' ? t('contact.sending') : t('contact.send')}
        </button>
      </div>
    </form>
  );
}
