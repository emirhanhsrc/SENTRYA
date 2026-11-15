# LICENSE & SUPPLY-CHAIN COMPLIANCE AUDIT

## 1. Compliance Guarantee
SENTRYA is engineered under permissive open-source licenses (MIT and Apache 2.0). All proprietary, copyleft (GPL-3.0 / AGPL-3.0) and restrictive dependencies have been vetted and avoided or isolated behind process boundaries.

## 2. Permitted Permissive Licenses
- **MIT License**: `go2rtc`, `React`, `Vite`, `FastAPI`, `MUI`.
- **Apache License 2.0**: `Spring Boot`, `Flyway`, `Google GenAI SDK`.
- **PostgreSQL License**: `PostgreSQL`.
- **ISC License**: `Lucide Icons`.

## 3. Rejected Restrictive Packages
- **Ultralytics YOLO**: AGPL-3.0. Avoided; replaced with direct Gemini Vision API for cloud deployments.
- **MinIO**: AGPL-3.0. Avoided; local filesystem with PostgreSQL index used for recording retention.
- **Scrypted**: Complex multi-license plugins. Avoided in favor of clean `go2rtc` and custom backend.
