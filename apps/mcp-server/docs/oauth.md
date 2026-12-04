# OAuth for the AWA MCP server

The public server needs no sign-in: it holds no data and no account, every tool is read-only and declared `noauth`, and rate limits per client protect it (see [README.md](../README.md#rate-limits-and-api-keys)). Some connector directories ask for OAuth all the same. This page says what the MCP specification requires, which parts this deployment would need, and the steps. Nothing here is built yet.

**Conclusion.** Do not build an authorization server. When a directory requires OAuth, put a hosted authorization server in front (Auth0 is the option that supports what MCP clients use today: Client ID Metadata Documents, Dynamic Client Registration and the `resource` parameter), and make the AWA server a resource server that verifies the JWTs it issues. Serve the OAuth-protected endpoint at a second address, `/mcp/auth` for example, so that `/mcp` stays open to everyone without an account. Google Identity Platform is not a fit on its own: it signs users in to your applications, but nothing we found shows it acting as an OAuth authorization server for third-party MCP clients.

## What the specification requires

From the current revision, [2026-07-28, Authorization](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization/index) (the earlier [2025-11-25](https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization) says the same on each point below, except that it did not yet call Dynamic Client Registration deprecated and had no `iss` row). Read on 3 December 2026 from the specification's source.

| Requirement | Who | Wording |
|---|---|---|
| Authorization is optional | everyone | "Authorization is **OPTIONAL** for MCP implementations." When supported, an HTTP transport **SHOULD** conform to the specification |
| OAuth 2.1 | authorization server | **MUST** implement OAuth 2.1 for confidential and public clients |
| Protected Resource Metadata ([RFC 9728](https://datatracker.ietf.org/doc/html/rfc9728)) | MCP server | **MUST** implement it; the document **MUST** list at least one server in `authorization_servers` |
| Where the metadata is found | MCP server | **MUST** offer at least one of: `resource_metadata` in the `WWW-Authenticate` header of a 401, or the well-known URI, at the endpoint's path (`/.well-known/oauth-protected-resource/mcp`) or at the root ([Authorization Server Discovery](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization/authorization-server-discovery)) |
| Authorization server metadata | authorization server | **MUST** provide [RFC 8414](https://datatracker.ietf.org/doc/html/rfc8414) metadata or OpenID Connect Discovery; PKCE support is read from `code_challenge_methods_supported`, and a client **MUST** refuse to proceed without it |
| Client registration | authorization server and client | Client ID Metadata Documents **SHOULD** be supported; Dynamic Client Registration ([RFC 7591](https://datatracker.ietf.org/doc/html/rfc7591)) **MAY** be, and "is deprecated and retained for backwards compatibility". Clients try, in order: pre-registered credentials, Client ID Metadata Documents, Dynamic Client Registration, then ask the user ([Client Registration](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization/client-registration)) |
| Resource indicators ([RFC 8707](https://www.rfc-editor.org/rfc/rfc8707.html)) | client | **MUST** send `resource`, the canonical address of the MCP server, in authorization and token requests |
| Tokens | MCP server | **MUST** validate access tokens (OAuth 2.1 section 5.2) and that they were issued for it as the audience; **MUST NOT** accept or pass on any other token; an invalid or expired token **MUST** get 401 |
| Scopes | MCP server | **SHOULD** name the needed `scope` in `WWW-Authenticate`; 403 with `insufficient_scope` for a token that lacks one |
| `iss` in the authorization response ([RFC 9207](https://datatracker.ietf.org/doc/html/rfc9207)) | authorization server | **SHOULD** (new in 2026-07-28, expected to become **MUST**) |

## Options for this deployment

| Option | Authorization server | Fit |
|---|---|---|
| **Auth0** | Hosted. Its MCP support covers Client ID Metadata Documents and Dynamic Client Registration (tenant settings) and honours the RFC 8707 `resource` parameter when no `audience` is given, with its Resource Parameter Compatibility Profile ([Auth0: registering MCP clients with CIMD](https://auth0.com/blog/registering-mcp-clients-with-cimd-in-auth0), [CIMD or DCR](https://auth0.com/blog/cimd-vs-dcr-mcp-registration/)) | Best fit: nothing to run, every registration path MCP clients use. Check the tenant setting names in the dashboard: Auth0's pages differ on them |
| WorkOS AuthKit, Stytch, Descope | Hosted, with MCP-specific guides ([WorkOS on MCP authorization](https://workos.com/blog/what-is-mcp-authorization)) | Same shape as Auth0; not checked in detail |
| Keycloak | Self-hosted, Dynamic Client Registration | One more service to run, patch and back up: against the aim of a stateless server |
| Google Identity Platform | Sign-in for your own applications (Firebase ID tokens). Google's own remote MCP servers support neither Dynamic Client Registration nor Client ID Metadata Documents: their documentation asks users to create an OAuth client by hand ([Google Cloud: authentication for MCP servers](https://docs.cloud.google.com/mcp/set-up-authentication-mcp-servers)) | Only as the login behind an authorization server of our own (an "OAuth proxy"): that is building an authorization server. Not now |

In every option the AWA server is a **resource server**: it never sees a password, keeps no session and stores no token. It checks a JWT's signature against the authorization server's public keys (JWKS, fetched and cached), its issuer, its audience (the server's own address), its expiry, and the scope.

## Steps, when a directory requires it

1. **Authorization server.** Create an Auth0 tenant (EU region). Create an API whose identifier is the protected address, `https://agentic-workflow-architecture.web.app/mcp/auth`, with one scope, `awa:use`. Turn on Client ID Metadata Document registration, Dynamic Client Registration and the Resource Parameter Compatibility Profile. Allow sign-in with an email link or a social login; ask for no other personal data.
2. **Protected Resource Metadata.** Serve at `/.well-known/oauth-protected-resource/mcp/auth`:

   ```json
   {
     "resource": "https://agentic-workflow-architecture.web.app/mcp/auth",
     "authorization_servers": ["https://<tenant>.eu.auth0.com/"],
     "scopes_supported": ["awa:use"],
     "bearer_methods_supported": ["header"]
   }
   ```

   Add a Firebase Hosting rewrite for `/.well-known/oauth-protected-resource/**` and `/mcp/auth` to the Cloud Run service in `firebase.json`.
3. **The protected endpoint.** In `src/http.js`, answer `POST /mcp/auth` as `/mcp`, after checking `Authorization: Bearer <JWT>` with [`jose`](https://github.com/panva/jose) (`createRemoteJWKSet`, `jwtVerify` with `issuer`, `audience` and `algorithms: ['RS256']`) and the `awa:use` scope. Without a valid token: 401 with `WWW-Authenticate: Bearer resource_metadata="https://agentic-workflow-architecture.web.app/.well-known/oauth-protected-resource/mcp/auth", scope="awa:use"`. A valid token lifts the client to the API-key budget, keyed by the token's `sub`. Configuration: `AWA_MCP_OAUTH_ISSUER` and `AWA_MCP_OAUTH_AUDIENCE`; without them the endpoint answers 404.
4. **Tests.** A local JWKS and tokens signed in the test: a valid token is served; a wrong issuer, audience, expired token, missing scope or a token signed by another key is refused with 401 or 403 and the right `WWW-Authenticate`; `/mcp` stays open; no token is logged.
5. **Declarations.** For the directory that asked: the protected address, `securitySchemes` with `oauth2` and the scope on each tool for that endpoint (the open endpoint keeps `noauth`), and the privacy notice: the authorization server holds the account (an email address), and the AWA server sees only the token's subject identifier, in memory, for the rate limit.
6. **Check** with the MCP Inspector against the protected address: discovery, registration, sign-in, a tool call; then in the directory's own test tool.

Sources: the specification pages above, read from the [specification repository](https://github.com/modelcontextprotocol/modelcontextprotocol/tree/main/docs/specification) on 3 December 2026; the Auth0, WorkOS and Google pages were read through search results, and their exact settings should be checked in each product before step 1.
