package app.snakeremake;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.pm.ApplicationInfo;
import android.graphics.Insets;
import android.os.Build;
import android.os.Bundle;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import java.io.ByteArrayInputStream;

/** Contenitore del gioco: mostra la pagina inclusa nell'app e nient'altro. */
public class MainActivity extends Activity {
    private static final String INTERNI = "file:///android_asset/";

    private WebView pagina;

    // Il gioco è scritto in JavaScript. Gira solo codice incluso nell'app: ogni altro indirizzo è rifiutato.
    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle stato) {
        super.onCreate(stato);

        boolean diProva = (getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0;
        WebView.setWebContentsDebuggingEnabled(diProva);

        pagina = new WebView(this);
        pagina.setBackgroundColor(getColor(R.color.sfondo));
        WebSettings impostazioni = pagina.getSettings();
        impostazioni.setJavaScriptEnabled(true);
        impostazioni.setDomStorageEnabled(true);
        impostazioni.setAllowFileAccess(false);
        impostazioni.setAllowContentAccess(false);
        impostazioni.setTextZoom(100);
        pagina.setWebViewClient(new SoloFileInterni());

        FrameLayout cornice = new FrameLayout(this);
        cornice.setBackgroundColor(getColor(R.color.sfondo));
        cornice.addView(pagina, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        cornice.setOnApplyWindowInsetsListener((vista, margini) -> {
            evitaBarreEFotocamera(cornice, margini);
            return margini;
        });
        setContentView(cornice);

        pagina.loadUrl(INTERNI + "index.html");
    }

    private static void evitaBarreEFotocamera(FrameLayout cornice, WindowInsets margini) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            Insets i = margini.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
            cornice.setPadding(i.left, i.top, i.right, i.bottom);
        } else {
            Insets i = margini.getSystemWindowInsets();
            cornice.setPadding(i.left, i.top, i.right, i.bottom);
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        pagina.onResume();
    }

    @Override
    protected void onPause() {
        // Prima di fermarsi la pagina mette in pausa la partita e la salva.
        pagina.evaluateJavascript("window.Snake && Snake.app && Snake.app.pausa()", null);
        pagina.onPause();
        super.onPause();
    }

    /** Indietro fa un passo indietro nel gioco; dal menu mette l'app in secondo piano. */
    @Override
    public void onBackPressed() {
        pagina.evaluateJavascript("Boolean(window.Snake && Snake.app && Snake.app.indietro())", gestito -> {
            if (!"true".equals(gestito)) moveTaskToBack(true);
        });
    }

    @Override
    protected void onDestroy() {
        pagina.destroy();
        super.onDestroy();
    }

    private static final class SoloFileInterni extends WebViewClient {
        private static boolean interno(WebResourceRequest richiesta) {
            return richiesta.getUrl().toString().startsWith(INTERNI);
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView vista, WebResourceRequest richiesta) {
            return !interno(richiesta);
        }

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView vista, WebResourceRequest richiesta) {
            if (interno(richiesta)) return null;
            return new WebResourceResponse("text/plain", "utf-8", new ByteArrayInputStream(new byte[0]));
        }
    }
}
