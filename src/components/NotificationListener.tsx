'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

export function NotificationListener() {
  const router = useRouter()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const stream = new EventSource('/api/notifications/stream')
    let timer: ReturnType<typeof setTimeout> | undefined
    function changed() {
      setVisible(true)
      clearTimeout(timer)
      timer = setTimeout(() => setVisible(false), 4000)
      router.refresh()
    }
    stream.addEventListener('appointment-changed', changed)
    return () => {
      clearTimeout(timer)
      stream.close()
    }
  }, [router])

  return <div role="status" className={visible ? 'toast' : undefined}>{visible && 'Appointments updated'}</div>
}
