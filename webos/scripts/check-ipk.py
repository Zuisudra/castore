#!/usr/bin/env python3
"""Verify LG webOS .ipk archive structure and non-zero tar timestamps."""

import argparse
import io
import subprocess
import tarfile


def check_ipk(ipk):
    members = subprocess.run(["ar", "t", ipk], check=True, capture_output=True, text=True).stdout.splitlines()
    for required in ("debian-binary", "control.tar.gz", "data.tar.gz"):
        if required not in members:
            raise ValueError(f"Missing required ar member: {required}")

    for name in ("control.tar.gz", "data.tar.gz"):
        result = subprocess.run(["ar", "p", ipk, name], check=True, capture_output=True)
        with tarfile.open(fileobj=io.BytesIO(result.stdout), mode="r:gz") as archive:
            for member in archive:
                if member.mtime <= 0:
                    raise ValueError(
                        f"{name}: {member.name} has a non-positive timestamp ({member.mtime}). "
                        "Package with @webos-tools/cli to avoid webOS -5 ipk verification errors."
                    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("ipk", help="Path to the packaged .ipk file")
    args = parser.parse_args()
    try:
        check_ipk(args.ipk)
    except (OSError, subprocess.CalledProcessError, tarfile.TarError, ValueError) as error:
        parser.exit(1, f"IPK check failed: {error}\n")
    print(f"IPK structure & timestamps verified: {args.ipk}")
