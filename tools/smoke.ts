const origin = (process.env.NC_TEST_URL || "http://127.0.0.1:9090").replace(/\/+$/, "")
const checks: string[] = []

function assert(condition: unknown, message: string) {
  if (!condition) throw new Error(message)
  checks.push(message)
}

async function call(path: string, options: RequestInit = {}, expected = 200) {
  const response = await fetch(`${origin}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "content-type": "application/json" } : {}),
      ...(options.headers || {}),
    },
  })
  const text = await response.text()
  let body: any
  try { body = JSON.parse(text) } catch { body = text }
  if (response.status !== expected) {
    throw new Error(`${options.method || "GET"} ${path}: expected ${expected}, got ${response.status}: ${text}`)
  }
  return { body, headers: response.headers, status: response.status }
}

const signup = await call("/api/v1/auth/user/signup", {
  method: "POST",
  body: JSON.stringify({ email: `smoke-${Date.now()}@example.com`, password: "SmokePass123!", firstname: "Smoke" }),
})
const token = signup.body.token
assert(token, "signup returns a JWT")
assert(signup.headers.get("set-cookie")?.includes("nc_token="), "signup sets the auth cookie")
const headers = { "xc-auth": token, "xc-gui": "true" }
const json = (body: unknown) => JSON.stringify(body)

const me = await call("/api/v1/auth/user/me", { headers })
assert(me.body.isAuthorized && me.body.id, "authenticated /me returns the user")
const workspaces = await call("/api/v1/workspaces", { headers })
const workspace = workspaces.body.list[0].id
assert(workspace, "workspace list returns without deadlocking")
const workspaceDetail = await call(`/api/v1/workspaces/${workspace}`, { headers })
assert(workspaceDetail.body.workspace.roles === "workspace-level-owner", "workspace detail includes owner role")
const base = await call("/api/v2/meta/bases", {
  method: "POST", headers, body: json({ title: "Rust Smoke Base" }),
})
assert(base.body.id && base.body.title === "Rust Smoke Base", "base creation persists metadata")
const contextualMe = await call(`/api/v1/auth/user/me?base_id=${base.body.id}&workspace_id=${workspace}`, { headers })
assert(contextualMe.body.base_roles?.owner && Object.keys(contextualMe.body.workspace_roles || {}).length > 0, "contextual /me includes workspace and base roles")
const members = await call(`/api/v2/meta/bases/${base.body.id}/users`, { headers })
assert(members.body.users.list.some((member: any) => member.id === me.body.id && member.roles === "owner"), "base members include the owner")
const refreshCookie = signup.headers.get("set-cookie")?.match(/refresh_token=([^;]+)/)?.[1]
assert(refreshCookie, "signup sets a refresh cookie")
const refreshed = await call("/api/v1/auth/token/refresh", { method: "POST", headers: { cookie: `refresh_token=${refreshCookie}` } })
assert(refreshed.body.token, "refresh cookie issues a new access token")
const table = await call(`/api/v2/meta/bases/${base.body.id}/tables`, {
  method: "POST",
  headers,
  body: json({
    title: "People",
    columns: [
      { title: "Name", uidt: "SingleLineText", pv: true },
      { title: "Age", uidt: "Number" },
      { title: "Active", uidt: "Checkbox" },
    ],
  }),
})
assert(table.body.columns.length === 11, "table creation registers system and custom columns")
assert(table.body.views.length === 1, "table creation creates a default view")
const tableId = table.body.id
const viewId = table.body.views[0].id

const alice = await call(`/api/v2/tables/${tableId}/records`, {
  method: "POST", headers, body: json({ Name: "Alice", Age: 31, Active: true }),
})
assert(alice.body.Id && alice.body.Name === "Alice" && alice.body.Active === true, "single record insert returns typed fields")
const others = await call(`/api/v2/tables/${tableId}/records`, {
  method: "POST",
  headers,
  body: json([{ Name: "Bob", Age: 28, Active: false }, { Name: "Cara", Age: 42, Active: true }]),
})
assert(others.body.length === 2 && others.body[0].Active === false, "bulk insert returns all records with boolean conversion")

const list = await call(`/api/v2/tables/${tableId}/records?limit=2&offset=0&sort=-Age`, { headers })
assert(list.body.list.length === 2 && list.body.list[0].Name === "Cara", "record list paginates and sorts")
assert(list.body.pageInfo.totalRows === 3 && list.body.pageInfo.isLastPage === false, "record list returns compatible pageInfo")
const count = await call(`/api/v2/tables/${tableId}/records/count`, { headers })
assert(count.body.count === 3, "record count uses physical table data")
const read = await call(`/api/v2/tables/${tableId}/records/${alice.body.Id}`, { headers })
assert(read.body.Name === "Alice" && read.body.CreatedAt, "single record read includes system timestamp")
const updated = await call(`/api/v2/tables/${tableId}/records`, {
  method: "PATCH", headers, body: json({ Id: alice.body.Id, Name: "Alice Updated", Active: false }),
})
assert(updated.body.Name === "Alice Updated" && updated.body.Active === false, "record update returns persisted values")
const deleted = await call(`/api/v2/tables/${tableId}/records`, {
  method: "DELETE", headers, body: json({ Id: others.body[0].Id }),
})
assert(deleted.body === true, "record delete returns success")
const afterDelete = await call(`/api/v2/tables/${tableId}/records/count`, { headers })
assert(afterDelete.body.count === 2, "deleted records are excluded from counts")

const internalBase = encodeURIComponent(base.body.id)
const baseListAll = await call(`/api/v2/internal/nc/nc?operation=baseListAll`, { headers })
assert(baseListAll.body.workspaces[0].bases.some((item: any) => item.id === base.body.id), "internal baseListAll includes created base")
const schema = await call(`/api/v2/internal/${workspace}/${internalBase}?operation=baseSchema`, { headers })
assert(schema.body.tables[0].fields.length === 11, "internal baseSchema exposes fields")
const internalTable = await call(`/api/v2/internal/${workspace}/${internalBase}?operation=tableGet&tableId=${tableId}`, { headers })
assert(internalTable.body.columns.length === 11 && internalTable.body.views[0].id === viewId, "internal tableGet includes columns and views")
const internalData = await call(`/api/v2/internal/${workspace}/${internalBase}?operation=dataList&tableId=${tableId}&limit=10`, { headers })
assert(internalData.body.list.length === 2, "internal dataList shares the record service")
const batch = await call(`/api/v2/internal/${workspace}/${internalBase}?operation=batch`, {
  method: "POST",
  headers,
  body: json({ operations: [
    { operation: "documentList" },
    { operation: "dataCount", query: { tableId } },
    { operation: "notARealOperation" },
  ] }),
})
assert(batch.body.results[0].status === 200 && batch.body.results[1].data.count === 2, "batch preserves ordered successful results")
assert(batch.body.results[2].status === 400, "batch reports unsupported operations instead of faking success")

const other = await call("/api/v1/auth/user/signup", {
  method: "POST",
  body: json({ email: `other-${Date.now()}@example.com`, password: "OtherPass123!" }),
})
const otherHeaders = { "xc-auth": other.body.token }
const otherBases = await call("/api/v2/meta/bases", { headers: otherHeaders })
assert(!otherBases.body.list.some((item: any) => item.id === base.body.id), "base lists exclude other users' bases")
await call(`/api/v2/meta/bases/${base.body.id}`, { headers: otherHeaders }, 403)
checks.push("cross-user base read is forbidden")
await call(`/api/v2/tables/${tableId}/records`, { headers: otherHeaders }, 403)
checks.push("cross-user record read is forbidden")
await call(`/api/v2/internal/${workspace}/${internalBase}?operation=baseSchema`, { headers: otherHeaders }, 403)
checks.push("cross-user internal schema read is forbidden")

console.log(JSON.stringify({ ok: true, checks: checks.length, baseId: base.body.id, tableId, viewId }, null, 2))
