package com.kidsstudy.app;

import android.app.Activity;
import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Insets;
import android.os.Build;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Locale;

/** 앱 안에 든 교과서·문제집 화면을 보여 준다. 여기서는 저장, 소리, 뒤로 가기만 맡는다. */
public class MainActivity extends Activity {
    private static final String HOST = "https://app.local/";
    private WebView web;
    private TextToSpeech tts;
    private boolean ttsReady;
    private long lastBack;

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(getColor(R.color.bar));
        web = new WebView(this);
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        setContentView(root);
        root.setOnApplyWindowInsetsListener((v, in) -> {  // 상태 표시줄·아래 단추·자판에 가려지지 않게
            if (Build.VERSION.SDK_INT >= 30) {
                Insets b = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(b.left, b.top, b.right, b.bottom);
                return WindowInsets.CONSUMED;
            }
            v.setPadding(in.getSystemWindowInsetLeft(), in.getSystemWindowInsetTop(), in.getSystemWindowInsetRight(), in.getSystemWindowInsetBottom());
            return in.consumeSystemWindowInsets();
        });
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        web.setWebViewClient(new Pages());
        web.addJavascriptInterface(new Bridge(), "StudyApp");
        tts = new TextToSpeech(this, st -> ttsReady = st == TextToSpeech.SUCCESS);
        tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override public void onStart(String id) { }
            @Override public void onDone(String id) { ended(); }
            @Override public void onError(String id) { ended(); }
        });
        web.loadUrl(HOST + BuildConfig.GRADE + "/index.html");
    }

    private void ended() {
        runOnUiThread(() -> { if (web != null) web.evaluateJavascript("window.speakDone&&speakDone()", null); });
    }

    /** https://app.local/… 요청을 앱 안의 파일로 답한다 */
    private class Pages extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            String path = r.getUrl().getPath();
            String type = path.endsWith(".js") ? "text/javascript" : path.endsWith(".css") ? "text/css" : "text/html";
            try {
                return new WebResourceResponse(type, "utf-8", getAssets().open("www" + path));
            } catch (IOException e) {
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, new ByteArrayInputStream(new byte[0]));
            }
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            return !r.getUrl().toString().startsWith(HOST);
        }

        @Override
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            recreate();  // 메모리가 모자라 화면이 꺼졌을 때 앱이 멈추지 않게
            return true;
        }
    }

    private class Bridge {
        private final SharedPreferences box = getSharedPreferences("study", Context.MODE_PRIVATE);

        @JavascriptInterface public String load() { return box.getString("state", ""); }

        @JavascriptInterface public void save(String text) { box.edit().putString("state", text).apply(); }

        @JavascriptInterface
        public void speak(String text, String lang) {
            runOnUiThread(() -> {
                boolean en = "en".equals(lang);
                int ok = ttsReady ? tts.setLanguage(en ? Locale.US : Locale.KOREA) : TextToSpeech.ERROR;
                if (ok < 0) {
                    Toast.makeText(MainActivity.this, "기기 설정의 '텍스트 음성 변환'에서 " + (en ? "영어" : "한국어") + " 음성을 받아 주세요.", Toast.LENGTH_LONG).show();
                    ended();
                    return;
                }
                tts.setSpeechRate(en ? 0.75f : 0.9f);
                int max = TextToSpeech.getMaxSpeechInputLength() - 1;
                tts.speak(text.length() > max ? text.substring(0, max) : text, TextToSpeech.QUEUE_FLUSH, null, "say");
            });
        }

        @JavascriptInterface public void stop() { runOnUiThread(() -> tts.stop()); }
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("window.goBack?goBack():'exit'", r -> {
            if (r == null || !r.contains("exit")) return;
            long now = System.currentTimeMillis();
            if (now - lastBack < 2500) finish();
            else Toast.makeText(this, "한 번 더 누르면 앱을 닫아요.", Toast.LENGTH_SHORT).show();
            lastBack = now;
        });
    }

    @Override
    protected void onPause() {
        tts.stop();
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        tts.shutdown();
        web.destroy();
        web = null;
        super.onDestroy();
    }
}
