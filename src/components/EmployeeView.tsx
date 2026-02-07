"use client"

import React, { useEffect, useState } from 'react'

type Skill = { name: string; confidence: number; experiencePoints: number }
type Bid = { taskId: string; taskName: string; agentReasoning: string; hoursBid: number; status: string }
type EmployeeProfile = {
  id: string
  name: string
  role: string
  skills: Record<string, Skill>
  calendarId: string
  pendingBids: Bid[]
  completedProjects: string[]
}

export default function EmployeeView({ employeeId }: { employeeId: string }) {
  const [employee, setEmployee] = useState<EmployeeProfile | null>(null)
  const [busy, setBusy] = useState(false)

  async function fetchEmployee() {
    const res = await fetch(`/api/employee/${employeeId}`)
    if (!res.ok) return
    const json = await res.json()
    setEmployee(json.employee)
  }

  useEffect(() => {
    fetchEmployee()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [employeeId])

  async function acceptBid(bid: Bid) {
    setBusy(true)
    try {
      const res = await fetch('/api/acceptBid', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeId, bid })
      })

      const json = await res.json()
      if (res.ok) {
        await fetchEmployee()
      } else {
        alert('Accept failed: ' + JSON.stringify(json))
      }
    } catch (err) {
      alert(String(err))
    } finally {
      setBusy(false)
    }
  }

  if (!employee) return <div>Loading employee...</div>

  const skills = Object.values(employee.skills || {})

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <h2>{employee.name} — {employee.role}</h2>

      <div>
        <h3>Skills</h3>
        {skills.length === 0 && <div style={{ color: '#666' }}>No skills recorded.</div>}
        {skills.map((s) => (
          <div key={s.name} style={{ marginBottom: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <strong>{s.name}</strong>
              <span>{Math.round(s.confidence * 100)}%</span>
            </div>
            <div style={{ background: '#eee', height: 8, borderRadius: 4 }}>
              <div style={{ width: `${Math.min(100, s.confidence * 100)}%`, height: 8, background: '#4caf50', borderRadius: 4 }} />
            </div>
          </div>
        ))}
      </div>

      <div>
        <h3>Pending Bids</h3>
        {employee.pendingBids.length === 0 && <div style={{ color: '#666' }}>No pending bids.</div>}

        {employee.pendingBids.map((b, i) => (
          <div key={i} style={{ border: '1px solid #ddd', padding: 12, borderRadius: 6, marginBottom: 8 }}>
            <div style={{ fontWeight: 600 }}>{b.taskName}</div>
            <div style={{ color: '#444', marginTop: 6 }}>{b.agentReasoning}</div>
            <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
              <button onClick={() => acceptBid(b)} disabled={busy}>
                {busy ? 'Processing…' : 'ACCEPT'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
