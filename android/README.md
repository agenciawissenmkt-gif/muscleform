# App Android do Mega Beauty (Play Store)

Este é o "embrulho" Android do site megabeauty.com.br (Trusted Web Activity, gerado com o Bubblewrap).
O app abre o site em tela cheia, sem barra de endereço. Mudanças no site aparecem no app sem nova versão
na loja.

- Pacote: `br.com.megabeauty.app`
- Android mínimo: 7.0 (API 24). Alvo: Android 16 (API 36), exigido pela Google Play.
- A ligação site ↔ app fica em `public/.well-known/assetlinks.json`. Ela precisa ter a impressão digital
  (SHA-256) da chave de assinatura do app **da Play Console** (Configuração → Integridade do app), além da
  chave de envio já cadastrada. Sem isso o app mostra uma barra de endereço no topo.

## Gerar uma nova versão

1. Aumente `appVersionCode` e `appVersionName` em `twa-manifest.json` e `versionCode`/`versionName` em
   `app/build.gradle`.
2. Crie `local.properties` com `sdk.dir=<pasta do Android SDK>`.
3. Rode `./gradlew bundleRelease`.
4. Assine `app/build/outputs/bundle/release/app-release.aab` com a chave de envio (`upload.keystore`,
   apelido `upload`):
   `jarsigner -keystore upload.keystore app/build/outputs/bundle/release/app-release.aab upload`
5. Envie o `.aab` na Play Console.

A chave de envio (`upload.keystore`) e a senha **não ficam no GitHub**. Guarde as duas em lugar seguro.
Se perder, dá para pedir à Google uma chave de envio nova pela Play Console.
