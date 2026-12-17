# Conflitos e recuperação

Em contexto seguro com Web Locks, persistProfile serializa as gravações de visitante pela chave vozilha-v2. A comparação com a última leitura acontece dentro do bloqueio. O app avisa sobre gravações pendentes ao sair. A proteção depende de todas as abas usarem a versão atual e a mesma origem. Sem Web Locks, a comparação simples continua sujeita a gravações simultâneas.

Quando o alerta aparecer, use **Proteger esta cópia** antes de recarregar. Guarde o arquivo .voz e a senha em locais seguros. O conteúdo divergente permanece em memória até a aba ser fechada. A restauração substitui o perfil de destino. Não existe mesclagem automática.

## Reproduzir

Execute `python scripts/check.py`. O teste de concorrência intercala duas escritas usando armazenamento simulado. No Node 24 com navigator.locks, também testa o bloqueio nativo. O teste de continuidade cifra uma sessão, limpa o armazenamento de teste e restaura a segunda questão em outro perfil.

## Verificação pendente em navegador

Em perfil descartável, abra um treino em duas abas na mesma origem HTTPS. Responda de formas diferentes quase ao mesmo tempo. Confira o aviso de conflito, exporte a cópia divergente e confira a primeira resposta após recarregar. Verifique a cópia em um perfil vazio e confirme que a tentativa divergente foi conservada. Repita no modo sem Web Locks. Use apenas dados sintéticos.
