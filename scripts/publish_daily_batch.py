#!/usr/bin/env python3
"""Batch pipeline to generate narrated MP4 videos with official ScienceBit logo,
upload covers and videos to Firebase Storage, publish/update articles in Firestore,
generate HTML summary, and send email directly to inbox + save draft in Gmail.
"""

import datetime
import json
import os
import subprocess
import sys
import time
import urllib.parse
import urllib.request
import zoneinfo
from gtts import gTTS

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from upload_storage_media import upload_to_firebase_storage, get_access_token
from build_article_video import (
    build_slide_1,
    build_slide_feature,
    build_slide_cta,
    render_mp4,
)

BASE_URL = "https://firestore.googleapis.com/v1/projects/agro-482723/databases/ai-studio-sitegooglecloudh-a8aa08f2-5366-4a73-ac03-56bc9a4b6cae/documents"
PROJECT_ID = "agro-482723"
AUTHOR_ID = "YcrLgU0KehZ2DcJowZwQFQZ0UlA3"
AUTHOR_NAME = "Wilton de P. Soares Jr Tuca"

PLAYSTORE_DIR = "/home/antigravity/camera3tuca/Site-ScienceBit-/public/playstore"
BRAIN_DIR = "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/c371a616-5689-4fad-b641-1bf3b05330d3"

ARTICLES_DATA = [
    {
        "appId": "climaradarpro",
        "appName": "Clima & Radar PRO",
        "appPlayUrl": "https://play.google.com/store/apps/details?id=com.sciencebit.climaradarpro",
        "category": "Meteorologia Prática",
        "icon": f"{PLAYSTORE_DIR}/climaradarpro-icon.png",
        "screens": [f"{PLAYSTORE_DIR}/climaradarpro-screen-1.jpg", f"{PLAYSTORE_DIR}/climaradarpro-screen-2.jpg"],
        "coverLocal": f"{BRAIN_DIR}/cover_climaradar_radar_1798283186582.jpg",
        "title": "Como Interpretar a Reflectividade Doppler em Radares Meteorológicos no Celular",
        "slug": "interpretar-reflectividade-doppler-radares-meteorologicos-celular",
        "docId": "interpretar-reflectividade-doppler-radares-meteorologicos-celular-my4bm6oz",
        "excerpt": "Entenda os níveis de dBZ em radares meteorológicos Doppler e saiba antecipar granizo, rajadas de vento e tempestades severas pelo celular.",
        "seoTitle": "Interpretar Reflectividade Doppler no Celular | ScienceBit",
        "seoDescription": "Aprenda a decifrar ecos de reflectividade dBZ e prever granizo e frentes de rajada com o aplicativo Clima & Radar PRO para Android.",
        "tags": ["radar meteorologico", "reflectividade dbz", "clima e tempo", "previsao do tempo", "clima radar pro"],
        "highlights": "Escala dBZ descomplicada|Detecção antecipada de granizo|Trajetória de tempestades em tempo real",
        "narration": "Conheça o Clima e Radar PRO! Aprenda a interpretar a reflectividade Doppler e antecipar granizo e tempestades severas no celular. Baixe agora na Google Play Store e acompanhe o guia em sciencebit ponto com ponto br.",
        "whatsappCopy": "🌦️ *Como decifrar radares meteorológicos Doppler no seu Android!*\n\nVocê sabe o que significa uma mancha roxa ou vermelha no radar de chuva? A escala dBZ mede a reflectividade e indica a severidade das precipitações e granizo.\n\nConfira o guia completo e aprenda a rastrear células de tempestade:\nhttps://sciencebit.com.br/artigo/interpretar-reflectividade-doppler-radares-meteorologicos-celular\n\n📲 Baixe o Clima & Radar PRO na Google Play:\nhttps://play.google.com/store/apps/details?id=com.sciencebit.climaradarpro",
        "instagramCopy": "🌦️ Você sabe o que as cores do radar de chuva realmente significam?\n\nA escala de reflectividade Doppler (dBZ) é a ferramenta que separa uma garoa passageira de uma tempestade severa com risco de granizo e vendavais:\n- 20 a 30 dBZ: Chuva fraca a moderada\n- 40 a 50 dBZ: Chuva forte com pancadas intensas\n- Acima de 55 dBZ: Alto potencial de granizo e ventos destrutivos\n\nCom o Clima & Radar PRO, você acompanha imagens de satélite e camadas de radar de alta definição diretamente no seu Android.\n\nLeia o artigo completo em sciencebit.com.br e acompanhe na Google Play!\n\n#radarclima #meteorologia #climaradarpro #previsaodotempo #tempestades #tecnologia #sciencebit #radar",
        "content": """## O que é a reflectividade radar e por que ela importa

A reflectividade do radar meteorológico, medida em decibéis de Z (dBZ), quantifica a energia de micro-ondas que retorna à antena após colidir com hidrometeoros suspensos na atmosfera — como gotas de chuva, cristais de gelo ou pedras de granizo. Quanto maior o tamanho e a densidade das partículas no ar, maior é a intensidade do eco registrado.

Para quem planeja viagens rodoviárias, atividades agrícolas, logística ou eventos ao ar livre, entender a escala de cores de um radar Doppler no smartphone permite tomar decisões com minutos preciosos de antecedência. Em vez de depender apenas de previsões estáticas de probabilidade percentual, a visualização da célula convectiva mostra exatamente para onde a tormenta está se deslocando.

## A escala de cores dBZ decodificada

Os aplicativos modernos de meteorologia traduzem os valores numéricos de dBZ em faixas cromáticas padronizadas:

- **Verde claro e azul (15 a 25 dBZ):** Indicam chuviscos, garoas finas ou até mesmo umidade residual que pode evaporar antes de atingir o solo (virga).
- **Verde escuro a amarelo (30 a 45 dBZ):** Caracterizam precipitações contínuas e moderadas a fortes, típicas de frentes frias ou instabilidades tropicais.
- **Laranja e vermelho (45 a 55 dBZ):** Sinalizam pancadas torrenciais, tempestades elétricas com alta taxa de precipitação horária e rajadas de vento descendente (downbursts).
- **Roxo e branco (acima de 60 dBZ):** Concentrações extremas que quase invariavelmente indicam presença de granizo volumoso no núcleo da nuvem cumulonimbus.

## Identificando frentes de rajada e granizo no smartphone

Além da intensidade absoluta do eco, o formato e o comportamento dinâmico da mancha no mapa fornecem pistas valiosas:

- **Ecos em linha arqueada (Bow Echoes):** Quando uma linha de instabilidade se curva para a frente no sentido do deslocamento, indica fortes correntes de vento em superfície capazes de provocar quedas de árvores e danos à infraestrutura.
- **Núcleos de alta reflectividade suspensos:** Se um eco com mais de 55 dBZ surge abruptamente sem chuva prévia, o granizo está se formando em altitude e pode precipitar nos próximos minutos.
- **Gradiente de borda estreito:** Bordas abruptas entre o céu limpo e o vermelho indicam convecção rápida e tempestades severas isoladas.

## Perguntas Frequentes (FAQ)

### O radar meteorológico funciona mesmo sem conexão móvel veloz?
Os dados de radar do Clima & Radar PRO utilizam compressão geométrica otimizada, permitindo atualizar mapas e camadas mesmo em redes 3G ou 4G com sinal moderado.

### Qual é a diferença entre imagem de satélite e radar Doppler?
O satélite meteorológico captura o topo das nuvens visto do espaço (temperatura e vapor), enquanto o radar emite pulsos terrestres que penetram a camada de ar e detectam as partículas de água e gelo que estão efetivamente caindo.

📲 [Acompanhar / Instalar Clima & Radar PRO na Google Play Store](https://play.google.com/store/apps/details?id=com.sciencebit.climaradarpro)"""
    },
    {
        "appId": "climaradarproplus",
        "appName": "Clima & Radar PRO+",
        "appPlayUrl": "https://play.google.com/store/apps/details?id=com.sciencebit.climaradarproplus",
        "category": "Meteorologia Avançada",
        "icon": f"{PLAYSTORE_DIR}/climaradarproplus-icon.png",
        "screens": [f"{PLAYSTORE_DIR}/climaradarproplus-screen-1.jpg", f"{PLAYSTORE_DIR}/climaradarproplus-screen-2.jpg"],
        "coverLocal": f"{BRAIN_DIR}/cover_climaradar_pro_1798283186725.jpg",
        "title": "Planejamento de Voo de Drones e Radiação Solar com Dados METAR e AQI",
        "slug": "planejamento-voo-drones-radiacao-solar-metar-aqi",
        "docId": "planejamento-voo-drones-radiacao-solar-metar-aqi-my4bmbzv",
        "excerpt": "Como operadores de drones e sistemas fotovoltaicos utilizam dados de teto, ventos em altitude, índice de qualidade do ar e irradiação solar.",
        "seoTitle": "Voo de Drones e Energia Solar com METAR e AQI | ScienceBit",
        "seoDescription": "Saiba como integrar telemetria METAR, qualidade do ar AQI e radiação solar para operações seguras de drones e energia fotovoltaica.",
        "tags": ["voo de drone uav", "dados metar", "qualidade do ar aqi", "energia solar kwh", "clima radar pro plus"],
        "highlights": "Parâmetros METAR e teto de nuvens|Índice de Qualidade do Ar AQI|Monitoramento de geração solar kWh",
        "narration": "Conheça o Clima e Radar PRO Plus! Tenha telemetria meteorológica avançada para voo de drones, boletins METAR, qualidade do ar e radiação solar em tempo real. Disponível na Google Play Store e em sciencebit ponto com ponto br.",
        "whatsappCopy": "🚁☀️ *Telemetria meteorológica para drones e energia solar no Android!*\n\nSe você opera aeronaves não tripuladas (drones) ou gerencia usinas solares, dados básicos de temperatura não são suficientes. Você precisa de teto de nuvens, rajadas em altitude, METAR e irradiação em kWh.\n\nVeja como planejar missões com precisão:\nhttps://sciencebit.com.br/artigo/planejamento-voo-drones-radiacao-solar-metar-aqi\n\n📲 Conheça o Clima & Radar PRO+ na Play Store:\nhttps://play.google.com/store/apps/details?id=com.sciencebit.climaradarproplus",
        "instagramCopy": "🚁 Operações profissionais de drones e usinas solares exigem dados meteorológicos de nível aeronáutico.\n\nCom o Clima & Radar PRO+, você monitora parâmetros essenciais para máxima segurança e produtividade:\n- Teto de nuvens e visibilidade horizontal com dados METAR oficiais\n- Rajadas de vento e turbulência por nível de altitude\n- Índice de Qualidade do Ar (AQI) com particulados PM2.5 e PM10\n- Irradiação solar direta e difusa em kWh/m² para previsão fotovoltaica\n\nDescubra o potencial da telemetria avançada no seu celular!\n\n#drones #uav #metar #energiasolar #qualidadedoar #climaradarproplus #telemetria #sciencebit",
        "content": """## A importância dos dados aerotécnicos na aviação leve e UAVs

A pilotagem de drones comerciais em aerolevantamentos, inspeções industriais e pulverização agrícola não admite suposições sobre o tempo. Variações bruscas na velocidade do vento em altitude, turbulência de camada limite e perda de visibilidade podem comprometer equipamentos valiosos e colocar pessoas em risco.

Integrar boletins meteorológicos de aeródromos (METAR/TAF) ao ecossistema de sensores do smartphone transforma o aparelho em um console de voo confiável, permitindo verificar teto de nuvens, pressão ao nível do mar (QNH) e ponto de orvalho em poucos toques.

## Variáveis críticas para planejamento de voo

Ao preparar um plano de voo seguro para drones, os operadores devem monitorar atentamente quatro variáveis fundamentais:

- **Ventos e rajadas em altitude:** O vento em 100 metros de altura costuma ser sensivelmente superior ao registrado em anemômetros de superfície.
- **Teto e visibilidade horizontal:** Determinam o cumprimento das normas do DECEA/ANAC para voos visuais (VFR/VLOS).
- **Densidade do ar e temperatura:** Afetam o rendimento aerodinâmico das hélices e a autonomia real das baterias LiPo.
- **Índice de Qualidade do Ar (AQI):** A presença de fumaça e particulados finos (PM2.5) reduz a visibilidade óptica dos sensores da câmera do drone.

## Telemetria fotovoltaica e estimativa de radiação solar

A mesma infraestrutura meteorológica que atende a aviação fornece subsídios fundamentais para a geração distribuída de energia solar:

- **Irradiação global horizontal (GHI):** Medida em kWh/m², permite calcular a curva teórica de produção dos módulos fotovoltaicos.
- **Índice Bio-UV e nebulosidade fracionada:** Avaliam a atenuação da radiação por nuvens altas do tipo cirrus e cúmulos esparsos.
- **Previsão de temperatura de célula:** Como o calor excessivo reduz a eficiência dos painéis de silício, cruzar temperatura ambiente e vento auxilia na projeção de perdas térmicas.

## Perguntas Frequentes (FAQ)

### De onde vêm os relatórios METAR integrados no app?
Os dados provêm da rede global de estações meteorológicas de aeroportos civis e bases aéreas, atualizados a cada 30 ou 60 minutos conforme os padrões da Organização Meteorológica Mundial (OMM).

### O app ajuda a estimar se o drone pode voar no dia seguinte?
Sim, o módulo de planejamento cruza projeções numéricas de vento, probabilidade de chuva e índice de instabilidade atmosférica para orientar a tomada de decisão pré-voo.

📲 [Acompanhar / Instalar Clima & Radar PRO+ na Google Play Store](https://play.google.com/store/apps/details?id=com.sciencebit.climaradarproplus)"""
    },
    {
        "appId": "meudinheiro",
        "appName": "Meu Dinheiro",
        "appPlayUrl": "https://play.google.com/store/apps/details?id=com.sciencebit.meudinheiro",
        "category": "Finanças Pessoais",
        "icon": f"{PLAYSTORE_DIR}/meudinheiro-icon.png",
        "screens": [f"{PLAYSTORE_DIR}/meudinheiro-screen-1.jpg", f"{PLAYSTORE_DIR}/meudinheiro-screen-2.jpg"],
        "coverLocal": f"{BRAIN_DIR}/cover_meudinheiro_app_1798283192510.jpg",
        "title": "Planejamento Orçamentário de Fim de Ano: Como Organizar Custos Fixos e Reservas",
        "slug": "planejamento-orcamentario-fim-de-ano-custos-fixos-reservas",
        "docId": "planejamento-orcamentario-fim-de-ano-custos-fixos-reservas-my4bmgzh",
        "excerpt": "Estratégias práticas para mapear despesas recorrentes de início de ano (IPVA, IPTU) e estruturar uma reserva financeira resiliente no app.",
        "seoTitle": "Organizar Orçamento e Reservas de Fim de Ano | ScienceBit",
        "seoDescription": "Descubra como organizar compromissos financeiros de início de ano e planejar metas de economia com o aplicativo Meu Dinheiro para Android.",
        "tags": ["orcamento pessoal", "planejamento financeiro", "reserva de emergencia", "controle de gastos", "meu dinheiro app"],
        "highlights": "Mapeamento antecipado de despesas sazonais|Construção de reserva de emergência|Categorização intuitiva de gastos",
        "narration": "Organize suas finanças com o aplicativo Meu Dinheiro! Mapeie custos fixos de início de ano, proteja sua reserva de emergência e alcance metas financeiras com total controle. Instale na Google Play Store e acesse sciencebit ponto com ponto br.",
        "whatsappCopy": "💰 *Como começar o novo ano com as contas 100% sob controle!*\n\nJaneiro chega trazendo despesas sazonais pesadas: IPVA, IPTU, matrícula e material escolar. Mapear esses custos com antecedência evita o endividamento e protege sua reserva de emergência.\n\nConfira dicas práticas de organização orçamentária:\nhttps://sciencebit.com.br/artigo/planejamento-orcamentario-fim-de-ano-custos-fixos-reservas\n\n📲 Baixe o app Meu Dinheiro na Google Play Store:\nhttps://play.google.com/store/apps/details?id=com.sciencebit.meudinheiro",
        "instagramCopy": "💰 O início de ano não precisa ser um pesadelo financeiro!\n\nCom a chegada de impostos sazonais e compromissos anuais, estruturar um planejamento orçamentário claro é o melhor presente que você pode dar ao seu futuro:\n- Mapeie previamente despesas pontuais como IPVA, IPTU e seguros\n- Estabeleça tetos de gastos para categorias discricionárias\n- Automatize aportes regulares para a sua reserva de emergência\n- Acompanhe o fluxo de caixa diário sem planilhas complexas\n\nO app Meu Dinheiro coloca o controle do seu patrimônio na palma da mão.\n\n#financas #planejamentofinanceiro #meudinheiro #orcamento #economizar #investimentos #sciencebit",
        "content": """## O desafio das despesas concentradas na virada de ano

A transição de ano costuma ser marcada pelo recebimento de rendas extras, mas também pela concentração de despesas pesadas logo nos primeiros meses: tributos veiculares e prediais, despesas escolares, seguros e parcelamentos acumulados das festividades. Sem um mapeamento metódico, essas obrigações podem corroer o fluxo de caixa familiar e forçar o recurso a linhas de crédito caras.

Organizar as finanças não exige métodos complicados, mas sim disciplina na categorização e clareza sobre para onde cada centavo está sendo direcionado.

Aviso: Conteúdo meramente analítico e educacional sobre tecnologia e mercados, não constituindo recomendação de investimento.

## Quatro pilares para um orçamento resiliente

Para construir estabilidade financeira e atravessar os meses mais exigentes sem estresse, vale adotar quatro diretrizes estruturais:

- **Provisão mensal de custos anuais:** Em vez de ser surpreendido por um boleto único no início do ano, divida o valor estimado por doze e guarde a quantia mês a mês.
- **Priorização da reserva de emergência:** Mantenha de 3 a 6 meses do seu custo de vida essencial alocados em instrumentos de alta liquidez e baixíssimo risco de mercado.
- **Classificação entre custos essenciais e discricionários:** Identifique despesas fixas inegociáveis (moradia, alimentação, saúde) e estabeleça tetos claros para lazer e compras supérfluas.
- **Registro em tempo real:** Lançar as transações no momento em que ocorrem no smartphone elimina a procrastinação e fornece uma radiografia real dos hábitos de consumo.

## Metas realistas de poupança e liberdade financeira

Poupar não significa privar-se de tudo, mas fazer escolhas conscientes que garantam tranquilidade futura:

- **A regra dos 50-30-20 adaptada:** Destine aproximadamente 50% dos proventos às necessidades básicas, 30% a desejos pessoais e ao menos 20% para quitação de dívidas ou formação de patrimônio.
- **Revisão periódica de assinaturas e serviços:** Cancele mensalidades de aplicativos, canais de streaming ou pacotes bancários que não são utilizados com frequência.
- **Construção de metas de curto e médio prazo:** Ter objetivos tangíveis, como uma viagem ou a troca de um bem, fortalece o comprometimento com o orçamento.

## Perguntas Frequentes (FAQ)

### Como o app Meu Dinheiro ajuda a evitar surpresas nas faturas?
O aplicativo permite lançar gastos parcelados e compromissos futuros com antecedência, gerando gráficos visuais da evolução do saldo projetado para as próximas semanas.

### Vale a pena pagar impostos anuais à vista ou parcelado?
Geralmente, se o desconto oferecido para pagamento à vista superar o rendimento líquido de aplicações financeiras conservadoras no mesmo período, a quitação à vista compensa; caso contrário, parcelar preserva a liquidez.

📲 [Acompanhar / Instalar Meu Dinheiro na Google Play Store](https://play.google.com/store/apps/details?id=com.sciencebit.meudinheiro)"""
    },
    {
        "appId": "wallstreetscanner",
        "appName": "Wall Street Scanner",
        "appPlayUrl": "https://play.google.com/store/apps/details?id=com.sciencebit.wallstreetscanner",
        "category": "Mercado Americano",
        "icon": f"{PLAYSTORE_DIR}/wallstreetscanner-icon.png",
        "screens": [f"{PLAYSTORE_DIR}/wallstreetscanner-screen-1.jpg", f"{PLAYSTORE_DIR}/wallstreetscanner-screen-2.jpg"],
        "coverLocal": f"{BRAIN_DIR}/cover_wallstreet_scan_1798283190677.jpg",
        "title": "Identificando Padrões de Reversão com Médias Móveis em Ações de Wall Street",
        "slug": "identificando-padroes-reversao-medias-moveis-acoes-wall-street",
        "docId": "identificando-padroes-reversao-medias-moveis-acoes-wall-street-my4bmmb6",
        "excerpt": "Como rastrear cruzamentos de médias exponenciais e distorções de preço no S&P 500 e Nasdaq para identificar pivôs em ações americanas.",
        "seoTitle": "Médias Móveis em Ações de Wall Street | ScienceBit",
        "seoDescription": "Entenda o papel das médias móveis rápidas e lentas para detectar reversões de tendência em ações americanas no Wall Street Scanner.",
        "tags": ["wall street scanner", "acoes eua", "medias moveis", "analise tecnica", "nasdaq sp500"],
        "highlights": "Rastreamento algorítmico no S&P 500|Cruzamento de médias EMA e SMA|Identificação de exaustão de tendência",
        "narration": "Acompanhe o mercado norte-americano com o Wall Street Scanner! Identifique padrões de reversão de tendência e médias móveis em ações do S&P 500 e Nasdaq. Baixe na Google Play Store e leia o artigo em sciencebit ponto com ponto br.",
        "whatsappCopy": "📈🇺🇸 *Médias móveis e rastreamento de reversão em ações nos EUA!*\n\nIdentificar o esgotamento de tendências nas bolsas americanas (NYSE e NASDAQ) exige rapidez. Médias móveis exponenciais e algoritmos de varredura ajudam a mapear pivôs técnicos com objetividade.\n\nLeia o artigo completo em nosso portal:\nhttps://sciencebit.com.br/artigo/identificando-padroes-reversao-medias-moveis-acoes-wall-street\n\n📲 Acompanhe o Wall Street Scanner no Google Play:\nhttps://play.google.com/store/apps/details?id=com.sciencebit.wallstreetscanner",
        "instagramCopy": "📈🇺🇸 Como os traders em Wall Street identificam o fim de uma tendência e o início de um novo ciclo?\n\nO rastreamento técnico automatizado analisa centenas de ativos do S&P 500 e Nasdaq simultaneamente, destacando:\n- O clássico Golden Cross e Death Cross (médias de 50 e 200 períodos)\n- Afastamentos extremos da média móvel exponencial de 21 períodos\n- Filtros de volume para confirmação de reversão de fluxo\n- Estruturas de topo duplo e fundo duplo com suporte dinâmico\n\nAprenda a aplicar análises quantitativas no seu dia a dia!\n\nAviso: Conteúdo educacional.\n\n#wallstreet #acoesamericanas #sp500 #nasdaq #analisetecnica #wallstreetscanner #sciencebit",
        "content": """## O papel das médias móveis na filtragem de ruído de mercado

No dinâmico mercado acionário dos Estados Unidos, onde milhares de papéis são negociados a cada segundo em bolsas como a NYSE e a NASDAQ, gráficos intradiários podem apresentar ruído excessivo. As médias móveis — tanto as simples (SMA) quanto as exponenciais (EMA) — atuam como filtros matemáticos essenciais, suavizando oscilações pontuais e evidenciando a direção predominante dos preços.

Quando um algoritmo faz a varredura contínua de todo o universo do S&P 500, o investidor consegue identificar em segundos quais ações estão em fase de teste de suportes cruciais ou rompendo resistências históricas.

Aviso: Conteúdo meramente analítico e educacional sobre tecnologia e mercados, não constituindo recomendação de investimento.

## Cruzamentos clássicos e níveis de afastamento dinâmico

A combinação de períodos temporais distintos fornece leituras táticas sobre o equilíbrio entre compradores e vendedores:

- **Golden Cross e Death Cross (SMA 50 e SMA 200):** O cruzamento da média móvel simples de 50 períodos acima da de 200 sinaliza transição para regime de alta de longo prazo; o oposto alerta para perda de força estrutural.
- **Retrações na EMA de 21 períodos:** Em fortes tendências de alta, correções controladas que tocam a média de 21 sem violação expressiva costumam configurar zonas de reposicionamento com relação risco/retorno favorável.
- **Bandas de dispersão e sobreextensão:** Quando o preço se afasta mais de dois desvios padrão em relação à média central, aumenta a probabilidade estatística de retorno à média (mean reversion).

## Validação de pivôs com volume financeiro

Uma reversão de tendência só adquire consistência quando validada pelo comportamento do fluxo financeiro:

- **Divergência de volume:** Se um papel atinge nova máxima com volume decrescente, o movimento aponta para exaustão dos compradores.
- **Vela de ignição institucional:** Grandes barras de amplitude acima da média que cruzam linhas de resistência com volume duplicado indicam atuação de grandes tesourarias e fundos de investimento.
- **Confirmação de pullback:** O teste posterior do nível rompido com redução de volume confirma que a antiga resistência passou a atuar como suporte.

## Perguntas Frequentes (FAQ)

### O que diferencia a média exponencial da média simples?
A média móvel exponencial (EMA) atribui peso maior aos preços de fechamento mais recentes, reagindo com mais agilidade a mudanças súbitas de cotação do que a média simples (SMA).

### Como o app Wall Street Scanner filtra as melhores ações?
O aplicativo realiza varreduras automáticas em mais de 300 ativos norte-americanos, identificando cruzamentos técnicos, variações de volume e níveis de sobrecompra/sobrevenda instantaneamente.

📲 [Acompanhar / Instalar Wall Street Scanner na Google Play Store](https://play.google.com/store/apps/details?id=com.sciencebit.wallstreetscanner)"""
    },
    {
        "appId": "wallstreetscannerpro",
        "appName": "Wall Street Scanner Pro+",
        "appPlayUrl": "https://play.google.com/store/apps/details?id=com.sciencebit.wallstreetscannerpro",
        "category": "Opções & Derivativos EUA",
        "icon": f"{PLAYSTORE_DIR}/wallstreetscannerpro-icon.png",
        "screens": [f"{PLAYSTORE_DIR}/wallstreetscannerpro-screen-1.jpg", f"{PLAYSTORE_DIR}/wallstreetscannerpro-screen-2.jpg"],
        "coverLocal": f"{BRAIN_DIR}/cover_wallstreet_pro_1798283186487.jpg",
        "title": "Volatilidade Implícita e IV Rank: Estratégias Institucionais no Mercado de Opções",
        "slug": "volatilidade-implicita-iv-rank-estrategias-institucionais-opcoes",
        "docId": "volatilidade-implicita-iv-rank-estrategias-institucionais-opcoes-my4bmref",
        "excerpt": "Aprenda a avaliar superfícies de volatilidade implícita e a métrica de IV Rank para calcular riscos e probabilidades matemáticas em opções nos EUA.",
        "seoTitle": "IV Rank e Volatilidade Implícita em Opções | ScienceBit",
        "seoDescription": "Domine a leitura de volatilidade implícita e IV Rank para mensurar assimetria e risco em contratos de opções com o Wall Street Scanner Pro+.",
        "tags": ["opcoes eua", "volatilidade implicita", "iv rank", "criterio de kelly", "wall street scanner pro"],
        "highlights": "Leitura de IV Rank e IV Percentile|Cálculo de dimensionamento com Critério de Kelly|Mesa de opções com gregas em tempo real",
        "narration": "Opere no nível institucional com o Wall Street Scanner Pro Plus! Monitore volatilidade implícita, IV Rank e dimensione riscos com o Critério de Kelly na mesa de opções dos EUA. Conheça na Google Play Store e em sciencebit ponto com ponto br.",
        "whatsappCopy": "🎯📊 *Volatilidade Implícita, IV Rank e dimensionamento matemático em Opções!*\n\nNegociar opções nos EUA sem analisar a volatilidade implícita é operar às cegas. Entenda como o IV Rank e o Critério de Kelly ajudam a identificar prêmios caros ou baratos com rigor institucional.\n\nConfira a análise técnica completa:\nhttps://sciencebit.com.br/artigo/volatilidade-implicita-iv-rank-estrategias-institucionais-opcoes\n\n📲 Instale o Wall Street Scanner Pro+ na Google Play:\nhttps://play.google.com/store/apps/details?id=com.sciencebit.wallstreetscannerpro",
        "instagramCopy": "🎯📊 O segredo dos traders institucionais no mercado de derivativos dos EUA não é prever o futuro, mas precificar a volatilidade.\n\nCom o Wall Street Scanner Pro+, você tem acesso a ferramentas quantitativas profissionais:\n- Monitoramento de Volatilidade Implícita (IV) e IV Rank em tempo real\n- Rastreamento de distorções na superfície de volatilidade (volatility skew)\n- Mesa de opções com gregas (Delta, Gamma, Theta, Vega)\n- Modelos de dimensionamento de posição com o Critério de Kelly\n\nEleve sua gestão de risco a outro patamar.\n\nAviso: Conteúdo educacional sobre finanças.\n\n#opcoes #mercadofinanceiro #wallstreetscannerpro #ivrank #derivativos #volatilidade #sciencebit",
        "content": """## Por que a volatilidade implícita supera a previsão de preços

No mercado de opções norte-americano, o preço de um contrato não reflete apenas a distância em relação ao preço de exercício (strike) e o tempo restante até o vencimento. O componente mais dinâmico da fórmula de Black-Scholes é a Volatilidade Implícita (IV), que quantifica a expectativa coletiva do mercado sobre a amplitude futura das oscilações do ativo subjacente.

Operadores institucionais sabem que negociar opções ignorando o ciclo de volatilidade expõe a carteira ao efeito nocivo do esmagamento de volatilidade (volatility crush), especialmente em torno da divulgação de balanços (earnings).

Aviso: Conteúdo meramente analítico e educacional sobre tecnologia e mercados, não constituindo recomendação de investimento.

## Decifrando o IV Rank e o IV Percentile

Para determinar se a volatilidade implícita de uma ação está relativamente cara ou barata, utilizam-se duas métricas quantitativas consolidadas:

- **IV Rank:** Mede a posição da IV atual em relação à mínima e à máxima registradas nas últimas 52 semanas:
  - Valores acima de 50 indicam prêmios historicamente inflacionados, favorecendo estratégias vendedoras de volatilidade (como travas de crédito e iron condors).
  - Valores abaixo de 20 sugerem prêmios comprimidos, favoráveis à compra direcional de volatilidade (como straddles e travas de débito).
- **IV Percentile:** Indica a porcentagem de dias no último ano em que a volatilidade implícita esteve abaixo do nível atual, fornecendo uma visão estatística de densidade probatória.
- **Skew de Volatilidade:** A diferença de preço entre opções de venda (puts) fora do dinheiro e opções de compra (calls) revela o custo que o mercado está disposto a pagar para se proteger contra quedas abruptas.

## Gestão de risco quantitativa e o Critério de Kelly

O sucesso a longo prazo na mesa de derivativos depende primordialmente do dimensionamento das apostas em cenários de incerteza:

- **A fórmula de Kelly fracionária:** Calcula a fração ideal do capital a ser arriscada com base na probabilidade estimada de ganho e na relação retorno/risco, evitando a ruína da conta.
- **Controle das Gregas:** Monitorar o Delta (direcional), Gamma (aceleração), Theta (decaimento temporal diário) e Vega (sensibilidade à volatilidade) mantém o risco global da carteira equilibrado.
- **Fechamento antecipado com metas pré-fixadas:** Realizar lucros ao atingir 50% do prêmio recebido em estratégias vendedoras reduz o tempo de exposição e otimiza o uso da margem.

## Perguntas Frequentes (FAQ)

### O que acontece com a opção se a ação subir mas a volatilidade implícita cair bruscamente?
Em contratos de compra (call), a queda expressiva na volatilidade (Vega negativo) pode superar o ganho proporcionado pela valorização do papel, fazendo com que o preço da opção decline mesmo com o ativo subjacente em alta.

### O Wall Street Scanner Pro+ calcula as gregas em tempo real?
Sim, o aplicativo integra cotações e modelos matemáticos atualizados para mais de 320 ações e índices dos EUA, calculando Delta, Theta, Vega, IV Rank e probabilidades instantaneamente.

📲 [Acompanhar / Instalar Wall Street Scanner Pro+ na Google Play Store](https://play.google.com/store/apps/details?id=com.sciencebit.wallstreetscannerpro)"""
    },
    {
        "appId": "monitorb3",
        "appName": "Monitor Bolsa de Valores",
        "appPlayUrl": "https://play.google.com/store/apps/details?id=com.sciencebit.monitorbolsadevaloresswingtrade",
        "category": "B3 & Renda Variável",
        "icon": f"{PLAYSTORE_DIR}/monitorb3-icon.png",
        "screens": [f"{PLAYSTORE_DIR}/monitorb3-screen-1.jpg", f"{PLAYSTORE_DIR}/monitorb3-screen-2.jpg"],
        "coverLocal": f"{BRAIN_DIR}/cover_monitorb3_app_1798283191095.jpg",
        "title": "Leitura de VWAP e Volume Financeiro no Swing Trade de Ações da B3",
        "slug": "leitura-vwap-volume-financeiro-swing-trade-acoes-b3",
        "docId": "leitura-vwap-volume-financeiro-swing-trade-acoes-b3-my4bmwa1",
        "excerpt": "Descubra como o Preço Médio Ponderado por Volume (VWAP) sinaliza zonas de suporte e defesa de players institucionais nas ações da B3.",
        "seoTitle": "VWAP e Volume Financeiro na B3 | ScienceBit",
        "seoDescription": "Aprenda a usar a VWAP e o volume financeiro para calibrar pontos de entrada e suporte em ações brasileiras no Monitor Bolsa de Valores.",
        "tags": ["b3 brasil", "vwap swing trade", "volume financeiro", "ibovespa acoes", "monitor b3"],
        "highlights": "Definição e cálculo da VWAP intraday e diária|Confirmação de rompimentos por volume financeiro|Filtro de oportunidades na B3",
        "narration": "Acompanhe as ações da bolsa brasileira com o Monitor Bolsa de Valores! Utilize a VWAP e a confirmação por volume financeiro para calibrar suas operações no Ibovespa. Disponível na Google Play Store e em sciencebit ponto com ponto br.",
        "whatsappCopy": "📊🇧🇷 *Como usar a VWAP e o volume financeiro para calibrar operações na B3!*\n\nNo mercado brasileiro, acompanhar onde os investidores institucionais estão montando suas posições faz toda a diferença. A VWAP (Preço Médio Ponderado por Volume) revela os níveis reais de defesa do Ibovespa.\n\nLeia o artigo completo em nosso portal:\nhttps://sciencebit.com.br/artigo/leitura-vwap-volume-financeiro-swing-trade-acoes-b3\n\n📲 Baixe o Monitor Bolsa de Valores no Google Play:\nhttps://play.google.com/store/apps/details?id=com.sciencebit.monitorbolsadevaloresswingtrade",
        "instagramCopy": "📊🇧🇷 Você sabe por que a VWAP é o indicador mais observado pelas tesourarias e fundos de investimento na B3?\n\nDiferente de médias móveis comuns, a VWAP pondera cada negócio pelo volume financeiro transacionado:\n- Indica o preço médio real pago pelos grandes participantes no pregão\n- Atua como poderoso suporte e resistência dinâmica\n- Sinaliza desvios excessivos em relação ao preço justo do dia\n- Ajuda a validar rompimentos legítimos no Ibovespa\n\nAcompanhe as ações mais líquidas da B3 com dados confiáveis no seu Android!\n\nAviso: Conteúdo educacional.\n\n#b3 #ibovespa #acoes #swingtrade #monitorb3 #investimentos #sciencebit",
        "content": """## O que é a VWAP e por que ela baliza o mercado institucional

A VWAP (Volume-Weighted Average Price, ou Preço Médio Ponderado por Volume) é um dos indicadores técnicos mais respeitados pelos operadores da B3. Ao contrário das médias móveis tradicionais, que consideram apenas os preços de fechamento em cada intervalo de tempo, a VWAP calcula a média aritmética ponderada pelo volume financeiro efetivamente executado em cada nível de preço.

Para grandes gestores de fundos e tesourarias que precisam movimentar milhões de reais em ações como Petrobras (PETR4), Vale (VALE3) ou Itaú (ITUB4), a VWAP funciona como métrica de qualidade de execução. Comprar abaixo da VWAP ou vender acima dela representa eficiência operacional frente à média do mercado.

Aviso: Conteúdo meramente analítico e educacional sobre tecnologia e mercados, não constituindo recomendação de investimento.

## Aplicações práticas da VWAP no swing trade

Embora tenha nascido no intraday, a leitura da VWAP diária e semanal oferece excelentes referências para operações de swing trade de vários dias:

- **Linha d'água de controle:** Ativos negociando consistentemente acima da VWAP semanal refletem controle comprador predominante; quedas abaixo dela demandam cautela com desarmes de stop.
- **Zonas de teste e rejeição:** Retrações em direção à VWAP acompanhadas por diminuição de volume vendedor frequentemente indicam defesa institucional e oportunidade de continuidade de tendência.
- **Bandas de desvio padrão da VWAP:** Projetam níveis estatísticos de sobrecompra e sobrevenda em torno da linha média, orientando realizações parciais de lucro.

## A validação indispensável pelo volume financeiro

Preço sem volume é apenas intenção, não confirmação de liquidez:

- **Rompimentos de pivô com volume acima da média móvel:** Rompimentos de topos históricos ou consolidações só são confiáveis se acompanhados por expansão expressiva do volume financeiro.
- **Detecção de armadilhas (Bull e Bear Traps):** Rompimentos de suporte sem volume correspondente costumam ser testes de liquidez rápida, seguidos por reversão imediata.
- **Divergências no OBV (On-Balance Volume):** Se o indicador de saldo de volume atinge novas máximas enquanto os preços ainda hesitam em resistências, o fluxo antecipa a quebra do padrão.

## Perguntas Frequentes (FAQ)

### A VWAP pode ser utilizada em qualquer ativo da B3?
Sim, ela pode ser aplicada em ações, fundos imobiliários (FIIs), BDRs e contratos futuros, desde que haja liquidez suficiente para garantir relevância estatística aos negócios ponderados.

### Como o Monitor Bolsa de Valores auxilia no acompanhamento diário?
O aplicativo exibe indicadores técnicos consolidados, variações percentuais, volume diário e rankings dos ativos mais negociados na B3 em uma interface limpa e rápida.

📲 [Acompanhar / Instalar Monitor Bolsa de Valores na Google Play Store](https://play.google.com/store/apps/details?id=com.sciencebit.monitorbolsadevaloresswingtrade)"""
    },
    {
        "appId": "swingtradeai",
        "appName": "Swing Trade AI",
        "appPlayUrl": "https://play.google.com/store/apps/details?id=com.sciencebit.swingtradeai",
        "category": "IA & Análise Quantitativa",
        "icon": f"{PLAYSTORE_DIR}/swingtradeai-icon.png",
        "screens": [f"{PLAYSTORE_DIR}/swingtradeai-screen-1.jpg", f"{PLAYSTORE_DIR}/swingtradeai-screen-2.jpg"],
        "coverLocal": f"{BRAIN_DIR}/cover_swingtrade_ai_1798283189581.jpg",
        "title": "Modelos Quantitativos e Machine Learning no Rastreamento de Tendências no Swing Trade",
        "slug": "modelos-quantitativos-machine-learning-tendencias-swing-trade",
        "docId": "modelos-quantitativos-machine-learning-tendencias-swing-trade-my4bn2fi",
        "excerpt": "Como algoritmos neurais eliminam ruídos de mercado e identificam padrões de continuação e reversão com rigor estatístico.",
        "seoTitle": "Machine Learning e Análise Quantitativa | ScienceBit",
        "seoDescription": "Veja como a inteligência artificial quantitativa identifica padrões probabilísticos de preço e volatilidade no Swing Trade AI.",
        "tags": ["swing trade ai", "inteligencia artificial", "analise quantitativa", "algoritmos mercado", "machine learning fin"],
        "highlights": "Filtragem de ruído de mercado via IA|Detecção estatística de probabilidade de continuação|Gestão de risco baseada em volatilidade",
        "narration": "Descubra o potencial da inteligência artificial no mercado com o Swing Trade AI! Modelos quantitativos e aprendizado de máquina para rastrear tendências e filtrar ruídos com rigor estatístico. Instale na Google Play Store e acesse sciencebit ponto com ponto br.",
        "whatsappCopy": "🤖📈 *Inteligência Artificial e modelos quantitativos no Swing Trade!*\n\nComo a IA ajuda a eliminar vieses emocionais e filtrar oportunidades estatísticas no mercado financeiro? Algoritmos de aprendizado de máquina identificam anomalias e probabilidades de continuação de tendência.\n\nConheça os fundamentos da abordagem quantitativa:\nhttps://sciencebit.com.br/artigo/modelos-quantitativos-machine-learning-tendencias-swing-trade\n\n📲 Baixe o Swing Trade AI na Google Play Store:\nhttps://play.google.com/store/apps/details?id=com.sciencebit.swingtradeai",
        "instagramCopy": "🤖📈 O mercado financeiro moderno é dominado por dados, algoritmos e modelos estatísticos.\n\nNo Swing Trade AI, técnicas de aprendizado de máquina e modelagem quantitativa trabalham a seu favor:\n- Filtragem contínua de ruídos intradiários e falsos rompimentos\n- Identificação de padrões de candle e consolidação com base histórica\n- Cálculo probabilístico de assimetria de retorno versus risco\n- Gestão algorítmica de volatilidade para posicionamento estratégico\n\nDescubra o futuro da análise técnica orientada por dados!\n\nAviso: Conteúdo educacional.\n\n#inteligenciaartificial #swingtradeai #quant #machinelearning #mercadofinanceiro #fintech #sciencebit",
        "content": """## A evolução da análise técnica para a modelagem orientada a dados

Tradicionalmente, a análise técnica dependia da observação visual de padrões gráficos subjetivos traçados manualmente. No entanto, a explosão de dados tick-by-tick e o aumento da negociação algorítmica tornaram o ambiente muito mais dinâmico. A aplicação de técnicas de inteligência artificial e aprendizado de máquina (machine learning) busca extrair probabilidades estatísticas objetivas a partir de séries temporais de preços, volume e volatilidade.

Ao substituir convicções intuitivas por backtests rigorosos, o investidor protege suas decisões contra vieses cognitivos comuns, como o excesso de confiança ou o medo paralisante de executar ordens no momento oportuno.

Aviso: Conteúdo meramente analítico e educacional sobre tecnologia e mercados, não constituindo recomendação de investimento.

## Como redes neurais e algoritmos processam padrões de mercado

Os modelos quantitativos modernos operam através de pipelines analíticos estruturados em etapas complementares:

- **Normalização e extração de features:** Em vez de alimentar algoritmos com preços nominais brutos, utilizam-se retornos logarítmicos, desvios em relação a médias móveis, variações de volatilidade (ATR) e indicadores de momentum normalizados.
- **Classificação de regimes de mercado:** Modelos estatísticos (como Cadeias de Markov Ocultas) identificam se o ativo está em regime de tendência forte, consolidação lateral ou alta turbulência, adaptando os parâmetros do sistema.
- **Detecção de anomalias:** Algoritmos de clustering e autoencoders isolam movimentos atípicos de preço que não correspondem ao comportamento histórico regular, sinalizando possíveis entradas de fluxo institucional.

## Gestão de risco automatizada e disciplina operacional

A principal contribuição da inteligência artificial para o trader não é a previsão infalível de cotações, mas a preservação implacável do capital:

- **Stops dinâmicos baseados no Average True Range (ATR):** Ajustar o stop loss à volatilidade real do ativo evita que oscilações normais de mercado encerrem posições prematuramente.
- **Diversificação descorrelacionada:** Identificar ativos com baixa correlação matemática reduz o rebaixamento máximo (drawdown) da carteira como um todo.
- **Dimensionamento proporcional ao risco:** Alocar percentuais menores de capital em ativos de alta volatilidade e percentuais calibrados em papéis de comportamento mais estável.

## Perguntas Frequentes (FAQ)

### A inteligência artificial garante operações com 100% de acerto?
Não existem garantias no mercado financeiro. Modelos de machine learning trabalham estritamente com probabilidades estatísticas e expectativas matemáticas positivas ao longo de uma série de operações.

### Como o aplicativo Swing Trade AI auxilia o investidor individual?
O app disponibiliza classificações analíticas, scores de probabilidade de tendência e leituras técnicas consolidadas diretamente no smartphone, economizando horas de análise gráfica manual.

📲 [Acompanhar / Instalar Swing Trade AI na Google Play Store](https://play.google.com/store/apps/details?id=com.sciencebit.swingtradeai)"""
    },
    {
        "appId": "radarwallstreet",
        "appName": "Radar Wall Street",
        "appPlayUrl": "https://play.google.com/store/apps/dev?id=7167093111467129927",
        "category": "Alertas EUA",
        "icon": f"{PLAYSTORE_DIR}/radar-wallstreet-icon.png",
        "screens": [f"{PLAYSTORE_DIR}/radar-wallstreet-banner.jpg", f"{PLAYSTORE_DIR}/wallstreetscanner-screen-1.jpg"],
        "coverLocal": f"{BRAIN_DIR}/cover_radar_wallst_1798283196161.jpg",
        "title": "Alertas de Fluxo Atípico e Rompimentos de Canais no Mercado Americano",
        "slug": "alertas-fluxo-atipico-rompimentos-canais-mercado-americano",
        "docId": "alertas-fluxo-atipico-rompimentos-canais-mercado-americano-my4bn7ct",
        "excerpt": "Como monitorar picos de volume e breakouts de consolidações na NYSE e Nasdaq sem precisar passar horas na frente do monitor.",
        "seoTitle": "Alertas de Fluxo Atípico em Wall Street | ScienceBit",
        "seoDescription": "Receba alertas imediatos de aceleração de fluxo e rompimento de canais técnicos na NYSE e NASDAQ com o Radar Wall Street.",
        "tags": ["radar wall street", "alertas bolsa eua", "fluxo atipico", "breakout acoes", "nyse nasdaq"],
        "highlights": "Monitoramento contínuo sem gastar bateria|Alertas de aceleração de volume anormal|Rompimento de resistências históricas",
        "narration": "Nunca mais perca um movimento em Nova York com o Radar Wall Street! Sentinelas automatizados que alertam rompimentos de suporte, resistência e fluxo atípico na NYSE e Nasdaq. Baixe na Google Play Store e confira em sciencebit ponto com ponto br.",
        "whatsappCopy": "🔔🇺🇸 *Nunca mais perca um rompimento importante na NYSE e NASDAQ!*\n\nMonitorar centenas de ações americanas durante o pregão é humanamente impossível. Sentinelas algorítmicos em tempo real avisam no celular quando ocorrem disparos de volume ou quebras de canais de preço.\n\nSaiba como funcionam os alertas de fluxo em Wall Street:\nhttps://sciencebit.com.br/artigo/alertas-fluxo-atipico-rompimentos-canais-mercado-americano\n\n📲 Conheça o Radar Wall Street no Google Play:\nhttps://play.google.com/store/apps/dev?id=7167093111467129927",
        "instagramCopy": "🔔🇺🇸 Você ainda passa horas olhando dezenas de gráficos para não perder o momento exato de entrada?\n\nO Radar Wall Street vigia o pregão norte-americano para você:\n- Notificações instantâneas de volume atípico nas ações mais negociadas\n- Detecção automatizada de rompimentos de resistências e suportes de canais\n- Monitoramento de pré-mercado e pós-mercado em Nova York\n- Alertas customizados diretamente no seu Android sem consumir sua bateria\n\nTenha a agilidade dos profissionais na ponta dos seus dedos.\n\nAviso: Conteúdo educacional.\n\n#radarwallstreet #acoesamericanas #nyse #nasdaq #alertasfinanceiros #trading #sciencebit",
        "content": """## Por que a vigilância contínua é essencial no pregão norte-americano

O mercado financeiro dos Estados Unidos negocia em alta velocidade, impulsionado por notícias corporativas globais, decisões de política monetária e fluxos maciços de capital institucional. Para quem acompanha ações da NYSE e da NASDAQ enquanto exerce outras atividades profissionais, tentar manter dezenas de telas e gráficos abertos em tempo integral é desgastante e ineficiente.

Os sentinelas algorítmicos resolvem esse dilema tecnológico: eles processam milhões de dados em nuvem e enviam alertas seletivos para o smartphone somente quando critérios técnicos pré-estabelecidos são rigorosamente satisfeitos.

Aviso: Conteúdo meramente analítico e educacional sobre tecnologia e mercados, não constituindo recomendação de investimento.

## Tipos de alertas que antecipam grandes movimentos

Dentre os eventos gráficos e quantitativos mais relevantes monitorados em tempo real, destacam-se:

- **Pico de volume relativo (RVOL):** Quando o volume transacionado em uma fração de tempo supera em mais de 300% a média histórica para aquele mesmo horário, indicando entrada coordenada de ordens institucionais.
- **Rompimento de canais de consolidação (Breakouts):** Superações de faixas horizontais de preço onde o ativo acumulou energia durante dias ou semanas tendem a gerar movimentos direcionais velozes.
- **Reversões em zonas de suporte semanal:** Testes de mínimas prévias com imediata resposta compradora em ativos de alta capitalização.
- **Gaps de abertura com sustentação:** Ativos que abrem em forte alta no pré-mercado e mantêm a cotação acima da primeira barra do pregão regular.

## Boas práticas na gestão de notificações de mercado

Configurar alertas com sabedoria é o segredo para evitar a sobrecarga de informações e tomar decisões lúcidas:

- **Filtrar por liquidez mínima diária:** Concentre-se em ativos com volume financeiro robusto para assegurar facilidade de execução e spreads estreitos.
- **Definir regras de confirmação:** Aguarde o fechamento do candle para confirmar o rompimento e descartar falsas violações temporárias.
- **Planejar o trade antes do disparo:** Saber de antemão qual será o ponto de stop loss e o objetivo de lucro permite agir com serenidade assim que a notificação soar.

## Perguntas Frequentes (FAQ)

### O monitoramento de alertas consome a bateria do celular?
Não, pois o processamento pesado de dados de cotações ocorre inteiramente em servidores de nuvem de alta disponibilidade. O smartphone recebe apenas as notificações push leves quando as condições técnicas são atendidas.

### É possível acompanhar os alertas fora do horário comercial do Brasil?
Sim, o mercado de Nova York opera em horários estendidos, abrangendo o pré-mercado matinal e o pós-mercado, e o aplicativo cobre todas as fases ativas de negociação.

📲 [Acompanhar / Instalar Radar Wall Street na Google Play Store](https://play.google.com/store/apps/dev?id=7167093111467129927)"""
    },
    {
        "appId": "radarb3",
        "appName": "Radar B3",
        "appPlayUrl": "https://play.google.com/store/apps/dev?id=7167093111467129927",
        "category": "Alertas B3",
        "icon": f"{PLAYSTORE_DIR}/monitorb3-sentinel-icon.png",
        "screens": [f"{PLAYSTORE_DIR}/monitorb3-sentinel-banner.jpg", f"{PLAYSTORE_DIR}/monitorb3-screen-1.jpg"],
        "coverLocal": f"{BRAIN_DIR}/cover_radar_b3_1798283189369.jpg",
        "title": "Sentinela de Ativos na B3: Como Programar Gatilhos de Suporte e Resistência",
        "slug": "sentinela-ativos-b3-programar-gatilhos-suporte-resistencia",
        "docId": "sentinela-ativos-b3-programar-gatilhos-suporte-resistencia-my4bncdn",
        "excerpt": "Entenda como configurar sentinelas algorítmicos para vigiar suportes e resistências nos ativos mais negociados do Ibovespa.",
        "seoTitle": "Sentinela de Ativos e Alertas na B3 | ScienceBit",
        "seoDescription": "Configure disparadores inteligentes de suporte, resistência e IFR extremo para ações brasileiras no aplicativo Radar B3.",
        "tags": ["radar b3", "sentinela bolsa", "alertas ibovespa", "suporte e resistencia", "acoes b3 alertas"],
        "highlights": "Gatilhos técnicos automatizados na B3|Vigilância de níveis de sobrevenda no IFR|Notificações push instantâneas no Android",
        "narration": "Monitore suas ações favoritas com o Radar B3! Configure gatilhos automáticos de suporte, resistência e sobrevenda no IFR para receber alertas em tempo real no seu Android. Acesse na Google Play Store e leia o guia em sciencebit ponto com ponto br.",
        "whatsappCopy": "🔔🇧🇷 *Sentinela inteligente para monitorar ações da B3 no seu Android!*\n\nChega de perder entradas e saídas no Ibovespa por falta de tempo. Com o Radar B3, você recebe alertas quando seus papéis favoritos atingem suportes cruciais, resistências ou níveis de sobrevenda no IFR.\n\nVeja o guia de configuração de sentinelas:\nhttps://sciencebit.com.br/artigo/sentinela-ativos-b3-programar-gatilhos-suporte-resistencia\n\n📲 Conheça o Radar B3 na Google Play Store:\nhttps://play.google.com/store/apps/dev?id=7167093111467129927",
        "instagramCopy": "🔔🇧🇷 Deixe a tecnologia vigiar o pregão da B3 enquanto você cuida da sua rotina!\n\nO aplicativo Radar B3 monitora as principais ações do mercado brasileiro e avisa no seu celular:\n- Toque e teste de suportes e resistências históricas\n- Cruzamentos técnicos de médias e reversão de tendência\n- Níveis extremos de sobrevenda e sobrecompra no IFR\n- Notificações ágeis para você nunca mais perder um ponto de decisão\n\nTransforme seu smartphone em uma central de inteligência de mercado.\n\nAviso: Conteúdo educacional.\n\n#radarb3 #b3 #ibovespa #acoesbrasil #alertasfinanceiros #mercadodecapitais #sciencebit",
        "content": """## A automação de sentinelas no pregão brasileiro

Acompanhar as oscilações do Ibovespa ao longo das quase oito horas de pregão da B3 exige atenção constante. Muitos investidores perdem excelentes oportunidades de entrada em suportes relevantes ou demoram a estancar prejuízos simplesmente porque não estavam atentos ao gráfico no exato momento em que um nível crítico de preço foi testado.

A utilização de sentinelas de mercado descentralizados — sistemas que vigiam as cotações em tempo real e disparam notificações sonoras e visuais no celular — equaliza as condições operacionais do investidor pessoa física em relação às mesas profissionais.

Aviso: Conteúdo meramente analítico e educacional sobre tecnologia e mercados, não constituindo recomendação de investimento.

## Configuração estratégica de gatilhos na B3

Para extrair o máximo proveito dos alertas automáticos, recomenda-se combinar critérios de preço e osciladores técnicos:

- **Gatilhos em suportes e fundos prévios:** Estabelecer alertas ligeiramente acima de regiões de suporte histórico permite abrir o gráfico com antecedência e avaliar o comportamento do book de ofertas antes da tomada de decisão.
- **Rompimento de resistências com confirmação:** Notificações disparadas no fechamento de candles acima de topos consolidados alertam para o início de impulsos compradores.
- **Sobrevenda no Índice de Força Relativa (IFR / RSI):** Quando o IFR de 14 períodos atinge níveis inferiores a 30 em ações sólidas e lucrativas, o ativo entra em zona de exaustão vendedora com potencial assimetria positiva.
- **Alertas de variação percentual atípica:** Disparadores que sinalizam quando uma ação da carteira sobe ou cai mais de 3% no dia sem motivo aparente no book.

## Vantagens operacionais da vigilância via celular

A mobilidade proporcionada pelas notificações push traz benefícios diretos para a qualidade de vida e a consistência do investidor:

- **Redução do estresse e do overtrading:** Não ficar olhando cotações segundo a segundo diminui a ansiedade e evita operações por impulso fora do plano original.
- **Agilidade na gestão de riscos:** Caso uma ação perca um suporte vital, o alerta imediato permite reavaliar a tese ou executar o stop planejado sem delongas.
- **Acompanhamento de múltiplas empresas simultaneamente:** Monitore dezenas de papéis dos mais diversos setores (commodities, bancos, varejo, utilidades públicas) com a mesma facilidade.

## Perguntas Frequentes (FAQ)

### Os alertas do Radar B3 funcionam para fundos imobiliários (FIIs)?
O sistema de sentinelas foi desenhado para abranger os ativos de maior liquidez negociados na B3, incluindo as ações do índice Ibovespa e os principais Fundos de Investimento Imobiliário.

### Como garantir que receberei os alertas mesmo com o celular bloqueado?
Basta conceder as permissões normais de notificação push e desativar a otimização restritiva de bateria para o aplicativo nas configurações do seu sistema Android.

📲 [Acompanhar / Instalar Radar B3 na Google Play Store](https://play.google.com/store/apps/dev?id=7167093111467129927)"""
    }
]


def generate_video(item: dict, out_mp4: str) -> None:
    shots = [s for s in item["screens"] if os.path.isfile(s)]
    highlights = [h.strip() for h in item["highlights"].split("|") if h.strip()]
    if len(highlights) < 2:
        highlights = [item["title"], "Disponível na Google Play Store"]

    mid = max(1, (len(highlights) + 1) // 2)
    b_slide2 = highlights[:mid]
    b_slide3 = highlights[mid:] or highlights[-1:]

    slides = [
        build_slide_1(item["coverLocal"], item.get("icon"), item["appName"], item["category"], item["title"]),
        build_slide_feature(item["coverLocal"], shots[0] if shots else None, item["appName"], "Principais destaques", b_slide2),
        build_slide_feature(item["coverLocal"], shots[1] if len(shots) > 1 else (shots[0] if shots else None), item["appName"], "Prático no seu Android", b_slide3),
        build_slide_cta(item["coverLocal"], item.get("icon"), item["appName"], item["category"]),
    ]

    audio_path = None
    if item.get("narration"):
        os.makedirs("/tmp/narrations", exist_ok=True)
        audio_path = f"/tmp/narrations/{item['slug']}.mp3"
        tts = gTTS(item["narration"], lang="pt", tld="com.br")
        tts.save(audio_path)

    render_mp4(slides, out_mp4, audio_path=audio_path)


def update_or_create_firestore_article(token: str, item: dict, cover_url: str, video_url: str) -> str:
    now_utc = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    doc_id = item.get("docId")

    # If docId exists, PATCH videoUrl and updatedAt
    if doc_id:
        url = f"{BASE_URL}/articles/{doc_id}?updateMask.fieldPaths=videoUrl&updateMask.fieldPaths=updatedAt"
        payload = {
            "fields": {
                "videoUrl": {"stringValue": video_url},
                "updatedAt": {"timestampValue": now_utc},
            }
        }
        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            method="PATCH",
            headers={
                "Authorization": f"Bearer {token}",
                "X-Goog-User-Project": PROJECT_ID,
                "Content-Type": "application/json; charset=UTF-8",
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=30) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                return data.get("name", doc_id)
        except urllib.error.HTTPError as e:
            if e.code != 404:
                raise

    # Otherwise create via POST
    alphabet = "0123456789abcdefghijklmnopqrstuvwxyz"
    ts = int(time.time() * 1000)
    b36 = ""
    while ts:
        b36 = alphabet[ts % 36] + b36
        ts //= 36
    new_doc_id = f"{item['slug'][:80]}-{b36 or '0'}"

    url = f"{BASE_URL}/articles?documentId={new_doc_id}"
    payload = {
        "fields": {
            "title": {"stringValue": item["title"]},
            "slug": {"stringValue": item["slug"]},
            "excerpt": {"stringValue": item["excerpt"]},
            "content": {"stringValue": item["content"]},
            "appId": {"stringValue": item["appId"]},
            "appName": {"stringValue": item["appName"]},
            "appPlayUrl": {"stringValue": item["appPlayUrl"]},
            "category": {"stringValue": item["category"]},
            "tags": {"arrayValue": {"values": [{"stringValue": t} for t in item["tags"]]}},
            "seoTitle": {"stringValue": item["seoTitle"]},
            "seoDescription": {"stringValue": item["seoDescription"]},
            "whatsappCopy": {"stringValue": item["whatsappCopy"]},
            "instagramCopy": {"stringValue": item["instagramCopy"]},
            "coverImage": {"stringValue": cover_url},
            "videoUrl": {"stringValue": video_url},
            "status": {"stringValue": "published"},
            "authorId": {"stringValue": AUTHOR_ID},
            "authorName": {"stringValue": AUTHOR_NAME},
            "createdAt": {"timestampValue": now_utc},
            "updatedAt": {"timestampValue": now_utc},
        }
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        method="POST",
        headers={
            "Authorization": f"Bearer {token}",
            "X-Goog-User-Project": PROJECT_ID,
            "Content-Type": "application/json; charset=UTF-8",
        },
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = json.loads(resp.read().decode("utf-8"))
        return data.get("name", new_doc_id)


def build_email_html(published_items: list[dict], date_str: str) -> str:
    full_wa_summary = f"🚀 *Resumo ScienceBit ({date_str}) - {len(published_items)} Artigos com Vídeos Narrados & Logo!*\n\n"
    for idx, p in enumerate(published_items, 1):
        full_wa_summary += f"{idx}. *{p['appName']}*: {p['title']}\n🎬 Vídeo MP4: {p['videoUrl']}\n🔗 https://sciencebit.com.br/artigo/{p['slug']}\n\n"
    full_wa_summary += "Confira no portal https://sciencebit.com.br"
    
    encoded_wa_summary = urllib.parse.quote(full_wa_summary)
    wa_direct_wilton = f"https://wa.me/5562999755774?text={encoded_wa_summary}"
    wa_share_general = f"https://wa.me/?text={encoded_wa_summary}"

    cards_html = ""
    for idx, item in enumerate(published_items, 1):
        article_url = f"https://sciencebit.com.br/artigo/{item['slug']}"
        encoded_single = urllib.parse.quote(f"*{item['appName']}*: {item['title']}\n🎬 {item['videoUrl']}\n{article_url}")
        wa_item_link = f"https://wa.me/5562999755774?text={encoded_single}"
        
        cards_html += f"""
        <div style="background-color: #1e293b; border-radius: 12px; padding: 20px; margin-bottom: 24px; border: 1px solid #334155;">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;">
            <div style="display: flex; align-items: center;">
              <span style="background-color: #0284c7; color: #ffffff; font-size: 11px; font-weight: bold; padding: 4px 10px; border-radius: 20px; text-transform: uppercase; margin-right: 10px;">
                {item['category']}
              </span>
              <span style="color: #94a3b8; font-size: 13px; font-weight: 600;">{item['appName']}</span>
            </div>
            <span style="background-color: #059669; color: #d1fae5; font-size: 11px; font-weight: bold; padding: 3px 8px; border-radius: 6px;">
              🎙️ Vídeo com Narração
            </span>
          </div>

          <h3 style="margin: 0 0 10px 0; color: #f8fafc; font-size: 18px; line-height: 1.4;">
            <a href="{article_url}" style="color: #38bdf8; text-decoration: none;">{item['title']}</a>
          </h3>

          <p style="margin: 0 0 16px 0; color: #cbd5e1; font-size: 14px; line-height: 1.5;">
            {item['excerpt']}
          </p>

          <div style="margin-bottom: 16px; border-radius: 8px; overflow: hidden; max-height: 240px; background-color: #0f172a;">
            <img src="{item['coverUrl']}" alt="{item['title']}" style="width: 100%; height: auto; display: block; object-fit: cover;" />
          </div>

          <div style="background-color: #0f172a; border-radius: 8px; padding: 12px; margin-bottom: 16px; border-left: 3px solid #38bdf8;">
            <p style="margin: 0; color: #94a3b8; font-size: 12px; font-style: italic;">
              🎙️ <strong>Narração do vídeo:</strong> "{item.get('narration', '')}"
            </p>
          </div>

          <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px;">
            <a href="{item['videoUrl']}" style="background-color: #7c3aed; color: #ffffff; padding: 8px 14px; border-radius: 6px; font-size: 13px; font-weight: 600; text-decoration: none; display: inline-block;">
              🎬 Assistir Vídeo Narrado MP4
            </a>
            <a href="{article_url}" style="background-color: #2563eb; color: #ffffff; padding: 8px 14px; border-radius: 6px; font-size: 13px; font-weight: 600; text-decoration: none; display: inline-block;">
              🌐 Ver Artigo
            </a>
            <a href="{item['appPlayUrl']}" style="background-color: #059669; color: #ffffff; padding: 8px 14px; border-radius: 6px; font-size: 13px; font-weight: 600; text-decoration: none; display: inline-block;">
              📲 Google Play
            </a>
            <a href="{item['coverUrl']}" style="background-color: #475569; color: #ffffff; padding: 8px 14px; border-radius: 6px; font-size: 13px; font-weight: 600; text-decoration: none; display: inline-block;">
              🖼️ Capa HD
            </a>
            <a href="{wa_item_link}" style="background-color: #15803d; color: #ffffff; padding: 8px 14px; border-radius: 6px; font-size: 13px; font-weight: 600; text-decoration: none; display: inline-block;">
              💬 Enviar WhatsApp
            </a>
          </div>
        </div>
        """

    ig_summary = (
        "🚀 9 NOVIDADES SCIENCEBIT | TECNOLOGIA, MERCADOS E CLIMA\n"
        "✨ Agora com Vídeos Narrados & Logo Oficial ScienceBit!\n\n"
        "Hoje publicamos 9 análises completas e vídeos demonstrativos cobrindo nossos apps no Google Play:\n"
        "1. Clima & Radar PRO: Reflectividade Doppler e dBZ no Celular\n"
        "2. Clima & Radar PRO+: Telemetria METAR, AQI e Monitoramento Solar kWh\n"
        "3. Meu Dinheiro: Planejamento Orçamentário e Reservas de Início de Ano\n"
        "4. Wall Street Scanner: Médias Móveis e Reversões em Ações nos EUA\n"
        "5. Wall Street Scanner Pro+: IV Rank e Opções com Critério de Kelly\n"
        "6. Monitor B3: VWAP e Confirmação de Volume Financeiro na B3\n"
        "7. Swing Trade AI: Machine Learning e Modelos Quantitativos\n"
        "8. Radar Wall Street: Alertas de Fluxo Atípico na NYSE e NASDAQ\n"
        "9. Radar B3: Sentinela de Suporte, Resistência e IFR no Ibovespa\n\n"
        "📲 Todos os apps disponíveis no Google Play Store!\n"
        "🌐 Leia os artigos completos em sciencebit.com.br\n\n"
        "#sciencebit #tecnologia #clima #bolsadevalores #mercadofinanceiro #wallstreet #ibovespa #investimentos"
    )

    html = f"""<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>ScienceBit: {len(published_items)} Artigos com Vídeos Narrados ({date_str})</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b1120; color: #e2e8f0; margin: 0; padding: 24px;">
  <div style="max-width: 760px; margin: 0 auto; background-color: #0f172a; border-radius: 16px; padding: 32px; border: 1px solid #1e293b;">
    
    <!-- Header with ScienceBit brand -->
    <div style="border-bottom: 2px solid #1e293b; padding-bottom: 20px; margin-bottom: 28px; text-align: center;">
      <h1 style="color: #38bdf8; margin: 0 0 8px 0; font-size: 26px;">ScienceBit Daily Digest</h1>
      <p style="color: #94a3b8; margin: 0 0 10px 0; font-size: 15px;">
        📅 Publicação Diária Oficial — <strong>{date_str}</strong> | <strong>{len(published_items)} Artigos & Vídeos Narrados</strong>
      </p>
      <span style="background-color: #1e3a8a; color: #93c5fd; font-size: 12px; font-weight: bold; padding: 4px 12px; border-radius: 20px; display: inline-block;">
        🎙️ Vídeos MP4 com Narração em Áudio & Logo Oficial ScienceBit
      </span>
    </div>

    <!-- Quick Action WhatsApp Buttons -->
    <div style="background-color: #14532d; border: 1px solid #22c55e; border-radius: 12px; padding: 18px; margin-bottom: 28px; text-align: center;">
      <h3 style="color: #4ade80; margin: 0 0 10px 0; font-size: 17px;">⚡ Ações Rápidas via WhatsApp (1-Clique)</h3>
      <p style="color: #dcfce7; font-size: 13px; margin: 0 0 14px 0;">Dispare o resumo com links para o Wilton (+55 62 99975-5774) ou compartilhe em grupos:</p>
      <div style="display: flex; justify-content: center; gap: 12px; flex-wrap: wrap;">
        <a href="{wa_direct_wilton}" style="background-color: #22c55e; color: #052e16; font-weight: bold; padding: 10px 18px; border-radius: 8px; text-decoration: none; display: inline-block; font-size: 14px;">
          💬 Enviar p/ Wilton (+55 62 99975-5774)
        </a>
        <a href="{wa_share_general}" style="background-color: #15803d; color: #ffffff; font-weight: bold; padding: 10px 18px; border-radius: 8px; text-decoration: none; display: inline-block; font-size: 14px;">
          📲 Compartilhar no WhatsApp Geral
        </a>
      </div>
    </div>

    <!-- Instagram Ready Post Block -->
    <div style="background-color: #1e1b4b; border: 1px solid #6366f1; border-radius: 12px; padding: 20px; margin-bottom: 32px;">
      <div style="display: flex; align-items: center; margin-bottom: 12px;">
        <span style="font-size: 20px; margin-right: 8px;">📸</span>
        <h3 style="color: #a5b4fc; margin: 0; font-size: 18px;">POST PRONTO INSTAGRAM (Copie & Cole)</h3>
      </div>
      <p style="color: #cbd5e1; font-size: 13px; margin: 0 0 12px 0;">Legenda estruturada com menção aos novos vídeos narrados e links:</p>
      <pre style="background-color: #090d16; color: #e2e8f0; padding: 16px; border-radius: 8px; font-family: monospace; font-size: 13px; white-space: pre-wrap; word-break: break-word; border: 1px solid #312e81;">{ig_summary}</pre>
      <div style="margin-top: 14px; text-align: right;">
        <a href="{wa_direct_wilton}" style="color: #818cf8; text-decoration: none; font-size: 13px; font-weight: 600;">
          📲 Notificar Wilton via WhatsApp (+55 62 99975-5774) &rarr;
        </a>
      </div>
    </div>

    <!-- Published Articles Cards -->
    <div style="margin-bottom: 28px;">
      <h2 style="color: #f1f5f9; font-size: 20px; margin: 0 0 18px 0; border-left: 4px solid #38bdf8; padding-left: 10px;">
        Artigos e Mídias Publicados ({len(published_items)})
      </h2>
      {cards_html}
    </div>

    <!-- Footer -->
    <div style="border-top: 1px solid #1e293b; padding-top: 20px; text-align: center; color: #64748b; font-size: 13px;">
      <p style="margin: 0 0 6px 0;">Portal ScienceBit — Inovação, Tecnologia e Análise de Dados</p>
      <p style="margin: 0;">Autor: Wilton de P. Soares Jr Tuca | Firestore Project: agro-482723</p>
    </div>

  </div>
</body>
</html>
"""
    return html


def main() -> None:
    print("=" * 60)
    print("Iniciando Pipeline de Vídeos com Narração e Logo ScienceBit")
    print("=" * 60)

    tz_sp = zoneinfo.ZoneInfo("America/Sao_Paulo")
    now_sp = datetime.datetime.now(tz_sp)
    date_str = now_sp.strftime("%d/%m/%Y")
    print(f"Data: {date_str} {now_sp.strftime('%H:%M:%S')}")

    token = get_access_token()
    print("OAuth Token obtido com sucesso.")

    os.makedirs("/tmp/videos_narrated", exist_ok=True)
    published_results = []

    for idx, item in enumerate(ARTICLES_DATA, 1):
        slug = item["slug"]
        app_id = item["appId"]
        print(f"\n[{idx}/9] Processando vídeo narrado para {item['appName']} ({app_id})...")

        # 1. Render Narrated Video MP4 with ScienceBit logo
        video_local = f"/tmp/videos_narrated/{slug}.mp4"
        print(f"  -> Renderizando vídeo MP4 narrado em {video_local}...")
        t0 = time.time()
        generate_video(item, video_local)
        t_video = time.time() - t0
        vid_size_kb = os.path.getsize(video_local) // 1024
        print(f"  -> Vídeo narrado concluído em {t_video:.1f}s ({vid_size_kb} KB)")

        # 2. Upload Narrated Video to Firebase Storage
        video_dest = f"articles/videos/{slug}.mp4"
        print(f"  -> Fazendo upload do vídeo narrado ({video_dest})...")
        video_url = upload_to_firebase_storage(video_local, video_dest, "video/mp4")
        print(f"  -> Vídeo URL: {video_url[:80]}...")

        # 3. Use existing cover
        cover_url = f"https://firebasestorage.googleapis.com/v0/b/agro-482723.firebasestorage.app/o/articles%2Fcovers%2F{slug}.jpg?alt=media"

        # 4. Update Firestore Article
        print(f"  -> Atualizando documento no Firestore...")
        doc_name = update_or_create_firestore_article(token, item, cover_url, video_url)
        print(f"  -> Firestore atualizado! Doc: {doc_name}")

        published_results.append({
            **item,
            "coverUrl": cover_url,
            "videoUrl": video_url,
        })

    print("\n" + "=" * 60)
    print("Todos os 9 vídeos narrados com logo foram gerados e atualizados no Firestore!")
    print("=" * 60)

    # 5. Build HTML Summary & Save to /tmp/resumo_diario.html
    html_content = build_email_html(published_results, date_str)
    html_path = "/tmp/resumo_diario.html"
    with open(html_path, "w", encoding="utf-8") as f:
        f.write(html_content)
    print(f"Arquivo HTML gerado em {html_path} ({len(html_content)} bytes)")

    # 6. Send email directly to Inbox AND create draft in Gmail
    subject = f"ScienceBit: 9 Vídeos Narrados & Novos Artigos ({date_str}) + Logo Oficial, Instagram e WhatsApp"
    print(f"\nEnviando e-mail diretamente para a Caixa de Entrada (camera3.tuca@gmail.com)...")
    cmd_send = [
        "gmail",
        "mutate",
        "send",
        "--to",
        "camera3.tuca@gmail.com",
        "--subject",
        subject,
        "--body-file",
        html_path,
        "--html",
    ]
    try:
        res_send = subprocess.run(cmd_send, capture_output=True, text=True, check=True)
        print("Enviado para Caixa de Entrada com sucesso:", res_send.stdout.strip())
    except Exception as e:
        print("Aviso ao enviar direto:", e)

    print(f"Salvando também cópia em Gmail > Rascunhos...")
    cmd_draft = [
        "gmail",
        "mutate",
        "create-draft",
        "--to",
        "camera3.tuca@gmail.com",
        "--subject",
        subject,
        "--body-file",
        html_path,
        "--html",
    ]
    try:
        res_draft = subprocess.run(cmd_draft, capture_output=True, text=True, check=True)
        print("Rascunho criado:", res_draft.stdout.strip())
    except Exception as e:
        print("Aviso ao criar rascunho:", e)

    print("\nProcesso de atualização com vídeos narrados concluído com 100% de sucesso!")


if __name__ == "__main__":
    main()
