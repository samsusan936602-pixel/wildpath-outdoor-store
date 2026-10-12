# Preventive ASV Readiness Report

Date: 2026-09-02

## Scope and evidence boundary

No ASV PDF or CSV was available. This report is a preventive configuration assessment, not an ASV finding disposition and not a PCI compliance determination.

The review covered `orsenva.com`, a new DNS-only `scan.orsenva.com` host, the Alibaba Cloud origin, Nginx, and the deployed Next.js application. No secrets, credentials, private keys, or environment values were read into this report.

## Changes completed

1. Created `scan.orsenva.com` as a Cloudflare DNS-only A record that resolves to the real Alibaba Cloud origin. The host proxies to the same Next.js application as the main site; it is not a blank or bypass page.
2. Issued and installed a Let’s Encrypt certificate for `scan.orsenva.com`. The certificate renewer is enabled by Certbot.
3. Added Nginx response protections for `orsenva.com` and `scan.orsenva.com`:
   - `X-Content-Type-Options: nosniff`
   - `X-Frame-Options: SAMEORIGIN`
   - `Referrer-Policy: strict-origin-when-cross-origin`
   - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
   - removed the upstream `X-Powered-By` response header
4. Corrected the `makelora.service` Next.js process to bind port 3002 to `127.0.0.1`. Nginx continues to proxy its public hostname, so the application remains reachable through its intended HTTPS route.
5. Confirmed that the ORSC application’s legacy Stripe checkout routes return 404 on the scan hostname.

## Backups and controlled changes

Before Nginx changes, backups were written to:

- `/etc/nginx/backups/asv-preventive-20260902-185734/orsenva.conf`
- `/etc/nginx/backups/asv-preventive-20260902-185814-pre-cert/orsenva-scan.conf`
- `/etc/nginx/backups/asv-preventive-20260902-190208-headers/orsenva.conf`
- `/etc/nginx/backups/asv-preventive-20260902-190208-headers/orsenva-scan.conf`

Before the Makelora service change, a backup was written to:

- `/etc/systemd/system/backups/asv-preventive-20260902-190008/makelora.service`

Every Nginx change was checked with `nginx -t` before `systemctl reload nginx`.

## Verification evidence

- `scan.orsenva.com` is an A record to the origin with Cloudflare proxy disabled.
- Direct origin requests using the scan hostname return HTTP 301 on port 80 and HTTP 200 on HTTPS.
- TLS 1.0 and TLS 1.1 probes fail; TLS 1.2 and TLS 1.3 probes succeed.
- `orsenva.service`, `makelora.service`, and `nginx.service` are active.
- Source host listeners are Nginx on 80/443, SSH on 22, and application services only on loopback ports 3000, 3002, and 3101.
- The direct scan hostname serves the new headers and no longer sends `X-Powered-By`.

## Findings requiring action

### ASV-01: Public SSH is intentionally retained

Severity: Unresolved management-exposure risk

Evidence: `ss` shows `sshd` listening on public IPv4 and IPv6 port 22. The host firewall’s public zone allows the SSH service. The user explicitly requested that this access path remain available.

Impact: A future ASV scan may identify the public OpenSSH service and any applicable CVE or configuration finding. The SSH package version alone cannot be treated as vulnerable or safe without the actual ASV finding and the vendor backport evidence.

Required next step: Preserve the current SSH path as requested. Before any future restriction, verify Alibaba Cloud Workbench or another independent management channel, then restrict the cloud security group and host firewall to approved management sources. Do not use port hiding as a remediation.

### ASV-02: Cloud security-group exposure is not independently verified

Severity: High until externally verified

Evidence: The local firewall allows only SSH, HTTP, and HTTPS, and service listeners show only 22, 80, and 443 on public interfaces. However, the current Codex network uses a transparent middlebox, so its nonstandard-port TCP results cannot prove the origin’s actual Internet exposure. The required external `nmap -Pn -sV` tool is not installed in this environment.

Impact: Cloud security-group, load-balancer, or upstream rules could still expose ports that are not visible in the host firewall.

Required next step: In the Alibaba Cloud console, review every security group and load-balancer rule associated with the instance. Keep 80/443. Retain 22 only as currently authorized. Remove public inbound rules for 3000, 3002, 3101, 3389, 8443, 10022, databases, and broad All TCP/All Traffic rules unless an independently documented service requires them. Then run a real Internet-based Nmap probe from a trusted external network before requesting ASV scanning.

### ASV-03: Shared origin host contains other application services

Severity: High scope-management risk

Evidence: The server also runs other Nginx virtual hosts and an active `geranoveltis-checkout.service` on loopback port 3101. Those services share the same public IP as the scan hostname.

Impact: ASV scope can be affected by services hosted on the same externally reachable IP. Disabling or altering them without a service-owner decision could break unrelated sites.

Required next step: Decide whether the other domains and the active checkout sidecar belong in the same PCI scope. If not, move the scan target to a dedicated origin IP or server. Do not claim they are out of scope merely because they use different hostnames.

### APP-01: Customer identity and support records use browser-local storage

Severity: High before any real payment or customer-data deployment

Location: `components/customer-provider.tsx`, `lib/customer-storage.ts`

Evidence: account records, session state, password-derived records, orders, and support request metadata are persisted with `window.localStorage`.

Impact: Browser-local storage is not a production authentication or customer-data boundary. Any script running in the browser can access those records, and there is no server-side authorization or durable account control.

Required next step: Before connecting any payment processor or collecting real customer data, replace this design with server-side authentication, secure HTTP-only session cookies, server-side authorization, CSRF protection for state changes, and a protected data store.

## Package posture

The origin uses the Alibaba Cloud packaged Nginx build `1.24.0-3.0.1.2.al8.1`. Its vendor changelog contains backports for multiple 2026 CVEs, and the package manager did not report a newer Nginx, Node.js, or OpenSSH update during this check. Do not use the upstream-looking `1.24.0` string alone to dispute an ASV finding; compare each reported CVE to the vendor package advisory and changelog.

## Final conclusion

**C. 仍有失败风险或公网暴露无法由可信外部网络完成验证，不建议立即重新扫描。**

The scan hostname and baseline web controls are in place, but public SSH is intentionally retained, cloud-level exposure has not been independently confirmed, and the IP is shared with other services. A new ASV report is still required after the scope and cloud-rule checks are complete; this report does not assert PCI compliance.
