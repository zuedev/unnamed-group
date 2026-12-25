import { PB_URL, getMember } from '@/lib/pocketbase'
import { RANK_NAMES } from '@/lib/roles'

const FIELDS = [
  ['id', '174BG ID'],
  ['UEE_Citizen_Record_ID', 'UEE Citizen Record ID'],
  ['RSI_Display_Name', 'RSI Display Name'],
  ['RSI_Handle', 'RSI Handle'],
  ['joined_rsi_org', 'Joined RSI Organisation'],
  ['email', 'Email'],
  ['Branch', 'Branch'],
  ['Rank_Number', 'Rank Number'],
]

export default async function Overview() {
  const member = await getMember()
  if (!member) {
    return (
      <>
        <h1>Manager</h1>
        <p>You are not signed in. Please sign in to manage your account:</p>
        <p><a href="/auth/login">Sign in with Discord</a></p>
      </>
    )
  }

  const { record } = member
  const name = record.RSI_Handle || record.name || 'Pilot'
  const rows = [
    ...FIELDS.map(([field, label]) => [label, record[field]]),
    ['Rank Name', RANK_NAMES[record.Branch]?.[record.Rank_Number]],
  ].map(([label, value]) => [label, value == null || value === '' ? null : String(value)])
  const staffRoles = [record.StaffRoles ?? []].flat().filter(Boolean)

  return (
    <>
      <h1>Welcome back, {name}!</h1>
      {record.avatar && (
        <img src={`${PB_URL}/api/files/${record.collectionId}/${record.id}/${record.avatar}`} alt="" width="64" height="64" />
      )}
      <h2>Required Information</h2>
      {rows.some(([, value]) => value === null) && (
        <p className="error">⚠️ Your profile is incomplete. Message an officer ASAP!</p>
      )}
      <dl>
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd className={value === null ? 'error' : undefined}>{value ?? 'MISSING'}</dd>
          </div>
        ))}
        <div>
          <dt>Staff Roles</dt>
          <dd>{staffRoles.join(', ') || 'none'}</dd>
        </div>
      </dl>
    </>
  )
}
