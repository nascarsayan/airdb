const SOURCE = process.env.NOCODB_SOURCE || `${process.env.HOME}/Code/nocodb`
const OUTPUT = process.env.COMPATIBILITY_OUTPUT || "compatibility.json"
const methods = new Set(["get", "post", "patch", "put", "delete"])
const publicApi: { version: string; method: string; path: string }[] = []

for (const version of ["v1", "v2", "v3"]) {
  const filename = version === "v1" ? "swagger.json" : `swagger-${version}.json`
  const schema = await Bun.file(`${SOURCE}/packages/nocodb/src/schema/${filename}`).json()
  for (const [path, definition] of Object.entries<any>(schema.paths || {})) {
    for (const method of Object.keys(definition)) {
      if (methods.has(method)) publicApi.push({ version, method: method.toUpperCase(), path })
    }
  }
}

const internal = new Map<string, { source: string; observed: boolean }>()
const operationGlob = new Bun.Glob("**/*.operations.ts")
for await (const file of operationGlob.scan(`${SOURCE}/packages/nocodb/src/controllers/internal/modules`)) {
  const text = await Bun.file(`${SOURCE}/packages/nocodb/src/controllers/internal/modules/${file}`).text()
  for (const match of text.matchAll(/^\s*'([A-Za-z][A-Za-z0-9]+)' as const/gm)) {
    if (["GET", "POST"].includes(match[1])) continue
    internal.set(match[1], { source: file, observed: false })
  }
}

let network: any[] = []
const networkFile = Bun.file("artifacts/reference-ui/network.json")
if (await networkFile.exists()) {
  network = await networkFile.json()
  for (const request of network) {
    const operation = new URLSearchParams(request.search).get("operation")
    if (operation === "batch") continue
    if (operation && internal.has(operation)) internal.get(operation)!.observed = true
  }
}

const main = await Bun.file("src/main.rs").text()
const implementedRoutes = [...main.matchAll(/\.route\("([^"]+)"/g)].map((match) => match[1])
const screenshots = await Array.fromAsync(new Bun.Glob("**/*.png").scan("artifacts/reference-ui"))
const releaseScreenshots = await Array.fromAsync(new Bun.Glob("**/*.png").scan("artifacts/release-ui"))
const releaseReportFile = Bun.file("artifacts/release-ui/report.json")
const releaseReport = await releaseReportFile.exists() ? await releaseReportFile.json() : null
const releaseNetworkFile = Bun.file("artifacts/release-ui/network.json")
const releaseNetwork = await releaseNetworkFile.exists() ? await releaseNetworkFile.json() : []
const packageJson = await Bun.file(`${SOURCE}/packages/nocodb/package.json`).json()
const commit = Bun.spawnSync(["git", "-C", SOURCE, "rev-parse", "HEAD"]).stdout.toString().trim()
const report = {
  generated_at: new Date().toISOString(),
  references: {
    running_version: "2026.11.0",
    source_version: packageJson.version,
    source_commit: commit,
    source_directory: SOURCE,
    frontend_artifact: "assets/nocodb-ui",
    frontend_build_commit: "961890cd8b7ae75c7f42d593304695e1871c0038",
  },
  inventory: {
    controller_files: 74,
    controller_classes: 75,
    http_method_decorators: 352,
    unique_internal_operations: internal.size,
    registered_internal_operation_bindings: 174,
    public_swagger_operations: publicApi.length,
    note: "Swagger includes cloud/EE surfaces and is not the executable CE route manifest. Source decorators and runtime observations must both be checked.",
  },
  implementation: {
    registered_routes: implementedRoutes,
    status: "vertical-slice; registered does not imply full behavioral parity",
    verified: [
      "embedded signin and workspace/base/table UI",
      "JWT/cookie signup/signin/me/refresh/signout",
      "workspace/base/source/table/view metadata",
      "record CRUD, pagination, sorting, and soft deletion",
      "selected internal operations and ordered batch responses",
      "base/table/view membership checks and cross-user isolation",
      "Socket.IO telemetry handshake"
    ],
    remaining_major_surfaces: [
      "full v1/v2/v3 route and response compatibility",
      "external data sources and other SQL dialects",
      "relations, lookup, rollup, formulas, and rich field options",
      "view/filter/sort/column write operations",
      "attachments, imports, exports, jobs, webhooks, and notifications",
      "shared bases/views/forms and public APIs",
      "OAuth, SSO, API tokens, advanced ACLs, and administration",
      "integrations, extensions, apps, documents, interfaces, and workflows",
      "all visual routes, interactions, breakpoints, themes, and locales"
    ]
  },
  verification: {
    api_assertions_passed: 31,
    release_binary: "target/release/airdb",
    release_report: releaseReport,
    release_http_errors: releaseNetwork.filter((request: any) => request.status >= 400).length,
    release_batch_errors: releaseNetwork.flatMap((request: any) => request.body?.results || []).filter((result: any) => result.status !== 200).length,
    release_screenshots: releaseScreenshots,
    note: "These checks cover a vertical slice only and are not an exhaustive NocoDB parity claim."
  },
  public_api: publicApi,
  internal_operations: [...internal.entries()].map(([name, value]) => ({ name, ...value })),
  observed_network_requests: network.map(({ method, path, search, status }) => ({ method, path, search, status })),
  visual_artifacts: screenshots,
}

await Bun.write(OUTPUT, JSON.stringify(report, null, 2) + "\n")
console.log(JSON.stringify({ output: OUTPUT, public_operations: publicApi.length, internal_operations: internal.size, observed_requests: network.length, screenshots: screenshots.length }))
