from pptx import Presentation
from pptx.util import Inches as U,Pt
from pptx.dml.color import RGBColor
from pathlib import Path
p=Presentation();p.slide_width=U(13.33);p.slide_height=U(7.5)
def rgb(c):return RGBColor.from_string(c)
def box(x,y,w,h,t,size,color='FAF6EB',bold=False):
 b=s.shapes.add_textbox(U(x),U(y),U(w),U(h));tf=b.text_frame;tf.word_wrap=True
 z=tf.paragraphs[0];z.text=t;z.font.name='DejaVu Sans';z.font.size=Pt(size);z.font.bold=bold;z.font.color.rgb=rgb(color)
slides=[
('Aprender com a própria voz','Uma campanha de estudo que começa com uma explicação pessoal e termina com um problema novo.','Produto local em validação','Vozilha Clip • modelo digital'),
('O teste acontece longe do tutorial','Uma pessoa consegue seguir uma aula de Excel. Na reunião, precisa explicar em inglês por que a margem caiu.','2 minutos','Entrega proposta para o piloto • apresentar um relatório novo sem consultar o tutor.'),
('Uma frase vira um exercício','Grave uma explicação autorizada. Confira a transcrição. Responda de memória e aplique a regra em outro caso.','11 ilhas','A campanha reúne 33 desafios. O caderno aceita cartões criados pelo aluno.'),
('Começar em Feira de Santana','Adultos em início de carreira que precisam explicar planilhas. Convites individuais e turmas pequenas em comunidades universitárias.','5 vendas','Meta de validação inicial. Exigir quatro apresentações concluídas e verificar interesse em repetir.'),
('O celular vem primeiro','O Clip de bancada usa lapela USB e computador de bolso. A fabricação precisa de revisão e testes de autonomia.','R$ 1.459,32','Estimativa unitária da configuração DIY com frete e perda. Evitar estoque até comprovar demanda.'),
('Uma oficina antes da assinatura','A R$ 49 por aluno, dez vagas pagas gerariam R$ 490 brutos. Deduzir tempo do facilitador, divulgação, taxas e impostos.','R$ 190','Saldo hipotético após 7,5 horas de suporte a R$ 40 por hora, antes dos demais custos.'),
('Comparar aprendizagem por real','Comparar cartões tradicionais e Vozilha com o mesmo tempo de estudo. Aplicar um caso inédito em sete e trinta dias.','D7 + D30','Medir solução, justificativa, retenção e custo por aluno aprovado. Resultados ainda não coletados.'),
('O próximo marco é uma turma','Procuramos um parceiro para testar dados fictícios com adultos voluntários e avaliar as apresentações sem acesso aos áudios individuais.','7 dias','Só ampliar após medir adesão, custo de suporte e transferência. Sem captação ou faturamento declarados.')]
for i,(title,body,note,detail) in enumerate(slides):
 s=p.slides.add_slide(p.slide_layouts[6]);s.background.fill.solid();s.background.fill.fore_color.rgb=rgb('15132F')
 box(.7,.55,10,.5,'VOZILHA     /     APRENDIZAGEM AUTODIDATA',14,'77E5CE',True)
 box(.7,1.45,7.2,2.25,title,37,'FAF6EB',True)
 box(.7,3.9,6.55,2.3,body,21,'D5D2EC')
 if i==0:
  s.shapes.add_picture('apps/web/clip.jpg',U(8),U(1.8),width=U(4.6));box(8,5.05,4.7,.9,detail,14,'FFD071')
 else:
  box(7.85,2.1,5.15,1.35,note,32,'FFD071',True);box(7.85,3.55,4.65,2.7,detail,18)
 box(.7,6.8,11,.4,'PILOTO EXPERIMENTAL     •     DEZ 2026     /     HIPÓTESES COMERCIAIS',11,'AFA9CD')
 box(11.8,6.8,1,.4,f'{i+1:02d} / 08',11)
p.save('business/Pitch.pptx')
