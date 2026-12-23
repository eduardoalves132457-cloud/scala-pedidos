#!/bin/bash
# Monta o aplicativo de Android. Precisa de Java, das build-tools e do android.jar do SDK.
# uso: BT=pasta/das/build-tools JAR=caminho/android.jar CHAVE=chave.keystore ./monta.sh saida.apk
# A CHAVE assina o aplicativo e nunca vai para o repositório. Sem a mesma chave, uma versão nova não instala por cima da antiga.
set -euo pipefail
aqui=$(cd "$(dirname "$0")" && pwd); saida=$(realpath -m "$1"); : "${BT:?}" "${JAR:?}" "${CHAVE:?}"; senha=${SENHA:-maisumanoite}
t=$(mktemp -d); trap 'rm -rf "$t"' EXIT; mkdir -p "$t/assets/jogo" "$t/classes" "$t/dex"
cp -r "$aqui"/../{index.html,css,js,vendor} "$t/assets/jogo/"
[ -f "$CHAVE" ] || keytool -genkeypair -keystore "$CHAVE" -storetype PKCS12 -storepass "$senha" -alias jogo -keyalg RSA -keysize 2048 -validity 12000 -dname "CN=Mais uma noite"
"$BT/aapt2" compile --dir "$aqui/res" -o "$t/res.zip"
"$BT/aapt2" link -o "$t/a.apk" -I "$JAR" --manifest "$aqui/AndroidManifest.xml" -A "$t/assets" --min-sdk-version 26 --target-sdk-version 35 --version-code "$(date -u +%y%m%d%H)" --version-name "${VERSAO:-1.0}" "$t/res.zip"
javac -Xlint:-options -source 11 -target 11 -encoding UTF-8 -classpath "$JAR" -d "$t/classes" $(find "$aqui/src" -name '*.java')
"$BT/d8" --release --min-api 26 --lib "$JAR" --output "$t/dex" $(find "$t/classes" -name '*.class')
(cd "$t/dex" && zip -q "$t/a.apk" classes.dex)
"$BT/zipalign" -f -p 4 "$t/a.apk" "$t/b.apk"
"$BT/apksigner" sign --ks "$CHAVE" --ks-pass "pass:$senha" --out "$saida" "$t/b.apk"
rm -f "$saida.idsig"; "$BT/apksigner" verify "$saida" && ls -l "$saida"
