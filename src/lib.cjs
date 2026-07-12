const fs = require('node:fs')
const path = require('node:path')

function getInput(env, name, required = false) {
  const key = `INPUT_${name.replace(/-/g, '_').toUpperCase()}`
  const value = env[key] || ''

  if (required && !value.trim()) {
    throw new Error(`Missing required action input: ${name}`)
  }

  return value
}

function normalizeIdentityKey(value) {
  const normalized = value.trim()

  if (!normalized) {
    throw new Error('identity-key cannot be empty')
  }

  let config
  try {
    config = JSON.parse(normalized)
  } catch (error) {
    throw new Error(`identity-key must be the complete config.json content: ${error.message}`)
  }

  const authentication = config?.alipay?.authentication
  if (!authentication?.toolId || !authentication?.privateKey) {
    throw new Error('identity-key must contain alipay.authentication.toolId and privateKey')
  }

  return `${normalized}\n`
}

function parseBoolean(value, name) {
  if (value === 'true') return true
  if (value === 'false') return false
  throw new Error(`${name} must be true or false`)
}

function resolveProjectPath(workspace, value) {
  const projectPath = path.resolve(workspace, value || 'dist/ali')
  const configPath = path.join(projectPath, 'mini.project.json')

  if (!fs.existsSync(configPath)) {
    throw new Error(`mini.project.json was not found in ${projectPath}`)
  }

  try {
    JSON.parse(fs.readFileSync(configPath, 'utf8'))
  } catch (error) {
    throw new Error(`Unable to read ${configPath}: ${error.message}`)
  }

  return projectPath
}

function defaultVersion(workspace) {
  try {
    const packageJson = JSON.parse(fs.readFileSync(path.join(workspace, 'package.json'), 'utf8'))
    if (packageJson.version) return packageJson.version
  } catch (_) {}

  throw new Error('version is required when package.json has no version')
}

function defaultDescription(env) {
  const runNumber = env.GITHUB_RUN_NUMBER || 'local'
  const shortSha = (env.GITHUB_SHA || 'unknown').slice(0, 7)
  return `GitHub Actions #${runNumber} (${shortSha})`
}

function singleLine(value, name, maxLength) {
  const normalized = value.replace(/\s+/g, ' ').trim()

  if (!normalized) {
    throw new Error(`${name} cannot be empty`)
  }

  if (maxLength && normalized.length > maxLength) {
    throw new Error(`${name} must be ${maxLength} characters or fewer`)
  }

  return normalized
}

function semanticVersion(value) {
  const normalized = singleLine(value, 'version', 64)
  if (!/^\d+\.\d+\.\d+$/.test(normalized)) {
    throw new Error('version must use numeric x.y.z format')
  }
  return normalized
}

function readInputs(env = process.env, workspace = process.cwd()) {
  return {
    appid: getInput(env, 'appid', true).trim(),
    identityKey: normalizeIdentityKey(getInput(env, 'identity-key', true)),
    projectPath: resolveProjectPath(
      workspace,
      getInput(env, 'project-path') || 'dist/ali'
    ),
    version: semanticVersion(
      getInput(env, 'version') || defaultVersion(workspace)
    ),
    description: singleLine(
      getInput(env, 'description') || defaultDescription(env),
      'description',
      200
    ),
    experience: parseBoolean(
      getInput(env, 'experience') || 'true',
      'experience'
    )
  }
}

function writeOutput(name, value, outputPath = process.env.GITHUB_OUTPUT) {
  if (!outputPath) return
  fs.appendFileSync(outputPath, `${name}=${value}\n`)
}

module.exports = {
  defaultDescription,
  defaultVersion,
  normalizeIdentityKey,
  parseBoolean,
  readInputs,
  resolveProjectPath,
  semanticVersion,
  singleLine,
  writeOutput
}

