/* eslint-disable @next/next/no-img-element -- sličice iz Payloada, već smanjene */
'use client'

import { useEffect, useState } from 'react'

import { relativeUrl } from '@/components/Picture'
import { Dialog } from './Dialog'
import { loadPhotos, uploadPhoto, type Photo } from './page-drafts'

type Props = {
  current: unknown
  onPick: (id: number | null) => void
  onClose: () => void
}

const thumb = ({ sizes, url }: Photo) => relativeUrl(sizes?.thumb?.url || url || '')

export function PhotoDialog({ current, onPick, onClose }: Props) {
  const [photos, setPhotos] = useState<Photo[]>([])
  const [alt, setAlt] = useState('')
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let isOpen = true
    loadPhotos()
      .then((list) => isOpen && setPhotos(list))
      .catch((reason: Error) => isOpen && setError(reason.message))
    return () => {
      isOpen = false
    }
  }, [])

  const upload = async (file: File | undefined) => {
    if (!file) return
    setIsBusy(true)
    setError(null)
    try {
      onPick((await uploadPhoto(file, alt.trim())).id)
    } catch (reason) {
      setError((reason as Error).message)
      setIsBusy(false)
    }
  }

  return (
    <Dialog
      title="Fotografija"
      note="Na stranici se promijeni tek kad objavite."
      closeLabel="Odustani"
      onClose={onClose}
      actions={
        Boolean(current) && (
          <button type="button" className="gi-action" onClick={() => onPick(null)}>
            Ukloni sa stranice
          </button>
        )
      }
    >
      <label className="gi-field">
        <span>Što je na slici? (nije obavezno)</span>
        <input
          type="text"
          value={alt}
          placeholder="Geodet s instrumentom na gradilištu"
          onChange={({ target }) => setAlt(target.value)}
        />
        <small>Čitaju je ljudi koji sliku ne vide i Google.</small>
      </label>
      <label className="gi-action gi-action--main gi-upload">
        {isBusy ? 'Učitavam…' : 'Odaberi s uređaja'}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          disabled={isBusy}
          onChange={({ target }) => void upload(target.files?.[0])}
        />
      </label>
      {error && (
        <p role="alert" className="gi-dialog__error">
          {error}
        </p>
      )}
      {photos.length > 0 && (
        <>
          <h3>Ili jedna od postojećih</h3>
          <div className="gi-photos">
            {photos.map((photo) => (
              <button
                key={photo.id}
                type="button"
                aria-pressed={photo.id === current}
                aria-label={photo.alt || photo.filename || 'Slika'}
                onClick={() => onPick(photo.id)}
              >
                <img src={thumb(photo)} alt="" />
              </button>
            ))}
          </div>
        </>
      )}
    </Dialog>
  )
}
