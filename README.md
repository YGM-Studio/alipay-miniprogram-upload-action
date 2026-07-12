# Alipay Mini Program Upload Action

Upload a built Alipay Mini Program from GitHub Actions with Alipay's official [`minidev`](https://opendocs.alipay.com/mini/02q17h) SDK.

The official SDK version and integrity are pinned in this repository's lockfile. The action installs that locked runtime before uploading, so consumers only need a built Mini Program directory, an AppID, and a development tool identity `config.json`.

## Usage

```yaml
jobs:
  upload:
    runs-on: ubuntu-latest
    environment: alipay-upload
    steps:
      - uses: actions/checkout@v7

      - name: Build Mini Program
        run: npm ci && npm run build:alipay

      - name: Upload experience version
        uses: YGM-Studio/alipay-miniprogram-upload-action@v1
        with:
          appid: ${{ vars.ALIPAY_APP_ID }}
          identity-key: ${{ secrets.ALIPAY_IDENTITY_KEY }}
          project-path: dist/ali
          experience: "true"
```

The version defaults to the `version` field in the consumer repository's `package.json`. Alipay accepts each version only once, so increment it before uploading again. This action does not submit the Mini Program for review or publish it.

## Inputs

| Input | Required | Default | Description |
| --- | --- | --- | --- |
| `appid` | Yes | | Alipay Mini Program AppID |
| `identity-key` | Yes | | Full content of the development tool identity `config.json` |
| `project-path` | No | `dist/ali` | Directory containing `mini.project.json` |
| `version` | No | `package.json` version | Numeric `x.y.z` version to upload |
| `description` | No | GitHub run and commit | Version description, at most 200 characters |
| `experience` | No | `true` | Set the uploaded version as the experience version |

## Outputs

| Output | Description |
| --- | --- |
| `version` | Uploaded version |
| `description` | Uploaded version description |
| `project-path` | Absolute uploaded project path |
| `experience` | Whether the version was set as the experience version |

## Alipay identity key setup

The identity key is easy to miss in the Alipay Open Platform UI:

1. Sign in to the Alipay Open Platform and enter the console.
2. Click the avatar in the top-right corner.
3. Open **Account Center**.
4. Open **Key Management**.
5. Select **Development Tool Key**.
6. Generate the identity key and download `config.json`.

Store the complete file content as the `ALIPAY_IDENTITY_KEY` GitHub Actions Secret. Do not copy only `privateKey`, and do not use an application payment private key. See the official [development tool key documentation](https://opendocs.alipay.com/mini/02q29w).

Only one development tool identity key can be valid for an Alipay account at a time. Generating a new key or running `minidev login` on another machine invalidates the previous key.

The key is written to a mode `0600` temporary file for the upload and is always removed afterward.

## 中文说明

这是一个使用支付宝官方 `minidev` 上传小程序版本的 GitHub Action。`ALIPAY_IDENTITY_KEY` 必须保存从 **右上角头像 -> 账户中心 -> 密钥管理 -> 开发工具密钥** 下载的完整 `config.json` 内容。

## License

[MIT](LICENSE)
