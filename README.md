# api-performance-suite

[![API & Performance Tests](https://github.com/YOUR_GITHUB_USERNAME/api-performance-suite/actions/workflows/api-performance.yml/badge.svg)](https://github.com/YOUR_GITHUB_USERNAME/api-performance-suite/actions/workflows/api-performance.yml)

API tests (Postman + Newman) and load tests (JMeter) for the
[restful-booker](https://restful-booker.herokuapp.com/apidoc/index.html) API.

In CI the API runs as a Docker service container (`mwinteringham/restfulbooker`), so the load tests
hit our own copy instead of the public herokuapp one. Reports are published here:
[latest reports](https://YOUR_GITHUB_USERNAME.github.io/api-performance-suite/)

## Postman / Newman

`postman/restful-booker.postman_collection.json` has 16 requests and 44 assertions:

- health check and auth
- the full booking flow: create, get, search, PUT, PATCH, delete, then check it's gone
- negative cases: no token, forged token, unknown id, invalid body

Responses are checked against a JSON schema. There's also a collection-level test that checks
response time on every request (500 ms locally, 2 s against the public API).

```bash
npm ci
npm run test:api:public                                # against herokuapp
docker run -d -p 3001:3001 mwinteringham/restfulbooker
npm run test:api                                       # against localhost:3001
```

## JMeter

One test plan (`jmeter/plans/booking-journey.jmx`). Each virtual user logs in once, then loops
through: list bookings → create → get → search → patch → delete. Think time is random, and the
test data comes from `jmeter/data/bookings.csv`. If the create step fails, the steps that depend
on it are skipped.

Scenarios are just property files:

| scenario | users | ramp-up | duration | in CI |
|---|---|---|---|---|
| smoke | 2 | 5s | 30s | |
| load | 25 | 30s | 3 min | every push/PR, fails the build on SLA breach |
| stress | 100 | 2 min | 4 min | nightly, report only |
| spike | 150 | 5s | 1 min | manual, report only |

```bash
npm run perf:smoke            # smoke against herokuapp (the only scenario allowed there)
npm run perf:local -- load    # needs the docker container running
```

After each run, `scripts/check-thresholds.mjs` reads the .jtl file and checks p95, p99 and error
rate per endpoint against `jmeter/thresholds.json`. In CI it also writes a summary table to the
Actions run page. For stress and spike it only reports and doesn't fail the build, since the point
of those runs is to see where it breaks.

`POST /auth` has a higher limit than the other endpoints. It's the first request for each user, so
it also includes the connection setup. On the first run against herokuapp it went over the default
limit for that reason alone.

You need JMeter 5.6.3 on your PATH, or set `JMETER_BIN`.

## Bugs found

| Endpoint | Issue |
|---|---|
| `POST /auth` | Wrong password returns 200 + `{"reason": "Bad credentials"}`, not 401 |
| `DELETE /booking/:id` | Returns 201 Created |
| `POST /booking` | Missing fields cause a 500 error instead of a 400 |

The tests check the current behaviour (they're the ones marked `[finding]`), so they'll fail if
the API gets fixed.

## TODO

- compare each run against a baseline instead of fixed limits
- send results to influxdb/grafana for the longer runs
- try the same journey in k6
