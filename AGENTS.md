<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Project Architecture (Context for Agents)
**IMPORTANT:** This project (`tps-admin`) is strictly the **FRONTEND** (React/Next.js) of the backoffice. It does not contain a database or backend logic.
It communicates with an **external API** (the actual backend) which is expected to be running on `http://127.0.0.1:8000`.
