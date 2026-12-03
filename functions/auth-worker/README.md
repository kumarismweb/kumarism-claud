# Kumarism CMS authentication Worker

Deploy this Worker and bind `auth.kumarism.jp/*` to it using `functions/auth-worker/wrangler.toml`.

## GitHub OAuth App
- Homepage URL: `https://kumarismweb.github.io/kumarism/editor/`
- Authorization callback URL: `https://auth.kumarism.jp/api/callback`
- Device Flow is not used; leave it disabled.

## Worker variables and secrets
Set these in the Cloudflare Worker settings:

| Name | Type | Value |
|---|---|---|
| `GITHUB_CLIENT_ID` | Variable | OAuth App Client ID |
| `CALLBACK_URL` | Variable | `https://auth.kumarism.jp/api/callback` |
| `ADMIN_ORIGIN` | Variable | `https://kumarismweb.github.io` |
| `GITHUB_REPO` | Variable | `kumarismweb/kumarism-claud` |
| `ADMIN_GITHUB_LOGIN` | Variable | The administrator's GitHub login |
| `GITHUB_CLIENT_SECRET` | Secret | OAuth App Client Secret |
| `GITHUB_REPO_TOKEN` | Secret | Fine-grained PAT with Contents read/write access to `kumarismweb/kumarism-claud` only |
| `COOKIE_SECRET` | Secret | Random secret of at least 32 characters |

The static editor never receives the OAuth Client Secret or repository token. The Worker exchanges the OAuth code, checks the administrator login, and performs article operations server-side.

After setting these values, deploy the Worker. The GitHub Pages editor at `https://kumarismweb.github.io/kumarism/editor/` calls the Worker at `https://auth.kumarism.jp/api` with credentialed CORS requests.
