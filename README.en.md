# Bitcoin Node Dashboard

[Deutsch](README.md) | English

A lightweight, read-only web dashboard for Bitcoin Core. It displays synchronization,
peers, the mempool, fee estimates, network traffic and the latest block. It also
provides host metrics, alerts and checks for new Bitcoin Core versions. BTCNodes
provides a separately identified external directory status, not our own live port test.

![Python](https://img.shields.io/badge/Python-3.11%2B-3776ab)
![Bitcoin Core](https://img.shields.io/badge/Bitcoin%20Core-31.x-f7931a)

[Required packages for host, Docker, AMD64 and ARM64](docs/en/DEPENDENCIES.md)

[Local ARM64 and Raspberry Pi installation tests with QEMU](docs/en/QEMU_TESTS.md)

## Features

- Automatic retry of public read requests after a rate-limit pause, with a visible status notice
- [Multiple nodes](docs/en/MULTI_NODE.md) with a node selector, independent SQLite histories and encrypted collector connections
- Known P2P addresses (New/Tried) and active connections as bars and separately scaled histories; addresses are not treated as unique nodes
- P2P message traffic, confirmed fee bands and full block utilization with history and explanatory notes ([details](docs/en/NODE_INSIGHTS.md))
- Multi-platform containers for AMD64 and ARM64 / Raspberry Pi with 64-bit Linux ([requirements and builds](docs/en/ARM64.md))
- Peer software, service flags, connection types, daily traffic comparison with peer counts and upload peaks, and the last 20 recorded blocks ([details](docs/en/NODE_INSIGHTS.md))
- Weekly traffic comparison, CSV report, IPv4/IPv6/Tor history and daily block statistics
- German, English, Spanish, Brazilian Portuguese, Simplified Chinese and Russian UI with a dashboard and admin language selector ([translations](docs/en/TRANSLATIONS.md)).
- No external Python packages for basic operation; real-time ZMQ optionally needs `python3-zmq`.
- Fixed, read-only RPC queries through `bitcoin-cli`; no general RPC forwarding to the browser.
- Local listener on `127.0.0.1:8787`; Bitcoin RPC and its authentication cookie stay on the server.
- External BTCNodes directory status with a five-minute cache; unlisted nodes are not treated as offline.
- SQLite history covering one hour through one year.
- Event timeline, known collection gaps and bounded read-only RPC backfill of missing block statistics.
- Under **Analysis**, chain tips from `getchaintips` as a snapshot, plus separately counted, locally observed block disconnections in the selected period.
- Optional local ZMQ block and mempool events, minute counters and live browser updates via SSE with polling fallback.
- Daily UTXO statistics, historical block sizes and confirmed transaction rates.
- Periodic mempool cluster, RBF and CPFP analysis, plus fee buckets by transactions and virtual bytes.
- Separate IPv4, IPv6 and Tor peer counts with in/out directions and addresses reported by the node; the configured public P2P IP is used as a labeled fallback.
- Peer quality by network: median connection duration and ping, most common P2P protocol version, v2 transport count and observed connections ended in the last hour. Other peers' IP addresses are not sent to the browser.
- Global server IPv6 displayed separately, even when Bitcoin Core does not report it as a P2P address.
- Tor onion address as node identity, explicitly distinguished from a Bitcoin protocol ID.
- Automatic retention and aggregation of chart data.
- Responsive desktop and mobile UI with node status, system metrics, version checks and uptime on Overview, plus Network, Analysis and History tabs.
- Systemd hardening and a Plesk reverse proxy example.
- Local web installer for systemd-based Linux servers.
- Integrated protected administration at `/admin`.
- Editable operational settings at `/admin`; `.env` in the dashboard state directory with protected confidential fields.
- Updates as isolated systemd jobs with validated helpers and rollback.
- Automatic dashboard downloads from verified GitHub release assets.
- Root-owned update cache at `/var/cache/bitcoin-dashboard-updates` rather than a user home directory.
- Bitcoin Core archive uploads with official GPG signature and SHA-256 verification.
- Docker Compose for host nodes, separate stacks and optional all-in-one nodes.
- CPU, RAM, disk and bitcoind uptime monitoring with history.
- Alerts with grace periods, repeat cooldowns, recovery messages, email and HTTPS webhooks.
- Version comparison against the official Bitcoin Core download page.

## Requirements

- Linux with Python 3.11 or newer.
- A running Bitcoin Core node with its RPC server enabled.
- Local `bitcoin-cli`.
- Service user access to the Bitcoin RPC cookie.
- Optional Plesk/Apache and an HTTPS subdomain.
- Optional `python3-zmq` and `zmqpubsequence` for real-time data.

The defaults match the original installation:

```text
User:         btc
bitcoin-cli:  /home/btc/bin/bitcoin-cli
Datadir:      /home/btc/bitcoin-data
RPC cookie:   /home/btc/bitcoin-core/.bitcoin/.cookie
Web service:  127.0.0.1:8787
P2P address:  217.160.16.224:8333
```

Dashboard configuration is stored at `/var/lib/bitcoin-dashboard/.env`, linked as
`.env` from the project directory. Operational settings can be edited through
`/admin`; protected service and RPC settings require local root access.

Container deployments can use `compose.host-node.yaml`, `compose.yaml` or
`compose.all-in-one.yaml`. See [Docker](docs/en/DOCKER.md) for differences and update commands.

## Installation and migration

Since 1.24 the host installation uses root-owned code under `/opt/bitcoin-dashboard`, a dedicated `bitcoin-dashboard` account and restricted local RPC credentials. Existing installations require one bootstrap from a verified release. This restarts the dashboard and local Core while preserving history and the datadir.

Complete commands: [security migration](docs/en/SECURITY.md). Never run root helpers from a writable user checkout.

## Updating

After the one-time migration, update through the admin UI or as root:

```bash
sudo /usr/local/sbin/update-bitcoin-dashboard
```

Only root can manage the update repository and optional token in `/etc/bitcoin-dashboard-updater.conf`. The public repository needs no token. [Details and Core updates](docs/en/UPDATES.md).

## HTTP endpoints

| Endpoint | Purpose |
|---|---|
| `/` | Dashboard |
| `/api/dashboard` | Aggregated node data as JSON |
| `/api/history?range=24h` | Aggregated historical samples |
| `/api/timeline?range=24h` | Events and data-quality notices for the selected period |
| `/api/analytics?range=24h` | Block, UTXO and mempool analysis |
| `/api/protocol-history?range=24h` | Message traffic and block charts from SQLite |
| `/api/alerts` | Currently active alerts |
| `/api/admin/upload/bitcoin` | Protected Bitcoin Core archive upload |
| `/api/admin/logs/dashboard`, `/api/admin/logs/bitcoin` | Recent update log lines, admin authentication required |
| `/api/admin/config` | View and save permitted operational settings, admin authentication required |
| `/admin` | Password-protected administration |
| `/healthz` | Local functionality and RPC check |

There is no endpoint that accepts arbitrary Bitcoin Core RPC methods or arguments.

## Documentation

- [Installation and operation](docs/en/INSTALLATION.md)
- [Architecture](docs/en/ARCHITECTURE.md)
- [Database and data volume](docs/en/DATABASE.md)
- [Web installation](docs/en/WEB_INSTALLATION.md)
- [Docker](docs/en/DOCKER.md)
- [All-in-one shell installation](docs/en/SHELL_DOCKER.md)
- [All-in-one with Plesk](docs/en/PLESK_DOCKER.md)
- [Secure updates](docs/en/UPDATES.md)
- [Alerts and system monitoring](docs/en/ALERTS.md)
- [Configuration and .env migration](docs/en/CONFIGURATION.md)
- [Real-time local ZMQ and SSE](docs/en/REALTIME.md)
- [Security](docs/en/SECURITY.md)
- [Languages](docs/en/TRANSLATIONS.md)
- [Test coverage and public updates](docs/en/TESTING.md)
- [GitHub Packages / container images](docs/en/PACKAGES.md)
- [Roadmap](docs/en/ROADMAP.md)
- [Full changelog](CHANGELOG.en.md)

## Development and tests

```bash
python3 -m py_compile app.py
python3 -m unittest discover -s tests -v
python3 tools/check_documentation.py
```

## License

Copyright (C) 2026 Hardy (todo1971) <hb@308-arms.de>. Original project code and documentation are
licensed under the **GNU General Public License, version 3 only**
(`GPL-3.0-only`). Full text: [LICENSE](LICENSE); notices: [NOTICE](NOTICE).
The program is provided without warranty. Third-party components, including
Bitcoin Core, Python and base images, retain their respective licenses.
