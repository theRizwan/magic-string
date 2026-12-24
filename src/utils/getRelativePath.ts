const DRIVE = /^[a-z]:$/i

export function getRelativePath(from: string, to: string): string {
  if (/^https?:\/\//i.test(to))
    return to

  const fromParts = from.split(/[/\\]/)
  const toParts = to.split(/[/\\]/)

  fromParts.pop() // get dirname

  // Windows drive letters are case-insensitive (`c:` and `C:` are the same
  // drive), and no relative path leads from one drive to another, so a target
  // on another drive stays absolute, as with `path.win32.relative`
  const fromDrive = DRIVE.test(fromParts[0])
    ? fromParts[0].toUpperCase()
    : undefined
  const toDrive = DRIVE.test(toParts[0])
    ? toParts[0].toUpperCase()
    : undefined
  if (fromDrive && toDrive) {
    if (fromDrive !== toDrive)
      return toParts.join('/')
    fromParts[0] = toParts[0] = toDrive
  }

  // Keep the target filename, which also ends the loop once the directories are exhausted
  while (toParts.length > 1 && fromParts[0] === toParts[0]) {
    fromParts.shift()
    toParts.shift()
  }

  if (fromParts.length) {
    let i = fromParts.length
    while (i--) fromParts[i] = '..'
  }

  return fromParts.concat(toParts).join('/')
}
