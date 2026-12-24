# Widget

Widget is a CLI that parses server logs. It saves an hour a day, unlike grep.

- **Small.** 118 bytes (measured with size-limit; see [benchmark](https://example.com/size)).
- **Fast.** 50% faster than grep ([benchmark](https://example.com/bench)).

## Example

```js
import { parse } from "widget";

parse("app.log"); //=> 42 entries
```

## Getting started

1. Run `pnpm install`.
2. Copy `.env.example` to `.env` and set `PORT=3000`.
3. Run `pnpm dev`.

## License and copyright

MIT, see [LICENSE](LICENSE). SPDX identifier is `MIT`; reuse metadata follows [REUSE](https://reuse.software/).

## Contributing and Code of Conduct

Read [CONTRIBUTING.md](CONTRIBUTING.md) for the DCO and contribution steps, and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) for behavior expectations.

## Security policy

Report a vulnerability privately as described in [SECURITY.md](SECURITY.md). Expect a response within two business days.

## Support and funding

Ask for help through [SUPPORT.md](SUPPORT.md), report bugs in the issue tracker, and see [FUNDING.yml](FUNDING.yml) for funding channels.

## Changelog

Release notes are generated from the commits; see [CHANGELOG.md](CHANGELOG.md).
