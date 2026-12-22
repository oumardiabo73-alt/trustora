import { useMemo, useState, type FormEvent } from 'react'
import {
  ArrowRight, BadgeCheck, Bell, ChevronDown, CircleHelp,
  Heart, MapPin, Menu, Package, Search, ShieldCheck,
  Star, X,
} from 'lucide-react'
import { isSupabaseConfigured, supabase } from './lib/supabase'
import './App.css'

type View = 'accueil' | 'vendeurs' | 'commandes' | 'litiges' | 'admin'

const sellers = [
  { id: 1, name: 'Atelier Koura', category: 'Mode & artisanat', city: 'Ouagadougou', score: 96, reviews: 128, verified: true, initials: 'AK', color: 'bg-[#eaf1ff]' },
  { id: 2, name: 'Dawira Tech', category: 'Électronique', city: 'Bobo-Dioulasso', score: 93, reviews: 86, verified: true, initials: 'DT', color: 'bg-[#edf8f4]' },
  { id: 3, name: 'Marché & Maison', category: 'Alimentation', city: 'Ouagadougou', score: 89, reviews: 64, verified: true, initials: 'MM', color: 'bg-[#fff4e8]' },
  { id: 4, name: 'Néré Mobilier', category: 'Maison & décoration', city: 'Koudougou', score: 91, reviews: 52, verified: false, initials: 'NM', color: 'bg-[#f4edff]' },
]

const orders = [
  { id: 'TR-24819', item: 'Sac en cuir artisanal', seller: 'Atelier Koura', amount: '18 500', date: '20 déc. 2026', status: 'Livré' },
  { id: 'TR-24782', item: 'Smartphone Itel A70', seller: 'Dawira Tech', amount: '82 000', date: '18 déc. 2026', status: 'En livraison' },
  { id: 'TR-24655', item: 'Panier de fruits', seller: 'Marché & Maison', amount: '12 000', date: '15 déc. 2026', status: 'Confirmé' },
]

function TrustLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#1769ff] text-white shadow-[0_8px_20px_rgba(23,105,255,.24)]">
        <ShieldCheck size={21} strokeWidth={2.4} />
      </div>
      {!compact && <span className="text-[21px] font-[850] tracking-[-.5px] text-[#0a1a33]">TRUSTORA</span>}
    </div>
  )
}

function Header({ view, setView, openAuth }: { view: View; setView: (v: View) => void; openAuth: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const nav: [View, string][] = [['accueil', 'Accueil'], ['vendeurs', 'Vendeurs'], ['commandes', 'Mes commandes'], ['litiges', 'Réclamations'], ['admin', 'Administration']]
  return (
    <header className="sticky top-0 z-40 border-b border-[#e9edf3] bg-white/95 backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] max-w-[1180px] items-center justify-between px-5 lg:px-8">
        <button onClick={() => setView('accueil')} aria-label="Retour à l'accueil"><TrustLogo /></button>
        <nav className="hidden items-center gap-7 md:flex">
          {nav.map(([key, label]) => (
            <button key={key} onClick={() => setView(key)} className={`text-[14px] font-semibold transition ${view === key ? 'text-[#1769ff]' : 'text-[#667085] hover:text-[#0a1a33]'}`}>{label}</button>
          ))}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          <button className="grid h-10 w-10 place-items-center rounded-full text-[#667085] hover:bg-[#f4f7fb]" aria-label="Notifications"><Bell size={19} /></button>
          <button onClick={openAuth} className="h-10 rounded-lg border border-[#dfe5ed] px-4 text-[14px] font-bold text-[#0a1a33] hover:bg-[#f7f9fc]">Se connecter</button>
          <button onClick={openAuth} className="h-10 rounded-lg bg-[#1769ff] px-4 text-[14px] font-bold text-white shadow-[0_8px_18px_rgba(23,105,255,.18)] hover:bg-[#0d59df]">Créer un compte</button>
        </div>
        <button className="md:hidden" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">{menuOpen ? <X /> : <Menu />}</button>
      </div>
      {menuOpen && (
        <div className="border-t border-[#edf0f5] bg-white px-5 py-4 md:hidden">
          {nav.map(([key, label]) => <button key={key} onClick={() => { setView(key); setMenuOpen(false) }} className="block w-full py-3 text-left font-semibold text-[#344054]">{label}</button>)}
          <button onClick={openAuth} className="mt-3 h-11 w-full rounded-lg bg-[#1769ff] font-bold text-white">Se connecter</button>
        </div>
      )}
    </header>
  )
}

function Rating({ score }: { score: number }) {
  return <div className="flex items-center gap-1 text-[#f3a20c]"><Star size={14} fill="currentColor" /><span className="font-bold text-[#344054]">{(score / 20).toFixed(1)}</span></div>
}

function Home({ setView }: { setView: (v: View) => void }) {
  const [search, setSearch] = useState('')
  const results = useMemo(
    () => sellers.filter(s => `${s.name} ${s.category} ${s.city}`.toLowerCase().includes(search.toLowerCase())),
    [search]
  )
  return (
    <main>
      <section className="relative overflow-hidden bg-[#07162f]">
        <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'radial-gradient(circle at 78% 25%, #287cff 0, transparent 24%), radial-gradient(circle at 20% 90%, #0d52c7 0, transparent 28%)' }} />
        <div className="relative mx-auto grid min-h-[440px] max-w-[1180px] items-center px-5 py-14 lg:grid-cols-[1.15fr_.85fr] lg:px-8">
          <div className="max-w-[680px]">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[.07] px-3 py-1.5 text-[12px] font-bold text-[#dbe8ff]"><ShieldCheck size={15} /> Infrastructure de confiance pour le commerce</div>
            <h1 className="max-w-[620px] text-[42px] font-[850] leading-[1.08] tracking-[-2.2px] text-white md:text-[58px]">Achetez avec confiance. <span className="text-[#62a0ff]">Vendez avec preuve.</span></h1>
            <p className="mt-5 max-w-[560px] text-[17px] leading-7 text-[#bdc8dc]">Découvrez des vendeurs vérifiés, suivez vos commandes et construisez une réputation fiable au Burkina Faso.</p>
            <div className="mt-8 flex max-w-[650px] rounded-xl bg-white p-1.5 shadow-[0_18px_50px_rgba(0,0,0,.22)]">
              <div className="flex min-w-0 flex-1 items-center px-3"><Search size={20} className="mr-2 shrink-0 text-[#98a2b3]" /><input value={search} onChange={e => setSearch(e.target.value)} className="h-12 min-w-0 flex-1 outline-none placeholder:text-[#98a2b3]" placeholder="Nom, activité ou ville" /></div>
              <button onClick={() => setView('vendeurs')} className="h-12 rounded-lg bg-[#1769ff] px-5 text-[14px] font-bold text-white md:px-7">Rechercher</button>
            </div>
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-[#bdc8dc]"><span className="flex items-center gap-1.5"><BadgeCheck size={15} className="text-[#55a2ff]" /> Profils vérifiés</span><span className="flex items-center gap-1.5"><Package size={15} className="text-[#55a2ff]" /> Commandes suivies</span><span className="flex items-center gap-1.5"><Star size={15} className="text-[#55a2ff]" /> Avis vérifiés</span></div>
          </div>
          <div className="relative hidden justify-end lg:flex">
            <div className="w-[390px] rounded-[20px] border border-white/10 bg-white/[.07] p-3 backdrop-blur-md">
              <div className="rounded-[14px] bg-white p-5">
                <div className="flex items-center justify-between"><div className="flex items-center gap-3"><div className="grid h-12 w-12 place-items-center rounded-full bg-[#eaf1ff] font-bold text-[#1769ff]">AK</div><div><div className="flex items-center gap-1 font-bold text-[#101828]">Atelier Koura <BadgeCheck size={15} className="text-[#1769ff]" /></div><p className="text-[12px] text-[#667085]">Mode & artisanat · Ouagadougou</p></div></div><button className="grid h-9 w-9 place-items-center rounded-lg border border-[#e4e7ec]"><Heart size={16} /></button></div>
                <div className="mt-5 grid grid-cols-3 divide-x divide-[#edf0f5] rounded-xl bg-[#f8fafc] py-4 text-center"><div><b className="text-lg text-[#101828]">96</b><p className="text-[11px] text-[#667085]">Trust Score</p></div><div><b className="text-lg text-[#101828]">128</b><p className="text-[11px] text-[#667085]">Transactions</p></div><div><b className="text-lg text-[#101828]">4.9</b><p className="text-[11px] text-[#667085]">Note</p></div></div>
                <div className="mt-4 flex items-center justify-between rounded-lg border border-[#edf0f5] p-3"><div><p className="text-[12px] font-semibold text-[#344054]">Dernière livraison</p><p className="text-[11px] text-[#667085]">Samedi, 19 décembre</p></div><span className="rounded-full bg-[#eaf8f1] px-2.5 py-1 text-[11px] font-bold text-[#16803a]">Livré</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1180px] px-5 py-16 lg:px-8">
        <div className="flex items-end justify-between"><div><p className="text-[13px] font-bold uppercase tracking-[1.4px] text-[#1769ff]">Marché local</p><h2 className="mt-2 text-[30px] font-[800] tracking-[-1px] text-[#101828]">Vendeurs recommandés</h2></div><button onClick={() => setView('vendeurs')} className="hidden items-center gap-2 text-[14px] font-bold text-[#1769ff] sm:flex">Voir tous les vendeurs <ArrowRight size={16} /></button></div>
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {(search ? results : sellers).map(seller => (
            <article key={seller.id} className="rounded-[14px] border border-[#e8ecf2] bg-white p-4 transition hover:-translate-y-1 hover:border-[#cfdcf4] hover:shadow-[0_14px_35px_rgba(15,37,72,.08)]">
              <div className="flex items-start justify-between"><div className={`grid h-[56px] w-[56px] place-items-center rounded-[12px] ${seller.color} text-[16px] font-[800] text-[#1769ff]`}>{seller.initials}</div><button className="text-[#98a2b3]"><Heart size={18} /></button></div>
              <h3 className="mt-4 flex items-center gap-1.5 text-[15px] font-bold text-[#101828]">{seller.name}{seller.verified && <BadgeCheck size={15} className="text-[#1769ff]" />}</h3>
              <p className="mt-1 text-[12px] text-[#667085]">{seller.category}</p>
              <p className="mt-2 flex items-center gap-1 text-[12px] text-[#667085]"><MapPin size={12} /> {seller.city}</p>
              <div className="mt-4 flex items-center justify-between border-t border-[#f0f2f5] pt-3"><div><p className="text-[11px] text-[#667085]">Trust Score</p><p className="text-[18px] font-[800] text-[#101828]">{seller.score}<span className="text-[12px] text-[#98a2b3]">/100</span></p></div><div className="text-right"><Rating score={seller.score} /><p className="mt-1 text-[10px] text-[#98a2b3]">{seller.reviews} avis</p></div></div>
            </article>
          ))}
        </div>
      </section>
      <section className="border-y border-[#edf0f5] bg-[#f8fafc]"><div className="mx-auto grid max-w-[1180px] gap-6 px-5 py-12 md:grid-cols-3 lg:px-8"><div><ShieldCheck className="text-[#1769ff]" /><h3 className="mt-3 font-bold text-[#101828]">Profils vérifiés</h3><p className="mt-1 text-[13px] leading-6 text-[#667085]">Une vérification progressive et transparente des vendeurs.</p></div><div><Package className="text-[#1769ff]" /><h3 className="mt-3 font-bold text-[#101828]">Transactions suivies</h3><p className="mt-1 text-[13px] leading-6 text-[#667085]">Chaque commande conserve un historique clair et sécurisé.</p></div><div><Star className="text-[#1769ff]" /><h3 className="mt-3 font-bold text-[#101828]">Avis vérifiés</h3><p className="mt-1 text-[13px] leading-6 text-[#667085]">Les avis proviennent uniquement de transactions confirmées.</p></div></div></section>
    </main>
  )
}

function Orders({ setView }: { setView: (v: View) => void }) {
  return (
    <main className="mx-auto min-h-[calc(100vh-76px)] max-w-[1180px] px-5 py-8 lg:px-8">
      <div className="flex items-end justify-between"><div><p className="text-[13px] font-bold text-[#1769ff]">ESPACE ACHETEUR</p><h1 className="mt-1 text-[30px] font-[800] tracking-[-1px] text-[#101828]">Mes commandes</h1></div><button className="rounded-lg bg-[#1769ff] px-4 py-2.5 text-[13px] font-bold text-white">Suivre une commande</button></div>
      <div className="mt-7 grid gap-5 lg:grid-cols-[220px_1fr]">
        <aside className="hidden rounded-[14px] border border-[#e8ecf2] p-3 lg:block"><button className="flex w-full items-center gap-3 rounded-lg bg-[#edf4ff] px-3 py-3 text-[13px] font-bold text-[#1769ff]"><Package size={17} /> Toutes les commandes</button><button className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-3 text-[13px] font-semibold text-[#667085]"><Heart size={17} /> Favoris</button><button onClick={() => setView('litiges')} className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-3 text-[13px] font-semibold text-[#667085]"><CircleHelp size={17} /> Réclamations</button></aside>
        <section className="overflow-hidden rounded-[14px] border border-[#e8ecf2]"><div className="flex items-center justify-between border-b border-[#edf0f5] px-5 py-4"><h2 className="font-bold text-[#101828]">Historique récent</h2><button className="flex items-center gap-1 text-[12px] font-semibold text-[#667085]">Toutes les commandes <ChevronDown size={14} /></button></div>
          {orders.map(order => <div key={order.id} className="grid items-center gap-4 border-b border-[#f0f2f5] px-5 py-5 last:border-0 sm:grid-cols-[1fr_150px_110px]"><div className="flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-lg bg-[#f2f5fa] text-[#1769ff]"><Package size={19} /></div><div><p className="text-[13px] font-bold text-[#101828]">{order.item}</p><p className="mt-1 text-[11px] text-[#667085]">{order.id} · {order.seller}</p></div></div><div><p className="text-[13px] font-bold text-[#101828]">{order.amount} FCFA</p><p className="mt-1 text-[11px] text-[#667085]">{order.date}</p></div><div className="sm:text-right"><span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${order.status === 'Livré' ? 'bg-[#eaf8f1] text-[#16803a]' : order.status === 'En livraison' ? 'bg-[#edf4ff] text-[#1769ff]' : 'bg-[#fff4e8] text-[#b54708]'}`}>{order.status}</span></div></div>)}
        </section>
      </div>
    </main>
  )
}

function SellerView({ setView }: { setView: (v: View) => void }) {
  const [filter, setFilter] = useState('')
  const filtered = sellers.filter(s =>
    `${s.name} ${s.category} ${s.city}`.toLowerCase().includes(filter.toLowerCase())
  )
  return (
    <main className="mx-auto min-h-[calc(100vh-76px)] max-w-[1180px] px-5 py-8 lg:px-8">
      <h1 className="text-[30px] font-[800] tracking-[-1px] text-[#101828]">Trouver un vendeur</h1>
      <div className="mt-5 flex gap-3"><div className="flex flex-1 items-center rounded-lg border border-[#dfe5ed] px-3"><Search size={17} className="text-[#98a2b3]" /><input value={filter} onChange={e => setFilter(e.target.value)} className="h-11 flex-1 px-3 outline-none" placeholder="Rechercher par nom ou catégorie" /></div><button className="hidden items-center gap-2 rounded-lg border border-[#dfe5ed] px-4 text-[13px] font-bold sm:flex"><MapPin size={16} /> Ouagadougou <ChevronDown size={14} /></button></div>
      <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{filtered.map(seller => <article key={seller.id} className="rounded-[14px] border border-[#e8ecf2] bg-white p-5"><div className="flex items-center gap-3"><div className={`grid h-14 w-14 place-items-center rounded-xl ${seller.color} font-bold text-[#1769ff]`}>{seller.initials}</div><div><h3 className="flex items-center gap-1 font-bold text-[#101828]">{seller.name}{seller.verified && <BadgeCheck size={15} className="text-[#1769ff]" />}</h3><p className="text-[12px] text-[#667085]">{seller.category}</p></div></div><div className="mt-5 grid grid-cols-3 rounded-lg bg-[#f8fafc] py-3 text-center"><div><b>{seller.score}</b><p className="text-[10px] text-[#667085]">Trust Score</p></div><div><b>{seller.reviews}</b><p className="text-[10px] text-[#667085]">Avis</p></div><div><b>{seller.verified ? 'Oui' : 'En cours'}</b><p className="text-[10px] text-[#667085]">Vérifié</p></div></div><button onClick={() => setView('commandes')} className="mt-4 h-10 w-full rounded-lg border border-[#1769ff] text-[13px] font-bold text-[#1769ff]">Voir le profil</button></article>)}</div>
    </main>
  )
}

function Claims() {
  return (
    <main className="mx-auto min-h-[calc(100vh-76px)] max-w-[1180px] px-5 py-8 lg:px-8"><div className="flex items-end justify-between"><div><p className="text-[13px] font-bold text-[#1769ff]">CENTRE D'AIDE</p><h1 className="mt-1 text-[30px] font-[800] text-[#101828]">Mes réclamations</h1></div><button className="rounded-lg bg-[#1769ff] px-4 py-2.5 text-[13px] font-bold text-white">Signaler un problème</button></div><div className="mt-7 rounded-[14px] border border-[#e8ecf2] p-10 text-center"><CircleHelp size={34} className="mx-auto text-[#1769ff]" /><h2 className="mt-3 font-bold text-[#101828]">Aucune réclamation ouverte</h2><p className="mt-2 text-[13px] text-[#667085]">Vos signalements apparaîtront ici avec leur statut et l’historique des échanges.</p></div></main>
  )
}

function Admin() {
  return (
    <main className="mx-auto min-h-[calc(100vh-76px)] max-w-[1180px] px-5 py-8 lg:px-8"><h1 className="text-[30px] font-[800] text-[#101828]">Tableau de bord administrateur</h1><div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[['Vendeurs actifs','1 248','+8,2%'],['Transactions','8 452','+12,4%'],['Litiges ouverts','14','-3,1%'],['Vérifications','37','À traiter']].map(([title,value,trend]) => <div key={title} className="rounded-[14px] border border-[#e8ecf2] p-5"><p className="text-[12px] text-[#667085]">{title}</p><p className="mt-2 text-[26px] font-[800] text-[#101828]">{value}</p><p className="mt-1 text-[11px] font-bold text-[#16803a]">{trend}</p></div>)}</div></main>
  )
}

function AuthModal({ close }: { close: () => void }) {
  const [mode, setMode] = useState<'login' | 'signup'>('signup')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [role, setRole] = useState<'buyer' | 'seller'>('buyer')
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setMessage('')
    if (!supabase) {
      setMessage('Mode démonstration : connectez Supabase pour continuer.')
      return
    }
    const result = mode === 'signup'
      ? await supabase.auth.signUp({ email, password, options: { data: { full_name: name, role } } })
      : await supabase.auth.signInWithPassword({ email, password })
    if (result.error) setMessage(result.error.message)
    else setMessage(mode === 'signup' ? 'Compte créé. Vérifiez votre email si Supabase le demande.' : 'Connexion réussie.')
  }
  return <div className="fixed inset-0 z-50 grid place-items-center bg-[#07162f]/55 p-4 backdrop-blur-sm" onMouseDown={close}><div className="w-full max-w-[420px] rounded-[18px] bg-white p-6 shadow-2xl" onMouseDown={e => e.stopPropagation()}><div className="flex items-center justify-between"><TrustLogo /><button onClick={close}><X size={20} /></button></div><h2 className="mt-7 text-[24px] font-[800] text-[#101828]">{mode === 'signup' ? 'Créer votre compte' : 'Bon retour'}</h2><p className="mt-2 text-[13px] text-[#667085]">{mode === 'signup' ? 'Rejoignez une communauté de commerce de confiance.' : 'Connectez-vous à votre espace TRUSTORA.'}</p><form className="mt-6 space-y-3" onSubmit={submit}>
      {mode === 'signup' && <div className="grid grid-cols-2 gap-2"><button type="button" onClick={() => setRole('buyer')} className={`h-11 rounded-lg border text-[12px] font-bold ${role === 'buyer' ? 'border-[#1769ff] bg-[#edf4ff] text-[#1769ff]' : 'border-[#dfe5ed] text-[#667085]'}`}>Je suis acheteur</button><button type="button" onClick={() => setRole('seller')} className={`h-11 rounded-lg border text-[12px] font-bold ${role === 'seller' ? 'border-[#1769ff] bg-[#edf4ff] text-[#1769ff]' : 'border-[#dfe5ed] text-[#667085]'}`}>Je suis vendeur</button></div>}
      {mode === 'signup' && <input value={name} onChange={e => setName(e.target.value)} required className="h-12 w-full rounded-lg border border-[#dfe5ed] px-4 outline-none focus:border-[#1769ff]" placeholder="Nom complet" />}
      <input value={email} onChange={e => setEmail(e.target.value)} required type="email" className="h-12 w-full rounded-lg border border-[#dfe5ed] px-4 outline-none focus:border-[#1769ff]" placeholder="Adresse email" />
      <input value={password} onChange={e => setPassword(e.target.value)} required type="password" minLength={8} className="h-12 w-full rounded-lg border border-[#dfe5ed] px-4 outline-none focus:border-[#1769ff]" placeholder="Mot de passe" />
      <button className="h-12 w-full rounded-lg bg-[#1769ff] font-bold text-white">{mode === 'signup' ? 'Créer mon compte' : 'Se connecter'}</button>
    </form>
    {message && <p className="mt-3 rounded-lg bg-[#edf4ff] px-3 py-2 text-[12px] text-[#175cd3]">{message}</p>}
    <p className="mt-5 text-center text-[13px] text-[#667085]">{mode === 'signup' ? 'Déjà membre ?' : 'Nouveau sur TRUSTORA ?'} <button onClick={() => setMode(mode === 'signup' ? 'login' : 'signup')} className="font-bold text-[#1769ff]">{mode === 'signup' ? 'Se connecter' : 'Créer un compte'}</button></p>{!isSupabaseConfigured && <p className="mt-4 rounded-lg bg-[#fff7e6] px-3 py-2 text-[11px] text-[#9a6700]">Mode démonstration : configurez Supabase pour activer l’authentification réelle.</p>}</div></div>
}

export default function App() {
  const [view, setView] = useState<View>('accueil')
  const [authOpen, setAuthOpen] = useState(false)
  return (
    <div className="min-h-screen bg-white">
      <Header view={view} setView={setView} openAuth={() => setAuthOpen(true)} />
      {view === 'accueil' && <Home setView={setView} />}
      {view === 'vendeurs' && <SellerView setView={setView} />}
      {view === 'commandes' && <Orders setView={setView} />}
      {view === 'litiges' && <Claims />}
      {view === 'admin' && <Admin />}
      {authOpen && <AuthModal close={() => setAuthOpen(false)} />}
    </div>
  )
}
