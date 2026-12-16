# Deploy AgriSense AI

This repository includes a Render Blueprint in `render.yaml`. It builds the React interface and serves it with the Django API on one HTTPS domain. Authentication therefore uses the same secure session cookie in production.

## Deploy on Render

1. Push the repository to GitHub.
2. In Render, choose **New → Blueprint** and select the GitHub repository.
3. Render reads `render.yaml`, creates the `agrisense-ai` web service and `agrisense-db` PostgreSQL database, then generates `SECRET_KEY` automatically.
4. Open the generated `onrender.com` URL after the first build completes.

The service runs migrations on startup and uses PostgreSQL whenever `DATABASE_URL` is provided. Locally, it continues to use SQLite.

## Important hosting note

The leaf-disease model uses PyTorch and downloads its public Hugging Face model when the first leaf image is checked. A 512 MB free instance is useful for a demo, but it can start slowly or run out of memory during model loading. For reliable disease detection, choose a larger paid service or deploy that model as a separate inference service.

Render's free Postgres database is appropriate for a demo only: it expires after 30 days. Use a paid database and back up data before production use.
