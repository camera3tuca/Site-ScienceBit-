# Automação Google Ads API (v26+) — Wall Street Scanner

Este diretório contém os scripts oficiais em **Python (3.10+)** usando `google-ads>=35.0.0` para criar e monitorar a **Campanha para Apps (Android)** do `com.sciencebit.wallstreetscanner` em **Inglês**, com **R$ 10,00/dia**, **tCPI de R$ 0,20**, **2 grupos de anúncios** e **upload automático dos 4 criativos**.

> **Novidade importante (setembro de 2026):** Os antigos *Developer Tokens* do Google Ads foram **descontinuados em 9 de setembro de 2026**. Você **não** precisa mais de conta MCC nem de Developer Token — o acesso à API agora é liberado diretamente no seu **projeto Google Cloud**!

---

## Pré-requisitos
- **Python 3.10 ou superior** (`>=3.10, <3.15`) e `pip`.
- Uma conta ativa do **Google Ads** (anote o **Customer ID de 10 dígitos** no canto superior direito do painel, ex.: `123-456-7890`).

---

## Passo 1 — Habilitar a Google Ads API e pedir Explorer Access (Google Cloud)

1. Acesse o [Google Cloud Console — Google Ads API Overview](https://console.cloud.google.com/google/ads-apis/overview?utm_source=antigravity) no seu projeto Google Cloud (crie um projeto novo se preferir).
2. Ative a **Google Ads API** (`googleads.googleapis.com`). Ao ativar, o projeto recebe automaticamente **Test Access** (somente contas de teste).
3. Para criar campanhas na sua **conta de produção**, clique em **Upgrade access level** na mesma página e solicite **Explorer Access** (até **2.880 operações/dia** em contas reais; aprovação geralmente automatizada). *(Os três níveis de acesso para produção são: **Explorer Access**, **Basic Access** e **Standard Access**.)*

---

## Passo 2 — Criar credencial OAuth 2.0 (Desktop App)

1. No mesmo projeto Google Cloud, vá em **APIs e Serviços → Tela de permissão OAuth** (*Google Auth Platform → Audience*), adicione seu e-mail do Google Ads em **Usuários de teste** (se o app OAuth estiver em modo *Testing*).
2. Vá em **APIs e Serviços → Credenciais → + Criar credenciais → ID do cliente OAuth**.
3. Escolha tipo **App para computador (Desktop app)**, crie e baixe o arquivo JSON como `scripts/google-ads/client_secret.json` *(ignorado pelo `.gitignore`)*.

---

## Passo 3 — Instalar dependências e gerar o `refresh_token`

Na raiz do repositório:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r scripts/google-ads/requirements.txt

# Gera o refresh_token abrindo a tela de consentimento do Google no navegador:
python scripts/google-ads/generate_refresh_token.py \
  --client-secrets scripts/google-ads/client_secret.json
```

Copie a saída gerada para `scripts/google-ads/google-ads.yaml` (usando `google-ads.example.yaml` como modelo).

> **Se receber `USER_PERMISSION_DENIED`:** sua conta Google pertence a uma **Conta de Administrador (MCC)** acima da conta cliente. Descomente `login_customer_id` no `google-ads.yaml` e informe o ID de 10 dígitos da MCC.

---

## Passo 4 — Testar em modo `--dry-run` e criar a campanha

```bash
# 1. Simulação offline (valida textos <=30/<=90 chars e os 4 criativos locais):
python scripts/google-ads/create_wallstreet_campaign.py \
  --customer-id 123-456-7890 \
  --dry-run

# 2. Criar a campanha PAUSADA (R$ 10/dia, tCPI R$ 0,20, Inglês, Todos os países):
python scripts/google-ads/create_wallstreet_campaign.py \
  --customer-id 123-456-7890 \
  --daily-budget 10.0 \
  --tcpi 0.20 \
  --preset all \
  --status PAUSED
```

Opções úteis:
- `--preset emerging-en`: restringe aos 10 mercados emergentes de língua inglesa + Brasil (Índia, Filipinas, África do Sul, Malásia, Nigéria, Quênia, Indonésia, Brasil, Singapura e México).
- `--status ENABLED`: cria a campanha já ativa (por segurança, o padrão é `PAUSED`).

---

## Passo 5 — Monitorar desempenho e regra de destravamento (72h)

```bash
python scripts/google-ads/monitor_campaign.py \
  --customer-id 123-456-7890 \
  --range LAST_7_DAYS
```
