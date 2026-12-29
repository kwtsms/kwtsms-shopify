# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Clear messages for more kwtSMS error codes.
- Integration name and version sent with requests.
- Automatic cleanup of old SMS logs.
- Support page and Sender ID page.

### Changed
- Names in SMS are sent without links and are cut to 30 characters.
- Decimal credits, for example 1.5 for one SMS, are kept in the SMS log. Run `npx prisma db push` once.
- Shopify API version 2026-07.
- Public pages follow the light or dark setting of the device.
- The Templates page fits a phone screen and counts SMS parts.

### Fixed
- Bug fixes.

### Initial release
- Gateway login, settings, templates (English and Arabic), logs, help, status bar, order, fulfillment and customer SMS notifications, daily sync, welcome SMS and test SMS.
