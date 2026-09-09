#!/usr/bin/env sh
set -eu

BASE_URL="${BASE_URL:-http://127.0.0.1:${WEB_PORT:-8080}}"
tmp_body="$(mktemp)"
cleanup() { rm -f "$tmp_body"; }
trap cleanup EXIT INT TERM

request_status() {
  curl -sS -o "$tmp_body" -w '%{http_code}' "$@"
}

health="$(curl -fsS "$BASE_URL/health")"
[ "$health" = '{"status":"ok"}' ]

root_status="$(request_status "$BASE_URL/")"
case "$root_status" in 2*|3*) ;; *) cat "$tmp_body" >&2; exit 1 ;; esac

projects_status="$(request_status "$BASE_URL/api/v1/projects")"
[ "$projects_status" = 200 ]

demos_status="$(request_status "$BASE_URL/api/v1/demos")"
[ "$demos_status" = 200 ]

admin_status="$(request_status "$BASE_URL/api/v1/admin/overview")"
[ "$admin_status" = 401 ]


printf 'health=%s\n' "$health"
printf 'root_status=%s\n' "$root_status"
printf 'projects_status=%s\n' "$projects_status"
printf 'demos_status=%s\n' "$demos_status"
printf 'admin_unauthenticated_status=%s\n' "$admin_status"

printf 'public_smoke=passed\n'
