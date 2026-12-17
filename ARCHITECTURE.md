# Fluxo de estudo
A interface em apps/web organiza diagnóstico, trilhas, treino e revisão. Os dados ficam no navegador por padrão. O cofre opcional usa a API em services/api/server.py, que vincula o registro à sessão e verifica a versão antes de substituir dados. Uma gravação concorrente exige resolução do conflito.
O build estático parte de app.py e o arquivo portátil deriva de _site. O modo portátil não inclui o servidor nem garante recursos que exigem conexão ou contexto seguro.
