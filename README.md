# SocialFlow AI

Instagram automation SaaS - a premium single-page app (uz / ru / en).

## Files

- `socialflow-ai.html` - the whole app in one file (HTML + CSS + JS). No build tools and no dependencies.

## Run

Download `socialflow-ai.html` and open it in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Demo login: `admin@socialflow.ai` / `admin12345`

The app calls `/api/*`. If the API is not there, the app uses built-in demo data.
