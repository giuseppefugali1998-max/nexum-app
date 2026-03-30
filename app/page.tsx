// @ts-nocheck
'use client'

import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Page() {
  const [session, setSession] = useState(null)
  const [loadingSession, setLoadingSession] = useState(true)

  const [authMode, setAuthMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authLoading, setAuthLoading] = useState(false)

  const [page, setPage] = useState('dashboard')

  const [contacts, setContacts] = useState([])
  const [loadingContacts, setLoadingContacts] = useState(false)
  const [savingContact, setSavingContact] = useState(false)
  const [message, setMessage] = useState('')

  const [editingId, setEditingId] = useState(null)

  const [nome, setNome] = useState('')
  const [telefono, setTelefono] = useState('')
  const [status, setStatus] = useState('')
  const [note, setNote] = useState('')
  const [interest, setInterest] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
async function generateAiMessage(contact) {
  setMessage('Generazione messaggio AI...')

  try {
    const res = await fetch('/api/ai-message', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nome: contact.nome,
        status: contact.status,
        note: contact.note,
        interest: contact.interest,
      }),
    })

    const data = await res.json()

    if (!res.ok) {
      setMessage(data.error || 'Errore AI')
      return
    }

    const text = data.message || ''

    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      setMessage('Messaggio AI generato e copiato')
    } else {
      setMessage(text)
    }
  } catch (error: any) {
    setMessage(error?.message || 'Errore AI')
  }
}
  useEffect(() => {
    async function init() {
      const {
        data: { session },
      } = await supabase.auth.getSession()

      setSession(session)
      setLoadingSession(false)
    }

    init()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      setSession(currentSession)
      setLoadingSession(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (session) {
      loadContacts()
    } else {
      setContacts([])
    }
  }, [session])

  async function handleAuth(e) {
    e.preventDefault()
    setMessage('')

    if (!email.trim() || !password.trim()) {
      setMessage('Inserisci email e password')
      return
    }

    setAuthLoading(true)

    if (authMode === 'signup') {
      const { error } = await supabase.auth.signUp({
        email: email.trim(),
        password: password.trim(),
      })

      setAuthLoading(false)

      if (error) {
        setMessage(error.message)
        return
      }

      setMessage('Registrazione completata. Ora accedi.')
      setAuthMode('login')
      return
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: password.trim(),
    })

    setAuthLoading(false)

    if (error) {
      setMessage(error.message)
      return
    }

    setMessage('')
  }

  async function handleLogout() {
    await supabase.auth.signOut()
  }

  async function loadContacts() {
    setLoadingContacts(true)
    setMessage('')

    const { data, error } = await supabase
      .from('contacts')
      .select('*')
      .order('created_at', { ascending: false })

    setLoadingContacts(false)

    if (error) {
      console.error(error)
      setMessage(`Errore caricamento contatti: ${error.message}`)
      return
    }

    setContacts(data || [])
  }

  function resetForm() {
    setEditingId(null)
    setNome('')
    setTelefono('')
    setStatus('')
    setNote('')
    setInterest('')
  }

  function startEdit(contact) {
    setEditingId(contact.id)
    setNome(contact.nome || '')
    setTelefono(contact.telefono || '')
    setStatus(contact.status || '')
    setNote(contact.note || '')
    setInterest(contact.interest?.toString() || '')
    setPage('contatti')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function saveContact(e) {
    e.preventDefault()
    setMessage('')

    if (!nome.trim()) {
      setMessage('Inserisci almeno il nome')
      return
    }

    setSavingContact(true)

    const payload = {
      nome: nome.trim(),
      telefono: telefono.trim() || null,
      status: status.trim() || null,
      note: note.trim() || null,
      interest: interest ? Number(interest) : null,
    }

    if (editingId) {
      const { error } = await supabase
        .from('contacts')
        .update(payload)
        .eq('id', editingId)

      setSavingContact(false)

      if (error) {
        console.error(error)
        setMessage(`Errore modifica: ${error.message}`)
        return
      }

      setMessage('Contatto aggiornato')
    } else {
      const { error } = await supabase.from('contacts').insert([payload])

      setSavingContact(false)

      if (error) {
        console.error(error)
        setMessage(`Errore inserimento: ${error.message}`)
        return
      }

      setMessage('Contatto aggiunto')
    }

    resetForm()
    loadContacts()
  }

  async function deleteContact(id) {
    const ok = window.confirm('Vuoi eliminare questo contatto?')
    if (!ok) return

    const { error } = await supabase.from('contacts').delete().eq('id', id)

    if (error) {
      console.error(error)
      setMessage(`Errore eliminazione: ${error.message}`)
      return
    }

    setMessage('Contatto eliminato')
    loadContacts()
  }

  const filteredContacts = useMemo(() => {
    return contacts.filter((c) => {
      const matchesStatus =
        statusFilter === 'all' ? true : c.status === statusFilter

      const text = `${c.nome || ''} ${c.telefono || ''} ${c.note || ''}`
        .toLowerCase()
        .trim()

      const matchesSearch = text.includes(search.toLowerCase().trim())

      return matchesStatus && matchesSearch
    })
  }, [contacts, search, statusFilter])

  const totalContacts = contacts.length
  const closedContacts = contacts.filter((c) => c.status === 'Closed').length
  const followupContacts = contacts.filter((c) => c.status === 'Follow up').length
  const hotContacts = contacts.filter((c) => Number(c.interest || 0) >= 4).length
  const conversionRate =
    totalContacts > 0 ? Math.round((closedContacts / totalContacts) * 100) : 0

  const menu = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'contatti', label: 'Contatti' },
    { id: 'analytics', label: 'Analytics' },
    { id: 'impostazioni', label: 'Impostazioni' },
  ]

  if (loadingSession) {
    return (
      <main style={styles.loadingWrap}>
        <div style={styles.loadingCard}>Caricamento Nexum...</div>
      </main>
    )
  }

  if (!session) {
    return (
      <main style={styles.authWrap}>
        <div style={styles.authCard}>
          <div style={styles.logo}>N</div>

          <h1 style={styles.authTitle}>Nexum</h1>
          <p style={styles.authSubtitle}>
            CRM operativo con follow-up, contatti e gestione reale.
          </p>

          <form onSubmit={handleAuth} style={styles.authForm}>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={styles.authInput}
            />

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={styles.authInput}
            />

            <button type="submit" style={styles.primaryButton} disabled={authLoading}>
              {authLoading
                ? 'Attendere...'
                : authMode === 'login'
                ? 'Accedi'
                : 'Registrati'}
            </button>

            <button
              type="button"
              onClick={() =>
                setAuthMode(authMode === 'login' ? 'signup' : 'login')
              }
              style={styles.secondaryButton}
            >
              {authMode === 'login'
                ? 'Non hai un account? Registrati'
                : 'Hai già un account? Accedi'}
            </button>
          </form>

          {message ? <div style={styles.infoBox}>{message}</div> : null}
        </div>
      </main>
    )
  }

  return (
    <div style={styles.appWrap}>
      <aside style={styles.sidebar}>
        <div style={styles.sidebarTop}>
          <div style={styles.sidebarLogo}>N</div>
          <div>
            <div style={styles.sidebarBrand}>Nexum</div>
            <div style={styles.sidebarSub}>CRM operativo</div>
          </div>
        </div>

        <nav style={styles.nav}>
          {menu.map((item) => {
            const active = page === item.id

            return (
              <button
                key={item.id}
                onClick={() => setPage(item.id)}
                style={{
                  ...styles.navButton,
                  background: active ? '#1d4ed8' : 'transparent',
                  fontWeight: active ? 700 : 500,
                }}
              >
                {item.label}
              </button>
            )
          })}
        </nav>

        <div style={styles.sidebarBottomBox}>
          <div style={{ fontWeight: 700 }}>Focus mode</div>
          <div style={{ fontSize: 13, opacity: 0.75 }}>
            Lead, follow-up e priorità sotto controllo.
          </div>
        </div>
      </aside>

      <div style={styles.contentWrap}>
        <header style={styles.topbar}>
          <div>
            <div style={styles.topbarSmall}>{page.toUpperCase()}</div>
            <h1 style={styles.topbarTitle}>{page}</h1>
          </div>

          <div style={styles.topbarRight}>
            <div style={styles.userBadge}>{session.user.email}</div>
            <button onClick={handleLogout} style={styles.logoutButton}>
              Logout
            </button>
          </div>
        </header>

        <main style={styles.main}>
          {page === 'dashboard' && (
            <>
              <section style={styles.hero}>
                <div style={styles.heroTag}>Nexum CRM</div>
                <h2 style={styles.heroTitle}>Colpo d’occhio. Azione immediata.</h2>
                <p style={styles.heroText}>
                  Dashboard operativa per contatti, follow-up, conversioni e gestione commerciale.
                </p>
              </section>

              <section style={styles.kpiGrid}>
                <div style={styles.kpiCard}>
                  <div style={styles.kpiLabel}>Totale contatti</div>
                  <div style={styles.kpiValue}>{totalContacts}</div>
                </div>

                <div style={styles.kpiCard}>
                  <div style={styles.kpiLabel}>Closed</div>
                  <div style={styles.kpiValue}>{closedContacts}</div>
                </div>

                <div style={styles.kpiCard}>
                  <div style={styles.kpiLabel}>Follow up</div>
                  <div style={styles.kpiValue}>{followupContacts}</div>
                </div>

                <div style={styles.kpiCard}>
                  <div style={styles.kpiLabel}>Lead caldi</div>
                  <div style={styles.kpiValue}>{hotContacts}</div>
                </div>
              </section>

              <section style={styles.twoCol}>
                <div style={styles.panel}>
                  <div style={styles.panelEyebrow}>Overview</div>
                  <h3 style={styles.panelTitle}>Stato attuale</h3>
                  <div style={{ color: '#64748b' }}>
                    Conversion rate attuale: <b>{conversionRate}%</b>
                  </div>
                </div>

                <div style={styles.panel}>
                  <div style={styles.panelEyebrow}>Attività</div>
                  <h3 style={styles.panelTitle}>Cosa fare</h3>
                  <div style={{ color: '#64748b' }}>
                    Vai in <b>Contatti</b> per inserire, modificare e gestire lead reali.
                  </div>
                </div>
              </section>
            </>
          )}

          {page === 'contatti' && (
            <div style={styles.contactsGrid}>
              <div style={styles.panel}>
                <div style={styles.panelEyebrow}>
                  {editingId ? 'Modifica contatto' : 'Nuovo contatto'}
                </div>
                <h3 style={styles.panelTitle}>
                  {editingId ? 'Aggiorna contatto' : 'Inserisci contatto'}
                </h3>

                <form onSubmit={saveContact} style={styles.formGrid}>
                  <input
                    placeholder="Nome"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    style={styles.input}
                  />

                  <input
                    placeholder="Telefono"
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)}
                    style={styles.input}
                  />

                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    style={styles.input}
                  >
                    <option value="">Seleziona stato</option>
                    <option value="Primo appuntamento">Primo appuntamento</option>
                    <option value="Follow up">Follow up</option>
                    <option value="Da risentire">Da risentire</option>
                    <option value="Closed">Closed</option>
                    <option value="Non interessato">Non interessato</option>
                  </select>

                  <input
                    type="number"
                    placeholder="Interest"
                    value={interest}
                    onChange={(e) => setInterest(e.target.value)}
                    style={styles.input}
                  />

                  <textarea
                    placeholder="Note"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    style={styles.textarea}
                  />

                  <div style={styles.formActions}>
                    <button
                      type="submit"
                      style={styles.primaryButtonDark}
                      disabled={savingContact}
                    >
                      {savingContact
                        ? 'Salvataggio...'
                        : editingId
                        ? 'Aggiorna'
                        : 'Salva'}
                    </button>

                    {editingId && (
                      <button
                        type="button"
                        onClick={resetForm}
                        style={styles.secondaryButtonLight}
                      >
                        Annulla
                      </button>
                    )}
                  </div>
                </form>

                {message ? <div style={styles.infoBoxLight}>{message}</div> : null}
              </div>

              <div style={styles.panel}>
                <div style={styles.panelEyebrow}>Ricerca e filtro</div>
                <h3 style={styles.panelTitle}>Contatti</h3>

                <div style={styles.formGrid}>
                  <input
                    placeholder="Cerca nome, telefono, note..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={styles.input}
                  />

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    style={styles.input}
                  >
                    <option value="all">Tutti</option>
                    <option value="Primo appuntamento">Primo appuntamento</option>
                    <option value="Follow up">Follow up</option>
                    <option value="Da risentire">Da risentire</option>
                    <option value="Closed">Closed</option>
                    <option value="Non interessato">Non interessato</option>
                  </select>
                </div>

                {loadingContacts ? (
                  <div style={{ marginTop: 16 }}>Caricamento...</div>
                ) : filteredContacts.length === 0 ? (
                  <div style={{ marginTop: 16, color: '#64748b' }}>
                    Nessun contatto trovato.
                  </div>
                ) : (
                  <div style={styles.cardsList}>
                    {filteredContacts.map((c) => (
                      <div key={c.id} style={styles.contactCard}>
                        <div style={styles.contactTop}>
                          <div>
                            <div style={styles.contactName}>
                              {c.nome || 'Senza nome'}
                            </div>
                            <div style={styles.contactMeta}>
                              {c.telefono || 'Nessun numero'}
                            </div>
                          </div>

                          <div style={styles.badge}>
                            {c.status || 'Senza stato'}
                          </div>
                        </div>

                        <div style={{ color: '#334155' }}>{c.note || '-'}</div>

                        <div style={{ marginTop: 10, color: '#64748b', fontSize: 14 }}>
                          Interest: {c.interest ?? '-'}
                        </div>

                        <div style={styles.cardActions}>
  <button onClick={() => startEdit(c)} style={styles.editButton}>
    Modifica
  </button>

  <button onClick={() => deleteContact(c.id)} style={styles.deleteButton}>
    Elimina
  </button>

  <button
    onClick={() => generateAiMessage(c)}
    style={styles.editButton}
  >
    AI
  </button>

  {c.telefono && (
    <a
      href={`https://wa.me/${String(c.telefono).replace(/\D/g, '')}`}
      target="_blank"
      rel="noreferrer"
      style={styles.waButton}
    >
      WhatsApp
    </a>
  )}
</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {page === 'analytics' && (
            <div style={styles.panel}>
              <div style={styles.panelEyebrow}>Analytics</div>
              <h3 style={styles.panelTitle}>Metriche base</h3>
              <div style={{ display: 'grid', gap: 10 }}>
                <div>Totale contatti: {totalContacts}</div>
                <div>Closed: {closedContacts}</div>
                <div>Follow up: {followupContacts}</div>
                <div>Lead caldi: {hotContacts}</div>
                <div>Conversion rate: {conversionRate}%</div>
              </div>
            </div>
          )}

          {page === 'impostazioni' && (
            <div style={styles.panel}>
              <div style={styles.panelEyebrow}>Impostazioni</div>
              <h3 style={styles.panelTitle}>Account</h3>
              <div style={{ color: '#64748b' }}>
                Utente connesso: {session.user.email}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

const styles = {
  loadingWrap: {
    minHeight: '100vh',
    display: 'grid',
    placeItems: 'center',
    background: '#0b1020',
    color: 'white',
  },
  loadingCard: {
    background: 'rgba(255,255,255,0.08)',
    padding: 24,
    borderRadius: 20,
  },
  authWrap: {
    minHeight: '100vh',
    background:
      'radial-gradient(circle at top left, #1d4ed8 0%, #0b1020 45%, #060913 100%)',
    display: 'grid',
    placeItems: 'center',
    padding: 24,
  },
  authCard: {
    width: '100%',
    maxWidth: 460,
    background: 'rgba(255,255,255,0.08)',
    border: '1px solid rgba(255,255,255,0.12)',
    backdropFilter: 'blur(18px)',
    borderRadius: 28,
    padding: 28,
    color: 'white',
    boxShadow: '0 30px 80px rgba(0,0,0,0.35)',
  },
  logo: {
    width: 52,
    height: 52,
    borderRadius: 16,
    background: 'white',
    color: '#0b1020',
    display: 'grid',
    placeItems: 'center',
    fontWeight: 800,
    fontSize: 20,
    marginBottom: 18,
  },
  authTitle: {
    margin: 0,
    fontSize: 34,
    fontWeight: 800,
    letterSpacing: '-0.04em',
  },
  authSubtitle: {
    marginTop: 10,
    color: 'rgba(255,255,255,0.72)',
  },
  authForm: {
    display: 'grid',
    gap: 12,
    marginTop: 20,
  },
  authInput: {
    width: '100%',
    padding: 14,
    borderRadius: 14,
    border: '1px solid rgba(255,255,255,0.12)',
    background: 'rgba(255,255,255,0.08)',
    color: 'white',
    outline: 'none',
  },
  primaryButton: {
    padding: '14px 16px',
    borderRadius: 14,
    border: 'none',
    background: 'white',
    color: '#0b1020',
    fontWeight: 700,
    cursor: 'pointer',
  },
  secondaryButton: {
    padding: '14px 16px',
    borderRadius: 14,
    border: '1px solid rgba(255,255,255,0.14)',
    background: 'transparent',
    color: 'white',
    fontWeight: 700,
    cursor: 'pointer',
  },
  appWrap: {
    display: 'grid',
    gridTemplateColumns: '250px 1fr',
    minHeight: '100vh',
    background: '#0b1020',
  },
  sidebar: {
    width: 250,
    background: '#0b1020',
    color: 'white',
    padding: 20,
    borderRight: '1px solid rgba(255,255,255,0.06)',
    display: 'flex',
    flexDirection: 'column',
    gap: 18,
  },
  sidebarTop: {
    padding: 16,
    borderRadius: 20,
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.06)',
    display: 'flex',
    gap: 12,
    alignItems: 'center',
  },
  sidebarLogo: {
    width: 46,
    height: 46,
    borderRadius: 14,
    background: 'white',
    color: '#0b1020',
    display: 'grid',
    placeItems: 'center',
    fontWeight: 800,
    fontSize: 18,
  },
  sidebarBrand: {
    fontSize: 20,
    fontWeight: 800,
  },
  sidebarSub: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.58)',
  },
  nav: {
    display: 'grid',
    gap: 8,
  },
  navButton: {
    padding: '14px 14px',
    borderRadius: 14,
    border: 'none',
    textAlign: 'left',
    cursor: 'pointer',
    color: 'white',
  },
  sidebarBottomBox: {
    marginTop: 'auto',
    padding: 16,
    borderRadius: 20,
    background: 'linear-gradient(135deg, #111827 0%, #1d4ed8 100%)',
  },
  contentWrap: {
    background: '#f8fafc',
    minHeight: '100vh',
  },
  topbar: {
    height: 78,
    background: 'rgba(255,255,255,0.82)',
    backdropFilter: 'blur(14px)',
    borderBottom: '1px solid #e5e7eb',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0 24px',
    position: 'sticky',
    top: 0,
    zIndex: 20,
  },
  topbarSmall: {
    fontSize: 12,
    fontWeight: 700,
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
  },
  topbarTitle: {
    margin: '6px 0 0 0',
    fontSize: 28,
    fontWeight: 800,
    letterSpacing: '-0.04em',
    color: '#0f172a',
    textTransform: 'capitalize',
  },
  topbarRight: {
    display: 'flex',
    gap: 12,
    alignItems: 'center',
  },
  userBadge: {
    padding: '10px 14px',
    borderRadius: 14,
    background: 'white',
    border: '1px solid #e5e7eb',
    color: '#334155',
    maxWidth: 260,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  logoutButton: {
    padding: '12px 14px',
    borderRadius: 14,
    border: 'none',
    background: '#111827',
    color: 'white',
    fontWeight: 700,
    cursor: 'pointer',
  },
  main: {
    padding: 24,
  },
  hero: {
    borderRadius: 28,
    padding: 32,
    color: 'white',
    background:
      'linear-gradient(135deg, #0f172a 0%, #1e293b 45%, #2563eb 100%)',
    boxShadow: '0 24px 60px rgba(15,23,42,0.16)',
    marginBottom: 20,
  },
  heroTag: {
    display: 'inline-block',
    padding: '8px 12px',
    borderRadius: 999,
    background: 'rgba(255,255,255,0.12)',
    fontSize: 13,
    marginBottom: 16,
  },
  heroTitle: {
    margin: 0,
    fontSize: 42,
    fontWeight: 800,
    letterSpacing: '-0.05em',
    lineHeight: 1,
  },
  heroText: {
    marginTop: 14,
    maxWidth: 760,
    color: 'rgba(255,255,255,0.78)',
    lineHeight: 1.6,
  },
  kpiGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
    gap: 16,
    marginBottom: 20,
  },
  kpiCard: {
    background: 'white',
    borderRadius: 24,
    padding: 20,
    border: '1px solid #e5e7eb',
    boxShadow: '0 12px 30px rgba(15,23,42,0.05)',
  },
  kpiLabel: {
    fontSize: 13,
    color: '#64748b',
    fontWeight: 600,
  },
  kpiValue: {
    marginTop: 10,
    fontSize: 34,
    fontWeight: 800,
    letterSpacing: '-0.05em',
    color: '#0f172a',
  },
  twoCol: {
    display: 'grid',
    gridTemplateColumns: '1.2fr 0.8fr',
    gap: 16,
  },
  panel: {
    background: 'white',
    border: '1px solid #e5e7eb',
    borderRadius: 24,
    padding: 20,
    boxShadow: '0 12px 30px rgba(15,23,42,0.05)',
  },
  panelEyebrow: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
  },
  panelTitle: {
    marginTop: 8,
    marginBottom: 18,
    fontSize: 24,
    fontWeight: 800,
  },
  contactsGrid: {
    display: 'grid',
    gridTemplateColumns: '380px 1fr',
    gap: 16,
  },
  formGrid: {
    display: 'grid',
    gap: 12,
  },
  input: {
    padding: 14,
    borderRadius: 14,
    border: '1px solid #d1d5db',
    fontSize: 14,
    outline: 'none',
  },
  textarea: {
    padding: 14,
    borderRadius: 14,
    border: '1px solid #d1d5db',
    minHeight: 110,
    resize: 'vertical',
    fontSize: 14,
    outline: 'none',
  },
  formActions: {
    display: 'flex',
    gap: 8,
    flexWrap: 'wrap',
  },
  primaryButtonDark: {
    padding: '14px 16px',
    borderRadius: 14,
    border: 'none',
    background: '#111827',
    color: 'white',
    fontWeight: 700,
    cursor: 'pointer',
  },
  secondaryButtonLight: {
    padding: '14px 16px',
    borderRadius: 14,
    border: '1px solid #d1d5db',
    background: '#f8fafc',
    color: '#0f172a',
    fontWeight: 700,
    cursor: 'pointer',
  },
  infoBox: {
    marginTop: 16,
    padding: 12,
    borderRadius: 12,
    background: 'rgba(255,255,255,0.08)',
    border: '1px solid rgba(255,255,255,0.12)',
  },
  infoBoxLight: {
    marginTop: 14,
    padding: 12,
    borderRadius: 12,
    background: '#eff6ff',
    color: '#1d4ed8',
    border: '1px solid #bfdbfe',
  },
  cardsList: {
    display: 'grid',
    gap: 12,
  },
  contactCard: {
    border: '1px solid #e5e7eb',
    borderRadius: 18,
    padding: 16,
    background: '#fff',
  },
  contactTop: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: 12,
    alignItems: 'start',
    marginBottom: 12,
  },
  contactName: {
    fontSize: 20,
    fontWeight: 800,
    color: '#0f172a',
  },
  contactMeta: {
    marginTop: 4,
    color: '#64748b',
  },
  badge: {
    padding: '8px 12px',
    borderRadius: 999,
    background: '#eff6ff',
    color: '#1d4ed8',
    fontSize: 12,
    fontWeight: 700,
    whiteSpace: 'nowrap',
  },
  cardActions: {
    marginTop: 14,
    display: 'flex',
    gap: 8,
    flexWrap: 'wrap',
  },
  editButton: {
    padding: '10px 12px',
    borderRadius: 10,
    border: 'none',
    background: '#2563eb',
    color: 'white',
    fontWeight: 700,
    cursor: 'pointer',
  },
  deleteButton: {
    padding: '10px 12px',
    borderRadius: 10,
    border: 'none',
    background: '#ef4444',
    color: 'white',
    fontWeight: 700,
    cursor: 'pointer',
  },
  waButton: {
    padding: '10px 12px',
    borderRadius: 10,
    background: '#22c55e',
    color: 'white',
    textDecoration: 'none',
    fontWeight: 700,
  },
}