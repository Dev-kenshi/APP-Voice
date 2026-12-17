# Vozilha Lapela • experimento de bancada

Alternativa ao Raspberry Pi. Não instalar o firmware do Pi no XIAO. Estudo visual em Blender com botão frontal da raposa, LED, grade de cinco furos, presilha e apoio macio. Execute `blender -b -P lapela.py` em uma pasta vazia com o script para exportar o GLB conceitual. Os números de modelo são milímetros ilustrativos. A geometria serve à comunicação visual, sem furos funcionais, tolerâncias ou encaixe validados. Não imprimir para uso corporal.

## Uso proposto

Prender na lapela, bolso superior ou borda entre botões, microfone livre, luz visível e sem atrito com tecido. A presilha e a bateria ficam para uma próxima etapa. Testar primeiro desligado com modelo inerte, em pé, sentado e andando. Verificar fixação, marcas no tecido, acesso ao botão e conforto. A tecla lateral de privacidade ainda depende de circuito próprio.

## Teste elétrico em bancada

Usar [XIAO ESP32S3 Sense com expansão](https://www.seeedstudio.com/XIAO-ESP32S3-Sense-p-5639.html), cartão microSD de teste FAT32 até 32 GB, leitor e cabo USB-C de dados no PC. Seguir [guia do fabricante](https://wiki.seeedstudio.com/pt-br/xiao_esp32s3_sense_mic/). No Arduino IDE com esp32 da Espressif 3.x, XIAO_ESP32S3 e OPI PSRAM, compilar ClipVestir.ino com Wav.h ao lado. Ligar sem pressionar BOOT.

1. O botão existente BOOT simula o botão da raposa. Toque breve alterna Voz (1 piscada), Ideia (2) e Dúvida (3). Inicia em Voz.
2. Segurar por meio segundo, aguardar LED e falar em voz própria. Soltar para salvar. Máximo 30 segundos. LED e seleção do cartão compartilham GPIO21, a luz pode oscilar ao escrever. Não adicionar outros dispositivos SPI.
3. Após escrita, duas piscadas para sucesso, cinco para erro. Desligar depois de concluir. Conferir WAVs V, I e D com o leitor e verificar que cada modo preserva as anteriores.
4. A memória é local, sem criptografia. Não gravar terceiros sem consentimento. Sem captura contínua, IA, câmera ativa ou rádio. Apagar os testes.

Firmware experimental sem compilação para placa ou ensaio físico nesta entrega.
