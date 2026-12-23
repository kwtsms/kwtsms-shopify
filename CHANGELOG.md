# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

Bug fixes.

### Fixed
- Names in SMS are sent without links and are cut to 30 characters.
- Uninstall and privacy requests from Shopify are now answered correctly when the store removed the app more than an hour after installing it.

### Added
- Integration name and version sent with requests.
- Automatic cleanup of old SMS logs.
- Support page and Sender ID page.
- Initial release: gateway login, settings, templates (English and Arabic), logs, help, status bar, order, fulfillment and customer SMS notifications, daily sync, welcome SMS and test SMS.

### Changed
- App and public pages simplified.
- Bug fixes.
