export function recipe(){return 'FROM alpine:3.22 AS build\nRUN mkdir /out && echo runtime >/out/app && echo synthetic >/build-only\nFROM alpine:3.22\nCOPY --from=build /out/app /app\n'}
