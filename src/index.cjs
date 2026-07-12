const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { minidev } = require('minidev')
const { readInputs, writeOutput } = require('./lib.cjs')

async function main() {
  const inputs = readInputs()
  const tempDir = fs.mkdtempSync(path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'alipay-ci-'))
  const identityKeyPath = path.join(tempDir, 'config.json')

  try {
    fs.writeFileSync(identityKeyPath, inputs.identityKey, { mode: 0o600 })

    console.log(`Uploading ${inputs.projectPath} as ${inputs.version}`)

    await minidev.upload({
      appId: inputs.appid,
      clientType: 'alipay',
      project: inputs.projectPath,
      identityKeyPath,
      version: inputs.version,
      versionDescription: inputs.description,
      experience: inputs.experience
    })

    writeOutput('version', inputs.version)
    writeOutput('description', inputs.description)
    writeOutput('project-path', inputs.projectPath)
    writeOutput('experience', String(inputs.experience))
    console.log(`Alipay Mini Program ${inputs.version} uploaded successfully`)
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true })
  }
}

main().catch((error) => {
  console.error(error && error.stack ? error.stack : error)
  process.exitCode = 1
})

