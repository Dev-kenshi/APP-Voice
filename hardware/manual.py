from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics as pm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import simpleSplit
from reportlab.lib.colors import HexColor as C
for n,f in zip(('r','b','m'),('Sans','Sans-Bold','SansMono')):pm.registerFont(TTFont(n,'/usr/share/fonts/truetype/dejavu/DejaVu'+f+'.ttf'))
c=Canvas('hardware/Manual-Vozilha.pdf',pagesize=(595,842));c.setTitle('Vozilha Clip | Manual do protótipo')
navy='#1b193b';purple='#53469c';teal='#007461'
def txt(x,y,s,f='r',sz=11,col=navy):
 c.setFillColor(C(col));c.setFont(f,sz);c.drawString(x,y,s)
def rect(x,y,w,h,col):
 c.setFillColor(C(col));c.roundRect(x,y,w,h,6,fill=1,stroke=0)
def page(n,title):
 global y
 if n>1: print(n-1,y);c.showPage()
 txt(38,791,'VOZILHA    /    CLIP                                        LABORATÓRIO    •    V0.1','b',11,purple)
 txt(38,744,title,'b',25);txt(38,26,'PROJETO EXPERIMENTAL      /      DEZ 2026','b',9,purple);txt(510,26,f'{n:02d}   /   07','b',9,purple);y=712
def p(s,size=11):
 global y
 for line in simpleSplit(s,'r',size,515):txt(39,y,line,'r',size);y-=size*1.43
 y-=8
def h(s):
 global y
 y-=6;txt(38,y,s,'b',14,teal);y-=23
def code(*lines):
 global y
 rect(36,y-len(lines)*15,523,len(lines)*15+15,navy)
 for l in lines:txt(45,y,l,'m',9.6,'#f8f6ff');y-=15
 y-=22
def row(a,b):
 global y
 lines=simpleSplit(b,'r',10.4,353)
 rect(36,y-15*len(lines)+3,524,15*len(lines)+10,'#efedf8')
 txt(44,y-1,a,'b',10,purple)
 for l in lines:txt(198,y-1,l,'r',10.4);y-=15
 y-=15
page(1,'Um gravador para aprender')
p('Prenda o microfone à camisa e leve a unidade no bolso. Escolha uma ideia, explique o que entendeu e procure falhas na explicação. No jogo, transforme uma falha em pergunta e teste seu conhecimento em outro contexto.')
c.drawImage('apps/web/clip.jpg',38,333,width=520,height=341)
y=313
p('Vista explodida dos arquivos STL com componentes ilustrativos. A lapela, os fios e a alimentação externa foram omitidos. O conjunto montado mede 94 × 56 × 36,4 mm, sem contar comandos e cabos.',10)
h('O que recebe')
p('Base e tampa para impressão 3D, projeto paramétrico, gravador para Raspberry Pi, instalador de serviço, programa de análise no computador e testes. Abra Vozilha.html ou inicie o servidor conforme o README.')
h('Limite de validação')
p('A geometria foi exportada e a lógica passou por testes parciais. Encaixe, microfone, desligamento, temperatura, duração e transcrição com fala real aguardam ensaio. Sem reconhecimento automático de quem fala. Grave somente com autorização e mantenha o indicador visível.')
page(2,'Lista de materiais')
p('Quantidades para uma unidade. Confira as dimensões de cada modelo antes de comprar ou imprimir. O microfone é digital USB, com conversor integrado.')
for a,b in [
('1 × placa','Raspberry Pi Zero 2 W com conector GPIO macho 2 × 20 já soldado, passo 2,54 mm. Placa de 65 × 30 mm.'),
('1 × armazenamento','microSD 32 GB de alta resistência, classe A1 ou superior. Leitor de cartão para instalar o sistema.'),
('1 × lapela','Microfone de lapela USB-A compatível com USB Audio Class e Linux ALSA, com cabo, presilha e espuma corta-vento.'),
('1 × adaptador','OTG micro-USB macho para USB-A fêmea com cabo flexível curto. Evite adaptador rígido largo que bloqueie a alimentação.'),
('1 × alimentação','Power bank externo de 5 V capaz de fornecer 2,5 A contínuos, com modo de baixa corrente. Cabo de energia compatível com saída do banco e micro-USB na placa.'),
('2 × botões','Momentâneos normalmente abertos, 2 terminais, montagem de painel M12 com porcas, corpo interno até 18 mm de diâmetro e 20 mm de profundidade. Vermelho e preto.'),
('1 × sinalizador','LED vermelho difuso de 5 mm, alto brilho, dois terminais. Resistor de 330 Ω, ¼ W, em série.'),
('6 × condutores','Jumpers fêmea para fio livre, 10 a 15 cm, para GPIO. Tubo termorretrátil de 2 e 4 mm, solda, pequenas abraçadeiras e cola para fixar o LED.'),
('4 × fixações da placa','Parafusos M2,5 × 12 mm de nylon, quatro arruelas isolantes finas e quatro porcas M2,5. Confira folga inferior.'),
('4 × fixações da tampa','Parafusos autoatarraxantes para plástico 3 × 10 mm. Teste primeiro o furo piloto de 2,4 mm em uma amostra.'),
('1 × conjunto impresso','base.stl e tampa.stl em PETG. Sem bateria interna. Dois adesivos para identificar REC e DESLIGAR.')]:row(a,b)
p('Ferramentas e infraestrutura • Computador, Wi-Fi, leitor microSD, impressora 3D ou serviço de impressão, multímetro, ferro de solda com suporte, alicate, chave e paquímetro.',10)
page(3,'Mapa elétrico')
p('Desconecte a alimentação. A numeração física identifica o pino no conector. O código usa a numeração BCM. Use o comando pinout no Pi para confirmar a orientação antes de conectar.')
for i,(a,b,d,col) in enumerate([('11   GPIO 17','Botão REC • NA','6   GND','#b64633'),('15   GPIO 22','Botão OFF • NA','9   GND','#5647a1'),('13   GPIO 27','330 Ω    →    LED   +  −','14   GND','#007461')]):
 Y=620-i*59
 rect(40,Y,120,37,col);txt(50,Y+13,a,'b',11,'#ffffff')
 rect(437,Y,116,37,navy);txt(455,Y+13,d,'b',11,'#ffffff')
 c.setStrokeColor(C(col));c.setLineWidth(2);c.line(160,Y+18,437,Y+18)
 rect(211,Y,178,37,'#edecf8');txt(227,Y+13,b,'b',11,navy)
y=471
p('NA significa normalmente aberto. Os botões fecham para terra usando pull-up interno. No LED, ligue o resistor ao ânodo (+, perna longa) e o cátodo (−, lado achatado) ao terra. Não injete 5 V nos GPIOs.')
h('Áudio e alimentação')
row('Porta USB','Conecte a lapela ao adaptador OTG e o adaptador à porta de dados USB do Pi.')
row('Porta PWR IN','Alimente somente esta entrada com o cabo do power bank externo. Não use células soltas no interior da caixa.')
h('Ordem da montagem')
p('1. Imprima a base com o fundo na mesa e a tampa plana. Comece com camada de 0,2 mm, três perímetros e 20% de preenchimento. Meça os furos e ajuste caixa.scad se necessário.')
p('2. Posicione a placa nos quatro apoios, portas micro-USB para a abertura longa e cartão para a lateral. Insira os parafusos de baixo para cima, coloque arruelas e porcas sem forçar a placa.')
p('3. Olhando de cima com o recorte frontal voltado para você, monte REC à esquerda e OFF à direita. Isole cada solda. Deixe os cabos longe das aberturas. Confira continuidade e curtos. Faça o teste de bancada antes de fechar a tampa.')
page(4,'Instalação na placa')
p('Grave Raspberry Pi OS Lite 64-bit no cartão com Raspberry Pi Imager. Configure usuário, Wi-Fi, fuso America/Bahia e SSH com chave. Neste exemplo, o usuário é operador e o host é vozilha. Use os nomes definidos no seu equipamento.')
h('1   Envie os arquivos pelo computador')
code('scp gravador.py protocolo.py instalar.sh operador@vozilha.local:','ssh operador@vozilha.local')
h('2   No Pi, instale e confira a entrada')
code('sudo sh instalar.sh','arecord -l','pinout','date')
p('Procure a placa de captura USB. Se aparecer card 2, device 0, troque o valor de MIC em /etc/default/vozilha para plughw:2,0. O padrão é plughw:1,0. Mantenha o gravador ocioso durante o teste de cinco segundos.')
code('sudo nano /etc/default/vozilha','sudo systemctl restart vozilha','sudo systemctl status vozilha --no-pager','arecord -D plughw:1,0 -f S16_LE -r 16000 -c 1 -d 5 teste.wav')
p('Ajuste também o número no teste. Copie o arquivo para o computador com scp e escute. Se o nível estiver baixo, verifique o controle Capture no alsamixer. A placa não tem relógio com bateria neste projeto. Sincronize a hora antes de sair.')
h('3   Opere o gravador')
p('Dois flashes indicam inicialização. Um toque em REC inicia a gravação e outro encerra. O LED permanece ligado durante a captura. A cada cinco minutos o programa finaliza um WAV e abre outro, com possível intervalo. Piscar rápido indica falha. Verifique o log.')
code('sudo journalctl -u vozilha -n 40 --no-pager')
p('Segure OFF por três segundos para solicitar o desligamento. Aguarde o sistema encerrar completamente antes de cortar a energia. O LED externo apagado sozinho não confirma o desligamento. Para religar, reconecte a alimentação.')
page(5,'Da fala ao exercício')
p('Com o Pi ligado e a gravação parada, copie somente sessões autorizadas. Os arquivos não são criptografados pelo programa. Guarde o cartão com cuidado. Crie uma pasta nova por lote e use uma rede de confiança.')
h('1   Copiar WAVs do aparelho')
code('ssh operador@vozilha.local', 'mkdir -p -m 700 ~/lote','sudo find /var/lib/vozilha -name "*.wav" -exec cp {} ~/lote/ +', 'sudo chown "$USER" ~/lote/*.wav','exit', 'scp -r operador@vozilha.local:lote ./lote01')
h('2   Escolher o fluxo')
p('Para áudio avulso, abra Criar no jogo, importe um WAV, ouça e preencha pergunta e resposta. Para transcrever em lote, use Python 3.11 no computador, dentro da pasta do kit. A primeira execução precisa de internet para baixar o modelo. O processamento pode ser lento.')
code('python -m venv .venv','source .venv/bin/activate','python -m pip install faster-whisper','python services/audio/analisar.py lote01 --idioma pt')
p('No Windows PowerShell, ative com .venv\\Scripts\\Activate.ps1. Para sugerir traduções para inglês, acrescente --ingles ao comando de análise. Revise as sugestões contra o áudio original. Para outros destinos, escreva os cartões ou use a tradução local quando disponível no navegador.')
h('3   Revisar e importar')
p('Durante a análise, digite um hífen para excluir o trecho ou corrija o texto. Descarte falas alheias e dados confidenciais. Os resultados são gravados no fim e substituem os JSON de mesmo nome naquele lote. Não misture sessões sem revisar as datas.')
row('cartoes.json','Em Criar, importe o arquivo e abra Ilhas. Somente os cartões entram no jogo. O áudio continua separado.')
row('falas.json','Transcrições aceitas e respectivas datas. Verifique nomes e termos técnicos.')
row('diario.json','Totais por dia e mês do lote, termos distintos e 20 mais frequentes. A contagem é aproximada em línguas sem espaços.')
page(6,'Validação de bancada')
p('Registre a configuração, o resultado observado e o nome do WAV em cada etapa. Os critérios abaixo são metas de engenharia para decidir se o protótipo pode avançar.')
for a,b in [('01  Sem energia','Meça o fechamento dos dois botões e a polaridade do LED. Confirme que não há curto entre alimentação e terra.'),('02  Entrada USB','Grave um clipe de 5 s, copie e reproduza. A voz deve ser inteligível, sem cortes, ruído forte ou saturação.'),('03  Ciclo curto','Faça dez gravações de 15 s. Exija dez WAVs distintos, válidos e reproduzíveis. Verifique o LED e o horário.'),('04  Segmentação','Grave 12 minutos com cronômetro audível. Espere três WAVs de aproximadamente 5, 5 e 2 minutos. Meça as perdas nas duas transições.'),('05  Erro de entrada','Inicie sem a lapela conectada. Verifique se o LED pisca e consulte o log. Reconecte, confira o índice ALSA e refaça o teste.'),('06  Energia','Segure OFF durante uma sessão. Verifique o arquivo após reiniciar. Repita com o power bank escolhido, inclusive em repouso.'),('07  Autonomia','Teste primeiro 30 min em bancada ventilada, depois 2 h e apenas então a duração-alvo. Acompanhe temperatura, espaço e energia. Pare em caso de aquecimento anormal.'),('08  Aprendizado','Revise dez falas, descarte trechos alheios, importe cartões e finalize uma rodada. Confira o diário no mesmo navegador.')]:row(a,b)
h('Quanto espaço reservar')
p('PCM mono a 16 kHz e 16 bits usa 32.000 bytes por segundo. São 9,6 MB em 5 minutos, 115,2 MB por hora e 2,76 GB em 24 h, fora cabeçalhos e sistema. O programa bloqueia o próximo segmento abaixo de 256 MiB livres. Não apaga gravações antigas.')
p('Execute python hardware/tests/testes.py para repetir os quatro testes de software. Eles não acionam os GPIOs, a lapela ou o modelo de transcrição.',10)
page(7,'Primeiro piloto comercial')
p('Hipótese de venda • Oficina guiada de sete dias por R$ 49. O aluno pode começar pelo celular. Reserve a produção física para depois dos testes de bancada e da validação do interesse.')
h('Roteiro de sete dias')
row('Dia 1   Definir','Escolha um resultado observável. Exemplo em dados: construir uma tabela dinâmica e explicar duas variações.')
row('Dias 2 e 3   Estudar','O aluno lê uma fonte, fecha o material, grava uma explicação e confere lacunas. Construa cartões curtos com respostas verificáveis.')
row('Dias 4 e 5   Praticar','Jogue e reveja erros. Na turma de inglês, monte 20 frases do trabalho. Na trilha livre, aplique o conceito a dois casos novos.')
row('Dias 6 e 7   Entregar','Peça uma demonstração sem pistas. Compare com o primeiro dia, faça a revisão individual e pergunte se o aluno pagaria para continuar.')
h('Conta de teste, sem promessa de receita')
p('Com 10 participantes a R$ 49, a receita bruta seria de R$ 490. Se cada aluno consumir 45 minutos de suporte e sua hora custar R$ 40, sobram R$ 190 antes de divulgação, preparação, taxas e impostos. Registre também reembolsos e faltas.')
p('Critério sugerido para avançar: obter cinco inscrições pagas e quatro projetos concluídos. Antes de vender o Clip, cote materiais, impressão, montagem, perdas, frete e suporte. Meça autonomia e qualidade de áudio. A versão privada não cobra nem aceita inscrições.')
h('Referências técnicas')
for name,url in [('Raspberry Pi • família Zero','https://www.raspberrypi.com/documentation/computers/zero.html'),('GPIO Zero • botões e LEDs','https://gpiozero.readthedocs.io/en/stable/recipes.html'),('ALSA • arecord','https://manpages.debian.org/bookworm/alsa-utils/arecord.1.en.html'),('SYSTRAN • faster-whisper','https://github.com/SYSTRAN/faster-whisper')]:
 txt(39,y,name+'   ↗','b',10,purple);c.linkURL(url,(38,y-2,398,y+12));y-=20
print(7,y);c.save()
