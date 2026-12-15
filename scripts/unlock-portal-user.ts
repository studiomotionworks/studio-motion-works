import { getPayload } from 'payload'
import config from '../payload.config'

// Operator-only recovery: no public endpoint and no password changes.
const email = process.env.PORTAL_USER_EMAIL?.trim().toLowerCase()
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  throw new Error('Set PORTAL_USER_EMAIL to the account email before running this command.')
}

const payload = await getPayload({ config })
try {
  await payload.unlock({
    collection: 'users',
    // Generated auth types require the login password shape; unlock only reads email.
    data: { email, password: '' },
    overrideAccess: true,
  })
  console.log('Portal account unlocked. Sign in with the existing password.')
} finally {
  await payload.destroy()
}
