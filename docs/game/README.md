# Arena dos Faróis • primeira fatia jogável

Na raiz com dependências de requirements.txt, executar em sistema POSIX:

```sh
VOZ_ARENA=1 python -m uvicorn app:app --host 127.0.0.1 --port 8000
```

Abra http://127.0.0.1:8000/#hoje → Jogar na Arena ou /arena.html em dois perfis de navegador no mesmo computador. Um cria sala, o outro digita o código de seis caracteres. Não compartilhe a aba original. Cada jogador responde individualmente. As notas aparecem após ambas as respostas. Cinco rodadas, 1 ponto por acerto, sem bônus de velocidade. Dupla precisa de 7 em 10. Sinais predefinidos podem ser silenciados. A revanche exige ambos. Uma partida em espera pode ser retomada na mesma aba em até duas horas sem alterações. Não há oponente fictício. Também há treino solo e /ilhas.html com cinco jogos de dois níveis.

O índice /rotas.html, o treino solo em /arena.html e os minijogos em /ilhas.html funcionam sem o servidor de salas. O build Pages inclui os três arquivos e usa URLs relativas. O HTML portátil original permanece separado. Somente o multiplayer exige processo persistente. Não expor salas na rede pública. A API de salas fica desligada por padrão e na Vercel. VOZ_ARENA_DB define o arquivo SQLite. Para reverter, reinicie sem VOZ_ARENA. Não publique o banco. Os códigos são convites, a chave fica em sessionStorage e o servidor guarda o resumo da chave. Expiração lógica de duas horas, purga sob demanda. Histórico, avaliações e XP locais são descartáveis e editáveis, inadequados para classificação pública. O servidor controla o resultado da sala. O teto de salas e a limitação por IP são para testes pequenos. Veja escala.md.

## Decisões de produto e experimentos

Abertura de cinco minutos: escolha território, jogue uma tentativa, leia o motivo de um erro, tente outro caso e vote. Sem cadastro, sequência obrigatória ou compra de vantagem. Usamos interface clara e cenário pixelado. A raposa sugere uma revisão por regra local. Não existe chamada a um modelo nessa sugestão.

Cada rodada do piloto deve alternar aleatoriamente uma única variável por turma, com a mesma tarefa inicial e caso paralelo no sétimo dia. Comparar solo com duelo, solo com dupla, lista com mapa, exercício com minijogo e explicação sem ou com Nilo. Registrar versão, quantidade de participantes, recusas e desistências. Adotar apenas se melhora em caso inédito e satisfação crescerem juntas sem prejuízo de acessibilidade. Não há resultados de usuários.

O perfil calcula um indicador de sete dias por aparelho, partidas com mais acertos que a anterior na mesma modalidade e tema e avaliação positiva. Histórico de até 100 partidas com exclusão local. Esse indicador é exploratório. Para medir jogadores semanais com aprendizagem demonstrada, contar uma vez cada participante consentido com melhora no caso paralelo sem ajuda e voto positivo. Medir retornos D1/D7/D30 por coorte elegível, revanche por término e abandono por início. Usar piloto.csv com códigos fictícios sem nomes, falas ou chaves. Dados sociais ausentes ficam vazios.

## Critérios para a próxima versão

Antes da rede pública, testar separação por conta e recuperação em dois aparelhos, expurgo contínuo, validação de origem, moderação, denúncias e bloqueio persistente. Adotar banco transacional compartilhado, cotas distribuídas, fila para tarefas e eventos com sequência para reconectar. Manter salas privadas até haver governança. Ligas exigem histórico autenticado, revisão de equidade e consentimento. Começar comunidades com missões de grupo e mensagens prontas. Não abrir chat irrestrito ou expor menores. Validar bem-estar e aprendizagem antes de cosméticos e temporadas.

## Verificação

```sh
python scripts/check.py
VERCEL=1 VOZ_ARENA=1 python tests/test_public_routes.py
python -m unittest discover -s tests -p test_arena.py
sh tests/arena_flow.sh
python tests/game_matrix.py
python tests/arena_scale.py
```

O fluxo usa duas instâncias JavaScript com DOM simulado e API local real. Não é uma inspeção visual. A matriz GAME é independente das 400 verificações históricas. O catálogo em design.md descreve ideias, somente os cinco primeiros selecionados estão em /ilhas.html.
