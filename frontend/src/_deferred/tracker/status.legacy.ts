import type { ApplicationStatus } from './types.legacy'

export function getStatusLabel(status: ApplicationStatus): string {
  switch (status) {
    case 'saved':
      return 'Saved'
    case 'preparing':
      return 'Preparing Docs'
    case 'applied':
      return 'Applied'
    case 'interview':
      return 'In Review'
  }
}
