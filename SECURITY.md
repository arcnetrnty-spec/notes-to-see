# Security & Intellectual Property Policy

## Ownership
This repository and all source files are **All Rights Reserved** (proprietary). Copying, redistributing, or deploying this codebase without written permission is prohibited.

## Built-In Application Security
- Strict **Content-Security-Policy (CSP)** & anti-clickjacking headers via `vercel.json`
- Runtime Anti-Ad / Anti-Injection DOM Guard (`MutationObserver`)
- Hashed PIN storage & **AES-256-GCM + PBKDF2-SHA256** encrypted local backups
- Magic-byte verified & EXIF-stripped local avatar uploads

## Reporting a Vulnerability
If you discover a security vulnerability, please report it privately to the repository owner rather than opening a public issue.
