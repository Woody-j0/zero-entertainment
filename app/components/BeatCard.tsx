/*
  BeatCard component – client side UI for each beat on the marketplace.
  Provides display of beat information, a "Buy" button, and a modal form
  to place an order via the existing /api/orders endpoint.
*/

"use client";

import React, { useState } from "react";

interface Beat {
  id: string;
  title: string;
  producer?: string;
  genre?: string;
  price_mp3?: number;
  price_wav?: number;
  bpm?: number;
  cover_url?: string;
}

export default function BeatCard({ beat }: { beat: Beat }) {
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleBuy = () => setShowModal(true);

  const closeModal = () => {
    setShowModal(false);
    setLoading(false);
    setError(null);
    setOrderSuccess(null);
  };

  const submitOrder = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setOrderSuccess(null);

    const formData = new FormData(e.currentTarget as HTMLFormElement);
    const customer_name = formData.get("customer_name") as string;
    const email = formData.get("email") as string;
    const phone = formData.get("phone") as string;
    const address = formData.get("address") as string;

    const payload = {
      customer_name,
      email,
      phone,
      address,
      items: [{ id: beat.id, title: beat.title, price: beat.price_mp3 ?? 0, quantity: 1 }],
      total_amount: beat.price_mp3 ?? 0,
      payment_method: "Orange Money",
    };

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setOrderSuccess(`Order placed! Please pay ${payload.total_amount} USD via Orange Money ${payload.payment_method === "Orange Money" ? "+23278659487" : "+23232445123"}. Reference: ${data.order?.transaction_ref}`);
      } else {
        setError(data.error ?? "Failed to place order.");
      }
    } catch (e: any) {
      setError(e.message ?? "Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div
        style={{
          background: "rgba(255,255,255,0.03)",
          border: "1px solid rgba(255,255,255,0.06)",
          borderRadius: 16,
          overflow: "hidden",
          transition: "all 0.3s",
          cursor: "pointer",
        }}
      >
        {/* Cover */}
        <div
          style={{
            height: 200,
            background: "linear-gradient(135deg, #0a1929, #1a3a6e)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
          }}
        >
          {beat.cover_url ? (
            <img
              src={beat.cover_url}
              alt={beat.title}
              style={{ width: "100%", height: "100%", objectFit: "cover", position: "absolute", inset: 0 }}
            />
          ) : (
            <span style={{ fontSize: 48 }}>🎵</span>
          )}
        </div>
        <div style={{ padding: 16 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: "#fff", margin: "0 0 4px" }}>{beat.title}</h3>
          <p style={{ fontSize: 12, color: "#7da8ff", margin: "0 0 14px" }}>
            {beat.producer || "Unknown Producer"}
          </p>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              {beat.price_mp3 && (
                <span style={{ fontSize: 16, fontWeight: 800, color: "#1a6fff" }}>${beat.price_mp3}</span>
              )}
              {beat.price_wav && (
                <span style={{ fontSize: 11, color: "#4a6a8a", marginLeft: 6 }}>/ ${beat.price_wav} WAV</span>
              )}
            </div>
            <button
              onClick={handleBuy}
              style={{
                background: "#1a6fff",
                color: "#fff",
                border: "none",
                borderRadius: 4,
                padding: "6px 12px",
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Buy
            </button>
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.6)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
          onClick={closeModal}
        >
          <div
            style={{
              background: "#0a1929",
              borderRadius: 12,
              padding: 24,
              minWidth: 300,
              color: "#fff",
            }}
            onClick={e => e.stopPropagation()}
          >
            <h3 style={{ marginTop: 0, marginBottom: 12 }}>Order: {beat.title}</h3>
            {orderSuccess ? (
              <p style={{ color: "#1a6fff" }}>{orderSuccess}</p>
            ) : (
              <form onSubmit={submitOrder}>
                <label style={{ display: "block", marginBottom: 8 }}>
                  Name
                  <input
                    name="customer_name"
                    type="text"
                    required
                    style={{ width: "100%", marginTop: 4, padding: 4, borderRadius: 4, border: "1px solid #4a6a8a", background: "#020a13", color: "#fff" }}
                  />
                </label>
                <label style={{ display: "block", marginBottom: 8 }}>
                  Email
                  <input
                    name="email"
                    type="email"
                    style={{ width: "100%", marginTop: 4, padding: 4, borderRadius: 4, border: "1px solid #4a6a8a", background: "#020a13", color: "#fff" }}
                  />
                </label>
                <label style={{ display: "block", marginBottom: 8 }}>
                  Phone
                  <input
                    name="phone"
                    type="tel"
                    required
                    style={{ width: "100%", marginTop: 4, padding: 4, borderRadius: 4, border: "1px solid #4a6a8a", background: "#020a13", color: "#fff" }}
                  />
                </label>
                <label style={{ display: "block", marginBottom: 8 }}>
                  Address
                  <input
                    name="address"
                    type="text"
                    style={{ width: "100%", marginTop: 4, padding: 4, borderRadius: 4, border: "1px solid #4a6a8a", background: "#020a13", color: "#fff" }}
                  />
                </label>
                <p style={{ fontSize: 12, color: "#7da8ff" }}>
                  Pay {beat.price_mp3 ?? 0} USD via Orange Money <strong>+23278659487</strong> (or QMoney <strong>+23232445123</strong>) after confirmation.
                </p>
                {error && <p style={{ color: "#ff5555" }}>{error}</p>}
                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    width: "100%",
                    background: "#1a6fff",
                    color: "#fff",
                    border: "none",
                    borderRadius: 4,
                    padding: "8px 0",
                    fontWeight: 600,
                    cursor: loading ? "not-allowed" : "pointer",
                    marginTop: 8,
                  }}
                >
                  {loading ? "Placing..." : "Place Order"}
                </button>
              </form>
            )}
            <button
              onClick={closeModal}
              style={{
                marginTop: 12,
                background: "transparent",
                color: "#7da8ff",
                border: "none",
                cursor: "pointer",
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}
