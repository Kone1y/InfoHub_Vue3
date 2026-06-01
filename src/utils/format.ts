import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'

dayjs.extend(relativeTime)

export function formatDate(date: string, format = 'YYYY-MM-DD'): string {
  return dayjs(date).format(format)
}

export function formatRelativeTime(date: string): string {
  return dayjs(date).fromNow()
}

export function calcReadingTime(content: string): number {
  const chineseChars = (content.match(/[一-鿿]/g) || []).length
  const englishWords = (content.match(/[a-zA-Z]+/g) || []).length
  const minutes = Math.ceil(chineseChars / 500 + englishWords / 200)
  return Math.max(1, minutes)
}

export function formatNumber(num: number): string {
  if (num >= 10000) return `${(num / 10000).toFixed(1)}万`
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`
  return String(num)
}
