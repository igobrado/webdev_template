'use client'

import { EDIT_ANSWER_EVENT } from '@/lib/preview'

type Props = { answerKey: string; sentence: string; title: string }

export const AnswerButton = ({ answerKey, sentence, title }: Props) => (
  <button
    type="button"
    onClick={() =>
      dispatchEvent(new CustomEvent(EDIT_ANSWER_EVENT, { detail: { key: answerKey } }))
    }
  >
    <strong>{sentence}</strong>
    <span>{title}</span>
  </button>
)
