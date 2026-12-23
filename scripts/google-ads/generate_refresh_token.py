#!/usr/bin/env python3
"""Gera o refresh_token OAuth 2.0 (escopo Google Ads) a partir do client_secret.json.

Uso:
    python generate_refresh_token.py --client-secrets client_secret.json
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

SCOPES = ["https://www.googleapis.com/auth/adwords"]


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Gera refresh_token OAuth2 para a Google Ads API."
    )
    parser.add_argument(
        "--client-secrets",
        required=True,
        help="Caminho para o JSON do cliente OAuth2 (Desktop App) baixado do Google Cloud Console.",
    )
    parser.add_argument(
        "--port",
        type=int,
        default=8080,
        help="Porta local para receber o callback OAuth (padrão: 8080).",
    )
    args = parser.parse_args()

    secrets_path = Path(args.client_secrets)
    if not secrets_path.is_file():
        print(f"Erro: arquivo não encontrado: {secrets_path}", file=sys.stderr)
        sys.exit(1)

    try:
        from google_auth_oauthlib.flow import InstalledAppFlow
    except ImportError:
        print(
            "Erro: instale as dependências primeiro com:\n"
            "  pip install -r scripts/google-ads/requirements.txt",
            file=sys.stderr,
        )
        sys.exit(1)

    flow = InstalledAppFlow.from_client_secrets_file(str(secrets_path), scopes=SCOPES)
    creds = flow.run_local_server(
        port=args.port,
        access_type="offline",
        prompt="consent",
    )

    if not creds.refresh_token:
        print(
            "Aviso: o Google não retornou refresh_token. Revogue o acesso anterior em "
            "https://myaccount.google.com/permissions e rode novamente.",
            file=sys.stderr,
        )
        sys.exit(1)

    print("\n=== CREDENCIAIS PRONTAS PARA google-ads.yaml ===")
    print(f"client_id: {creds.client_id}")
    print(f"client_secret: {creds.client_secret}")
    print(f"refresh_token: {creds.refresh_token}")
    print("use_proto_plus: true")
    print("================================================\n")


if __name__ == "__main__":
    main()
