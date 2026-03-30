'use client'

type Props = {
  page: string
  setPage: (page: string) => void
}

export default function Sidebar({ page, setPage }: Props) {
  const menu = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'contatti', label: 'Contatti DEBUG' },
    { id: 'analytics', label: 'Analytics' },
    { id: 'automazioni', label: 'Automazioni' },
    { id: 'impostazioni', label: 'Impostazioni' },
  ]

  return (
    <aside
      style={{
        width: 250,
        background: '#0b1020',
        color: 'white',
        padding: 20,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <div>
        <h2>Nexum</h2>

        <nav>
          {menu.map((item) => (
            <div
              key={item.id}
              onClick={() => setPage(item.id)}
              style={{
                padding: '10px 12px',
                marginTop: 10,
                borderRadius: 8,
                cursor: 'pointer',
                background: page === item.id ? '#1d4ed8' : 'transparent',
              }}
            >
              {item.label}
            </div>
          ))}
        </nav>
      </div>

      <div style={{ fontSize: 12, opacity: 0.6 }}>
        Focus mode
      </div>
    </aside>
  )
}