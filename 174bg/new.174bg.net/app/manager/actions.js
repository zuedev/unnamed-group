'use server'
import { refresh } from 'next/cache'
import { localScheduleToUtc } from '@/lib/oncallTime'
import { getOtherJsonData } from '@/lib/otherJsonData'
import { getMember, pb } from '@/lib/pocketbase'

async function updateMember(buildChanges) {
  try {
    const member = await getMember()
    if (!member) return { error: 'Your session has expired. Please sign in again.' }
    const { token, record } = member
    await pb(`members/records/${record.id}`, { token, method: 'PATCH', body: buildChanges(record) })
  } catch (err) {
    return { error: `Save failed: ${err.message}` }
  }
  refresh()
  return {}
}

export async function savePreferences(selected, favourite) {
  return updateMember((record) => {
    const { FavouriteRole, ...other } = getOtherJsonData(record)
    if (selected.includes(favourite)) other.FavouriteRole = favourite
    return { RolePreferencesSelect: selected, OtherJsonData: other }
  })
}

export async function saveSchedule(schedule, timezone) {
  return updateMember(() => ({
    onCallSchedule: { timezone, ...localScheduleToUtc(schedule, timezone) },
  }))
}
