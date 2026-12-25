import { redirect } from 'next/navigation'
import { getOtherJsonData } from '@/lib/otherJsonData'
import { getMember } from '@/lib/pocketbase'
import RolePreferences from './RolePreferences'

export const metadata = { title: 'Role Preferences' }

export default async function Preferences() {
  const member = await getMember()
  if (!member) redirect('/manager')
  return (
    <RolePreferences
      saved={member.record.RolePreferencesSelect ?? []}
      savedFavourite={getOtherJsonData(member.record).FavouriteRole ?? null}
    />
  )
}
