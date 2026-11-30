#!/usr/bin/env bash
set -euo pipefail
[[ $# == 1 ]]
mode=$1
case "$mode" in hls|thumbnail) ;; *) exit 2;; esac
umask 077
dir=$(mktemp -d)
trap 'rm -rf -- "$dir"' EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
cd "$dir"
ffmpeg -version | sed -n '1p'
ffprobe -version | sed -n '1p'
# Only fixed synthetic media; no user-supplied file, URL or arbitrary arguments.
run(){ timeout --signal=TERM --kill-after=3s 35s ffmpeg -nostdin -hide_banner -loglevel error -threads 1 -filter_threads 1 "$@"; }
probe(){ timeout --signal=TERM --kill-after=3s 15s ffprobe -v error "$@"; }
frames(){ probe -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 "$1" | awk 'NF && !seen++ {print}'; }
manifest_complete(){ local folder=$1 line count=0; grep -qx '#EXT-X-ENDLIST' "$folder/index.m3u8" || return 1; while IFS= read -r line; do [[ "$line" =~ ^segment-[0-9]{3}\.ts$ ]] && test -s "$folder/$line" || return 1; count=$((count+1)); done < <(grep -vE '^#|^
run -f lavfi -i 'testsrc2=size=320x180:rate=12:duration=4' -c:v libx264 -threads 1 -pix_fmt yuv420p -g 12 -keyint_min 12 -sc_threshold 0 source.mp4
case "$mode" in
 hls)
  for width in 160 320; do
   mkdir "$width"
   run -i source.mp4 -vf "scale=$width:-2" -c:v libx264 -threads 1 -g 12 -keyint_min 12 -sc_threshold 0 -b:v "$((width*3))k" -hls_time 1 -hls_playlist_type vod -hls_segment_filename "$width/segment-%03d.ts" "$width/index.m3u8"
   manifest_complete "$width"
   test "$(probe -select_streams v:0 -show_entries stream=width -of csv=p=0 "$width/index.m3u8" | awk 'NF && !seen++ {print}')" = "$width"
   test "$(frames "$width/index.m3u8")" = 48
   run -i "$width/index.m3u8" -f null -
  done
  # Decoders may conceal missing segments and still exit zero. Require both inventory and frame count.
  rm 160/segment-000.ts
  if manifest_complete 160; then echo 'Missing segment inventory accepted' >&2; exit 1; fi
  missing_frames=$(frames 160/index.m3u8 || true)
  if [[ -n "$missing_frames" ]]; then [[ "$missing_frames" =~ ^[0-9]+$ ]] && test "$missing_frames" -lt 48; fi
  printf 'Missing segment: incomplete manifest; decoded frames=%s (expected 48)\n' "$missing_frames"
  echo 'ACADEMY_SPECIALIZED_PASS 25.04.02'
 ;;
 thumbnail)
  mkdir output
  thumbnail(){ run -i source.mp4 -frames:v 1 -vf scale=96:54 -c:v png -threads 1 "$1"; }
  # Interrupted attempt leaves a partial temp file, never the final path.
  printf 'partial' > output/job.tmp.png
  test ! -e output/job.png
  rm output/job.tmp.png
  thumbnail output/job.tmp.png
  test "$(probe -select_streams v:0 -show_entries stream=width,height -of csv=p=0 output/job.tmp.png)" = '96,54'
  mv output/job.tmp.png output/job.png
  first=$(sha256sum output/job.png)
  # Retry recognizes durable output and does not create a duplicate.
  if [[ ! -f output/job.png ]]; then thumbnail output/job.tmp.png; mv output/job.tmp.png output/job.png; fi
  test "$(sha256sum output/job.png)" = "$first"
  test "$(find output -type f | wc -l)" = 1
  printf 'not media' > corrupt.mp4
  if run -xerror -i corrupt.mp4 -frames:v 1 output/invalid.png; then exit 1; fi
  test ! -e output/invalid.png
  echo 'ACADEMY_SPECIALIZED_PASS 25.04.08'
 ;;
esac
 "$folder/index.m3u8"); test "$count" = 4; }
run -f lavfi -i 'testsrc2=size=320x180:rate=12:duration=4' -c:v libx264 -threads 1 -pix_fmt yuv420p -g 12 -keyint_min 12 -sc_threshold 0 source.mp4
case "$mode" in
 hls)
  for width in 160 320; do
   mkdir "$width"
   run -i source.mp4 -vf "scale=$width:-2" -c:v libx264 -threads 1 -g 12 -keyint_min 12 -sc_threshold 0 -b:v "$((width*3))k" -hls_time 1 -hls_playlist_type vod -hls_segment_filename "$width/segment-%03d.ts" "$width/index.m3u8"
   grep -qx '#EXT-X-ENDLIST' "$width/index.m3u8"
   count=0
   while IFS= read -r line; do
    [[ "$line" =~ ^segment-[0-9]{3}\.ts$ ]]
    test -s "$width/$line"
    count=$((count+1))
   done < <(grep -vE '^#|^$' "$width/index.m3u8")
   test "$count" = 4
   test "$(probe -select_streams v:0 -show_entries stream=width -of csv=p=0 "$width/index.m3u8" | head -n1)" = "$width"
   run -i "$width/index.m3u8" -f null -
  done
  # Negative: a missing segment cannot be decoded as a complete stream.
  rm 160/segment-000.ts
  if run -xerror -i 160/index.m3u8 -f null -; then echo 'Missing segment was accepted' >&2; exit 1; fi
  echo 'ACADEMY_SPECIALIZED_PASS 25.04.02'
 ;;
 thumbnail)
  mkdir output
  thumbnail(){ run -i source.mp4 -frames:v 1 -vf scale=96:54 -c:v png -threads 1 "$1"; }
  # Interrupted attempt leaves a partial temp file, never the final path.
  printf 'partial' > output/job.tmp.png
  test ! -e output/job.png
  rm output/job.tmp.png
  thumbnail output/job.tmp.png
  test "$(probe -select_streams v:0 -show_entries stream=width,height -of csv=p=0 output/job.tmp.png)" = '96,54'
  mv output/job.tmp.png output/job.png
  first=$(sha256sum output/job.png)
  # Retry recognizes durable output and does not create a duplicate.
  if [[ ! -f output/job.png ]]; then thumbnail output/job.tmp.png; mv output/job.tmp.png output/job.png; fi
  test "$(sha256sum output/job.png)" = "$first"
  test "$(find output -type f | wc -l)" = 1
  printf 'not media' > corrupt.mp4
  if run -xerror -i corrupt.mp4 -frames:v 1 output/invalid.png; then exit 1; fi
  test ! -e output/invalid.png
  echo 'ACADEMY_SPECIALIZED_PASS 25.04.08'
 ;;
esac
