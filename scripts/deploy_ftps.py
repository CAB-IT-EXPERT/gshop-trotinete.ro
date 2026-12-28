"""Upload the generated G-Shop site over explicit FTPS without storing credentials.

The control-channel certificate is validated by the system trust store and by an
explicit SHA-256 fingerprint before the username or password is transmitted.
Existing remote files are overwritten, but unrelated files and directories are
never deleted.
"""

from __future__ import annotations

import argparse
import ftplib
import getpass
import hashlib
import posixpath
import ssl
from pathlib import Path


def normalize_fingerprint(value: str) -> str:
    return "".join(character for character in value.upper() if character in "0123456789ABCDEF")


def remote_join(root: str, relative: Path) -> str:
    return posixpath.join(root.rstrip("/"), *relative.parts)


def ensure_remote_directory(client: ftplib.FTP_TLS, directory: str) -> None:
    parts = [part for part in directory.split("/") if part]
    client.cwd("/")
    for part in parts:
        try:
            client.cwd(part)
        except ftplib.error_perm as error:
            if not str(error).startswith("550"):
                raise
            client.mkd(part)
            client.cwd(part)


def main() -> None:
    parser = argparse.ArgumentParser(description="Deploy dist/ to a verified explicit-FTPS endpoint.")
    parser.add_argument("--host", help="FTPS hostname; prompted when omitted")
    parser.add_argument("--user", help="FTPS username; prompted when omitted")
    parser.add_argument("--remote-root", required=True)
    parser.add_argument("--sha256-pin", required=True)
    parser.add_argument("--port", type=int, default=21)
    parser.add_argument("--source", type=Path, default=Path(__file__).resolve().parents[1] / "dist")
    args = parser.parse_args()

    source = args.source.resolve()
    if not source.is_dir():
        raise SystemExit(f"Source directory does not exist: {source}")
    if args.remote_root in {"", "/"} or not args.remote_root.startswith("/"):
        raise SystemExit("Refusing deployment: --remote-root must be a specific absolute directory, not '/'.")

    expected_pin = normalize_fingerprint(args.sha256_pin)
    if len(expected_pin) != 64:
        raise SystemExit("--sha256-pin must contain one SHA-256 certificate fingerprint.")

    context = ssl.create_default_context()
    # This endpoint currently presents a valid certificate whose DNS name differs
    # from the FTP alias. CA validation remains enabled; the explicit pin below is
    # checked before credentials are sent.
    context.check_hostname = False

    host = args.host or input("FTPS host: ").strip()
    user = args.user or input("FTPS username: ").strip()
    if not host or not user:
        raise SystemExit("FTPS host and username are required.")

    client = ftplib.FTP_TLS(context=context, timeout=30)
    client.connect(host, args.port)
    client.auth()
    actual_pin = hashlib.sha256(client.sock.getpeercert(binary_form=True)).hexdigest().upper()
    if actual_pin != expected_pin:
        client.close()
        raise SystemExit("FTPS certificate fingerprint mismatch; credentials were not sent.")

    password = getpass.getpass("FTPS password: ")
    client.login(user, password)
    client.prot_p()

    client.cwd(args.remote_root)
    confirmed_root = client.pwd().rstrip("/")
    if confirmed_root != args.remote_root.rstrip("/"):
        client.quit()
        raise SystemExit(f"Remote root mismatch: expected {args.remote_root}, got {confirmed_root}")

    files = [path for path in source.rglob("*") if path.is_file()]
    # Hosting rules go last so the full document tree exists before redirects,
    # custom errors and security headers become active.
    files.sort(key=lambda path: (path.name == ".htaccess", path.relative_to(source).as_posix()))

    uploaded_bytes = 0
    for local_path in files:
        relative = local_path.relative_to(source)
        remote_path = remote_join(args.remote_root, relative)
        ensure_remote_directory(client, posixpath.dirname(remote_path))
        with local_path.open("rb") as handle:
            client.storbinary(f"STOR {remote_path}", handle, blocksize=64 * 1024)
        remote_size = client.size(remote_path)
        local_size = local_path.stat().st_size
        if remote_size != local_size:
            client.quit()
            raise SystemExit(f"Size verification failed for {relative}: local {local_size}, remote {remote_size}")
        uploaded_bytes += local_size
        print(f"uploaded {relative.as_posix()} ({local_size} bytes)")

    client.quit()
    print(f"deployment complete: {len(files)} files, {uploaded_bytes} bytes, remote root {args.remote_root}")


if __name__ == "__main__":
    main()
