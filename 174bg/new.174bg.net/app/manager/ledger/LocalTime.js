'use client'
import { useEffect, useState } from 'react'

export default function LocalTime({ iso }) {
  const [text, setText] = useState(`${iso.slice(0, 16)} UTC`)
  useEffect(() => setText(new Date(iso).toLocaleString()), [iso])
  return <time dateTime={iso}>{text}</time>
}
