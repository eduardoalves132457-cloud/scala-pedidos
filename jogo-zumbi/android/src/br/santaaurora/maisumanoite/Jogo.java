package br.santaaurora.maisumanoite;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.pm.PackageInfo;
import android.graphics.Rect;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;

/** Abre em tela cheia o jogo, que vai inteiro dentro do aplicativo. Não usa internet nem pede permissão. */
public class Jogo extends Activity {
    /* endereço reservado pelo Android para arquivos do próprio aplicativo: nada sai do aparelho */
    private static final String CASA = "appassets.androidplatform.net";
    /* botão voltar: fecha o que estiver aberto ou pausa. Só na tela inicial devolve false, e o aplicativo sai */
    private static final String VOLTAR = "(function(){try{var m=$('menu'),v=$('ajV'),e=Jogo.estado;"
        + "if(!m.hidden&&v){v.click();return true}"
        + "if(e==='titulo'){if(!$('escolha').hidden){$('voltar').click();return true}return false}"
        + "if(e==='morto'){var t=$('tit');if(t&&!$('fim').hidden)t.click();return true}"
        + "Ctl.aoTeclar('pausa');return true}catch(x){return false}})()";
    private WebView web;
    private int quedas;

    @Override protected void onCreate(Bundle salvo) {
        super.onCreate(salvo);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        abre();
    }

    private void abre() {
        try { web = new WebView(this); } catch (RuntimeException e) { avisa("Ative ou atualize o \"Android System WebView\" na Play Store e abra o jogo de novo.", true); return; }
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(true);
        s.setSupportZoom(false);
        s.setTextZoom(100);
        web.setBackgroundColor(0xff16211d);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setHapticFeedbackEnabled(false);
        web.setOnLongClickListener(v -> true);
        if (Build.VERSION.SDK_INT >= 29) web.addOnLayoutChangeListener((v, l, t, r, b, a1, a2, a3, a4) ->
            v.setSystemGestureExclusionRects(Collections.singletonList(new Rect(0, 0, r - l, b - t))));
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest q) { return arquivo(q.getUrl()); }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest q) { return !CASA.equals(q.getUrl().getHost()); }
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                /* o Android encerrou a parte gráfica por falta de memória: reabre com a última partida salva */
                if (v.getParent() instanceof ViewGroup) ((ViewGroup) v.getParent()).removeView(v);
                v.destroy();
                web = null;
                if (++quedas > 3) avisa("Faltou memória para o jogo. Feche outros aplicativos e tente de novo.", true); else abre();
                return true;
            }
        });
        setContentView(web);
        telaCheia();
        web.loadUrl("https://" + CASA + "/index.html");
        if (Build.VERSION.SDK_INT >= 26) {
            PackageInfo p = WebView.getCurrentWebViewPackage();
            try {
                if (p != null && Integer.parseInt(p.versionName.split("\\.")[0]) < 105)
                    avisa("O \"Android System WebView\" deste aparelho está antigo. Se o jogo não abrir, atualize ele na Play Store.", false);
            } catch (RuntimeException e) { /* versão escrita de outro jeito: segue */ }
        }
    }

    private WebResourceResponse arquivo(Uri u) {
        String c = u.getPath();
        c = c == null || c.length() < 2 ? "index.html" : c.substring(1);
        if (CASA.equals(u.getHost())) try {
            String t = c.endsWith(".html") ? "text/html" : c.endsWith(".js") ? "text/javascript" : c.endsWith(".css") ? "text/css" : "text/plain";
            return new WebResourceResponse(t, "utf-8", getAssets().open("jogo/" + c));
        } catch (IOException e) { /* não existe: 404 abaixo */ }
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
    }

    private void avisa(String texto, boolean sai) {
        new AlertDialog.Builder(this).setMessage(texto).setCancelable(!sai).setPositiveButton("Entendi", (d, n) -> { if (sai) finish(); }).show();
    }

    @SuppressWarnings("deprecation")
    private void telaCheia() {
        Window w = getWindow();
        View d = w.getDecorView();
        if (Build.VERSION.SDK_INT >= 30) {
            w.setDecorFitsSystemWindows(false);
            WindowInsetsController c = d.getWindowInsetsController();
            if (c == null) return;   // ainda não está na tela: onWindowFocusChanged chama de novo
            c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            c.hide(WindowInsets.Type.systemBars());
        } else d.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) telaCheia(); }
    @Override protected void onPause() { if (web != null) web.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); if (web != null) web.onResume(); }
    @Override protected void onDestroy() { if (web != null) { web.destroy(); web = null; } super.onDestroy(); }

    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() {
        if (web == null) { finish(); return; }
        web.evaluateJavascript(VOLTAR, r -> { if (!"true".equals(r)) moveTaskToBack(true); });
    }
}
