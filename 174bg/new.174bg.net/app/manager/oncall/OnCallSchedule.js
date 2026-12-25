'use client'
import { useEffect, useState, useTransition } from 'react'
import { DAYS_OF_WEEK, formatUtcOffset, getLocalOnCallSchedule, listTimeZones } from '@/lib/oncallTime'
import { saveSchedule } from '../actions'

export default function OnCallSchedule({ onCallSchedule }) {
  const [mounted, setMounted] = useState(false)
  const [draft, setDraft] = useState(null)
  const [error, setError] = useState('')
  const [saving, startSaving] = useTransition()

  // The default timezone is the browser's, which the server can't know.
  useEffect(() => setMounted(true), [])
  if (!mounted) return <p>Loading…</p>

  const { timeZone, schedule } = draft ?? getLocalOnCallSchedule({ onCallSchedule })
  const zones = [...new Set([timeZone, ...listTimeZones()])].sort()

  const edit = (next) => {
    setError('')
    setDraft(next)
  }
  const setDay = (day, changes) =>
    setDraft({ timeZone, schedule: { ...schedule, [day]: { ...schedule[day], ...changes } } })
  const save = () =>
    startSaving(async () => {
      const result = await saveSchedule(schedule, timeZone).catch(() => ({ error: 'Save failed. Please try again.' }))
      if (result.error) setError(result.error)
      else edit(null)
    })

  const time = (day, key) => {
    const { available, [key]: value } = schedule[day] ?? {}
    if (!draft) return (available && value) || '—'
    return (
      <input
        type="time"
        aria-label={`${day} ${key}`}
        value={value ?? ''}
        disabled={!available}
        onChange={(e) => setDay(day, { [key]: e.target.value })}
      />
    )
  }

  return (
    <>
      {draft ? (
        <p>
          <button disabled={saving} onClick={save}>Save</button>{' '}
          <button disabled={saving} onClick={() => edit(null)}>Cancel</button>
        </p>
      ) : (
        <p><button onClick={() => edit({ timeZone, schedule })}>Edit</button></p>
      )}
      {error && <p className="error" role="alert">{error}</p>}
      <p>
        <label>
          <strong>Timezone:</strong>{' '}
          {draft ? (
            <select value={timeZone} onChange={(e) => setDraft({ schedule, timeZone: e.target.value })}>
              {zones.map((tz) => <option key={tz} value={tz}>{tz} ({formatUtcOffset(tz)})</option>)}
            </select>
          ) : `${timeZone} (${formatUtcOffset(timeZone)})`}
        </label>
      </p>
      <table>
        <thead>
          <tr><th>Day</th><th>Free</th><th>From</th><th>To</th></tr>
        </thead>
        <tbody>
          {DAYS_OF_WEEK.map((day) => {
            const available = Boolean(schedule[day]?.available)
            return (
              <tr key={day}>
                <td>{day}</td>
                <td>
                  {draft ? (
                    <input
                      type="checkbox"
                      aria-label={`${day}: free`}
                      checked={available}
                      onChange={(e) => setDay(day, { available: e.target.checked })}
                    />
                  ) : available ? '✅' : '❌'}
                </td>
                <td>{time(day, 'start')}</td>
                <td>{time(day, 'end')}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </>
  )
}
