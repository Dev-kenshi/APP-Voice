"""Executar no computador. Processa somente WAVs escolhidos."""
import argparse,json,collections,re
from pathlib import Path

def reports(rows):
    out={}
    for date,txt in rows:
        for key in (date[:8],date[:6]):
            out.setdefault(key,collections.Counter()).update(re.findall(r"[^\W_]+(?:['’][^\W_]+)*",txt.casefold()))
    return {k:dict(palavras=sum(v.values()),distintas=len(v),frequentes=v.most_common(20)) for k,v in out.items()}

def main():
    p=argparse.ArgumentParser()
    p.add_argument('pasta',type=Path)
    p.add_argument('--idioma',default='pt')
    p.add_argument('--modelo',default='small')
    p.add_argument('--ingles',action='store_true')
    args=p.parse_args()
    from faster_whisper import WhisperModel
    m=WhisperModel(args.modelo,device='cpu',compute_type='int8')
    rows=[];cards=[]
    for f in sorted(args.pasta.glob('*.wav')):
        if not re.match(r'\d{8}-',f.name):
            print('Ignorado, nome precisa começar com AAAAMMDD-',f);continue
        segments,_=m.transcribe(str(f),language=args.idioma,vad_filter=True)
        for s in segments:
            print(f.name,round(s.start,1),s.text)
            q=input('Enter aceita sua fala, - exclui, ou digite a correção: ').strip() or s.text.strip()
            if q=='-':continue
            rows.append((f.name[:8],q))
            if args.ingles:
                translated,_=m.transcribe(str(f),language=args.idioma,task='translate',clip_timestamps=f'{s.start},{s.end}',condition_on_previous_text=False)
                suggestion=' '.join(t.text.strip() for t in translated)
                print('Sugestão em inglês:',suggestion)
                a=input('Enter aceita, - descarta ou digite a tradução revisada: ').strip() or suggestion
                if a and a!='-':cards.append(dict(q=q,a=a,lang='en-US',topic='Minha voz'))
            else:
                prompt=input('Pergunta sobre a ideia (Enter pula): ').strip()
                if prompt:
                    a=input('Resposta curta conferida: ').strip()
                    if a:cards.append(dict(q=prompt,a=a,lang=args.idioma,topic='Minhas descobertas'))
    for name,obj in [('diario',reports(rows)),('cartoes',cards),('falas',rows)]:
        (args.pasta/(name+'.json')).write_text(json.dumps(obj,ensure_ascii=False,indent=2),encoding='utf8')
if __name__=='__main__':main()
