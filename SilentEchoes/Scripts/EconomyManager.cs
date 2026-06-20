using UnityEngine;
using System;

public class EconomyManager : MonoBehaviour
{
    public static EconomyManager Instance;

    [Header("Local Economy")]
    public int soulCoins = 0;

    public delegate void OnBalanceChanged(int newBalance);
    public event OnBalanceChanged BalanceChanged;

    void Awake()
    {
        if (Instance == null) Instance = this;
        else Destroy(gameObject);

        LoadCurrency();
    }

    public void AddSoulCoins(int amount)
    {
        soulCoins += amount;
        SaveCurrency();
        BalanceChanged?.Invoke(soulCoins);
    }

    public bool SpendSoulCoins(int amount)
    {
        if (soulCoins >= amount)
        {
            soulCoins -= amount;
            SaveCurrency();
            BalanceChanged?.Invoke(soulCoins);
            return true;
        }
        return false;
    }

    // --- In-App Purchase (IAP) Placeholder ---
    public void PurchaseCoinBundle(string productId)
    {
        Debug.Log("Initiating purchase for: " + productId);

        // This is where Unity IAP logic would go
        // Example: CodelessIAP or IStoreListener implementation

        // FAKE SUCCESS CALLBACK:
        OnPurchaseSuccess(productId);
    }

    private void OnPurchaseSuccess(string productId)
    {
        if (productId == "coins_bundle_1") AddSoulCoins(1000);
        else if (productId == "coins_bundle_2") AddSoulCoins(5000);

        Debug.Log("Purchase Successful! New Balance: " + soulCoins);
    }

    private void SaveCurrency()
    {
        PlayerPrefs.SetInt("SoulCoins", soulCoins);
        PlayerPrefs.Save();
    }

    private void LoadCurrency()
    {
        soulCoins = PlayerPrefs.GetInt("SoulCoins", 0);
    }
}
