# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

<<<<<<< HEAD
Bug fixes.

### Fixed
- Names in SMS are sent without links and are cut to 30 characters.
=======
### Added
- Clear messages for error codes ERR034 (banned proxy or VPN), ERR035 (daily international SMS limit) and ERR036 (emoji not supported).
- Error code ERR037 (HTTPS required).

### Fixed
- Decimal credit values (for example 1.5 credits per SMS) are now kept in the SMS log instead of failing. Upgrade step: run `npx prisma migrate deploy` (or `npx prisma db push`) once.
>>>>>>> fix/error-codes-034-037
- Uninstall and privacy requests from Shopify are now answered correctly when the store removed the app more than an hour after installing it.

### Added
- Integration name and version sent with requests.
- Automatic cleanup of old SMS logs.
- Support page and Sender ID page.
- Initial release: gateway login, settings, templates (English and Arabic), logs, help, status bar, order, fulfillment and customer SMS notifications, daily sync, welcome SMS and test SMS.

### Changed
- Public pages (home, privacy, support, Sender ID, not-found) follow the device light or dark setting. The app inside the Shopify admin keeps its light look: the admin has no dark mode.
- App and public pages simplified.
- Bug fixes.
