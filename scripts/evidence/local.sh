#!/bin/sh
# 本地模拟签发。私钥只写入系统临时目录，不进入存证包。
set -eu
work=$(mktemp -d)
cd "$work"
openssl req -new -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -days 3 \
  -subj '/CN=LOCAL TEST ONLY Root' -keyout ca.key -out root.pem -addext basicConstraints=critical,CA:TRUE
openssl req -new -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -subj '/CN=LOCAL TEST ONLY TSA' -keyout tsa.key -out tsa.csr
printf 'basicConstraints=critical,CA:FALSE\nkeyUsage=critical,digitalSignature\nextendedKeyUsage=critical,timeStamping\n' > extensions
openssl x509 -req -in tsa.csr -CA root.pem -CAkey ca.key -days 2 -extfile extensions -out tsa.pem
echo 01 > serial
cat > tsa.cnf <<CONFIG
[tsa]
default_tsa = local
[local]
serial = $work/serial
signer_cert = $work/tsa.pem
signer_key = $work/tsa.key
signer_digest = sha256
certs = $work/root.pem
default_policy = 1.2.3.4.1
digests = sha512
accuracy = secs:1
ordering = no
tsa_name = yes
ess_cert_id_chain = no
ess_cert_id_alg = sha256
CONFIG
printf '%s' "$work"
