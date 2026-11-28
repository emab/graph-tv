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

Visitors can separately opt in to browser-only recent shows and aggregate
popularity counting. Both are off by default. Recent shows are kept
in local storage on the visitor's device, are not sent to Graph TV, and are
deleted when that option is turned off or the history is cleared.

For popularity counting, an opted-in show selection sends only its numeric show
ID to the app. The server verifies that TMDB reports at least 1,000 votes and
then increments a weekly per-show aggregate. It stores no per-selection event,
browser identifier, cookie, or IP address. Each weekly row contains only the
show ID, week bucket, total count, and TMDB-provided name, poster path, and
rating. Counts older than two weeks are deleted. The public list requires at
least 10 selections for a show in the current week; it does not show exact
counts and uses small random ordering jitter. This is aggregate storage, not a
guarantee that network requests are anonymous: the server and hosting, proxy,
or CDN infrastructure may process or log connection metadata. Review their
logging and retention settings. On startup, the service drops the former
browser-linked selection, consent, and revocation tables from the SQLite DB.

`PRIVACY_CONTROLLER`, `PRIVACY_CONTACT`, and `PRIVACY_POLICY_URL` configure the
operator and privacy-notice link displayed in settings. Set them in `.env.prod`
for Docker Compose. The API also depends on the TMDB API key. Keep the notice
accurate for the deployed services and review server, reverse-proxy, CDN and
backup logging/retention.

Heap and the Cloudflare Web Analytics script have been removed from the app.
Check whether the hosting/CDN provider injects any analytics independently.
TMDB provides show data and poster images, and a temporary TMDB guest session
is used when rating episodes. The site remembers a visitor's privacy choices
in local storage.
