# Salas da Arena no Supabase
1. Crie um projeto gratuito, região São Paulo. No SQL Editor, rode [arena.sql](../../infrastructure/supabase/arena.sql).
2. Em Realtime, Settings, mantenha o acesso público a canais ativo. O aviso contém apenas qual jogador agiu.
3. Na Vercel, em Settings, Environment Variables, defina SUPABASE_URL, SUPABASE_SECRET_KEY e SUPABASE_PUBLISHABLE_KEY. Faça um novo deploy.
4. Confira /api/health. O campo storage deve mostrar browser+arena-supabase.

O servidor escolhe perguntas, guarda respostas e pontua. O navegador não lê a tabela. O canal tem nome aleatório de 128 bits. Sem Realtime, a tela volta a consultar o servidor. Gravações simultâneas usam a coluna version.

Para desligar, remova SUPABASE_SECRET_KEY e publique de novo. O treino e as ilhas continuam funcionando.

Limites. O plano gratuito informa 200 conexões simultâneas, 2 milhões de mensagens por mês, dois projetos ativos e pausa após uma semana sem uso (consultado em 17/12/2026). O limite de tentativas por endereço vale por instância da Vercel. As mesmas chaves ligam as [contas online](../product/CONTAS.md), então rode também contas.sql. Não há ranking ou amigos nesta etapa.

Testes com Supabase simulado: tests/test_arena.py e tests/arena_live.cjs. Nenhum deles comprova o serviço real.
