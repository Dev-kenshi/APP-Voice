// Executar depois de python app.py --pages. Apenas arquivos sintéticos em memória.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const {execFileSync}=require('node:child_process')
const s=fs.readFileSync('_site/farol.js','utf8')
const code=s.slice(s.indexOf('async function foxOffice'),s.indexOf('function foxImport()'))
vm.runInThisContext(code)
function fixture(ext,files){
 const zip=execFileSync(process.env.PYTHON||(process.platform==='win32'?'python':'python3'),['-c',`
import sys,io,zipfile,json
b=io.BytesIO()
with zipfile.ZipFile(b,'w',compression=zipfile.ZIP_DEFLATED) as z:
 for key,val in json.load(sys.stdin).items():z.writestr(key,val)
sys.stdout.buffer.write(b.getvalue())`],{input:JSON.stringify(files)})
 return new File([zip],'material.'+ext)
}
async function verify(){
 const doc=fixture('DOCX',{'word/document.xml':'<w:p><w:t>Revis&#227;o &amp; </w:t><w:t>prática</w:t><w:del><w:t>Apagado</w:t></w:del></w:p>','word/comments.xml':'<w:p><w:t>Privado</w:t></w:p>'})
 assert.equal((await foxDocument(doc,{})).trim(),'Revisão & prática')
 const ppt=fixture('pptx',{'ppt/slides/slide10.xml':'<a:p><a:t>Fim</a:t></a:p>','ppt/slides/slide2.xml':'<a:p><a:t>Início</a:t></a:p>'})
 assert.equal((await foxDocument(ppt,{})).trim(),'Início\nFim')
 const xls=fixture('xlsx',{'xl/sharedStrings.xml':'<si><t>Preço</t></si>','xl/worksheets/sheet1.xml':'<row><c t="s"><v>0</v></c><c><v>17</v></c></row><row hidden="1"><c><v>42</v></c></row>'})
 assert.equal((await foxDocument(xls,{})).trim(),'Preço 17')
 await assert.rejects(foxDocument(fixture('xlsx',{'xl/workbook.xml':'<sheet state="veryHidden"/>','xl/worksheets/sheet1.xml':'<row><c><v>17</v></c></row>'}),{}),/hiddenSheet/)
 for(const bad of [new File(['abc'],'empty.pdf'),new File(['x'],'a.docx'),fixture('xlsx',{'word/document.xml':'algo'}),fixture('docx',{'word/document.xml':'<!DOCTYPE test>'})])await assert.rejects(()=>foxDocument(bad,{}))
 const fields={},notices=[]
 global.el=k=>fields[k]??={value:'',selectedIndex:0,dataset:{},isConnected:true}
 global.note=v=>notices.push(v)
 vm.runInThisContext("let foxReading=false,foxNote='';"+s.slice(s.indexOf('function foxAppend('),s.indexOf('function foxDictate('))+s.slice(s.indexOf('function foxMono('),s.indexOf('async function foxUse(')))
 const left=Float32Array.of(0,0),right=Float32Array.of(0.5,-0.5)
 const decoded=(...channels)=>({numberOfChannels:channels.length,length:channels[0].length,getChannelData:i=>channels[i]})
 assert.equal(foxMono(decoded(right)),right)
 assert.deepEqual(foxMono(decoded(left,right)),Float32Array.of(0.25,-0.25))
 assert.deepEqual(foxMono(decoded(right,right)),right)
 await foxRead('Document',doc)
 assert.equal(el('foxReview').value,'Revisão & prática')
 await foxRead('Document',{size:9*1048576})
 await foxRead('Video',{size:17*1048576})
 assert.equal(notices.length,2)
 await foxRead('Text',new File(['X'.repeat(17000)],'long.txt'))
 assert.equal(el('foxReview').value.length,16000)
 assert.match(el('foxStatus').textContent,/parcial/)
 assert.equal(el('foxStatus').dataset.busy,undefined)
 console.log('OK • mistura mono/estéreo para a entrada do Whisper local.')
 console.log('OK • DOCX, PPTX, XLSX, rejeição de PDF inválido, limites de vídeo e revisão.')
}
verify().catch(err=>{console.error(err);process.exitCode=1})
