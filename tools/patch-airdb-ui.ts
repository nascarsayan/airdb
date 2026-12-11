const ROOT = "assets/nocodb-ui"
let htmlFiles = 0
let scriptFiles = 0
let replacements = 0

function count(text: string, needle: string) {
  return text.split(needle).length - 1
}

function patchScript(source: string) {
  let output = ""
  let index = 0
  while (index < source.length) {
    const char = source[index]
    if (char !== "'" && char !== '"' && char !== "`") {
      output += char
      index++
      continue
    }
    const quote = char
    const start = index++
    let content = ""
    let escaped = false
    while (index < source.length) {
      const current = source[index++]
      if (escaped) {
        content += current
        escaped = false
      } else if (current === "\\") {
        content += current
        escaped = true
      } else if (current === quote) {
        break
      } else {
        content += current
      }
    }
    const patched = content.replaceAll("NocoDB", "airDB")
    replacements += count(content, "NocoDB")
    output += source[start] + patched + (index <= source.length ? source[index - 1] : "")
  }
  return output
}

for await (const path of new Bun.Glob("**/*.html").scan(ROOT)) {
  const file = Bun.file(`${ROOT}/${path}`)
  const source = await file.text()
  replacements += count(source, "NocoDB") + count(source, "NOCODB")
  const patched = source
    .replaceAll("NocoDB", "airDB")
    .replaceAll("NOCODB", "AIRDB")
    .replace(/<link rel="icon"[^>]*>/, '<link rel="icon" type="image/svg+xml" href="/favicon.svg">')
  await Bun.write(file, patched)
  htmlFiles++
}

for await (const path of new Bun.Glob("**/*.js").scan(ROOT)) {
  const file = Bun.file(`${ROOT}/${path}`)
  const source = await file.text()
  const patched = patchScript(source)
  await Bun.write(file, patched)
  scriptFiles++
}

const manifestPath = `${ROOT}/manifest.webmanifest`
const manifest = await Bun.file(manifestPath).json()
manifest.name = "airDB"
manifest.short_name = "airDB"
manifest.description = "airDB provides an intuitive spreadsheet interface for creating online databases."
await Bun.write(manifestPath, JSON.stringify(manifest, null, 2) + "\n")
console.log(JSON.stringify({ htmlFiles, scriptFiles, replacements }))
