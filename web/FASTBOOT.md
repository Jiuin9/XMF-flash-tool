## Experimental Fastboot Web

This page implements a limited browser-native Fastboot protocol over WebUSB for desktop Chrome/Edge. It supports bulk Fastboot USB interface FF/42/03, `getvar`, `download`, partition capacity checks, and `flash` for only `boot`, `init_boot`, `recovery`, and `vendor_boot`.

## Limitations

This code is untested on real hardware and must not be considered safe or complete. WebUSB support, USB drivers, bootloader descriptors, vendor protocol extensions, signed boot, rollback, slot behavior, and firmware compatibility vary. The page does not back up partitions and cannot validate bootability or exact device model. It has no erase, unlock, reboot, Recovery, EDL, MTK, SPRD, Rockchip, or Allwinner support.

Host this directory over HTTPS or localhost. Opening a local file may prevent WebUSB access. Flashing can destroy data or brick a device; use only exact manufacturer-compatible images and official instructions.
