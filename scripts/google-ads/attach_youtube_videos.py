#!/usr/bin/env python3
"""Anexa vídeos do YouTube (ID ou URL) a todos os grupos de anúncios da App Campaign via Google Ads API.

Observação: A Google Ads API exige que vídeos de Campanhas para Apps estejam hospedados no YouTube
(pode ser como 'Não listado' / Unlisted). Suba os arquivos MP4 de public/playstore/wallstreet-ads/
no YouTube e informe os links/IDs abaixo.

Uso:
    python scripts/google-ads/attach_youtube_videos.py \
        --customer-id 3506283372 \
        --campaign-id 24660356091 \
        --youtube-ids VIDEO_ID_16x9 VIDEO_ID_9x16
"""

from __future__ import annotations

import argparse
import os
import re
import sys
from pathlib import Path


def extract_youtube_id(raw: str) -> str:
    raw = raw.strip()
    m = re.search(r"(?:v=|youtu\.be/|shorts/)([A-Za-z0-9_-]{11})", raw)
    return m.group(1) if m else raw


def load_client(config_path: str | None):
    from google.ads.googleads.client import GoogleAdsClient

    if config_path:
        return GoogleAdsClient.load_from_storage(config_path)
    if "GOOGLE_ADS_CLIENT_ID" in os.environ:
        return GoogleAdsClient.load_from_env()
    local_cfg = Path(__file__).resolve().parent / "google-ads.yaml"
    if local_cfg.is_file():
        return GoogleAdsClient.load_from_storage(str(local_cfg))
    return GoogleAdsClient.load_from_storage()


def main() -> None:
    parser = argparse.ArgumentParser(description="Vincula vídeos do YouTube aos anúncios de App Campaign.")
    parser.add_argument("-c", "--customer-id", required=True)
    parser.add_argument("--campaign-id", required=True)
    parser.add_argument("--youtube-ids", nargs="+", required=True, help="URLs ou IDs de 11 caracteres do YouTube.")
    parser.add_argument("--config", default=None)
    args = parser.parse_args()

    cid = args.customer_id.replace("-", "").strip()
    yt_ids = [extract_youtube_id(v) for v in args.youtube_ids]

    from google.ads.googleads.errors import GoogleAdsException
    from google.protobuf import field_mask_pb2

    client = load_client(args.config)
    asset_service = client.get_service("AssetService")
    ga_service = client.get_service("GoogleAdsService")
    ad_service = client.get_service("AdService")

    try:
        # 1. Criar YOUTUBE_VIDEO Assets
        asset_ops = []
        for idx, yid in enumerate(yt_ids, start=1):
            op = client.get_type("AssetOperation")
            op.create.name = f"WSS Promo Video {idx} ({yid})"
            op.create.type_ = client.enums.AssetTypeEnum.YOUTUBE_VIDEO
            op.create.youtube_video_asset.youtube_video_id = yid
            asset_ops.append(op)
        asset_resp = asset_service.mutate_assets(customer_id=cid, operations=asset_ops)
        video_rns = [r.resource_name for r in asset_resp.results]
        print(f"Assets de vídeo criados: {video_rns}")

        # 2. Buscar todos os App Ads da campanha e anexar os vídeos via AdService.mutate_ads
        q = f"""
            SELECT ad_group_ad.ad.resource_name, ad_group_ad.ad.app_ad.youtube_videos
            FROM ad_group_ad
            WHERE campaign.id = {args.campaign_id}
              AND ad_group_ad.status != 'REMOVED'
        """
        ad_ops = []
        for batch in ga_service.search_stream(customer_id=cid, query=q):
            for row in batch.results:
                existing = [v.asset for v in row.ad_group_ad.ad.app_ad.youtube_videos]
                merged = list(dict.fromkeys(existing + video_rns))
                op = client.get_type("AdOperation")
                op.update.resource_name = row.ad_group_ad.ad.resource_name
                for vrn in merged:
                    va = client.get_type("AdVideoAsset")
                    va.asset = vrn
                    op.update.app_ad.youtube_videos.append(va)
                op.update_mask.CopyFrom(field_mask_pb2.FieldMask(paths=["app_ad.youtube_videos"]))
                ad_ops.append(op)

        if not ad_ops:
            print("Nenhum anúncio encontrado na campanha informada.")
            return

        resp = ad_service.mutate_ads(customer_id=cid, operations=ad_ops)
        print(f"Vídeos anexados com sucesso a {len(resp.results)} anúncios!")
    except GoogleAdsException as ex:
        print(f"Erro Google Ads API ({ex.request_id}): {ex.error.code().name}", file=sys.stderr)
        for err in ex.failure.errors:
            print(f"  - {err.message}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
