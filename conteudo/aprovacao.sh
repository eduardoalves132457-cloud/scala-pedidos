#!/usr/bin/env bash
# Guarda a impressão digital do que foi aprovado e recusa o envio se algo mudar depois.
#   aprovacao.sh registrar <pasta-do-conteudo> "<frase do usuário com 'aprovado'>"
#   aprovacao.sh conferir  <pasta-do-conteudo>
# Só entra na conta o que está em <pasta-do-conteudo>/publicar/.
set -euo pipefail

uso() { echo "uso: $0 registrar|conferir <pasta-do-conteudo> [frase]" >&2; exit 2; }
[ $# -ge 2 ] || uso
comando=$1
pasta=$2
registro="$pasta/aprovacao.txt"

digitais() {
  (cd "$pasta/publicar" && find . -type f -print0 | LC_ALL=C sort -z | xargs -0 -r sha256sum)
}

case "$comando" in
  registrar)
    frase=${3:-}
    grep -qi 'aprovado' <<<"$frase" || { echo "RECUSADO: falta a frase do usuário com 'aprovado'" >&2; exit 1; }
    [ -f "$pasta/publicar/post.md" ] || { echo "RECUSADO: não há publicar/post.md" >&2; exit 1; }
    if grep -rqE '\[FALTA|A DEFINIR' "$pasta/publicar"; then
      echo "RECUSADO: ainda há dado faltando em publicar/" >&2; exit 1
    fi
    {
      echo "# aprovado em $(date -u +%FT%TZ)"
      echo "# frase: ${frase//$'\n'/ }"
      digitais
    } >"$registro"
    echo "REGISTRADO"
    ;;
  conferir)
    [ -f "$registro" ] || { echo "SEM APROVAÇÃO"; exit 1; }
    [ -f "$pasta/publicar/post.md" ] || { echo "MUDOU DEPOIS DA APROVAÇÃO"; exit 1; }
    if [ "$(grep -v '^#' "$registro")" = "$(digitais)" ]; then
      echo "APROVADO"
    else
      echo "MUDOU DEPOIS DA APROVAÇÃO"; exit 1
    fi
    ;;
  *) uso ;;
esac
