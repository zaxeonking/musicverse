import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Copy, ExternalLink, Headphones, RefreshCw, Users, Radio } from 'lucide-react'

const API = (import.meta.env.VITE_TOGETHER_API_URL || 'https://musicverse-together.zaxeon5.workers.dev').replace(/\/$/, '')
type Room = { code: string; title: string; description?: string; host: string; listeners: number; cover?: string }

function useRooms() {
  const [rooms, setRooms] = useState<Room[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const load = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const response = await fetch(`${API}/v1/together/rooms`, { headers: { Accept: 'application/json' } })
      if (!response.ok) throw new Error(`Worker merespons HTTP ${response.status}`)
      const data = await response.json() as { rooms?: Room[] }
      setRooms(Array.isArray(data.rooms) ? data.rooms : [])
    } catch (e) { setError(e instanceof Error ? e.message : 'Tidak dapat memuat room.'); }
    finally { setLoading(false) }
  }, [])
  useEffect(() => { void load(); const timer = window.setInterval(() => void load(), 20000); return () => window.clearInterval(timer) }, [load])
  return { rooms, loading, error, reload: load }
}

function RoomCard({ room }: { room: Room }) {
  return <Link to={`/together/${room.code}`} className="group overflow-hidden rounded-2xl border border-white/10 bg-white/[.035] transition hover:-translate-y-1 hover:border-emerald-400/40">
    <div className="aspect-[16/9] bg-white/5">{room.cover ? <img src={room.cover} alt={`Cover ${room.title}`} className="h-full w-full object-cover" loading="lazy" /> : <div className="flex h-full items-center justify-center bg-gradient-to-br from-emerald-900/60 to-zinc-900"><Headphones className="h-12 w-12 text-emerald-300/70" /></div>}</div>
    <div className="p-4"><div className="flex items-start justify-between gap-3"><h2 className="font-display text-lg font-semibold text-site-ink group-hover:text-emerald-300">{room.title || 'Dengar bersama'}</h2><span className="shrink-0 rounded-full bg-emerald-400/10 px-2.5 py-1 text-xs text-emerald-300">LIVE</span></div>
      {room.description && <p className="mt-2 line-clamp-2 text-sm text-site-slate">{room.description}</p>}
      <div className="mt-4 flex items-center justify-between text-xs text-site-slate"><span>Host: {room.host || 'Host'}</span><span className="inline-flex items-center gap-1"><Users size={14}/>{room.listeners}</span></div>
    </div>
  </Link>
}

export function TogetherPage() {
  const { rooms, loading, error, reload } = useRooms()
  return <section className="mx-auto min-h-[65vh] max-w-6xl px-5 py-12 md:px-8 md:py-16">
    <Link to="/" className="inline-flex items-center gap-2 text-sm text-site-slate hover:text-site-ink"><ArrowLeft size={16}/> Beranda</Link>
    <div className="mt-8 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.22em] text-emerald-400">Listen Together</p><h1 className="mt-2 font-display text-4xl font-semibold">Public Rooms</h1><p className="mt-3 max-w-xl text-site-slate">Temukan room publik dan dengarkan musik bersama komunitas MusicVerse.</p></div><button onClick={() => void reload()} className="inline-flex h-11 items-center gap-2 rounded-full border border-white/15 px-4 text-sm hover:bg-white/5"><RefreshCw size={15}/> Muat ulang</button></div>
    {error && <div role="alert" className="mt-8 rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm text-red-200">Tidak dapat memuat daftar room: {error}. Pastikan Worker mengizinkan akses dari domain web (CORS).</div>}
    {loading ? <p className="py-16 text-center text-site-slate">Memuat room…</p> : rooms.length ? <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{rooms.map(room => <RoomCard key={room.code} room={room}/>)}</div> : !error && <div className="mt-10 rounded-3xl border border-white/10 bg-white/[.025] px-6 py-16 text-center"><Radio className="mx-auto h-9 w-9 text-site-slate"/><h2 className="mt-4 font-display text-xl font-semibold">Belum ada room publik</h2><p className="mt-2 text-sm text-site-slate">Saat seseorang membuat room publik di aplikasi, room akan muncul di sini.</p></div>}
    <p className="mt-8 text-xs text-site-slate">Room privat tidak ditampilkan di direktori ini. Daftar diperbarui otomatis setiap 20 detik.</p>
  </section>
}

export function TogetherRoomPage() {
  const { code = '' } = useParams()
  const { rooms, loading, error } = useRooms()
  const room = rooms.find(item => item.code.toLowerCase() === code.toLowerCase())
  const invite = `${window.location.origin}/t/${encodeURIComponent(code.toLowerCase())}`
  const copy = async () => { try { await navigator.clipboard.writeText(invite) } catch { window.prompt('Salin tautan undangan:', invite) } }
  return <section className="mx-auto min-h-[65vh] max-w-3xl px-5 py-12 md:px-8 md:py-16"><Link to="/together" className="inline-flex items-center gap-2 text-sm text-site-slate hover:text-site-ink"><ArrowLeft size={16}/> Semua room</Link>
    {loading ? <p className="py-20 text-center text-site-slate">Memuat detail room…</p> : room ? <div className="mt-8 overflow-hidden rounded-3xl border border-white/10 bg-white/[.035]">{room.cover ? <img src={room.cover} alt={`Cover ${room.title}`} className="aspect-[16/9] w-full object-cover"/> : <div className="flex aspect-[16/9] items-center justify-center bg-gradient-to-br from-emerald-900/60 to-zinc-900"><Headphones className="h-16 w-16 text-emerald-200/70"/></div>}<div className="p-6 md:p-8"><span className="text-xs font-bold uppercase tracking-widest text-emerald-400">Public room · LIVE</span><h1 className="mt-3 font-display text-3xl font-semibold">{room.title}</h1>{room.description && <p className="mt-3 leading-relaxed text-site-slate">{room.description}</p>}<div className="mt-5 flex flex-wrap gap-4 text-sm text-site-slate"><span>Host: {room.host}</span><span className="inline-flex items-center gap-1"><Users size={15}/>{room.listeners} pendengar</span></div><div className="mt-7 flex flex-wrap gap-3"><a href={`musicverse://t/${room.code}`} className="inline-flex h-12 items-center gap-2 rounded-full bg-emerald-400 px-5 font-semibold text-black">Buka di MusicVerse <ExternalLink size={16}/></a><button onClick={() => void copy()} className="inline-flex h-12 items-center gap-2 rounded-full border border-white/15 px-5"><Copy size={16}/> Salin undangan</button></div><p className="mt-4 text-xs text-site-slate">Web menampilkan informasi room. Pemutaran dan kontrol musik dilakukan di aplikasi MusicVerse.</p></div></div> : <div className="mt-10 rounded-3xl border border-white/10 p-8 text-center"><h1 className="font-display text-2xl font-semibold">Room tidak ditemukan atau sudah berakhir</h1><p className="mt-2 text-sm text-site-slate">Room hanya muncul selama masih aktif dan terdaftar sebagai room publik.</p>{error && <p className="mt-3 text-xs text-red-300">{error}</p>}<Link to="/together" className="mt-6 inline-flex rounded-full bg-emerald-400 px-5 py-3 font-semibold text-black">Lihat public rooms</Link></div>}
  </section>
}
