# Kumarism CMS authentication Worker (setup required)
Source is kept in this repository. Deploy it as a separate Cloudflare Worker and bind auth.kumarism.jp to it.
Configure GitHub OAuth App callback: https://auth.kumarism.jp/api/callback
Worker vars/secrets: GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, GITHUB_REPO_TOKEN (fine-grained token restricted to kumarismweb/kumarism, Contents read/write), COOKIE_SECRET (random 32+ chars), ADMIN_GITHUB_LOGIN (your GitHub login), CALLBACK_URL (exact callback above), ADMIN_ORIGIN=https://kumarism.jp.
Never place OAuth secrets or repository write tokens in static browser files. Before production, test CORS/cookies and add rate limiting, CSRF/Origin validation on mutations, token rotation, and logs.