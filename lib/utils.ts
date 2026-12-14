/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

export const queryResultToJson = <T>(data: T, status: string = 'success'): { data: T, status: string } => {
  return { status, data }
}

// Non-string input (e.g. a cookie-parser "j:" JSON cookie) is returned unchanged, never thrown on.
export const unquote = function (str: string) {
  if (typeof str === 'string' && str.startsWith('"') && str.endsWith('"')) {
    return str.substring(1, str.length - 1)
  } else {
    return str
  }
}

export const jwtFrom = ({ headers }: { headers: any }) => {
  if (headers?.authorization) {
    const parts = headers.authorization.split(' ')
    if (parts.length === 2 && /^Bearer$/i.test(parts[0])) {
      return parts[1]
    }
  }
  return undefined
}
