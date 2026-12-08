/** `stream.localhost` 播完后改 currentTime 不会出第二遍画面，要换一条新流。 */
export function filePathFromStreamUrl(url: string): string {
  if (!url.includes('stream.localhost')) return ''
  try {
    return decodeURIComponent(new URL(url).pathname.replace(/^\//, ''))
  } catch {
    return ''
  }
}

export function reopenStreamSrc(currentUrl: string, seconds: number): string {
  const file = filePathFromStreamUrl((currentUrl || '').split('?')[0] || '')
  if (!file || !currentUrl.includes('stream.localhost')) return ''
  const encoded = encodeURIComponent(file)
  const params: string[] = []
  if (seconds > 0.35) params.push(`seek=${seconds.toFixed(2)}`)
  params.push(`t=${Date.now()}`)
  return `http://stream.localhost/${encoded}?${params.join('&')}`
}
