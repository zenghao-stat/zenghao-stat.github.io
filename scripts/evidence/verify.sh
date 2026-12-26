#!/bin/sh
set -eu
cd "$(dirname "$0")"
# 只信任预先确定的根证书，不能直接信任压缩包中声称的身份。
expected=A6379E7CECC05FAA3CBF076013D745E327BBBAA38C0B9AF22469D4701D18AABC
actual=$(openssl x509 -in root.pem -outform DER | openssl dgst -sha256 | awk '{print toupper($NF)}')
[ "$actual" = "$expected" ] || { echo 'Unexpected timestamp authority' >&2; exit 1; }
openssl ts -verify -CAfile root.pem -in response.tsr -queryfile request.tsq
openssl ts -verify -CAfile root.pem -in response.tsr -data manifest.sha256
if command -v sha256sum >/dev/null; then
  sha256sum -c manifest.sha256
else
  shasum -a 256 -c manifest.sha256
fi
if [ -f timestamp.txt ]; then
  openssl ts -reply -in response.tsr -text | diff -b - timestamp.txt >/dev/null || echo 'Display text differs. Use the signed time below.' >&2
fi
openssl ts -reply -in response.tsr -text | grep 'Time stamp:'
