import { ArrowRight, X } from 'lucide-react'

export interface NextActionPromptData {
  id: string
  eyebrow: string
  title: string
  description: string
  actionLabel: string
  actionType?: 'open_mountain' | 'resume_draft'
  mountainId?: string
}

interface NextActionPromptProps {
  prompt: NextActionPromptData
  onAction: () => void
  onClose: () => void
}

export function NextActionPrompt({ prompt, onAction, onClose }: NextActionPromptProps) {
  return (
    <div className="absolute left-4 right-4 bottom-24 sm:left-auto sm:right-6 sm:bottom-6 sm:w-80 z-[118] pointer-events-auto animate-in fade-in slide-in-from-bottom-5 duration-300">
      <div className="glass-heavy rounded-3xl border border-sky-400/15 bg-slate-950/90 p-4 shadow-2xl shadow-sky-950/30">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-sky-300">{prompt.eyebrow}</p>
            <p className="text-base font-black text-white mt-1">{prompt.title}</p>
            <p className="text-sm text-slate-400 mt-2">{prompt.description}</p>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full bg-slate-900/70 border border-white/8 text-slate-400 hover:text-white hover:bg-slate-800/90 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        <button
          onClick={onAction}
          className="mt-4 w-full rounded-2xl bg-sky-500/15 hover:bg-sky-500/20 text-sky-100 border border-sky-400/20 px-3 py-2.5 font-semibold transition-colors flex items-center justify-center gap-2"
        >
          {prompt.actionLabel}
          <ArrowRight size={14} />
        </button>
      </div>
    </div>
  )
}
