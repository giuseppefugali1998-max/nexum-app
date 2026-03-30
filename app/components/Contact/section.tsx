'use client'

import { useState } from 'react'

export default function ContactsSection() {
  const [message, setMessage] = useState('NESSUN CLICK')

  return (
    <div
      style={{
        padding: 40,
        background: 'yellow',
        color: 'black',
        fontSize: 28,
        minHeight: 400,
      }}
    >
      <div style={{ marginBottom: 20 }}>CONTATTI DEBUG</div>

      <button
        onClick={() => {
          console.log('CLICK FUNZIONA')
          setMessage('CLICK ARRIVATO')
        }}
        style={{
          padding: '16px 20px',
          fontSize: 20,
          background: 'black',
          color: 'white',
          border: 'none',
          borderRadius: 12,
          cursor: 'pointer',
        }}
      >
        TEST CLICK
      </button>

      <div style={{ marginTop: 20 }}>{message}</div>
    </div>
  )
}