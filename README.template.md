# Foundation UI — Platform Admin

A ready-to-deploy administration interface for SaaS platforms built on the iQ Key Value stack.
Platform operators get a single, secure surface to manage every tenant, user, and commercial
entity across the entire platform — without touching the tenant-facing product.

![CI](https://img.shields.io/github/actions/workflow/status/IQKV/foundation-ui-platform-admin/ci.yml?label=CI)
![License](https://img.shields.io/github/license/IQKV/foundation-ui-platform-admin)

---

## What this is

When you run a multi-tenant SaaS product, you need an internal control plane that sits
above all tenants. This is that control plane. It is **not** the app your customers log
into — it is the app your operators log into to manage everything those customers do.

Access requires the `PLATFORM_ADMIN` authority. Everyone else is redirected away.

---

## What operators can do

### Identity & access

Operators can look up any user on the platform, see their full profile, which organizations
they belong to, what authorities they hold, and which external (OIDC) identities are linked
to their account. From the same screen they can edit profile details, reset a password,
ban or unban an account, lock or unlock it, grant or revoke platform-level authority, and
force-unmerge a stuck OIDC identity when a user needs account recovery help.

### Organizations & members

Every tenant organization is visible in a searchable, filterable list. Operators can open
an organization and see its overview, full member roster with their tenant-scoped roles
(owner, admin, member), billing configuration, active subscriptions, and any refunds on
record. Organization metadata and member roles can be edited directly.

### Invitations

Operators can see all pending invitations across the platform, propose new ones, edit
existing ones, and revoke them when needed.

### Subscriptions & billing

The subscriptions list gives a platform-wide view of every active, paused, or cancelled
subscription with search and status filtering. Operators can cancel, pause, or reactivate
a subscription and update its quantity. The plan catalog is fully manageable: create new
plans, edit pricing and details, delete obsolete ones.

### Refunds

A dedicated refunds section lets operators review refund requests and their details across
all tenants.

### Announcements

Operators can draft, publish, edit, and delete platform-wide announcements. Announcements
support multiple translations so the same message reaches users in their own language.

### Audit & observability

The audit log gives a chronological record of significant actions taken across the platform.
The webhook log tracks every outbound webhook event — searchable by tenant, filterable by
status — with a detail view for each entry to help debug integration issues.

### Notifications

Operators receive in-app notifications delivered over WebSocket. A notification bell in the
navigation shows unread count and links to the full notification list.

### Operator account

Each operator manages their own profile and password from the account screen.

---

## Dashboard

The landing screen shows live count cards for total users, organizations, and active
subscriptions — each loading independently so a slow API call in one card never blocks
the others.

---

## Feature status

| Area                 | Status  | Notes                                         |
| -------------------- | ------- | --------------------------------------------- |
| Sign-in & session    | Done    | `PLATFORM_ADMIN` required; inactivity timeout |
| Dashboard            | Done    | Live count cards                              |
| Users                | Done    | Full lifecycle management + OIDC remediation  |
| Organizations        | Done    | Members, billing, subscriptions, refunds      |
| Invitations          | Done    | Propose, edit, revoke                         |
| Subscriptions        | Done    | Full lifecycle + quantity                     |
| Plan catalog         | Done    | Create, edit, delete                          |
| Announcements        | Done    | Multi-language publish flow                   |
| Audit logs           | Done    | Platform-wide                                 |
| Notifications        | Done    | In-app + WebSocket                            |
| Refunds              | Done    | List + detail                                 |
| Webhook logs         | Done    | Search, filter, detail                        |
| Operator account     | Done    | Profile + password                            |
| Impersonation        | Planned |                                               |
| System health / jobs | Planned |                                               |
| Advanced metrics     | Planned | MRR/ARR, growth charts                        |

---

## Deploying this for a new project

This repository is a GitHub template. Click **Use this template**, name your new repo,
and the first push will automatically clean up template scaffolding and promote this file
to `README.md`.

After that, three things need updating for your project:

1. The repo URL in Quick Start (`IQKV/foundation-ui-platform-admin` → your repo)
2. `VITE_API_SERVER_URL` in `.env.local` pointing at your API gateway
3. The authority role name if your platform uses a different identifier than `PLATFORM_ADMIN`

For everything else — setup, scripts, environment variables, architecture — see the
[developer README](README.boilerplate.md) that the template workflow preserved alongside this file.

---

## License

MIT — see [LICENSE](LICENSE).

## Contributing

[Contributing Guidelines](.github/CONTRIBUTING.md) · [Code of Conduct](.github/CODE_OF_CONDUCT.md)
