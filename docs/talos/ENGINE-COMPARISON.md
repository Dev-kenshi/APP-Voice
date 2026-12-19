# Matriz de motores e arquiteturas — Vozilha
Notas 0–10 são julgamento de adequação ao projeto, não benchmarks. 0 = não demonstrado/incompatível para este recorte; 5 = viável com atrito; 10 = encaixe forte. Cada nota × seu peso / 10. IA = produtividade no desenvolvimento e integração com a IA existente, não um tutor embutido. Desempenho considera carga provável, não mede FPS. Multiplayer avalia adequação à Arena web por turnos; não computa promessas de jogo massivo.

| Opção | Móvel 20 | Desemp. 15 | IA 15 | Custo 15 | Integração 10 | Multi 10 | Visual 5 | Escala 5 | Maturidade 5 | /100 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Talos | 3 | 5 | 9 | 7 | 4 | 3 | 9 | 4 | 4 | 53,0 |
| Godot | 6 | 6 | 7 | 10 | 5 | 7 | 8 | 7 | 8 | 70,0 |
| Unity | 6 | 5 | 8 | 6 | 5 | 8 | 9 | 7 | 10 | 66,5 |
| Unreal | 3 | 3 | 6 | 4 | 3 | 6 | 10 | 4 | 10 | 46,5 |
| Three.js | 9 | 8 | 9 | 10 | 9 | 7 | 9 | 8 | 9 | 87,5 |
| Babylon.js | 8 | 8 | 8 | 10 | 9 | 7 | 9 | 8 | 9 | 84,0 |
| Phaser | 10 | 9 | 9 | 10 | 10 | 8 | 7 | 8 | 9 | 92,0 |
| PlayCanvas | 8 | 8 | 8 | 9 | 8 | 7 | 9 | 8 | 8 | 81,0 |
| Arquitetura atual | 9 | 9 | 9 | 10 | 10 | 8 | 4 | 8 | 8 | 88,0 |
| Híbrida | 10 | 9 | 9 | 10 | 10 | 8 | 9 | 9 | 9 | 93,5 |

## O que move as notas
- **Talos:** ótimo fluxo autoral anunciado com MCP; perde em mobile/escala por WebGPU-only em prévia e falta de evidência em aparelho real; multiplayer de preview local não atende publicação. Licença futura e acesso estão condicionados. [Export](https://talosengine.ai/uses/web/) · [MCP](https://talosengine.ai/features/ai/) · [Licença](https://talosengine.ai/licensing/)
- **Godot:** MIT e sólido para executável nativo; a exportação web Godot 4 usa Compatibility/WebGL2 com opções single-thread; Safari/threads e troca para o pipeline do motor custam mais. Bom se o alvo virar app nativo. [Export web](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html) · [MIT](https://godotengine.org/license/)
- **Unity:** a documentação Unity 6 lista Safari/iOS e Chrome/Android dentro das condições de browser; não é “sem suporte mobile”. Perde por WASM/memória de carregamento, reescrita e planos condicionais. [Compatibilidade web](https://docs.unity3d.com/6000.0/Documentation/Manual/webgl-browsercompatibility.html) · [Planos](https://unity.com/products)
- **Unreal:** melhor visual de alto orçamento; Pixel Streaming exige host/runtime e sinalização próprios e orçamento de infraestrutura. Não equivale a export estático para Vercel. [Pixel Streaming](https://dev.epicgames.com/documentation/en-us/unreal-engine/getting-started-with-pixel-streaming-in-unreal-engine) · [Licença](https://www.unrealengine.com/license)
- **Three.js:** é biblioteca de renderização, não engine completa. Ecossistema web, MIT, bom para 3D leve e opt-in sem mover a UI. A rota proposta usa WebGL2; WebGPURenderer oferece fallback WebGL2 em outra configuração. Sem WebGL, HTML. [Renderizadores](https://threejs.org/manual/pages/webgpurenderer) · [MIT](https://github.com/mrdoob/three.js/blob/dev/LICENSE)
- **Babylon.js:** boa alternativa para cenas que já precisem de ferramentas, materiais, física ou XR; superfície maior que uma ilha pequena. [Motor e Apache 2.0](https://github.com/BabylonJS/Babylon.js) · [WebGPU](https://doc.babylonjs.com/setup/support/webGPU)
- **Phaser:** melhor aposta para jogo 2D adicional, com WebGL/Canvas nas combinações compatíveis, sem substituir o DOM; nem todo recurso avançado nos renderizadores tem paridade. Não é escolha para universo 3D. [Phaser](https://www.phaser.io/oss/docs/phaser/getting-started/what-is-phaser)
- **PlayCanvas:** ferramentas e colaboração visual atraentes; engine MIT usada sem depender do editor hospedado, WebGL2/WebGPU; editor e hospedagem opcionais têm condições próprias. [Engine](https://github.com/playcanvas/engine)
- **Atual e híbrida:** a arquitetura atual é a linha de base mais rápida e reversível. Híbrida ganha visual sem punir a primeira lição somente se o 3D for carregado a pedido e tiver equivalência funcional. Com o 3D na inicialização ou recursos inacessíveis escondidos no canvas, a nota móvel cai pelo menos dois pontos e a vantagem desaparece. Phaser é componente 2D opcional, não dependência obrigatória.

## Decisão
B: núcleo DOM/FastAPI + um módulo 3D carregado a pedido com Three.js e fallback completo. A pontuação não obriga adotar Phaser e Three.js ao mesmo tempo. Se o 3D não melhorar a aprendizagem ou descoberta sem piorar acesso, manter a arquitetura atual (E).
