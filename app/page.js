"use client";

import { useState } from "react";

export default function Home() {
  const [material, setMaterial] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState("");

  // Preset list of suggested construction materials
  const presetMaterials = ["Cement", "TMT Bar", "Tiles", "Bricks", "Sand"];

  // Handle the form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Prevent multiple submissions while request is in progress
    if (loading) return;

    // Clear previous errors and response before starting a new request
    setError("");
    setResult("");

    // Trim spaces before submitting/validating
    const trimmedMaterial = material.trim();

    // Frontend validation: Do not allow empty input or input with only spaces
    if (!trimmedMaterial) {
      setError("Please enter a construction material.");
      return;
    }

    // Frontend validation: Material name is too short (less than 2 characters)
    if (trimmedMaterial.length < 2) {
      setError("Material name is too short.");
      return;
    }

    // Frontend validation: Material name is too long (greater than 100 characters)
    if (trimmedMaterial.length > 100) {
      setError("Material name is too long.");
      return;
    }

    // Set loading state to disable submit button and prevent duplicate submission
    setLoading(true);

    try {
      const response = await fetch("/api/material-helper", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ material: trimmedMaterial }),
      });

      // Handle unexpected HTTP statuses and parse error responses
      let data;
      try {
        data = await response.json();
      } catch (jsonErr) {
        console.error("Failed to parse JSON response:", jsonErr);
        throw new Error("Unable to generate suggestions right now. Please try again later.");
      }

      if (!response.ok) {
        // Show validation messages from backend, or standard fallback error message
        throw new Error(data.error || "Unable to generate suggestions right now. Please try again later.");
      }

      // Show API response in a clean card
      setResult(data.text);
    } catch (err) {
      // Log the actual error for developer auditing
      console.error("Frontend Error during submit:", err);
      // Display friendly user message
      setError(err.message || "Unable to generate suggestions right now. Please try again later.");
    } finally {
      // Re-enable submission controls
      setLoading(false);
    }
  };

  // Quick select helper
  const handleSelectPreset = (item) => {
    // If loading, don't allow selecting presets
    if (loading) return;
    setMaterial(item);
    // Clear previous errors when a new preset is chosen
    setError("");
  };

  return (
    <main className="container">
      <div className="card">
        {/* Title and Subtitle */}
        <header className="header">
          <h1 className="title">Buildanta Material Helper</h1>
          <p className="subtitle">
            Get 3 practical, simple points to check before buying construction materials for your Kanpur home.
          </p>
        </header>

        {/* Input and Submit Form */}
        <form onSubmit={handleSubmit} className="form" noValidate>
          <div className="input-group">
            {/* Accessible Form Label */}
            <label htmlFor="material-input" className="input-label">
              Construction Material
            </label>
            <input
              id="material-input"
              type="text"
              placeholder="e.g. Cement, TMT Bar, Bricks, Tiles..."
              value={material}
              onChange={(e) => setMaterial(e.target.value)}
              disabled={loading}
              className="input-field"
              aria-describedby={error ? "validation-error" : undefined}
            />
          </div>

          {/* Quick select tags */}
          <div className="presets" role="group" aria-label="Suggested materials quick select">
            {presetMaterials.map((item) => (
              <button
                key={item}
                type="button"
                className={`preset-btn ${material.toLowerCase() === item.toLowerCase() ? "active" : ""}`}
                onClick={() => handleSelectPreset(item)}
                disabled={loading}
              >
                {item}
              </button>
            ))}
          </div>

          <button type="submit" disabled={loading} className="submit-btn">
            {loading ? "Generating suggestions..." : "Get Buying Tips"}
          </button>
        </form>

        {/* Error message card */}
        {error && (
          <div id="validation-error" className="error-card" role="alert">
            <p className="error-text">⚠️ {error}</p>
          </div>
        )}

        {/* Loading skeleton / spinner state */}
        {loading && (
          <div className="loading-card" role="status" aria-live="polite">
            <div className="spinner"></div>
            <p className="loading-text">Generating suggestions...</p>
          </div>
        )}

        {/* AI response card */}
        {result && !loading && (
          <div className="response-card">
            <h2 className="response-title">
              Checklist for <span className="highlight-text">{material}</span>:
            </h2>
            <div className="response-content">
              {result.split("\n").map((line, index) => {
                if (!line.trim()) return null;
                return (
                  <p key={index} className="response-line">
                    {line}
                  </p>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
