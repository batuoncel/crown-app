#!/usr/bin/env python3
"""Temporary App Store signing for GitHub Actions (no registered devices needed).

  python3 signing.py setup <dir>    -> one distribution certificate (.p12) + one App Store profile per bundle id
  python3 signing.py cleanup <dir>  -> deletes the profiles and the certificate again

Deleting the certificate does not affect builds already uploaded to TestFlight,
and it is a separate certificate from the one EAS keeps, so EAS builds keep working.
Env: ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8, BUNDLE_IDS (comma separated), P12_PASSWORD
Writes <dir>/dist.p12 and <dir>/profiles.json: {bundle id: {"name", "uuid", "file"}}.
"""
import base64, json, os, sys, time, urllib.error, urllib.request

import jwt
from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import rsa
from cryptography.hazmat.primitives.serialization import pkcs12
from cryptography.x509.oid import NameOID

API = "https://api.appstoreconnect.apple.com/v1"


def token():
    p8 = os.environ["ASC_KEY_P8"].replace("\r", "").strip() + "\n"
    now = int(time.time())
    return jwt.encode({"iss": os.environ["ASC_ISSUER_ID"].strip(), "iat": now, "exp": now + 900,
                       "aud": "appstoreconnect-v1"}, p8, algorithm="ES256",
                      headers={"kid": os.environ["ASC_KEY_ID"].strip(), "typ": "JWT"})


def call(method, path, data=None):
    body = json.dumps(data).encode() if data is not None else None
    r = urllib.request.Request(API + path, data=body, method=method,
                               headers={"Authorization": "Bearer " + token(), "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(r, timeout=60) as res:
            text = res.read().decode()
            return json.loads(text) if text else {}
    except urllib.error.HTTPError as e:
        print(f"::error::Apple API {method} {path} -> HTTP {e.code}: {e.read().decode()[:600]}")
        raise SystemExit(1)


def save(folder, name, text):
    with open(os.path.join(folder, name), "w") as f:
        f.write(text)


def setup(folder):
    os.makedirs(folder, exist_ok=True)
    bundles = [b.strip() for b in os.environ["BUNDLE_IDS"].split(",") if b.strip()]
    password = os.environ["P12_PASSWORD"].encode()
    run = os.environ.get("GITHUB_RUN_NUMBER", str(int(time.time())))

    # 1) Key + CSR -> distribution certificate
    key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    csr = (x509.CertificateSigningRequestBuilder()
           .subject_name(x509.Name([x509.NameAttribute(NameOID.COMMON_NAME, "Crown CI")]))
           .sign(key, hashes.SHA256()))
    cert = call("POST", "/certificates", {"data": {"type": "certificates", "attributes": {
        "csrContent": csr.public_bytes(serialization.Encoding.PEM).decode(),
        "certificateType": "DISTRIBUTION"}}})["data"]
    save(folder, "cert_id", cert["id"])
    x = x509.load_der_x509_certificate(base64.b64decode(cert["attributes"]["certificateContent"]))
    print("Distribution certificate created:", x.subject.rfc4514_string())

    # The legacy (3DES/SHA1) p12 format, so the macOS keychain can open it
    enc = (serialization.PrivateFormat.PKCS12.encryption_builder()
           .kdf_rounds(50000)
           .key_cert_algorithm(pkcs12.PBES.PBESv1SHA1And3KeyTripleDESCBC)
           .hmac_hash(hashes.SHA1()).build(password))
    with open(os.path.join(folder, "dist.p12"), "wb") as f:
        f.write(pkcs12.serialize_key_and_certificates(b"Crown CI", key, x, None, enc))

    # 2) One App Store profile per bundle id (registered first if it is new)
    profiles, ids = {}, []
    for bundle in bundles:
        found = call("GET", f"/bundleIds?filter[identifier]={bundle}&limit=50")["data"]
        reg = next((k for k in found if k["attributes"]["identifier"] == bundle), None)
        if not reg:
            reg = call("POST", "/bundleIds", {"data": {"type": "bundleIds", "attributes": {
                "identifier": bundle, "name": "Crown " + bundle.replace(".", " "), "platform": "IOS"}}})["data"]
            print("Registered bundle id", bundle)
        name = f"Crown CI {run} {bundle}"
        p = call("POST", "/profiles", {"data": {"type": "profiles",
            "attributes": {"name": name, "profileType": "IOS_APP_STORE"},
            "relationships": {"bundleId": {"data": {"type": "bundleIds", "id": reg["id"]}},
                              "certificates": {"data": [{"type": "certificates", "id": cert["id"]}]}}}})["data"]
        ids.append(p["id"])
        path = os.path.join(folder, f"{bundle}.mobileprovision")
        with open(path, "wb") as f:
            f.write(base64.b64decode(p["attributes"]["profileContent"]))
        profiles[bundle] = {"name": name, "uuid": p["attributes"]["uuid"], "file": path}
        print("App Store profile created:", name)
    save(folder, "profile_ids", "\n".join(ids))
    save(folder, "profiles.json", json.dumps(profiles, indent=2))


def cleanup(folder):
    p = os.path.join(folder, "profile_ids")
    if os.path.exists(p):
        for pid in open(p).read().split():
            try:
                call("DELETE", "/profiles/" + pid); print("Deleted profile", pid)
            except SystemExit:
                pass
    p = os.path.join(folder, "cert_id")
    if os.path.exists(p):
        try:
            call("DELETE", "/certificates/" + open(p).read().strip()); print("Deleted certificate")
        except SystemExit:
            pass


if __name__ == "__main__":
    {"setup": setup, "cleanup": cleanup}[sys.argv[1]](sys.argv[2])
