#!/usr/bin/env python3
"""Upload an article cover image, inline image, or MP4 video to Firebase Storage
and print its public download URL (with firebaseStorageDownloadTokens).
"""

import argparse
import json
import os
import subprocess
import sys
import urllib.parse
import urllib.request
import uuid

PROJECT_ID = "agro-482723"
BUCKET = "agro-482723.firebasestorage.app"


def get_access_token() -> str:
    return subprocess.check_output(
        ["gcloud", "auth", "print-access-token", "--quiet"], text=True
    ).strip()


def upload_to_firebase_storage(file_path: str, dest_path: str, content_type: str) -> str:
    if not os.path.isfile(file_path):
        raise FileNotFoundError(f"File not found: {file_path}")

    with open(file_path, "rb") as fp:
        raw_bytes = fp.read()

    download_token = str(uuid.uuid4())
    metadata = {
        "name": dest_path,
        "contentType": content_type,
        "cacheControl": "public, max-age=31536000",
        "metadata": {
            "firebaseStorageDownloadTokens": download_token,
        },
    }

    boundary = f"sciencebit_{uuid.uuid4().hex}"
    meta_json = json.dumps(metadata).encode("utf-8")

    body = b"".join(
        [
            f"--{boundary}\r\n".encode("utf-8"),
            b"Content-Type: application/json; charset=UTF-8\r\n\r\n",
            meta_json,
            b"\r\n",
            f"--{boundary}\r\n".encode("utf-8"),
            f"Content-Type: {content_type}\r\n\r\n".encode("utf-8"),
            raw_bytes,
            b"\r\n",
            f"--{boundary}--\r\n".encode("utf-8"),
        ]
    )

    upload_url = (
        f"https://storage.googleapis.com/upload/storage/v1/b/{BUCKET}/o"
        "?uploadType=multipart"
    )
    token = get_access_token()
    req = urllib.request.Request(
        upload_url,
        data=body,
        method="POST",
        headers={
            "Authorization": f"Bearer {token}",
            "X-Goog-User-Project": PROJECT_ID,
            "Content-Type": f"multipart/related; boundary={boundary}",
            "Content-Length": str(len(body)),
        },
    )

    with urllib.request.urlopen(req, timeout=60) as resp:
        if resp.status not in (200, 201):
            raise RuntimeError(f"Unexpected HTTP status: {resp.status}")
        _ = resp.read()

    encoded_name = urllib.parse.quote(dest_path, safe="")
    return (
        f"https://firebasestorage.googleapis.com/v0/b/{BUCKET}/o/"
        f"{encoded_name}?alt=media&token={download_token}"
    )


def main() -> None:
    parser = argparse.ArgumentParser(description="Upload media to Firebase Storage.")
    parser.add_argument("--file", required=True, help="Local path to image or MP4 file")
    parser.add_argument(
        "--dest",
        required=True,
        help="Destination path in bucket (e.g., articles/covers/foo.jpg or articles/videos/foo.mp4)",
    )
    parser.add_argument("--content-type", required=True, help="MIME type (e.g., image/jpeg, image/png, video/mp4)")
    args = parser.parse_args()

    url = upload_to_firebase_storage(args.file, args.dest, args.content_type)
    print(url)


if __name__ == "__main__":
    main()
