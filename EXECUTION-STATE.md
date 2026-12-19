FASE: P2 • PR #11, homologação isolada.
ÚLTIMO COMMIT: cf0c532 sobre main 13bf849 (PR #10 integrado).
CONCLUÍDO: recorde por tema, duas contas e três sessões Supabase CLI, conflito de progresso, duelo por token, placar, Realtime e revanche. Testes e evidências em docs/game/P2.md.
EM ANDAMENTO: checks da branch work/sala-p2. Não promover sem validação do ambiente remoto.
PENDENTE: GAME 63/200, restam 83 técnicos, 36 subjetivos e 18 estudos. Dispositivos reais, e-mail, OAuth, moderação, revisão Kids e Bebê e hardware seguem fora da prova.
BLOQUEIOS: organização Vozilha sem projeto acessível. Preservar os dois projetos gratuitos. Produção com contas e salas desativadas. Nenhuma migração remota.
TESTES: PostgreSQL isolado e 36 testes Python, Chrome de CI, 110 verificações complementares, cinco rodadas no Supabase temporário. Sem comprovação de multiplayer público.
PRÓXIMA AÇÃO: homologar no projeto dedicado quando houver capacidade e configurar apenas a prévia, mantendo segredos no servidor.

## Piloto competitivo • Inglês no trabalho

Mudança em revisão, isolada por `VOZ_WORK_ENGLISH=1`. Oferece três casos fictícios e correção objetiva por critério; não mede fala, fluência ou desempenho real no trabalho. Mantém a experiência padrão e o Pages sem o piloto. Entrada de teste: `/?entrada=trabalho` no FastAPI habilitado. Instruções, plano de execução e condições para avançar: [Prompt competitivo](docs/VOZILHA-PROMPT-COMPETITIVO.md). Não promover antes de revisão, teste Android/iOS e piloto com adultos.

## Central de estudos local-first (em revisão)

Prévia independente e desativada por padrão: `VOZ_STUDY_HUB=1 python -m uvicorn app:app`, entrada `/?entrada=central-estudos`. Agenda e metas são do navegador, sem sincronização e sem upload de fotos. Exportação é manual. O manifesto da API declara quais recursos são locais, exportações ou planejados; ele não ativa permissões. Escopo, contratos futuros e critérios de liberação: [Central de estudos](docs/VOZILHA-CENTRAL-ESTUDOS.md). Não habilitar em produção antes de revisão.

## Próxima homologação: foto → estudo

Em branch de revisão: seletor `/pilotos.html`, OCR local opcional em português com edição antes do salvamento e preparação manual de lembrete a partir de texto colado. Pilotos desligados por padrão e bloqueados em Vercel Production. [Runbook de homologação](docs/product/HOMOLOGACAO-PILOTOS.md) e [protocolo com dez adultos](docs/product/PILOTO-CENTRAL-INGLES.md). Não há envio de foto, e-mail, notificação em segundo plano ou integração OAuth. Homologação física, publicação da prévia protegida e piloto humano ainda precisam ocorrer.
