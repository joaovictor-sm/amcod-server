import { google } from 'googleapis'
import { env } from '../config/env'

const auth = new google.auth.OAuth2(
  env.GOOGLE_CLIENT_ID,
  env.GOOGLE_CLIENT_SECRET,
  'https://developers.google.com/oauthplayground',
)

auth.setCredentials({
  refresh_token: env.GOOGLE_REFRESH_TOKEN,
})

export const drive = google.drive({ version: 'v3', auth })
