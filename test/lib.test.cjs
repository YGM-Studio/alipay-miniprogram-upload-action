const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const test = require('node:test')
const {
  defaultDescription,
  defaultVersion,
  normalizeIdentityKey,
  parseBoolean,
  readInputs,
  resolveProjectPath,
  semanticVersion,
  singleLine
} = require('../src/lib.cjs')

const identityKey = JSON.stringify({
  alipay: {
    authentication: {
      toolId: 'tool-id',
      privateKey: '-----BEGIN PRIVATE KEY-----test-----END PRIVATE KEY-----'
    }
  }
})

test('normalizeIdentityKey validates the complete config.json content', () => {
  assert.equal(normalizeIdentityKey(identityKey), `${identityKey}\n`)
  assert.throws(() => normalizeIdentityKey('  '), /cannot be empty/)
  assert.throws(() => normalizeIdentityKey('{'), /complete config.json/)
  assert.throws(
    () => normalizeIdentityKey('{"alipay":{"authentication":{}}}'),
    /toolId and privateKey/
  )
})

test('parseBoolean accepts explicit boolean inputs', () => {
  assert.equal(parseBoolean('true', 'experience'), true)
  assert.equal(parseBoolean('false', 'experience'), false)
  assert.throws(() => parseBoolean('1', 'experience'), /true or false/)
})

test('semanticVersion accepts only numeric x.y.z versions', () => {
  assert.equal(semanticVersion('3.0.0'), '3.0.0')
  assert.throws(() => semanticVersion('v3.0.0'), /numeric x.y.z/)
  assert.throws(() => semanticVersion('3.0.0-beta.1'), /numeric x.y.z/)
})

test('resolveProjectPath validates the Alipay project config', () => {
  const workspace = fs.mkdtempSync(path.join(os.tmpdir(), 'alipay-ci-test-'))
  const projectPath = path.join(workspace, 'dist', 'ali')

  try {
    fs.mkdirSync(projectPath, { recursive: true })
    fs.writeFileSync(path.join(projectPath, 'mini.project.json'), '{}')
    assert.equal(resolveProjectPath(workspace, 'dist/ali'), projectPath)
    assert.throws(
      () => resolveProjectPath(workspace, 'missing'),
      /mini.project.json was not found/
    )
  } finally {
    fs.rmSync(workspace, { recursive: true, force: true })
  }
})

test('default metadata uses the package version and GitHub run', () => {
  const workspace = fs.mkdtempSync(path.join(os.tmpdir(), 'alipay-ci-test-'))

  try {
    fs.writeFileSync(path.join(workspace, 'package.json'), JSON.stringify({ version: '1.2.3' }))
    assert.equal(defaultVersion(workspace), '1.2.3')
    assert.equal(
      defaultDescription({ GITHUB_RUN_NUMBER: '42', GITHUB_SHA: 'abcdef123456' }),
      'GitHub Actions #42 (abcdef1)'
    )
    assert.equal(singleLine(' release\n candidate ', 'description', 200), 'release candidate')
  } finally {
    fs.rmSync(workspace, { recursive: true, force: true })
  }
})

test('readInputs returns validated action inputs', () => {
  const workspace = fs.mkdtempSync(path.join(os.tmpdir(), 'alipay-ci-test-'))
  const projectPath = path.join(workspace, 'dist', 'ali')

  try {
    fs.mkdirSync(projectPath, { recursive: true })
    fs.writeFileSync(path.join(workspace, 'package.json'), JSON.stringify({ version: '2.0.0' }))
    fs.writeFileSync(path.join(projectPath, 'mini.project.json'), '{}')

    const result = readInputs({
      INPUT_APPID: '2021000000000000',
      INPUT_IDENTITY_KEY: identityKey,
      INPUT_PROJECT_PATH: 'dist/ali',
      INPUT_EXPERIENCE: 'false'
    }, workspace)

    assert.equal(result.version, '2.0.0')
    assert.equal(result.experience, false)
    assert.equal(result.projectPath, projectPath)
  } finally {
    fs.rmSync(workspace, { recursive: true, force: true })
  }
})

