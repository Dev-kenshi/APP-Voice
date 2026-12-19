# Roadmap e custos — Vozilha híbrido

| Fase | Produção da fase | Portão antes de avançar |
|---|---|---|
| P0 • viabilidade | Inventariar produção e branches separadamente; fixar docs do Talos 0.8.3 e comparar rotas HTML, WebGL2 e WebGPU. | Ter baseline, licença e plano de reversão; não declarar dispositivo aprovado por leitura documental. |
| P1 • protótipo independente | Uma missão, Lua, exploração, ameaça zero ao progresso real e equivalência HTML. | Missão concluída por teclado e toque automatizados, 3D opcional, fallback sob falha de GPU, XP salvo uma vez, nenhuma retenção de áudio bruto. |
| P2 • integração experimental | Flag desligada por padrão em branch; medições relativas ao HTML; persistência versionada no modo de teste. | Em Android de entrada e iPhone, medir p75 tempo até jogar ≤ 3 s em conexão-alvo e p95 de frame ≤ 33 ms após carga, em sessão fria/quente; HTML e controles respondem na ausência da GPU. Alvo de 3D adicional inicial ≤ 500 KB gzip antes de mídia opcional, teto a confirmar em campo. Remover experimento sem tocar contas ou trilhas. |
| P3 • jogadores reais | Piloto exploratório de 8–12 adultos, roteiro e consentimento; pares de tarefas HTML/3D de dificuldade equivalente com ordem contrabalançada. Caso novo no D7, registrar desistências. | Sem bloquear texto/teclado. Desfechos: conclusão e transferência D7 em questão nova, por versão; definir tamanho e diferença mínima antes de afirmar eficácia. Retorno espontâneo não substitui aprendizagem. |
| P4 • multiplayer e expansão | Dois jogadores no preview, autenticação e cinco rodadas, queda e retomada, revanche, duplicidade e expiração; depois cooperação. | Verificar pontuação autoritativa, repetição idempotente e reconexão no celular; moderação/reporte antes de incluir grupos; não expor perfis infantis. |
| P5 • escala e comercialização | Instrumentar MAU, custo por lição concluída, filas, SLOs, moderação e exportação de dados. Medir pico simultâneo, e não só MAU. | Piloto pago com adultos confirma retenção e margem. Revisar contratos e limites; migrar apenas componentes cujo custo ou gargalo foi medido. |

## Estimativa recorrente em reais — cenário de volume, não orçamento contratado
US$1 = R$5 como premissa, não cotação. Todos os MAU autenticados; 20 requisições de CDN, 2 MB de saída de CDN e 1 MB de saída não cacheada do Supabase por MAU/mês. GB decimal para simplificar. Vercel Pro US$20/mês, faixas ilustradas de CDN até 1M/10M/50M requisições: US$0/20/100 adicionais; verificar disponibilidade e região. Supabase Pro US$25/mês mais US$0,00325 × MAU autenticado acima de 100 mil e US$0,09 × GB de saída não cacheada acima de 250. Pressupõe planos compatíveis e um projeto; não dimensiona a computação.

Voz opcional: 20% usam 5 min/mês (1 min/MAU) a US$0,017/min no cenário GPT Live Transcribe. IA de texto opcional: 20% fazem 5 chamadas mensais (1 chamada/MAU) com 800 tokens input e 300 output, a US$0,10 e US$0,50 por milhão de tokens no cenário GPT‑6 Luna Short padrão. Demo local: nenhuma dessas chamadas. Preços mudam e não foi ativado plano pago.

| MAU | Base R$/mês | + voz | + IA texto | Total do cenário |
|---:|---:|---:|---:|---:|
| 100 | 225,00 | 8,50 | 0,12 | 233,62 |
| 1.000 | 225,00 | 85,00 | 1,15 | 311,15 |
| 10.000 | 225,00 | 850,00 | 11,50 | 1.086,50 |
| 100.000 | 325,00 | 8.500,00 | 115,00 | 8.940,00 |
| 1.000.000 | 15.687,50 | 85.000,00 | 1.150,00 | 101.837,50 |

**Margem de incerteza:** só FX de R$4,50–6,00 varia todos os valores de −10% a +20%. Se o consumo médio de voz virar 0,25–3 minutos/MAU, essa linha vira ¼–3× do observado no cenário. A conta não inclui capacidade extra do banco, storage, funções, transcrições refeitas, Realtime, e-mail/SMS, encargos, antifraude, equipe, moderação, produção audiovisual, experimentos ou hardware. Em escala, ajustar por sessões simultâneas, tamanho de payload, região, cobranças localizadas e impostos; não extrapolar o protótipo. Voz contínua seria outra ordem de grandeza: 20% × 10 min/dia × 30 dias × US$0,017 × R$5 = **R$5,10/MAU/mês só de voz**, 60× o cenário.

Fontes: [Vercel Pricing](https://vercel.com/pricing) e [Flat Rate CDN](https://vercel.com/changelog/flat-rate-cdn-is-now-ga-for-pro-teams); [Supabase Pricing](https://supabase.com/pricing) e [Billing](https://supabase.com/docs/guides/platform/billing-on-supabase); [OpenAI API Pricing](https://developers.openai.com/api/docs/pricing). Preços base no recorte de 18/12/2026 e cálculo arredondado a centavos. Gratuidade do protótipo local não equivale a hospedagem comercial gratuita.
