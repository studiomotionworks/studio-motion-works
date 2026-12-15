import { getPayload } from 'payload'

// Operator-only local recovery. Never expose this through a public route.
if (process.env.CLOUDFLARE_ENV) {
  throw new Error('This recovery command is local-only. Clear CLOUDFLARE_ENV first.')
}
const email = process.env.PORTAL_USER_EMAIL?.trim().toLowerCase()
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  throw new Error('Set PORTAL_USER_EMAIL to your local account email.')
}

const { default: config } = await import('../payload.config')
const payload = await getPayload({ config })
try {
  const token = await payload.forgotPassword({
    collection: 'users',
    data: { email },
    disableEmail: true,
    expiration: Date.now() + 15 * 60 * 1000,
    overrideAccess: true,
  })
  if (!token) {
    throw new Error('No reset link was generated. Check that the account exists in local D1; if you just requested a link, wait 20 seconds before retrying.')
  }
  console.log('Local-only reset link, valid for 15 minutes. Keep it private and do not paste it into chat:')
  console.log('http://localhost:3000/portal-access-key/reset/' + encodeURIComponent(token))
  console.log('Open the link in your browser and choose a new password. This does not reset the production account.')
} finally {
  await payload.destroy()
}
