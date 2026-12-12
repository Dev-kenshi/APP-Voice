# Clip • especificação para bancada

O objetivo é avaliar captura autorizada por ação consciente. A solução de referência é lapela USB com cabo, computador de bolso e power bank externo. Esta arquitetura evita integrar um carregador de célula no primeiro protótipo. Comece pela versão zero. A lista de materiais está em bom/Materiais.xlsx.

| Versão | Construção | Estado e custo |
|---|---|---|
| Zero | Navegador, microfone e memória do celular existente | Sem compra obrigatória. Custo de tempo e equipamento não incluído |
| DIY | Pi Zero 2 W, microSD, lapela USB, caixa PETG e controles físicos | Projeto digital. R$ 1.351,73 em componentes no cenário escolhido, mais 5% de perdas e R$ 40 de frete. Total de R$ 1.459,32. Sem mão de obra ou ferramentas. |
| MVP | Investigar módulo XIAO ESP32-S3 Sense com microfone digital e SD em suporte com comando visível | Proposta. Testar interferência entre periféricos e corrente antes de projetar a placa principal. A placa enviada é auxiliar do DIY. |
| Comercial | SoC de baixo consumo, microfone MEMS, memória local cifrada e alimentação qualificada com proteção | Conceito. Obter cotação, rendimento de linha, DFM, ensaio de queda, assistência e homologação antes de definir preço. |

Os tetos de R$ 100, R$ 200, R$ 350 e US$ 15 não foram demonstrados. O preço da placa é referência histórica isolada. A lapela tem indicação de uso em Windows e macOS, sem confirmação de ALSA neste projeto. Verifique USB Audio Class, corrente e disponibilidade antes de comprar. Reaproveitar material ou emprestar da universidade pode reduzir o desembolso. As abas de lotes não presumem descontos de fábrica.

## Formato e plataforma

Lapela próxima da boca reduz distância e facilita mostrar o LED se a caixa estiver visível. A caixa de bolso facilita substituição, porém o cabo limita mobilidade. Um pingente pode bater na roupa. Um broche precisa de proteção contra queda e alívio de tração. Uma pulseira sofre movimento e distância variável. Um chaveiro facilita transporte e piora a direção de captação. Para bancada escolha lapela e caixa externa visível. Não guarde o indicador sob roupas.

O Pi permite ALSA e Python e compartilha o cartão entre áudio e sistema. A alternativa ESP32-S3 permite investigar I2S/PDM e um caminho com ESP-IDF. O ESP32-C6 prioriza conectividade diferente, que não é o gargalo do piloto. O nRF52840 merece comparação se BLE e consumo forem prioritários. O Pico W exigiria trabalho adicional na pilha de áudio e armazenamento. PDM exige decimação e I2S exige compatibilidade de clock e formato. Flash soldada complica reparo e microSD exige gestão de falhas. Ver referências R21 e E1, E15–17. Nenhuma dessas alternativas de MCU foi compilada ou cotada integralmente.

## Montagem e operação

O manual PDF cobre montagem direta. Copie os três arquivos de firmware a partir de hardware/firmware. Em Raspberry Pi OS com Python 3.11+, rode `sudo sh instalar.sh`. Escolha a entrada ALSA com arecord -l. O programa é Python interpretado iniciado pelo systemd, sem binário de microcontrolador. Confira data e espaço antes de cada sessão. Ao aparecer uma falha, pare, leia o diário do serviço e confirme que a lapela está conectada. Desligue pelo botão antes de retirar alimentação. Inspecione conectores e fixações após o transporte.

A placa KiCad de 26 × 20 mm é uma opção para a bancada externa. A caixa foi projetada para ligação direta. Não tente encaixar essa placa adicional dentro da caixa sem modificar o CAD. J1 e J2 têm seis pontos cada. Marque o primeiro ponto junto ao rótulo do conector, siga a ordem vertical do arquivo e confirme continuidade. Conecte J1 aos pinos físicos 11, 6, 15, 9, 13 e 14 do Pi. Em J2, pontos 1 e 2 fecham o REC, 3 e 4 fecham OFF e 5 e 6 vão ao ânodo e cátodo do LED. R1 é de 330 ohms na placa. Use apenas um resistor em série. Não aplique 5 V ao GPIO. Os seis furos são de passagem para fios, sem encaixe polarizado. Conferir orientação com multímetro.

DRC não valida correspondência com esquemático, tolerâncias, esforço, temperatura ou segurança elétrica. O STEP contém caixa e tampa. A análise volumétrica considerou apenas o envelope simplificado da placa principal. Verifique cabos, folgas, rosca, LED, cabeamento interno, aberturas, antena, acústica, fluxo de ar e acesso ao microSD em impressão de teste. O banco de energia fica fora do conjunto. Gerbers para revisão, sem autorização de fabricação.

## Sincronização e recuperação

Copie a pasta com os WAVs por um canal autorizado usando o manual ou monte uma pasta confiável somente para leitura. A partir da raiz do projeto rode

```sh
python hardware/firmware/protocolo.py lote01 recebidos
python services/audio/analisar.py recebidos --idioma pt --ingles
```

Repita o primeiro comando após uma interrupção. O protocolo usa tamanho, arquivo parcial e SHA-256, rejeita divergência e evita duplicação. A medida de energia por blocos de 100 ms também reage a ruídos, não distingue locutores e não descarta áudio automaticamente. A recuperação automática aceita apenas um cabeçalho PCM padrão de 44 bytes. Arquivos parciais permanecem para inspeção. Mantenha o cartão protegido. A atualização é manual via SSH, sem OTA assinada, BLE, telemetria de bateria, eliminação física garantida ou cifragem de áudio no cartão.

PCM16 mono a 16 kHz consome 115,2 MB/h. WAV acrescenta o cabeçalho. Opus a 24 kbps cairia para cerca de 10,8 MB/h com perdas e carga de CPU. FLAC serve para arquivamento sem perdas e varia com o sinal. A planilha considera 37 Wh nominais, 80% de eficiência, 2 W ativos e 1 W em espera com 80% de atividade, ou 16,44 h teóricas. Em captura contínua a 2 W seriam 14,8 h. Medir corrente real e interrupção por baixa carga. Nenhum desses números comprova 12 ou 24 horas.
