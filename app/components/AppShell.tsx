'use client'

import { useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../../lib/supabase'
import Sidebar from './sidebar'

type Props = {
  session: Session
}

const cards = [
  { title: 'Totale contatti', value: '124', sub: '+12 questa settimana' },
  { title: 'Follow-up oggi', value: '9', sub: '3 urgenti' },
  { title: 'Conversion rate', value: '18%', sub: '+4.2% vs mese scorso' },
  { title: 'Lead caldi', value: '27', sub: 'interest 4-5' },
]

export default function AppShell({ session }: Props) {
  const [page, setPage] = useState('dashboard')

  async function handleLogout() {
    await supabase.auth.signOut()
  }

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '250px 1fr',
        minHeight: '100vh',
        background: '#0b1020',
      }}
    >
      <Sidebar setPage={setPage} page={page} />

      <div
        style={{
          background: '#f8fafc',
          minHeight: '100vh',
        }}
      >
        <header
          style={{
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
          }}
        >
          <div>
            <div
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: '#64748b',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
              }}
            >
              Dashboard
            </div>

            <h1
              style={{
                margin: '6px 0 0 0',
                fontSize: 28,
                fontWeight: 800,
                letterSpacing: '-0.04em',
                color: '#0f172a',
              }}
            >
              {page === 'dashboard' && 'Bentornato'}
              {page === 'contatti' && 'Contatti'}
              {page === 'analytics' && 'Analytics'}
              {page === 'automazioni' && 'Automazioni'}
              {page === 'impostazioni' && 'Impostazioni'}
            </h1>
          </div>

          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <div
              style={{
                padding: '10px 14px',
                borderRadius: 14,
                background: 'white',
                border: '1px solid #e5e7eb',
                color: '#334155',
                maxWidth: 260,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {session.user.email}
            </div>

            <button
              onClick={handleLogout}
              style={{
                padding: '12px 14px',
                borderRadius: 14,
                border: 'none',
                background: '#111827',
                color: 'white',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Logout
            </button>
          </div>
        </header>

        <main style={{ padding: 24 }}>
          {page === 'dashboard' && (
            <>
              <section
                style={{
                  borderRadius: 28,
                  padding: 32,
                  color: 'white',
                  background:
                    'linear-gradient(135deg, #0f172a 0%, #1e293b 45%, #2563eb 100%)',
                  boxShadow: '0 24px 60px rgba(15,23,42,0.16)',
                  marginBottom: 20,
                }}
              >
                <div
                  style={{
                    display: 'inline-block',
                    padding: '8px 12px',
                    borderRadius: 999,
                    background: 'rgba(255,255,255,0.12)',
                    fontSize: 13,
                    marginBottom: 16,
                  }}
                >
                  Nexum CRM
                </div>

                <h2
                  style={{
                    margin: 0,
                    fontSize: 42,
                    fontWeight: 800,
                    letterSpacing: '-0.05em',
                    lineHeight: 1,
                  }}
                >
                  Colpo d’occhio. Azione immediata.
                </h2>

                <p
                  style={{
                    marginTop: 14,
                    maxWidth: 760,
                    color: 'rgba(255,255,255,0.78)',
                    lineHeight: 1.6,
                  }}
                >
                  Qui metteremo KPI reali, contatti, analytics e automazioni.
                </p>
              </section>

              <section
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                  gap: 16,
                  marginBottom: 20,
                }}
              >
                {cards.map((card) => (
                  <div
                    key={card.title}
                    style={{
                      background: 'white',
                      borderRadius: 24,
                      padding: 20,
                      border: '1px solid #e5e7eb',
                      boxShadow: '0 12px 30px rgba(15,23,42,0.05)',
                    }}
                  >
                    <div style={{ fontSize: 13, color: '#64748b', fontWeight: 600 }}>
                      {card.title}
                    </div>
                    <div
                      style={{
                        marginTop: 10,
                        fontSize: 34,
                        fontWeight: 800,
                        letterSpacing: '-0.05em',
                        color: '#0f172a',
                      }}
                    >
                      {card.value}
                    </div>
                    <div style={{ marginTop: 8, fontSize: 13, color: '#16a34a' }}>
                      {card.sub}
                    </div>
                  </div>
                ))}
              </section>
            </>
          )}

          {page === 'contatti' && <div>Sezione contatti</div>}
          {page === 'analytics' && <div>Sezione analytics</div>}
          {page === 'automazioni' && <div>Sezione automazioni</div>}
          {page === 'impostazioni' && <div>Sezione impostazioni</div>}
        </main>
      </div>
    </div>
  )
}