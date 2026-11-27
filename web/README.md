# XMF Flash Web prototype

A dependency-free static browser UI for local firmware file inventory and optional SHA-256 checks. This is intentionally **not a flashing implementation**.

## Run locally

Open `index.html` in a recent browser. File selection and the local checklist work without a server. SHA-256 uses `crypto.subtle`; browsers may require a secure context (`https://` or `localhost`) for Web Crypto.

## Included

- Responsive Chinese-language interface
- Local file selection / drag and drop; no file upload or network calls
- File name, byte size and modified date display
- Optional SHA-256 for files up to 256 MiB (uses whole-file Web Crypto digest)
- Downloadable JSON checklist report

## Not included

- USB discovery or device communication
- ADB, Fastboot, Recovery, EDL, BROM, FDL, RockUSB or FEL protocol implementation
- Partition reading/writing/erasing, bootloader unlock, firmware installation, or device compatibility validation

The desktop application is a Windows/Qt C++ program with OS USB drivers and platform-specific backends. A browser page cannot simply execute those native components. Do not treat this prototype as a recovery or flashing utility. Use vendor-supported instructions and tools for actual device maintenance.

## Publish with GitHub Pages

In the repository settings, enable GitHub Pages and select branch `web/browser-prototype` with folder `/web`, if that publishing option is available for the repository. GitHub Pages then serves `web/index.html`. Pages settings cannot be enabled by this static-file commit alone.
