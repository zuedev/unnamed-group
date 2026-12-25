import { redirect } from 'next/navigation'
import { getMember } from '@/lib/pocketbase'
import OnCallSchedule from './OnCallSchedule'

export const metadata = { title: 'On-Call Schedule' }

export default async function OnCall() {
  const member = await getMember()
  if (!member) redirect('/manager')
  return (
    <>
      <h1>On-Call Schedule</h1>
      <p>Let the group know which days and hours you're usually free to join operations.</p>
      <OnCallSchedule onCallSchedule={member.record.onCallSchedule} />
    </>
  )
}
