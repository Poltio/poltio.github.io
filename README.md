Varios SDK demo html pages

## Test cases and SDK previews

The pages under `test-cases/` load the SDK from `https://sdk-stage.poltio.com`, which serves the latest websdk PR deployed to Cloud Run.

To open a page against a specific PR, add `?sdk=<tag URL>`:

```
https://poltio.github.io/test-cases/2026.html?sdk=https://<branch-slug>---sdk-stage-734jdjokhq-ew.a.run.app
```

- The tag URL is in the deploy comment on the websdk PR. The branch slug is cut to 20 characters.
- Only `https://<slug>---sdk-stage-734jdjokhq-ew.a.run.app` is accepted. Anything else falls back to `sdk-stage.poltio.com`.
- `test-cases/sdk-host.js` keeps `?sdk=` on links between test pages.
- Check `window.POLTIO_SDK_HOST` in the console to see which host the page picked.
- `double-load/*`, `double-sdk-load.html` and `multi/spa.html` always use `sdk-stage.poltio.com`.
- Widget iframes still come from `www.poltio.com`, and sign-in for `/sdk/doctor` works on `sdk-stage.poltio.com` only.
- New test pages: load `sdk-host.js` first in `<head>` and read `window.POLTIO_SDK_HOST`, as the existing pages do.
