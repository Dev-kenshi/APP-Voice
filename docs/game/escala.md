# Arena • demanda e limites de um servidor local

## Medição executada

Execute `python tests/arena_scale.py` na raiz do projeto. O script usa o roteador da Arena com TestClient em processo e um arquivo temporário SQLite. As perguntas e alternativas usam semente 42 apenas no teste. O tempo varia a cada execução.

- Python 3.12.16, FastAPI 0.141.1, SQLite 3.55.0. Um cliente sequencial, 12 partidas completas com dois tokens cada, quatro por tema, sem pausas.
- 276 respostas HTTP bem-sucedidas em 0,372 s. Vazão observada de 742,1 pedidos/s. Latência por pedido incluindo TestClient, mediana de 1,14 ms e p95 de 2,03 ms.
- 120 consultas de estado, uma antes e outra depois da primeira resposta por rodada. Corpo JSON médio de 952,0 bytes, entre 411 e 1618 bytes. As 156 ações tiveram média de 1.009,7 bytes.

A amostra mede o caminho local com pouca disputa e banco pequeno. Não mede rede, conexões simultâneas, saturação, estabilidade prolongada ou capacidade de produção.

## Projeção de demanda sem bloqueios

Hipótese de ocupação contínua. Cada dupla usa uma sala nova por 120 s, com uma criação, uma entrada, dez respostas e uma saída. Cada jogador mantém a aba ativa e consulta o estado a cada 1,2 s. Com a aba em segundo plano, o intervalo previsto é de 3,5 s. Ignoram-se pausas, erros, sinais, revanche, tempo de rede e espera pelo parceiro.

| Jogadores | Salas ativas | Novas/min | Consultas/s | Ações/s | Total/s | GB enviados/h | Registros necessários | Primeira recusa por lotação |
|---:|---:|---:|---:|---:|---:|---:|---:|:---|
| 100 | 50 | 25 | 83 | 5,4 | 88,8 | 0,31 | 3.050 | 80 min |
| 1.000 | 500 | 250 | 833 | 54,2 | 887,5 | 3,05 | 30.500 | 8 min |
| 10.000 | 5.000 | 2.500 | 8.333 | 541,7 | 8.875,0 | 30,53 | 305.000 | imediato |
| 100.000 | 50.000 | 25.000 | 83.333 | 5.416,7 | 88.750,0 | 305,28 | 3.050.000 | imediato |

As taxas são médias por ciclo. Para cada tipo de pedido, multiplicamos pedidos/s pelo tamanho médio medido e por 3.600. Dividimos por 10⁹ para obter GB decimais de respostas JSON, sem cabeçalhos, TLS, arquivos estáticos, uploads ou compressão.

## Onde o piloto para

- Cada sala ocupa um registro durante a partida e por mais 120 minutos após a última alteração. A necessidade estabilizada é o número de salas ativas mais as criações durante esse prazo. A simulação percorre seis horas, começando com um banco vazio e removendo lotes expirados antes de cada onda de criação a cada dois minutos. Registra a primeira recusa e continua calculando a demanda sem teto. O teto de 2.000 registros inclui partidas encerradas. Uma revanche reutiliza a sala e diminui a taxa de criação.
- A tabela calcula a procura antes das recusas. O processo também limita endereços distintos por minuto a 4.096 e cada IP a 600 pedidos, 20 criações e 40 entradas por minuto. Uma escola na mesma rede pode atingir esses limites muito antes da lotação.
- O servidor usa `BEGIN IMMEDIATE` inclusive nas consultas. Uma consulta pode disputar a escrita com uma resposta. Antes de ampliar o piloto, separar a limpeza de expirados das leituras, reduzir a retenção de salas encerradas e medir atrasos, conflitos, erros 429/503 e reconexões em ambiente de teste autorizado. Dobrar o intervalo reduz pela metade as consultas e aumenta o tempo de espera por novidades.
- Se persistir a disputa, comparar notificações de mudança e transações por sala em um banco compartilhado. Validar que duas respostas simultâneas avançam uma rodada só. Nenhum dos quatro volumes foi aplicado a um servidor em rede e nenhum serviço foi contratado.
