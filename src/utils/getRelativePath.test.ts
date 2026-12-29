import { assert, describe, it } from 'vitest'
import { getRelativePath } from './getRelativePath.ts'

describe('getRelativePath', () => {
  it('preserves absolute HTTP and HTTPS URLs', () => {
    for (const source of ['http://example.com/a.js', 'HTTPS://example.com/b.js?v=1#source']) {
      assert.equal(getRelativePath('dist/out.js', source), source)
    }
    assert.equal(getRelativePath('dist/out.js', 'https/input.js'), '../https/input.js')
  })

  it('returns the sibling filename when in the same directory', () => {
    assert.equal(getRelativePath('src/foo.js', 'src/bar.js'), 'bar.js')
  })

  it('walks up directories when the target is further up the tree', () => {
    assert.equal(getRelativePath('src/nested/foo.js', 'bar.js'), '../../bar.js')
  })

  it('walks down into a nested directory', () => {
    assert.equal(getRelativePath('src/foo.js', 'src/nested/bar.js'), 'nested/bar.js')
  })

  it('walks up to a target named like the directory of the source', () => {
    assert.equal(getRelativePath('dist/out.js', 'dist'), '../dist')
    assert.equal(getRelativePath('src/nested/out.js', 'src/nested'), '../nested')
    assert.equal(getRelativePath('src/nested/deep/out.js', 'src/nested'), '../../nested')
  })

  it('treats Windows drive letters as case-insensitive', () => {
    assert.equal(getRelativePath('C:\\x\\out.js', 'c:\\x\\a.js'), 'a.js')
    assert.equal(getRelativePath('c:/x/dist/out.js', 'C:/x/src/a.js'), '../src/a.js')
    assert.equal(getRelativePath('C:\\x/dist\\out.js', 'c:/x\\src/a.js'), '../src/a.js')
    assert.equal(getRelativePath('C:/out.js', 'c:/a.js'), 'a.js')
  })

  it('keeps a target on another Windows drive absolute', () => {
    assert.equal(getRelativePath('D:\\y\\out.js', 'C:\\x\\a.js'), 'C:/x/a.js')
    assert.equal(getRelativePath('d:/out.js', 'C:/a.js'), 'C:/a.js')
  })

  it('still compares a drive-like directory name with no drive in the other path as a directory', () => {
    assert.equal(getRelativePath('out.js', 'c:/a.js'), 'c:/a.js')
    assert.equal(getRelativePath('c:/out.js', 'a.js'), '../a.js')
    assert.equal(getRelativePath('c:/out.js', 'dir/a.js'), '../dir/a.js')
    assert.equal(getRelativePath('C:/x/out.js', 'c:'), '../../c:')
  })
})
