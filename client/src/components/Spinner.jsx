export default function Spinner({ size = 'md', text = '' }) {
  const s = size === 'sm' ? 'w-5 h-5' : size === 'lg' ? 'w-12 h-12' : 'w-8 h-8'
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-8">
      <div className={`${s} border-4 border-slate-200 dark:border-slate-700 border-t-primary-600 rounded-full animate-spin`} />
      {text && <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{text}</p>}
    </div>
  )
}
