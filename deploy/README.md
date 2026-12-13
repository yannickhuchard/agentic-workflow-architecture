# Deploying the MCP server and the website

The AWA MCP server runs on Cloud Run in the Firebase project `agentic-workflow-architecture`, region `europe-west1`. Firebase Hosting serves the website and forwards `/mcp` to the server, so the public address is:

```text
https://agentic-workflow-architecture.web.app/mcp
```

There are two ways to deploy, with the same result:

- **From your machine**, with `gcloud`, Docker and the Firebase command line: [Deploy from your machine](#deploy-from-your-machine).
- **From GitHub Actions** ([`.github/workflows/deploy-mcp.yml`](../.github/workflows/deploy-mcp.yml)), on every push to `main` that touches the server, the SDK, the views, the claims example or the website, and on demand. It signs in to Google Cloud through Workload Identity Federation, so no key is stored anywhere. Until the repository has its two settings (as variables or as secrets), the workflow deploys nothing, succeeds, and says in its summary what to set.

```mermaid
flowchart LR
    GH["GitHub Actions<br/>(main only)"] -- "OIDC token" --> WIF["Workload Identity<br/>Federation"] --> SA["awa-deployer"]
    SA -- "docker push" --> AR["Artifact Registry<br/>europe-west1/awa"]
    SA -- "deploy" --> CR["Cloud Run<br/>awa-mcp"]
    SA -- "deploy" --> FH["Firebase Hosting<br/>website/public"]
    User["AI assistant"] -- "https://…web.app/mcp" --> FH -- "rewrite /mcp" --> CR
```

## One-time setup

1. **Put the project on the Blaze plan.** Cloud Run needs a billing account. In the [Firebase console](https://console.firebase.google.com/project/agentic-workflow-architecture/usage/details), choose Upgrade. The server scales to zero, so it costs nothing while nobody calls it.
2. **Open Hosting once.** In the Firebase console, open Build, then Hosting, then Get started, and follow the screens to the end. This creates the default site `agentic-workflow-architecture`. You do not need to run the commands it shows.
3. **Run the setup script in Cloud Shell.** Open [Cloud Shell](https://shell.cloud.google.com) as an owner of the project, then:

   ```bash
   git clone https://github.com/yannickhuchard/agentic-workflow-architecture && cd agentic-workflow-architecture
   ```

   ```bash
   bash deploy/gcp-setup.sh
   ```

   It enables the APIs, creates the image registry and the account `awa-deployer` with the roles it needs, and lets this repository's workflows on `main`, and nothing else, act as that account. It is safe to run again.
4. **Give the repository the two settings it prints**, `GCP_WORKLOAD_IDENTITY_PROVIDER` and `GCP_SERVICE_ACCOUNT`. In GitHub, open Settings, then Secrets and variables, then Actions, and add them under Variables (they are identifiers, not secrets; the script prints the `gh variable set` commands) or under Secrets (`gh secret set` instead) if you prefer them hidden from the logs. The workflow reads either. Skip this step to deploy only from your machine.
5. **Run the workflow.** In the Actions tab, choose "Deploy the MCP server", then Run workflow. It builds the image, runs it on Cloud Run, deploys Hosting, and checks that the server lists its tools at both addresses.

## Deploy from your machine

You need the [Google Cloud CLI](https://cloud.google.com/sdk/docs/install), Docker and Node.js, signed in as an owner of the project (`gcloud auth login`, then `npx firebase-tools@15.35.0 login`). Run from the root of a clone of `main`.

Build the image for Cloud Run's processors (`linux/amd64`, also on an Apple silicon Mac) and push it:

```bash
PROJECT_ID=agentic-workflow-architecture REGION=europe-west1 SERVICE=awa-mcp REPOSITORY=awa
IMAGE="$REGION-docker.pkg.dev/$PROJECT_ID/$REPOSITORY/$SERVICE:$(git rev-parse HEAD)"
gcloud auth configure-docker "$REGION-docker.pkg.dev" --quiet
docker build --platform linux/amd64 -f apps/mcp-server/Dockerfile -t "$IMAGE" .
docker push "$IMAGE"
```

Run it on Cloud Run with the settings the workflow uses:

```bash
NUMBER=$(gcloud projects describe "$PROJECT_ID" --format='value(projectNumber)')
gcloud run deploy "$SERVICE" --project "$PROJECT_ID" --region "$REGION" --image "$IMAGE" \
  --allow-unauthenticated --port 8080 --cpu 1 --memory 1Gi --timeout 60 \
  --concurrency 8 --min-instances 0 --max-instances 10 \
  --liveness-probe=httpGet.path=/health,httpGet.port=8080,periodSeconds=10,timeoutSeconds=5,failureThreshold=3 \
  --update-env-vars "^@^AWA_MCP_PUBLIC_URL=https://agentic-workflow-architecture.web.app/mcp@AWA_MCP_ALLOWED_HOSTS=$SERVICE-$NUMBER.$REGION.run.app@AWA_MCP_MAX_CONCURRENT=8@AWA_MCP_RATE_TRUSTED_PROXIES=2" \
  --quiet
```

The service also answers on its older address form (`…-ew.a.run.app`). Accept every address Cloud Run gives it:

```bash
ALL=$(gcloud run services describe "$SERVICE" --project "$PROJECT_ID" --region "$REGION" \
  --format='value(status.url,metadata.annotations["run.googleapis.com/urls"])' | grep -oE 'https://[a-z0-9.-]+' | sed 's#https://##' | sort -u | paste -sd, -)
gcloud run services update "$SERVICE" --project "$PROJECT_ID" --region "$REGION" --update-env-vars "^@^AWA_MCP_ALLOWED_HOSTS=$ALL" --quiet
```

Then the website and the `/mcp` rewrite:

```bash
npx firebase-tools@15.35.0 deploy --only hosting --project "$PROJECT_ID" --non-interactive
```

`--update-env-vars` changes only the variables it names: the limits and keys you set on the service (below) stay as they are, whichever way you deploy.

## The website

Firebase Hosting serves `website/public`, the site built by [`website/build.mjs`](../website/README.md) in English, French, German and Luxembourgish, with the views at `/views/`, the examples' records at `/data/` and their dossiers and evidence reports at `/downloads/`. The built site is committed, so deploying it needs no build; Firebase first runs `website/predeploy.mjs`, which stops the deployment when the site's files are not the committed bytes (CRLF from a Windows checkout) or an inline script has no hash in the headers:

```bash
npx firebase-tools@15.35.0 deploy --only hosting --project agentic-workflow-architecture
```

Run it from the root of the repository. It deploys the site and the two rewrites to the server (`/mcp`, `/health`) together; the server itself is deployed as above. The build writes the Hosting headers into `firebase.json` (the content security policy of the pages, the views and the downloads, the other security headers, and caching: hashed assets for a year, pages for five minutes), and CI fails when `website/public` or those headers differ from what the build makes. To change the site, edit `website/src`, run `npm run build` in `website/` and commit both.

## After the first deployment

Point every plugin package at the hosted address, in one step, from `apps/mcp-server`:

```bash
npm run hosted:set -- https://agentic-workflow-architecture.web.app/mcp
```

Assistants that run in the cloud (claude.ai, ChatGPT, Le Chat) can then add the address as a custom connector without a tunnel. [`docs/guides/connect-ai-assistants.md`](../docs/guides/connect-ai-assistants.md) gives the steps.

## What runs

| Setting | Value | Why |
|---|---|---|
| Image | `apps/mcp-server/Dockerfile`, built from the repository root | The server reads the SDK, the views and the claims example |
| `AWA_MCP_PUBLIC_URL` | `https://agentic-workflow-architecture.web.app/mcp` | Public mode: the server answers only its own host names |
| `AWA_MCP_ALLOWED_HOSTS` | The Cloud Run addresses of the service | Firebase Hosting and direct calls reach the service by those names |
| `AWA_MCP_RATE_TRUSTED_PROXIES` | `2` | Firebase Hosting writes the client's address into `X-Forwarded-For`, then Cloud Run's front end appends Hosting's: the server reads the entry Hosting wrote |
| Rate limits | The server's defaults: 60 requests a minute (burst 20) and 20 simulations a minute (burst 10) per client and instance | An assistant in a normal session never reaches them. With 10 instances the ceiling for one client is ten times that |
| `AWA_MCP_API_KEYS` | Optional: SHA-256 hashes of the API keys | A client with a key gets ten times the budget. From the workflow: a repository variable or secret of the same name, if set |
| Instances | 0 to 10, 8 requests at once each, 1 CPU, 1 GiB | The server is stateless and answers in JSON, without streaming. Cloud Run's concurrency equals the server's own limit (`AWA_MCP_MAX_CONCURRENT`), so a request Cloud Run accepts is never refused by the server |
| Access | Public, no authentication; optional API keys raise the limits | Every tool is read-only and runs in simulation |

## Rate limits and API keys

The server limits each client itself ([apps/mcp-server/README.md, Rate limits and API keys](../apps/mcp-server/README.md#rate-limits-and-api-keys)). The limits are per instance: the buckets live in memory and the service keeps no state. To change one, set it on the service; deployments keep it:

```bash
gcloud run services update awa-mcp --project agentic-workflow-architecture --region europe-west1 \
  --update-env-vars "AWA_MCP_RATE_PER_MINUTE=120,AWA_MCP_RATE_HEAVY_PER_MINUTE=40"
```

To give someone a higher budget, make a key in `apps/mcp-server`:

```bash
npm run key:new
```

It prints the key and its hash. Send the key to the person once, over a private channel; they send it as `Authorization: Bearer <key>` (a custom connector's header, or `"headers"` in an MCP client's configuration). Put only the hash on the service; several are separated by commas, so the command names another separator (`^@^`):

```bash
gcloud run services update awa-mcp --project agentic-workflow-architecture --region europe-west1 \
  --update-env-vars "^@^AWA_MCP_API_KEYS=<hash>,<another hash>"
```

To revoke a key, set the list without its hash (`--remove-env-vars AWA_MCP_API_KEYS` removes them all). The workflow sets the list from a repository variable or secret named `AWA_MCP_API_KEYS` when one exists, and otherwise leaves the service's list as it is.

### Check the rate limits

Once after each deployment that changes the platform, check that the server tells clients apart. From your machine, send 25 requests through Hosting, each with a different forged `X-Forwarded-For`:

```bash
for i in $(seq 1 25); do
  curl -s -o /dev/null -w '%{http_code} ' -X POST https://agentic-workflow-architecture.web.app/mcp \
    -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' \
    -H "X-Forwarded-For: 10.0.0.$i" -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
done; echo
```

Expected: about 20 times `200`, then `429`. Then your address is your client, and the forged entries are ignored. If every answer is `200`, the server is not reading your address (or the requests went to several instances): send them again; if it persists, the header has another shape than `<client>, <Hosting>`, and `AWA_MCP_RATE_TRUSTED_PROXIES` must change. If every answer after the first few is `429` for everyone, the server reads a shared address: set it to `1` until fixed. Wait a minute before using the server from the same address.

## Checking the image locally

```bash
docker build -f apps/mcp-server/Dockerfile -t awa-mcp .
```

```bash
docker run --rm -p 8080:8080 -e AWA_MCP_PUBLIC_URL=https://agentic-workflow-architecture.web.app/mcp -e AWA_MCP_RATE_TRUSTED_PROXIES=2 awa-mcp
```

```bash
curl -s -X POST http://127.0.0.1:8080/mcp -H 'Host: agentic-workflow-architecture.web.app' -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

Repeat the last command 25 times with `-H 'X-Forwarded-For: 203.0.113.7, 66.249.1.1'`: the 21st answers `429` with `Retry-After`. This was checked on 3 December 2026 against the image built from this repository: 20 requests then `429` for one client, whatever entries it forged on the left; another client served; 25 requests with an API key all served, a wrong key limited like no key; 10 simulations then `429` naming the call; a request with one entry (as straight to `run.app`) limited by that entry; and nothing but the start line in the container's output.
