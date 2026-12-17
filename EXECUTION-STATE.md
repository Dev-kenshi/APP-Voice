FASE: P0 concluído e em produção. Próximo: P1, infraestrutura do multiplayer.
ÚLTIMO COMMIT: main bc83805, com os PRs #4 e #5.
CONCLUÍDO: PR #4 validado localmente. Aba Jogar (#jogar) reúne treino, ilhas, jogos, missões e convites. Convites dentro de cada trilha. 190 telas a até 3 toques do Início. /hoje e demais telas abrem por URL direta no servidor. Assinatura simulada, piloto e página interna fora do menu e da central, ainda acessíveis por #plans, #piloto e #desenvolvimento. Botões Conferir (missão clássica) e Parar ditado agora respondem.
EM ANDAMENTO: escolha entre Supabase Realtime e PartyKit para o multiplayer.
PENDENTE: escolha da infraestrutura do multiplayer (P1). Simplificar Perfil (P2). Acessibilidade real, validação pedagógica, comunidades moderadas, progresso entre aparelhos, hardware e piloto comercial.
BLOQUEIOS: Prévia da Vercel protegida por login. Arena pública exige ambiente persistente.
TESTES: scripts/check.py (136 + 110), test_public_routes, test_arena (6), arena_flow, atlas, viewport (107 cenários), preview, nav_depth, dead_controls (296 botões, 45 telas), direct_urls (190 telas com recarga). GAME 25/200 aprovados, 175 pendentes. No Windows, duas checagens de permissão POSIX não se aplicam. vault_browser não executado nesta rodada.
PRÓXIMA AÇÃO: após a escolha, conferir limites gratuitos atuais e implementar salas. Produção conferida em 17/12 com direct_urls.cjs, 190 telas com recarga.
