# notification/dto

## Overview
`POST /devices` va `DELETE /devices` kirish DTO'lari.

## Interface
- `RegisterDeviceDto` — `token`, `platform: DevicePlatform` [register-device.dto.ts:RegisterDeviceDto]
- `UnregisterDeviceDto` — `token` [unregister-device.dto.ts:UnregisterDeviceDto]
- Barrel eksport [index.ts]

## Invariants
- `token` bo'sh bo'lmagan matn, ko'pi bilan `DEVICE_TOKEN_MAX_LENGTH` (512) belgi [register-device.dto.ts:RegisterDeviceDto.token, ../notification.constants.ts:DEVICE_TOKEN_MAX_LENGTH]

## Side Effects
- None

## Verification
- Run: `pnpm test -- src/modules/notification` (hozircha `.spec.ts` yo'q)
