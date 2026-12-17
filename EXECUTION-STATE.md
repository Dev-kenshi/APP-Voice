FASE: P0, navegação normal e funções simuladas. Branch work/navegacao-normal, empilhada sobre o PR #4 (work/atalhos-publicos).
ÚLTIMO COMMIT: base 534b6bc (PR #4). Ver git log -3 desta branch. Produção segue em ef59aa3, sem o PR #4.
CONCLUÍDO: PR #4 validado localmente. Aba Jogar (#jogar) reúne treino, ilhas, jogos, missões e convites. Convites dentro de cada trilha. 190 telas a até 3 toques do Início. /hoje e demais telas abrem por URL direta no servidor. Assinatura simulada, piloto e página interna fora do menu e da central, ainda acessíveis por #plans, #piloto e #desenvolvimento. Botões Conferir (missão clássica) e Parar ditado agora respondem.
EM ANDAMENTO: aprovação do responsável para push, PR e merge.
PENDENTE: escolha da infraestrutura do multiplayer (P1). Simplificar Perfil (P2). Acessibilidade real, validação pedagógica, comunidades moderadas, progresso entre aparelhos, hardware e piloto comercial.
BLOQUEIOS: merge e produção exigem OK. Prévia da Vercel protegida por login. Arena pública exige ambiente persistente.
TESTES: scripts/check.py (136 + 110), test_public_routes, test_arena (6), arena_flow, atlas, viewport (107 cenários), preview, nav_depth, dead_controls (296 botões, 45 telas), direct_urls (190 telas com recarga). GAME 25/200 aprovados, 175 pendentes. No Windows, duas checagens de permissão POSIX não se aplicam. vault_browser não executado nesta rodada.
PRÓXIMA AÇÃO: com OK, push, PR, merge do PR #4 e deste lote, depois conferir app-voice.vercel.app com BASE=https://app-voice.vercel.app/ node tests/direct_urls.cjs.
