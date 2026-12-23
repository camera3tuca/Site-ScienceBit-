#!/usr/bin/env python3
"""Cria automaticamente a Campanha para Apps (Android) do Wall Street Scanner via Google Ads API.

Recursos criados automaticamente:
  1. Upload dos 4 criativos em inglês (1200x628, 1200x1200, 1200x1500, 1080x1920) como IMAGE Assets.
  2. CampaignBudget dedicado (padrão: R$ 10,00/dia = 10_000_000 micros, explicitly_shared=False).
  3. Campaign (MULTI_CHANNEL / APP_CAMPAIGN) para com.sciencebit.wallstreetscanner com
     tCPI desejado (padrão: R$ 0,20 = 200_000 micros), inicialmente PAUSED (ou --status ENABLED).
  4. Segmentação de idioma Inglês (languageConstants/1000) e local (Todos os países ou preset).
  5. 2 Grupos de Anúncios (Freemium 50 US Stocks Free + Elder/Minervini/Fibonacci) com
     5 headlines (<=30 chars), 5 descriptions (<=90 chars) e todas as 4 imagens vinculadas.

Uso:
  # 1) Simular sem enviar nada à API (valida arquivos e textos):
  python scripts/google-ads/create_wallstreet_campaign.py --customer-id 123-456-7890 --dry-run

  # 2) Criar campanha PAUSADA para revisão no Google Ads (recomendado):
  python scripts/google-ads/create_wallstreet_campaign.py --customer-id 123-456-7890

  # 3) Criar já ATIVA com orçamento e tCPI customizados:
  python scripts/google-ads/create_wallstreet_campaign.py --customer-id 123-456-7890 \\
      --daily-budget 10.0 --tcpi 0.20 --preset all --status ENABLED
"""

from __future__ import annotations

import argparse
import os
import sys
from datetime import datetime
from pathlib import Path
from typing import Any

APP_ID = "com.sciencebit.wallstreetscanner"
ENGLISH_LANGUAGE_ID = "1000"  # Google Ads Language Constant: English

# Geo Target Constant IDs para o preset "emerging-en" (mercados emergentes de língua inglesa + BR)
EMERGING_EN_LOCATIONS: dict[str, str] = {
    "2356": "India",
    "2608": "Philippines",
    "2710": "South Africa",
    "2458": "Malaysia",
    "2566": "Nigeria",
    "2404": "Kenya",
    "2360": "Indonesia",
    "2076": "Brazil",
    "2702": "Singapore",
    "2484": "Mexico",
}

REPO_ROOT = Path(__file__).resolve().parents[2]
CREATIVES_DIR = REPO_ROOT / "public" / "playstore" / "wallstreet-ads"

IMAGE_FILES = [
    ("WSS EN Landscape 1200x628", CREATIVES_DIR / "google-ads-landscape-1200x628.jpg"),
    ("WSS EN Square 1200x1200", CREATIVES_DIR / "google-ads-square-1200x1200.jpg"),
    ("WSS EN Portrait 1200x1500", CREATIVES_DIR / "google-ads-portrait-1200x1500.jpg"),
    ("WSS EN Vertical 1080x1920", CREATIVES_DIR / "google-ads-vertical-1080x1920.jpg"),
]

AD_GROUPS: list[dict[str, Any]] = [
    {
        "name": "AG1 - Freemium 50 US Stocks Free & Ad-Free",
        "headlines": [
            "Scan 50 US Stocks Free Now",
            "S&P 500 & Nasdaq 100 Scanner",
            "Ad-Free Dark Stock Terminal",
            "Wall Street Scanner Pro",
            "RSI(14) Oversold Stock App",
        ],
        "descriptions": [
            "Start free with 50 US stocks. Scan S&P 500, Nasdaq 100 & Dow Jones in real time.",
            "Spot oversold setups fast with RSI(14), Slow Stochastic, MACD, Bollinger & EMA 200.",
            "Ad-free & zero data collection. Upgrade to Bronze, Silver or Gold for 250+ US tickers.",
            "Track NVDA, AAPL, TSLA, QQQ & top US equities with an ultra-fast dark terminal UI.",
            "Elder Triple Screen, Minervini Template, Fibonacci 61.8% & built-in risk simulator.",
        ],
    },
    {
        "name": "AG2 - Elder Triple Screen, Minervini & Auto Fibo",
        "headlines": [
            "Elder Triple Screen Scanner",
            "Minervini Trend Template App",
            "Auto Fibonacci Golden Zone",
            "AI Swing Trade Analytics",
            "Unlock 100% of Wall Street",
        ],
        "descriptions": [
            "Multi-timeframe Triple Screen alignment combining weekly tide with daily oscillators.",
            "Automated Mark Minervini Stage 2 checklist with moving average alignment & strength.",
            "Automatic 38.2%, 50% & 61.8% Fibonacci levels plus Hammer & Pinbar support detection.",
            "Built-in risk/reward simulator with technical stop levels and EMA 21 target distance.",
            "Try 50 US assets free—no ads. Flexible Google Play plans to unlock all 250+ assets.",
        ],
    },
]


def validate_assets() -> None:
    """Valida limites de caracteres (<=30 / <=90) e existência das imagens locais."""
    for group in AD_GROUPS:
        for h in group["headlines"]:
            if len(h) > 30:
                raise ValueError(f"Headline excede 30 caracteres ({len(h)}): {h}")
        for d in group["descriptions"]:
            if len(d) > 90:
                raise ValueError(f"Description excede 90 caracteres ({len(d)}): {d}")

    missing = [str(path) for _, path in IMAGE_FILES if not path.is_file()]
    if missing:
        raise FileNotFoundError(
            "Criativos não encontrados:\n  - " + "\n  - ".join(missing)
        )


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


def upload_image_assets(client, customer_id: str) -> list[str]:
    asset_service = client.get_service("AssetService")
    operations = []

    for asset_name, file_path in IMAGE_FILES:
        op = client.get_type("AssetOperation")
        asset = op.create
        asset.name = asset_name
        asset.type_ = client.enums.AssetTypeEnum.IMAGE
        asset.image_asset.data = file_path.read_bytes()
        operations.append(op)

    response = asset_service.mutate_assets(
        customer_id=customer_id, operations=operations
    )
    resource_names = [row.resource_name for row in response.results]
    for (name, _), rn in zip(IMAGE_FILES, resource_names):
        print(f"  [OK] Image Asset '{name}' -> {rn}")
    return resource_names


def create_budget(client, customer_id: str, daily_budget: float, suffix: str) -> str:
    budget_service = client.get_service("CampaignBudgetService")
    op = client.get_type("CampaignBudgetOperation")
    budget = op.create
    budget.name = f"Wall Street Scanner EN Budget ({suffix})"
    budget.amount_micros = int(round(daily_budget * 1_000_000))
    budget.delivery_method = client.enums.BudgetDeliveryMethodEnum.STANDARD
    # Campanhas para Apps NÃO aceitam orçamento compartilhado.
    budget.explicitly_shared = False

    response = budget_service.mutate_campaign_budgets(
        customer_id=customer_id, operations=[op]
    )
    rn = response.results[0].resource_name
    print(f"  [OK] CampaignBudget ({daily_budget:.2f}/dia) -> {rn}")
    return rn


def create_app_campaign(
    client,
    customer_id: str,
    budget_resource_name: str,
    tcpi: float,
    status: str,
    suffix: str,
) -> str:
    campaign_service = client.get_service("CampaignService")
    op = client.get_type("CampaignOperation")
    campaign = op.create

    campaign.name = f"Wall Street Scanner - App Installs EN ({suffix})"
    campaign.campaign_budget = budget_resource_name
    campaign.status = getattr(client.enums.CampaignStatusEnum, status)

    campaign.advertising_channel_type = (
        client.enums.AdvertisingChannelTypeEnum.MULTI_CHANNEL
    )
    campaign.advertising_channel_sub_type = (
        client.enums.AdvertisingChannelSubTypeEnum.APP_CAMPAIGN
    )

    # Lance alvo de custo por instalação (tCPI) em micros da moeda da conta (ex: R$ 0,20 = 200_000)
    campaign.target_cpa.target_cpa_micros = int(round(tcpi * 1_000_000))

    campaign.app_campaign_setting.app_id = APP_ID
    campaign.app_campaign_setting.app_store = (
        client.enums.AppCampaignAppStoreEnum.GOOGLE_APP_STORE
    )
    campaign.app_campaign_setting.bidding_strategy_goal_type = (
        client.enums.AppCampaignBiddingStrategyGoalTypeEnum.OPTIMIZE_INSTALLS_TARGET_INSTALL_COST
    )

    # Declaração obrigatória de publicidade política da UE (Google Ads API v23+)
    campaign.contains_eu_political_advertising = (
        client.enums.EuPoliticalAdvertisingStatusEnum.DOES_NOT_CONTAIN_EU_POLITICAL_ADVERTISING
    )

    response = campaign_service.mutate_campaigns(
        customer_id=customer_id, operations=[op]
    )
    rn = response.results[0].resource_name
    print(f"  [OK] App Campaign ({status}, tCPI={tcpi:.2f}) -> {rn}")
    return rn


def set_targeting(
    client, customer_id: str, campaign_resource_name: str, preset: str
) -> None:
    criterion_service = client.get_service("CampaignCriterionService")
    geo_service = client.get_service("GeoTargetConstantService")
    googleads_service = client.get_service("GoogleAdsService")

    operations = []

    # Idioma: Inglês (1000)
    lang_op = client.get_type("CampaignCriterionOperation")
    lang_criterion = lang_op.create
    lang_criterion.campaign = campaign_resource_name
    lang_criterion.language.language_constant = (
        googleads_service.language_constant_path(ENGLISH_LANGUAGE_ID)
    )
    operations.append(lang_op)

    # Locais: se preset == "all", não adiciona geo criterion (Todos os países e territórios)
    if preset == "emerging-en":
        for loc_id in EMERGING_EN_LOCATIONS:
            loc_op = client.get_type("CampaignCriterionOperation")
            loc_criterion = loc_op.create
            loc_criterion.campaign = campaign_resource_name
            loc_criterion.location.geo_target_constant = (
                geo_service.geo_target_constant_path(loc_id)
            )
            operations.append(loc_op)

    response = criterion_service.mutate_campaign_criteria(
        customer_id=customer_id, operations=operations
    )
    print(f"  [OK] Targeting criteria criados: {len(response.results)} (preset={preset}, lang=English)")


def create_ad_groups_and_ads(
    client,
    customer_id: str,
    campaign_resource_name: str,
    image_asset_resource_names: list[str],
) -> None:
    ad_group_service = client.get_service("AdGroupService")
    ad_group_ad_service = client.get_service("AdGroupAdService")

    for group in AD_GROUPS:
        ag_op = client.get_type("AdGroupOperation")
        ag = ag_op.create
        ag.name = group["name"]
        ag.status = client.enums.AdGroupStatusEnum.ENABLED
        ag.campaign = campaign_resource_name

        ag_resp = ad_group_service.mutate_ad_groups(
            customer_id=customer_id, operations=[ag_op]
        )
        ag_rn = ag_resp.results[0].resource_name
        print(f"  [OK] AdGroup '{group['name']}' -> {ag_rn}")

        ad_op = client.get_type("AdGroupAdOperation")
        ad_group_ad = ad_op.create
        ad_group_ad.status = client.enums.AdGroupAdStatusEnum.ENABLED
        ad_group_ad.ad_group = ag_rn

        for headline in group["headlines"]:
            txt = client.get_type("AdTextAsset")
            txt.text = headline
            ad_group_ad.ad.app_ad.headlines.append(txt)

        for desc in group["descriptions"]:
            txt = client.get_type("AdTextAsset")
            txt.text = desc
            ad_group_ad.ad.app_ad.descriptions.append(txt)

        for img_rn in image_asset_resource_names:
            img_asset = client.get_type("AdImageAsset")
            img_asset.asset = img_rn
            ad_group_ad.ad.app_ad.images.append(img_asset)

        ad_resp = ad_group_ad_service.mutate_ad_group_ads(
            customer_id=customer_id, operations=[ad_op]
        )
        print(f"       [OK] AppAd criado -> {ad_resp.results[0].resource_name}")


def print_dry_run_summary(
    customer_id: str, daily_budget: float, tcpi: float, preset: str, status: str
) -> None:
    print("\n=== DRY-RUN OK (nenhuma chamada enviada ao Google Ads) ===")
    print(f"Customer ID (normalizado): {customer_id}")
    print(f"App ID (Android):          {APP_ID}")
    print(f"Orçamento diário:          {daily_budget:.2f} ({int(round(daily_budget * 1_000_000))} micros)")
    print(f"Lance alvo (tCPI):         {tcpi:.2f} ({int(round(tcpi * 1_000_000))} micros)")
    print(f"Status inicial:            {status}")
    print(f"Idioma:                    English (languageConstants/{ENGLISH_LANGUAGE_ID})")
    if preset == "all":
        print("Locais:                    Todos os países e territórios (Global)")
    else:
        print(f"Locais ({preset}):        {', '.join(EMERGING_EN_LOCATIONS.values())}")
    print("\nCriativos validados:")
    for name, path in IMAGE_FILES:
        print(f"  - {name}: {path} ({path.stat().st_size / 1024:.1f} KB)")
    print("\nGrupos de Anúncios validados:")
    for g in AD_GROUPS:
        print(f"  - {g['name']}: {len(g['headlines'])} títulos, {len(g['descriptions'])} descrições, {len(IMAGE_FILES)} imagens")
    print("===========================================================\n")


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Cria a Campanha para Apps (Android) do Wall Street Scanner via Google Ads API."
    )
    parser.add_argument(
        "-c",
        "--customer-id",
        required=True,
        help="ID de 10 dígitos da conta Google Ads (com ou sem hífens).",
    )
    parser.add_argument(
        "--config",
        default=None,
        help="Caminho opcional para o arquivo google-ads.yaml.",
    )
    parser.add_argument(
        "--daily-budget",
        type=float,
        default=10.0,
        help="Orçamento diário na moeda da conta (padrão: 10.0 = R$ 10,00/dia).",
    )
    parser.add_argument(
        "--tcpi",
        type=float,
        default=0.20,
        help="Custo alvo por instalação (tCPI) na moeda da conta (padrão: 0.20 = R$ 0,20).",
    )
    parser.add_argument(
        "--preset",
        choices=["all", "emerging-en"],
        default="all",
        help="Segmentação de locais: 'all' (Todos os países) ou 'emerging-en' (10 mercados emergentes EN + BR).",
    )
    parser.add_argument(
        "--status",
        choices=["PAUSED", "ENABLED"],
        default="PAUSED",
        help="Status inicial da campanha (padrão: PAUSED para revisão antes de gastar).",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Valida os textos e arquivos locais sem chamar a API do Google Ads.",
    )
    args = parser.parse_args()

    # Regra obrigatória: remover hífens do Customer ID
    customer_id = args.customer_id.replace("-", "").strip()
    if not customer_id.isdigit() or len(customer_id) != 10:
        print(
            f"Erro: --customer-id deve conter exatamente 10 dígitos (recebido: '{args.customer_id}').",
            file=sys.stderr,
        )
        sys.exit(1)

    validate_assets()

    if args.dry_run:
        print_dry_run_summary(
            customer_id, args.daily_budget, args.tcpi, args.preset, args.status
        )
        return

    from google.ads.googleads.errors import GoogleAdsException

    client = load_google_ads_client(args.config)
    suffix = datetime.now().strftime("%Y%m%d-%H%M")

    print(f"Iniciando criação da Campanha para Apps na conta {customer_id}...")
    try:
        image_assets = upload_image_assets(client, customer_id)
        budget_rn = create_budget(client, customer_id, args.daily_budget, suffix)
        campaign_rn = create_app_campaign(
            client, customer_id, budget_rn, args.tcpi, args.status, suffix
        )
        set_targeting(client, customer_id, campaign_rn, args.preset)
        create_ad_groups_and_ads(client, customer_id, campaign_rn, image_assets)
        print(
            "\nCampanha criada com sucesso!\n"
            f"  Recurso da campanha: {campaign_rn}\n"
            "  Próximo passo: abra ads.google.com, revise a campanha e ative-a se estiver PAUSED."
        )
    except GoogleAdsException as ex:
        print(
            f"\nErro Google Ads API (request_id={ex.request_id}, status={ex.error.code().name}):",
            file=sys.stderr,
        )
        for err in ex.failure.errors:
            code_name = str(err.error_code)
            print(f"  - {err.message} ({code_name})", file=sys.stderr)
            if "USER_PERMISSION_DENIED" in code_name:
                print(
                    "    Dica: adicione 'login_customer_id: <ID_DA_MCC>' ao google-ads.yaml.",
                    file=sys.stderr,
                )
            elif (
                "CLOUD_PROJECT_NOT_APPROVED_FOR_PRODUCTION" in code_name
                or "ACTION_NOT_PERMITTED" in code_name
                or "DEVELOPER_TOKEN_NOT_APPROVED" in code_name
            ):
                print(
                    "    Dica: seu projeto Google Cloud está com acesso Test. Para contas de produção,\n"
                    "    solicite Explorer Access, Basic Access ou Standard Access na página\n"
                    "    Google Ads API Overview do Google Cloud Console.",
                    file=sys.stderr,
                )
        sys.exit(1)


if __name__ == "__main__":
    main()
