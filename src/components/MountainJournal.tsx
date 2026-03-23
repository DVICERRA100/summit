import { useEffect, useMemo, useRef, useState } from 'react'
import { Mountain } from '../data/mountains'
import { MountainJournalEntry } from '../utils/profileStorage'
import { BookOpen, ChevronDown, ImagePlus, Save, X } from 'lucide-react'

export interface JournalEntryDraft {
  climbedOn: string
  routeName: string
  notes: string
  photoUrl: string
  difficultyRating: number
}

interface MountainJournalProps {
  mountain: Mountain
  entries: MountainJournalEntry[]
  onSave: (draft: JournalEntryDraft) => void
}

function getDefaultClimbedOn(): string {
  return new Date().toISOString().slice(0, 10)
}

export function MountainJournal({ mountain, entries, onSave }: MountainJournalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [climbedOn, setClimbedOn] = useState(getDefaultClimbedOn)
  const [routeName, setRouteName] = useState('')
  const [notes, setNotes] = useState('')
  const [photoUrl, setPhotoUrl] = useState('')
  const [difficultyRating, setDifficultyRating] = useState(3)
  const [isExpanded, setIsExpanded] = useState(false)
  const [photoError, setPhotoError] = useState('')

  const recentEntries = useMemo(() => entries.slice(0, 2), [entries])
  const latestEntry = recentEntries[0] ?? null

  useEffect(() => {
    setIsExpanded(false)
  }, [mountain.id])

  function handlePhotoFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setPhotoError('Please choose an image file.')
      return
    }

    if (file.size > 2_500_000) {
      setPhotoError('Choose an image under 2.5 MB so it saves reliably.')
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoUrl(reader.result)
        setPhotoError('')
      }
    }
    reader.onerror = () => {
      setPhotoError('That image could not be loaded.')
    }
    reader.readAsDataURL(file)
    event.target.value = ''
  }

  function handleSave() {
    onSave({
      climbedOn,
      routeName: routeName.trim(),
      notes: notes.trim(),
      photoUrl: photoUrl.trim(),
      difficultyRating,
    })

    setNotes('')
    setRouteName('')
    setPhotoUrl('')
    setPhotoError('')
    setDifficultyRating(3)
    setIsExpanded(true)
  }

  return (
    <div className="mt-4 pt-4 border-t border-slate-700/60">
      <div className="rounded-[1.4rem] border border-white/6 bg-slate-900/30 overflow-hidden">
        <button
          type="button"
          onClick={() => setIsExpanded(expanded => !expanded)}
          className="w-full px-4 py-3 text-left transition-colors hover:bg-slate-800/30"
          aria-expanded={isExpanded}
          aria-label={isExpanded ? 'Collapse summit journal' : 'Expand summit journal'}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <BookOpen size={16} className="text-emerald-300 shrink-0" />
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-emerald-300">Summit Journal</p>
                <span className="rounded-full border border-emerald-400/20 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-black text-emerald-200">
                  {entries.length}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                {latestEntry
                  ? `${latestEntry.climbedOn} · ${latestEntry.routeName || 'Route notes'} · Difficulty ${latestEntry.difficultyRating}/5${latestEntry.photoUrl ? ' · Photo saved' : ''}`
                  : `Capture the route, conditions, and how ${mountain.name} felt on the day.`}
              </p>
              {!isExpanded && latestEntry?.notes && (
                <p className="text-[12px] text-slate-300 mt-2 line-clamp-2">
                  {latestEntry.notes}
                </p>
              )}
            </div>
            <ChevronDown
              size={16}
              className={`mt-0.5 shrink-0 text-slate-400 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
            />
          </div>
        </button>

        {isExpanded && (
          <div className="px-4 pb-4 pt-1 border-t border-white/6">
            <div className="mt-3 grid grid-cols-2 gap-2">
              <label className="rounded-2xl border border-white/6 bg-slate-900/40 p-3">
                <span className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-500">Climbed On</span>
                <input
                  type="date"
                  value={climbedOn}
                  onChange={(event) => setClimbedOn(event.target.value)}
                  className="mt-2 w-full bg-transparent text-sm text-white outline-none"
                />
              </label>

              <label className="rounded-2xl border border-white/6 bg-slate-900/40 p-3">
                <span className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-500">Difficulty</span>
                <select
                  value={difficultyRating}
                  onChange={(event) => setDifficultyRating(Number(event.target.value))}
                  className="mt-2 w-full bg-transparent text-sm text-white outline-none"
                >
                  {[1, 2, 3, 4, 5].map(value => (
                    <option key={value} value={value} className="bg-slate-900">
                      {value}/5
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="mt-2 block rounded-2xl border border-white/6 bg-slate-900/40 p-3">
              <span className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-500">Route Used</span>
              <input
                type="text"
                value={routeName}
                onChange={(event) => setRouteName(event.target.value)}
                placeholder="Standard route, West Buttress, Disappointment Cleaver..."
                className="mt-2 w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-600"
              />
            </label>

            <div className="mt-2 rounded-2xl border border-white/6 bg-slate-900/40 p-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-500">Photo Memory</span>
                {photoUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoUrl('')
                      setPhotoError('')
                    }}
                    className="rounded-full border border-white/8 bg-slate-900/70 p-1.5 text-slate-400 transition-colors hover:bg-slate-800/80 hover:text-white"
                    aria-label="Remove photo"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-2xl border border-cyan-400/20 bg-cyan-500/12 px-3 py-2 text-[11px] font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/18"
                >
                  <ImagePlus size={14} />
                  Upload image
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoFileChange}
                  className="hidden"
                />
              </div>

              <input
                type="url"
                value={photoUrl.startsWith('data:') ? '' : photoUrl}
                onChange={(event) => {
                  setPhotoUrl(event.target.value)
                  setPhotoError('')
                }}
                placeholder="Or paste an image URL"
                className="mt-3 w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-600"
              />

              {photoUrl && (
                <div className="mt-3 overflow-hidden rounded-2xl border border-white/6 bg-slate-950/45">
                  <img src={photoUrl} alt={`${mountain.name} draft memory`} className="h-40 w-full object-cover" />
                </div>
              )}

              {photoError ? (
                <p className="mt-2 text-[10px] text-rose-300">{photoError}</p>
              ) : (
                <p className="mt-2 text-[10px] text-slate-500">Optional. Upload from your device or paste an image URL.</p>
              )}
            </div>

            <label className="mt-2 block rounded-2xl border border-white/6 bg-slate-900/40 p-3">
              <span className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-500">Notes</span>
              <textarea
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                rows={3}
                placeholder="Weather, pace, partners, crux moments, what to remember next time..."
                className="mt-2 w-full resize-none bg-transparent text-sm text-white outline-none placeholder:text-slate-600"
              />
            </label>

            <button
              onClick={handleSave}
              className="mt-3 w-full rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-3 py-2.5 transition-colors flex items-center justify-center gap-2"
            >
              <Save size={14} />
              Save Journal Entry
            </button>

            <div className="mt-3 flex flex-col gap-2">
              {recentEntries.length > 0 ? recentEntries.map(entry => (
                <div key={entry.id} className="rounded-2xl border border-white/6 bg-slate-900/35 p-3">
                  {entry.photoUrl && (
                    <div className="mb-3 overflow-hidden rounded-2xl border border-white/6 bg-slate-950/45">
                      <img src={entry.photoUrl} alt={`${mountain.name} memory`} className="h-40 w-full object-cover" />
                    </div>
                  )}
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-white">{entry.routeName || 'Route notes'}</p>
                      <p className="text-[11px] text-slate-500 mt-1">{entry.climbedOn} / Difficulty {entry.difficultyRating}/5</p>
                    </div>
                  </div>
                  {entry.notes && <p className="text-[12px] text-slate-300 mt-2 leading-relaxed">{entry.notes}</p>}
                </div>
              )) : (
                <div className="rounded-2xl border border-dashed border-white/8 bg-slate-900/30 px-4 py-5 text-center text-[12px] text-slate-500">
                  No journal entries yet. Save the story of your climb here.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
