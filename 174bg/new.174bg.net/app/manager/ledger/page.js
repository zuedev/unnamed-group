import { redirect } from 'next/navigation'
import { getMember, pb } from '@/lib/pocketbase'
import LocalTime from './LocalTime'

export const metadata = { title: 'Ledger' }

async function getLedger(token) {
  const records = []
  for (let page = 1, totalPages = 1; page <= totalPages; page++) {
    const query = new URLSearchParams({ page, perPage: 500, sort: '-created,id', expand: 'sender,recipient' })
    const data = await pb(`ledger/records?${query}`, { token })
    records.push(...data.items)
    totalPages = data.totalPages
  }
  return records
}

function memberLabel(record, field) {
  const m = record.expand?.[field]
  return (m ? m.RSI_Handle || m.name || m.id : record[field]) || '—'
}

export default async function Ledger() {
  const member = await getMember()
  if (!member) redirect('/manager')
  let records
  try {
    records = await getLedger(member.token)
  } catch (err) {
    return (
      <>
        <h1>Ledger</h1>
        <p className="error">Failed to load ledger: {err.message}</p>
      </>
    )
  }
  return (
    <>
      <h1>Ledger</h1>
      {records.length === 0 ? (
        <p>No ledger entries.</p>
      ) : (
        <table>
          <thead>
            <tr><th>Date</th><th>Sender</th><th>Recipient</th><th>UEC</th><th>Note</th></tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr key={r.id}>
                <td>{r.created ? <LocalTime iso={r.created} /> : '—'}</td>
                <td>{memberLabel(r, 'sender')}</td>
                <td>{memberLabel(r, 'recipient')}</td>
                <td className="number">{Number(r.uec ?? 0).toLocaleString('en')}</td>
                <td>{r.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  )
}
