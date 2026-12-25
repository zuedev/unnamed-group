'use client'
import Link from 'next/link'
import { useState, useTransition } from 'react'
import { ROLES } from '@/lib/roles'
import { savePreferences } from '../actions'

const BRANCHES = [...new Set(ROLES.map((r) => r.branch))]

export default function RolePreferences({ saved, savedFavourite }) {
  const [draft, setDraft] = useState(null)
  const [error, setError] = useState('')
  const [saving, startSaving] = useTransition()
  const { selected, favourite } = draft ?? { selected: saved, favourite: savedFavourite }

  const edit = (next) => {
    setError('')
    setDraft(next)
  }
  const toggle = (role) =>
    setDraft({
      favourite,
      selected: selected.includes(role) ? selected.filter((r) => r !== role) : [...selected, role],
    })
  const toggleFavourite = (role) => setDraft({ selected, favourite: favourite === role ? null : role })
  const save = () =>
    startSaving(async () => {
      const result = await savePreferences(selected, favourite).catch(() => ({ error: 'Save failed. Please try again.' }))
      if (result.error) setError(result.error)
      else edit(null)
    })

  return (
    <>
      <h1>Role Preferences</h1>
      {draft ? (
        <p>
          <button disabled={saving} onClick={save}>Save</button>{' '}
          <button disabled={saving} onClick={() => edit(null)}>Cancel</button>
        </p>
      ) : (
        <p><button onClick={() => edit({ selected, favourite })}>Edit</button></p>
      )}
      {error && <p className="error" role="alert">{error}</p>}
      <table>
        <thead>
          <tr><th>Role</th><th>Preferred</th><th>Favourite</th></tr>
        </thead>
        {BRANCHES.map((branch) => (
          <tbody key={branch}>
            <tr><th colSpan={3}>{branch}</th></tr>
            {ROLES.filter((r) => r.branch === branch).map(({ value, text, link }) => (
              <tr key={value}>
                <td><Link href={link} target="_blank">{text}</Link></td>
                <td>
                  {draft ? (
                    <input
                      type="checkbox"
                      aria-label={`${text}: preferred`}
                      checked={selected.includes(value)}
                      onChange={() => toggle(value)}
                    />
                  ) : selected.includes(value) ? '✅' : '❌'}
                </td>
                <td>
                  {draft ? (
                    <input
                      type="radio"
                      name="favourite"
                      aria-label={`${text}: favourite`}
                      checked={favourite === value}
                      onChange={() => {}}
                      onClick={() => toggleFavourite(value)}
                    />
                  ) : favourite === value && '⭐'}
                </td>
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </>
  )
}
