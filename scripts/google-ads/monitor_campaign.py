#!/usr/bin/env python3
"""Consulta métricas diárias e diagnóstico da campanha do Wall Street Scanner via GAQL.

Uso:
    python scripts/google-ads/monitor_campaign.py --customer-id 123-456-7890 --days 7
"""

from __future__ import annotations

import argparse
import os
import sys
from pathlib import Path


def load_google_ads_client(config_path: str | None):
    from google.ads.googleads.client import GoogleAdsClient

    if config_path:
        return GoogleAdsClient.load_from_storage(config_path)
    script_dir_cfg = Path(__file__).resolve().parent / "google-ads.yaml"
    cwd_cfg = Path.cwd() / "google-ads.yaml"
    if cwd_cfg.is_file():
        return GoogleAdsClient.load_from_storage(str(cwd_cfg))
    if script_dir_cfg.is_file():
        return GoogleAdsClient.load_from_storage(str(script_dir_cfg))
    if "GOOGLE_ADS_CLIENT_ID" in os.environ:
        return GoogleAdsClient.load_from_env()
    return GoogleAdsClient.load_from_storage()


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Monitora gasto, instalações, CPI real e diagnóstico da campanha Wall Street Scanner."
    )
    parser.add_argument("-c", "--customer-id", required=True, help="Customer ID de 10 dígitos.")
    parser.add_argument("--config", default=None, help="Caminho opcional para google-ads.yaml.")
    parser.add_argument(
        "--range",
        default="LAST_7_DAYS",
        choices=["TODAY", "YESTERDAY", "LAST_7_DAYS", "LAST_14_DAYS", "LAST_30_DAYS"],
        help="Período GAQL (padrão: LAST_7_DAYS).",
    )
    args = parser.parse_args()

    customer_id = args.customer_id.replace("-", "").strip()
    from google.ads.googleads.errors import GoogleAdsException

    client = load_google_ads_client(args.config)
    ga_service = client.get_service("GoogleAdsService")

    query = f"""
        SELECT
            campaign.id,
            campaign.name,
            campaign.status,
            campaign.target_cpa.target_cpa_micros,
            metrics.impressions,
            metrics.clicks,
            metrics.cost_micros,
            metrics.conversions
        FROM campaign
        WHERE campaign.advertising_channel_sub_type = 'APP_CAMPAIGN'
          AND segments.date DURING {args.range}
        ORDER BY metrics.cost_micros DESC
    """

    try:
        stream = ga_service.search_stream(customer_id=customer_id, query=query)
        found = False
        print(f"\n=== Relatório App Campaigns ({args.range}) — Conta {customer_id} ===")
        for batch in stream:
            for row in batch.results:
                found = True
                cost = row.metrics.cost_micros / 1_000_000
                tcpi = row.campaign.target_cpa.target_cpa_micros / 1_000_000
                convs = row.metrics.conversions
                real_cpi = (cost / convs) if convs > 0 else 0.0
                print(
                    f"- [{row.campaign.status.name}] {row.campaign.name} (ID {row.campaign.id})\n"
                    f"    Impressões: {row.metrics.impressions} | Cliques: {row.metrics.clicks} | "
                    f"Instalações/Conv.: {convs:.1f}\n"
                    f"    Gasto: {cost:.2f} | tCPI Alvo: {tcpi:.2f} | CPI Real: {real_cpi:.2f}"
                )
                if args.range in ("LAST_7_DAYS", "YESTERDAY") and cost < 3.0 and tcpi <= 0.25:
                    print(
                        "    [ALERTA 72h] Entrega baixa com tCPI <= 0.25. Considere subir o tCPI "
                        "gradualmente para 0.30 -> 0.45."
                    )
        if not found:
            print("Nenhuma App Campaign com dados no período selecionado.")
    except GoogleAdsException as ex:
        print(f"Erro API (request_id={ex.request_id}): {ex.error.code().name}", file=sys.stderr)
        for err in ex.failure.errors:
            print(f"  - {err.message}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
