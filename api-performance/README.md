# api-performance

[![API & Performance Tests](https://github.com/thesimrandhiman/Automation-Portfolio/actions/workflows/api-performance.yml/badge.svg)](https://github.com/thesimrandhiman/Automation-Portfolio/actions/workflows/api-performance.yml)

Postman/Newman and JMeter tests for [restful-booker](https://restful-booker.herokuapp.com/apidoc/index.html).
In CI the api runs as a docker service (`mwinteringham/restfulbooker`) so the load tests don't hit
the public one. [Reports](https://thesimrandhiman.github.io/Automation-Portfolio/api-performance/)

## postman

16 requests / 44 assertions - auth, full booking flow (create, get, search, put, patch, delete),
and negative cases. Schema checks on the responses and a response time check on every request.

```bash
npm ci
npm run test:api:public     # herokuapp
docker run -d -p 3001:3001 mwinteringham/restfulbooker
npm run test:api            # local
```

## jmeter

`jmeter/plans/booking-journey.jmx` - each user logs in, then loops list/create/get/search/patch/delete
with data from `jmeter/data/bookings.csv`. Scenarios are property files in `jmeter/scenarios`:

- smoke - 2 users, 30s
- load - 25 users, 3 min, runs on push and fails the build if over the limits
- stress - 100 users, nightly, report only
- spike - 150 users, manual, report only

```bash
npm run perf:smoke
npm run perf:local -- load
```

Needs JMeter 5.6.3 on PATH (or `JMETER_BIN`).

`scripts/check-thresholds.mjs` reads the jtl and checks p95/p99/error rate per endpoint against
`jmeter/thresholds.json`. /auth has a higher limit because it's the first call so it includes the
connection setup.

## bugs

- `POST /auth` wrong password -> 200 with `{"reason": "Bad credentials"}`
- `DELETE /booking/:id` -> 201
- `POST /booking` with missing fields -> 500 instead of 400

Tests tagged `[finding]` check the current (wrong) behaviour.

todo: baseline comparison instead of fixed limits, grafana, maybe try k6
