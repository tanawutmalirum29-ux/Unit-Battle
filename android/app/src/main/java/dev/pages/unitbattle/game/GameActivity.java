package dev.pages.unitbattle.game;

import android.annotation.SuppressLint;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.webkit.CookieManager;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;

import androidx.activity.ComponentActivity;
import androidx.activity.OnBackPressedCallback;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.webkit.JavaScriptReplyProxy;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;

import org.json.JSONObject;
import java.util.Collections;

public final class GameActivity extends ComponentActivity {
    private static final String ORIGIN = "https://unitbattle-test.pages.dev";
    private WebView browser;
    private JavaScriptReplyProxy page;
    private PlayStore store;
    private RewardedTheme ad;
    private Button retry;

    private boolean trusted(Uri url) {
        return "https".equals(url.getScheme()) && "unitbattle-test.pages.dev".equals(url.getAuthority());
    }

    @Override @SuppressLint("SetJavaScriptEnabled")
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.rgb(11, 16, 36));
        ViewCompat.setOnApplyWindowInsetsListener(root, (v, bars) -> {
            var safe = bars.getInsets(WindowInsetsCompat.Type.systemBars()
                    | WindowInsetsCompat.Type.displayCutout() | WindowInsetsCompat.Type.ime());
            v.setPadding(safe.left, safe.top, safe.right, safe.bottom);
            return bars;
        });
        browser = new WebView(this);
        browser.setBackgroundColor(Color.rgb(11, 16, 36));
        root.addView(browser, new FrameLayout.LayoutParams(-1, -1));
        retry = new Button(this);
        retry.setText("เชื่อมต่อเกมไม่ได้  •  แตะเพื่อลองอีกครั้ง");
        retry.setOnClickListener(v -> openGame());
        retry.setVisibility(View.GONE);
        root.addView(retry, new FrameLayout.LayoutParams(-2, -2, android.view.Gravity.CENTER));
        setContentView(root);

        WebSettings settings = browser.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setUserAgentString(settings.getUserAgentString() + " UnitBattleAndroid/1");
        CookieManager.getInstance().setAcceptThirdPartyCookies(browser, false);
        browser.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !trusted(request.getUrl());
            }
            @Override public void onPageStarted(WebView view, String url, android.graphics.Bitmap icon) {
                page = null;
                if (!trusted(Uri.parse(url))) {
                    view.stopLoading();
                    retry.setVisibility(View.VISIBLE);
                }
            }
            @Override public void onReceivedError(WebView view, WebResourceRequest req, WebResourceError error) {
                if (req.isForMainFrame()) retry.setVisibility(View.VISIBLE);
            }
            @Override public void onReceivedHttpError(WebView view, WebResourceRequest req, WebResourceResponse res) {
                if (req.isForMainFrame() && res.getStatusCode() >= 500) retry.setVisibility(View.VISIBLE);
            }
        });
        store = new PlayStore(this);
        ad = new RewardedTheme(this);
        // The bridge cannot be invoked from other origins or from an iframe.
        if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
            WebViewCompat.addWebMessageListener(browser, "UnitBattleApp", Collections.singleton(ORIGIN),
                (view, message, origin, main, reply) -> {
                    if (!main || !trusted(origin)) return;
                    try {
                        JSONObject body = new JSONObject(message.getData());
                        page = reply;
                        switch (body.getString("action")) {
                            case "init":
                                send("ads", BuildConfig.AD_UNIT.isEmpty() ? "" : "test");
                                if (BuildConfig.BILLING && body.optBoolean("license")) store.connect();
                                break;
                            case "restore": if (BuildConfig.BILLING) store.restore(); break;
                            case "buy": if (BuildConfig.BILLING) store.buy(body.optString("account"), body.optString("product")); break;
                            case "consume": if (BuildConfig.BILLING) store.consume(body.optString("token")); break;
                            case "reward": ad.show(); break;
                            case "privacy": ad.privacy(); break;
                        }
                    } catch (Exception ignored) { send("error", "คำขอไม่ถูกต้อง"); }
                });
        }
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override public void handleOnBackPressed() {
                browser.evaluateJavascript("window.unitBattleBack?.() === true", result -> {
                    if (!"true".equals(result)) {
                        if (browser.canGoBack()) browser.goBack();
                        else moveTaskToBack(true);
                    }
                });
            }
        });
        openGame();
    }

    private void openGame() {
        retry.setVisibility(View.GONE);
        Uri link = getIntent().getData();
        String start = ORIGIN + "/pages/game.html";
        if (link != null && trusted(link) && link.getPath() != null
                && link.getPath().matches("/pages/[a-zA-Z]+\\.html")) start = ORIGIN + link.getPath();
        browser.loadUrl(start);
    }

    void send(String type, String value) {
        runOnUiThread(() -> {
            if (isDestroyed() || page == null) return;
            try { page.postMessage(new JSONObject().put("type", type).put("value", value).toString()); }
            catch (org.json.JSONException ignored) { /* string values only */ }
        });
    }

    @Override protected void onResume() {
        super.onResume();
        browser.onResume();
        if (BuildConfig.BILLING && page != null) store.resume();
    }

    @Override protected void onPause() {
        browser.onPause();
        super.onPause();
    }

    @Override protected void onDestroy() {
        page = null;
        store.close();
        browser.destroy();
        super.onDestroy();
    }
}
