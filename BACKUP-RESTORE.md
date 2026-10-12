# Project backup and recovery

Backup date: 2026-10-12 (Asia/Shanghai).
Private repository: https://github.com/samsusan936602-pixel/wildpath-outdoor-store
Branch: codex/wildpath-static-store

## Restore from GitHub

Clone the repository into a new working directory. Checkout the branch above, restore .env.local and .env.production from the local .local-deployment directory, then run npm ci. Use npm run dev for development. Run npm test and npm run build before preparing a deployment.

The source backup includes the existing Git history, current uncommitted changes, product data, images and documentation. A GitHub release stores supplementary design/session/browser evidence. Dependencies, Next.js/static build outputs, downloaded source caches and old generated deployment archives are reproducible artifacts and are excluded. Environment files and private SSH keys are excluded from GitHub.

## Server work

Existing migration documentation identifies orsenva.com and Alibaba Cloud IP 47.85.90.246. Documented service: orsenva; Nginx configuration: /etc/nginx/conf.d/orsenva.conf; systemd unit: /etc/systemd/system/orsenva.service; release root: /var/www/orsenva/releases; active release link: /var/www/orsenva/current.

These paths come from migration documentation and have not been verified on the live host during this backup. SSH access with the tested local keys was denied. Local SSH credentials remain in C:/Users/app/.ssh. Confirm the correct login user and key before server changes.

Changes made directly on the server should also be committed back to GitHub to keep the repository current. GitHub edits do not automatically imply server deployment; confirm or establish the deployment workflow before publishing a change.
