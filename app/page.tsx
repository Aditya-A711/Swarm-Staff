"use client"

import React, { useState } from 'react'

export default function Page() {
  const [currentUser, setCurrentUser] = useState<'Manager' | 'Alice' | 'Bob'>('Manager')

  async function allocateSample() {
    const payload = {
      employees: [
        { id: 'e1', name: 'Alice', skills: ['dev'], capacity: 8, calendar: [] },
        { id: 'e2', name: 'Bob', skills: ['qa'], capacity: 6, calendar: [] }
      ],
      tasks: [
        { id: 't1', title: 'Feature A', requiredSkill: 'dev', hours: 4 },
        { id: 't2', title: 'Test B', requiredSkill: 'qa', hours: 3 }
      ]
    }
    // include current user in request for demo purposes
    const body = { ...payload, requestedBy: currentUser }

    const res = await fetch('/api/allocate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    })

    const json = await res.json()
    alert(JSON.stringify(json, null, 2))
  }

  return (
    <div style={{ display: 'flex', gap: 20 }}>
      <aside style={{ width: 220, borderRight: '1px solid #eee', paddingRight: 12 }}>
        <h3>Demo Login</h3>
        <select value={currentUser} onChange={(e) => setCurrentUser(e.target.value as any)} style={{ width: '100%' }}>
          <option value="Manager">Manager</option>
          <option value="Alice">Alice</option>
          <option value="Bob">Bob</option>
        </select>
        <p style={{ marginTop: 12 }}>Current user: {currentUser}</p>
      </aside>

      <section style={{ flex: 1 }}>
        <p>Welcome to the SwarmStaff prototype.</p>
        <button onClick={() => allocateSample()}>Run sample allocation</button>
      </section>
    </div>
  )
}
