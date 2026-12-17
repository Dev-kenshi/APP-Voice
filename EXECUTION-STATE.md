FASE: P2, Perfil simplificado em work/perfil-simples. Multiplayer Supabase publicado e desligado até existirem as chaves.
ÚLTIMO COMMIT: main bbfba67, com os PRs #4, #5 e #6.
CONCLUÍDO: PR #4 validado localmente. Aba Jogar (#jogar) reúne treino, ilhas, jogos, missões e convites. Convites dentro de cada trilha. 190 telas a até 3 toques do Início. /hoje e demais telas abrem por URL direta no servidor. Assinatura simulada, piloto e página interna fora do menu e da central, ainda acessíveis por #plans, #piloto e #desenvolvimento. Botões Conferir (missão clássica) e Parar ditado agora respondem.
EM ANDAMENTO: criação do projeto Supabase e das três variáveis na Vercel pelo responsável. Passos em docs/game/SUPABASE.md.
PENDENTE: partida com dois aparelhos no Supabase real. Simplificar Perfil (P2). Acessibilidade real, validação pedagógica, comunidades moderadas, progresso entre aparelhos, hardware e piloto comercial.
BLOQUEIOS: Prévia da Vercel protegida por login. Salas públicas aguardam as chaves do Supabase.
TESTES: scripts/check.py (136 + 110), test_public_routes, test_arena (16, SQLite e Supabase simulado), arena_live em Chrome com Supabase simulado, arena_flow, atlas, viewport (107 cenários), preview, nav_depth, dead_controls (296 botões, 45 telas), direct_urls (190 telas com recarga). GAME 25/200 aprovados, 175 pendentes. No Windows, duas checagens de permissão POSIX não se aplicam. vault_browser não executado nesta rodada.
PRÓXIMA AÇÃO: com OK, push e PR. Com as chaves, conferir /api/health e jogar uma partida em dois aparelhos.
