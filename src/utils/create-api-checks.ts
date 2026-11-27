import * as fs from 'fs'
import { ApiCheck, AssertionBuilder, CheckGroupV2 } from 'checkly/constructs'

/** One entry in the JSON file: the id and name the API should return, and the URL to call. */
export interface UserEntry {
  id: number
  name: string
  profile_url: string
}

/** Reads a JSON file shaped like `{ "users": [ { id, name, profile_url }, ... ] }`. */
export function loadUsers(jsonPath: string): UserEntry[] {
  const data = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'))
  if (!Array.isArray(data.users)) {
    throw new Error(`${jsonPath} needs a "users" list`)
  }
  return data.users
}

/**
 * Creates one API check per entry. Reusable: pass any list of entries and the group they belong to.
 *
 * Each check calls the entry's URL with the API_TOKEN secret and passes only when:
 *   1. the response status is 200
 *   2. the response's id matches the entry's id
 *   3. the response's name matches the entry's name
 *
 * The check's logical ID comes from the entry's id, so changing a name or URL updates the
 * existing check on the next deploy instead of creating a new one.
 */
export function createApiChecks(entries: UserEntry[], group: CheckGroupV2): ApiCheck[] {
  return entries.map(
    (entry) =>
      new ApiCheck(`api-user-${entry.id}`, {
        name: `User ${entry.id}: ${entry.name}`,
        group,
        // The API is on a host that can sleep when idle; the first call after a sleep can be slow.
        degradedResponseTime: 5_000,
        maxResponseTime: 20_000,
        request: {
          method: 'GET',
          url: entry.profile_url,
          headers: [{ key: 'Authorization', value: 'Bearer {{API_TOKEN}}' }],
          assertions: [
            AssertionBuilder.statusCode().equals(200),
            AssertionBuilder.jsonBody('$.id').equals(entry.id),
            AssertionBuilder.jsonBody('$.name').equals(entry.name),
          ],
        },
      }),
  )
}
