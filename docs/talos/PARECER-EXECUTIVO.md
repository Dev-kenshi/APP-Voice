# Parecer executivo — Vozilha × Talos
**Decisão B: arquitetura híbrida. Não adotar Talos como motor de produção agora.**

Talos é promissor para acelerar criação, inspeção e testes de cenas com IA. Não substitui aprendizagem, voz, autenticação, persistência ou multiplayer da web. O editor distribuído é Windows; o export web depende de WebGPU, em prévia, e o rollback demonstrado não está disponível para sessões de navegador/Internet no recorte auditado. Não houve convite, instalação, aceite de termos ou acesso ao Talos MCP. Nada sustenta migrar a base do Vozilha.

A melhor primeira versão preserva o núcleo web. Phaser é uma boa opção se surgir um minijogo 2D que o justifique; Three.js encaixa em uma ilha 3D opcional e removível. A alternativa **Ilha do Conhecimento** é funcional no navegador: personagem controlável, Lua, missão de apresentação em inglês, microfone opcional com volume no dispositivo, resposta digitada, 25 XP uma vez, armazenamento local e modo sem GPU. Não transcreve nem mede pronúncia, não conecta Supabase e não usa Talos. Protótipo e análise sem deploy, serviços pagos ou mudanças em produção.

Foram 100 controles catalogados: **42 aprovados com evidência local, inspeção ou status da prévia; 41 pendentes, 13 que exigem avaliação humana e 4 não aplicáveis. Nenhuma reprovação foi registrada no escopo executado**. Pacote HTML de 525.193 bytes (137.763 bytes gzip). Executado em Chromium headless com GPU por software, teclado e toque emulado, testes de GPU indisponível e perda de contexto. Microfone testado com entrada sintética. Não houve teste em celular físico, piloto, transcrição real, Chrome pessoal ou multiplayer hospedado.

**A aposta que vale provar:** o ambiente ajuda a lembrar e aplicar a frase em um contexto novo no D7, sem atrasar a primeira lição nem excluir quem não pode usar 3D. Teste HTML × 3D primeiro com adultos no Android de entrada e iPhone. Se o 3D não melhorar o resultado, mantenha HTML. Só volte a Talos se houver acesso autorizado, export verificado nos aparelhos e uma vantagem mensurável de produção ou aprendizagem.

## Atualização do PR #12

O protótipo no repositório agora tem duas missões e uma cena de oito segundos com legenda e transcrição. A revisão D1 e o XP isolado passaram no teste local. O clipe foi criado localmente, não com Higgsfield. O motor é Three.js, não Talos; nem o beta do Talos nem um teste em celular físico foram executados. A cifra de tamanho no texto acima se refere ao primeiro protótipo, não à edição cinema.

- [Auditoria do Talos](TALOS-AUDIT.md)
- [Comparação dos dez caminhos](ENGINE-COMPARISON.md)
- [Arquitetura de jogo](GAME-ARCHITECTURE.md)
- [Roadmap e cenários de custo](IMPLEMENTATION-ROADMAP.md)
- [Matriz e reexecução](ENGINE-VALIDATION.md)
- [Rodar a Ilha do Conhecimento](../../experiments/ilha-conhecimento/README.md)
