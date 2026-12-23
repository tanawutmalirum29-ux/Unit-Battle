package dev.pages.unitbattle.game;

import com.google.android.gms.ads.*;
import com.google.android.gms.ads.rewarded.RewardedAd;
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback;
import com.google.android.ump.*;

final class RewardedTheme {
    private final GameActivity host;
    private boolean busy;

    RewardedTheme(GameActivity host) { this.host = host; }

    void privacy() {
        if (BuildConfig.AD_UNIT.isEmpty()) return;
        UserMessagingPlatform.showPrivacyOptionsForm(host, error -> {
            if (error != null) host.send("error", "ขณะนี้ไม่มีตัวเลือกเพิ่มเติมจาก Google");
        });
    }

    void show() {
        if (busy || BuildConfig.AD_UNIT.isEmpty()) return;
        busy = true;
        var consent = UserMessagingPlatform.getConsentInformation(host);
        consent.requestConsentInfoUpdate(host, new ConsentRequestParameters.Builder().build(), () ->
            UserMessagingPlatform.loadAndShowConsentFormIfRequired(host, error -> {
                if (error != null || !consent.canRequestAds()) { failed(); return; }
                MobileAds.initialize(host, status -> host.runOnUiThread(this::load));
            }), error -> failed());
    }

    private void load() {
        if (host.isDestroyed()) return;
        RewardedAd.load(host, BuildConfig.AD_UNIT, new AdRequest.Builder().build(), new RewardedAdLoadCallback() {
            @Override public void onAdLoaded(RewardedAd ad) {
                if (host.isDestroyed() || host.isFinishing()) return;
                ad.setFullScreenContentCallback(new FullScreenContentCallback() {
                    @Override public void onAdDismissedFullScreenContent() {
                        busy = false;
                        host.send("closed", "");
                    }
                    @Override public void onAdFailedToShowFullScreenContent(AdError error) { failed(); }
                });
                ad.show(host, reward -> host.send("reward", "royal_gold"));
            }
            @Override public void onAdFailedToLoad(LoadAdError error) { failed(); }
        });
    }

    private void failed() {
        busy = false;
        host.send("error", "ยังไม่มีโฆษณาให้ดูในขณะนี้ เล่นเกมต่อได้ตามปกติ");
    }
}
