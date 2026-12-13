#!/bin/sh
# Troca o ?v= dos arquivos do app no index.html, para o navegador baixar a versão nova
# em vez de usar a guardada em cache. Rode antes de cada commit: sh atualizar-versao.sh
v=$(date +%Y%m%d%H%M)
sed -i.bak -E "s/\.js\?v=[0-9]+\"/.js?v=$v\"/g" index.html && rm -f index.html.bak
echo "versão $v"
