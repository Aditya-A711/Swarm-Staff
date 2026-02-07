"use client"

import React, { useState, useRef, useEffect } from 'react'

export default function ManagerView() {
  const [taskText, setTaskText] = useState('Prepare database migration and optimize queries')
  const [logs, setLogs] = useState<string[]>([])
  const [running, setRunning] = useState(false)
  const containerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight
    }
  }, [logs])

  async function mobilize() {
    setRunning(true)
    setLogs([])

    try {
      const res = await fetch('/api/negotiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskDescription: taskText })
      })

      const data = await res.json()
      const entries: string[] = data.logs ?? []

      // Append logs with small delay to simulate live negotiation
      for (const entry of entries) {
        setLogs((prev) => [...prev, entry])
        await new Promise((r) => setTimeout(r, 400))
      }
    } catch (err) {
      setLogs((prev) => [...prev, 'Error: ' + String(err)])
    } finally {
      setRunning(false)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <h2>Manager — Mobilize Swarm</h2>
      <textarea
        value={taskText}
        onChange={(e) => setTaskText(e.target.value)}
        rows={4}
        style={{ width: '100%', padding: 8 }}
      />
      <div>
        <button onClick={mobilize} disabled={running} style={{ padding: '8px 12px' }}>
          {running ? 'Mobilizing…' : 'Mobilize Swarm'}
        </button>
      </div>

      <div>
        <h3>Live Negotiation Log</h3>
        <div
          ref={containerRef}
          style={{
            height: 200,
            overflowY: 'auto',
            border: '1px solid #ddd',
            padding: 8,
            background: '#fafafa',
            whiteSpace: 'pre-wrap',
            fontFamily: 'monospace'
          }}
        >
          {logs.length === 0 ? <div style={{ color: '#666' }}>No activity yet.</div> : null}
          {logs.map((l, i) => (
            <div key={i} style={{ marginBottom: 8 }}>
              {l}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
