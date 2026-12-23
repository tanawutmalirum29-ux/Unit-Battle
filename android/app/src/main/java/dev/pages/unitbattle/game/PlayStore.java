package dev.pages.unitbattle.game;

import com.android.billingclient.api.*;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

final class PlayStore implements PurchasesUpdatedListener {
    private static final String[] SKUS = { "coins_1000", "coins_5500", "coins_12000" };
    private final Map<String, ProductDetails> catalog = new ConcurrentHashMap<>();
    private final Map<String, Boolean> bought = new ConcurrentHashMap<>();
    private static final int OK = BillingClient.BillingResponseCode.OK;
    private final GameActivity activity;
    private BillingClient client;
    private boolean connecting;

    PlayStore(GameActivity activity) { this.activity = activity; }

    void connect() {
        if (client == null) {
            client = BillingClient.newBuilder(activity)
                    .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
                    .enableAutoServiceReconnection().setListener(this).build();
        }
        if (client.isReady()) { catalog(); return; }
        if (connecting) return;
        connecting = true;
        client.startConnection(new BillingClientStateListener() {
            public void onBillingServiceDisconnected() { connecting = false; }
            public void onBillingSetupFinished(BillingResult r) {
                connecting = false;
                if (r.getResponseCode() == OK) catalog();
                else activity.send("error", "ยังเชื่อมต่อ Google Play ไม่ได้");
            }
        });
    }

    private void catalog() {
        var products = new java.util.ArrayList<QueryProductDetailsParams.Product>();
        for (String sku : SKUS) products.add(QueryProductDetailsParams.Product.newBuilder()
                .setProductType(BillingClient.ProductType.INAPP).setProductId(sku).build());
        var params = QueryProductDetailsParams.newBuilder().setProductList(products).build();
        client.queryProductDetailsAsync(params, (result, details) -> {
            if (result.getResponseCode() != OK) return;
            for (ProductDetails info : details.getProductDetailsList()) {
                var offer = info.getOneTimePurchaseOfferDetails();
                if (offer != null) {
                    catalog.put(info.getProductId(), info);
                    activity.send("price", info.getProductId() + "|" + offer.getFormattedPrice());
                }
            }
        });
        restore();
    }

    void restore() {
        if (client == null || !client.isReady()) { connect(); return; }
        var query = QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build();
        client.queryPurchasesAsync(query, this::onPurchasesUpdated);
    }

    void resume() { if (client != null) restore(); }

    void buy(String account, String productId) {
        var item = catalog.get(productId);
        if (item == null || !account.matches("[a-f0-9]{64}")) return;
        var product = BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(item);
        var offer = item.getOneTimePurchaseOfferDetails();
        if (offer != null && offer.getOfferToken() != null) product.setOfferToken(offer.getOfferToken());
        var params = BillingFlowParams.newBuilder().setObfuscatedAccountId(account)
                .setProductDetailsParamsList(Collections.singletonList(product.build())).build();
        var result = client.launchBillingFlow(activity, params);
        if (result.getResponseCode() != OK) onPurchasesUpdated(result, null);
    }

    @Override public void onPurchasesUpdated(BillingResult result, List<Purchase> purchases) {
        if (result.getResponseCode() == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) {
            restore();
            return;
        }
        if (result.getResponseCode() != OK || purchases == null) {
            activity.send("error", result.getResponseCode() == BillingClient.BillingResponseCode.USER_CANCELED
                    ? "ยกเลิกการซื้อแล้ว" : "ตรวจสอบการซื้อไม่ได้ กรุณาลองอีกครั้ง");
            return;
        }
        for (Purchase p : purchases) {
            if (p.getProducts().size() != 1 || !java.util.Arrays.asList(SKUS).contains(p.getProducts().get(0))) continue;
            if (p.getPurchaseState() == Purchase.PurchaseState.PURCHASED) {
                String token = p.getPurchaseToken();
                bought.putIfAbsent(token, true);
                activity.send("purchase", p.getProducts().get(0) + "|" + token);
                continue;
            }
            if (p.getPurchaseState() == Purchase.PurchaseState.PENDING) {
                activity.send("pending", "รอยืนยันการชำระเงินจาก Google Play");
                return;
            }
        }

    }

    void consume(String token) {
        // A failed consume keeps the order restorable. The server deduplicates the token.
        if (client == null || !bought.remove(token, true)) return;
        client.consumeAsync(ConsumeParams.newBuilder().setPurchaseToken(token).build(), (result, key) -> {
            if (result.getResponseCode() != OK) {
                bought.put(token, true);
                activity.send("error", "ลงยอดแล้ว เปิดแอปอีกครั้งเพื่อยืนยันรายการให้เสร็จ");
            }
        });
    }

    void close() { if (client != null) client.endConnection(); }
}
