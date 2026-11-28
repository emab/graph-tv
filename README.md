# Graph TV

## https://graphtv.devbrown.com

## Description

An attempted recreation of this website: http://graphtv.kevinformatics.com/. It unfortunately went offline a while ago
and newer sites don't look as nice. This one needs a bit more work but the general functionality is the same.

The aim is to be able to search for a TV show and have all its seasons ratings shown on a pretty graph. It should be
easy to use and have a simplistic design.

## Stack

The app is powered by Next JS. I'm using Tailwind CSS for styling and D3 to draw a (hopefully) pretty graph.

Search and results are powered by [TMDB](https://www.themoviedb.org/). Thanks for a great API!

## Popular searches and privacy

Node 22.22.1 is specified in `.node-version` and the Docker image; its built-in
SQLite module stores popularity data. Docker Compose mounts a named volume at
`/app/data`. For other deployments, set `POPULARITY_DATA_DIR` to a persistent,
writable directory. Use one server/instance per database; do not share the
SQLite file across hosts or a network filesystem. Back up or delete the volume
according to the site's privacy and retention policies.

Popularity collection is **disabled by default** until all three environment
variables are set: `PRIVACY_CONTROLLER` (operator name), `PRIVACY_CONTACT`
(contact details), and `PRIVACY_POLICY_URL` (an HTTPS URL to the site's
complete privacy notice). Set them in `.env.prod` for Docker Compose. Review the
notice and the site's actual deployment with qualified EU privacy counsel
before enabling the feature; configuration alone does not establish legal
compliance. The notice should cover the operator, purposes, legal bases, user
rights, recipients, international transfers, retention and relevant contact
details. Review server, reverse-proxy, CDN and backup logging/retention too.

Visitors may accept or decline in Privacy settings and can withdraw later.
Only searches selected after consent are submitted. The server independently
checks that TMDB reports at least 100 ratings before recording a show. It stores
the show and a hash of a random browser identifier, not the search text or an IP
address in this database. Identifiers are pseudonymous, not anonymous. One
browser counts once per show; identifiers rotate on the next search after seven
days. The public
list requires five distinct identifiers in the last seven days and excludes
records less than 24 hours old. Browser identifiers are only an approximation of
distinct people; this is not abuse-resistant. Records expire after seven days
and are removed on requests or hourly while the server is running. Withdrawal
deletes that browser's records and keeps a hashed revocation marker for seven
days to prevent an in-flight request from recreating them. If deletion fails,
the browser retains the identifier for retry and stops collection immediately.

Heap and the Cloudflare Web Analytics script have been removed from the app.
Check whether the hosting/CDN provider injects any analytics independently.
TMDB provides show data and poster images, and a temporary TMDB guest session
is used when rating episodes. Recent shows are kept only in the current page
session. The site remembers a visitor's privacy choice in local storage.
