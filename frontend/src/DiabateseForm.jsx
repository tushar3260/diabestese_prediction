import React, { useState } from "react";

const initialState = {
  Pregnancies: "",
  Glucose: "",
  BloodPressure: "",
  SkinThickness: "",
  Insulin: "",
  BMI: "",
  DiabetesPedigreeFunction: "",
  Age: "",
};

function Spinner() {
  return (
    <svg className="animate-spin h-5 w-5 inline-block ml-2" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
    </svg>
  );
}

export default function DiabetesForm() {
  const [form, setForm] = useState(initialState);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch("http://localhost:5001/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      setResult(data);
    } catch (err) {
      console.error(err);
      setResult({ error: "Server error. Check backend." });
    } finally {
      setLoading(false);
    }
  };

  const inputs = [
    { key: "Pregnancies", placeholder: "2" },
    { key: "Glucose", placeholder: "120" },
    { key: "BloodPressure", placeholder: "70" },
    { key: "SkinThickness", placeholder: "25" },
    { key: "Insulin", placeholder: "125" },
    { key: "BMI", placeholder: "30.1" },
    { key: "DiabetesPedigreeFunction", placeholder: "0.45" },
    { key: "Age", placeholder: "29" },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 to-orange-100 px-6 py-10">
      <div className="w-full max-w-2xl bg-white/70 backdrop-blur-md shadow-2xl rounded-3xl p-8 border border-white/40">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-amber-600 tracking-tight">
            Diabetes Risk Predictor
          </h1>
          <p className="text-sm text-gray-500 mt-2">
            Fill in the details below and get your risk prediction.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {inputs.map((inp) => (
            <div key={inp.key} className="flex flex-col">
              <label className="text-sm font-medium text-gray-700 mb-1">{inp.key}</label>
              <input
                name={inp.key}
                type="number"
                placeholder={inp.placeholder}
                value={form[inp.key]}
                onChange={handleChange}
                required
                className="rounded-xl border border-gray-200 bg-white/80 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all"
              />
            </div>
          ))}

          <div className="md:col-span-2 mt-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <button
              type="submit"
              disabled={loading}
              className={`px-8 py-3 rounded-xl font-semibold text-white shadow-md transition-all
              ${loading ? "bg-amber-300 cursor-wait" : "bg-amber-500 hover:bg-amber-600"}`}
            >
              {loading ? "Predicting..." : "Predict"} {loading && <Spinner />}
            </button>

            <button
              type="button"
              onClick={() => { setForm(initialState); setResult(null); }}
              className="px-6 py-2 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 text-sm"
            >
              Reset
            </button>
          </div>
        </form>

        {/* Result */}
        <div className="mt-8">
          {result && result.error && (
            <div className="rounded-xl bg-red-100 border border-red-200 p-4 text-red-700 text-center">
              {result.error}
            </div>
          )}

          {result && !result.error && (
            <div className="mt-4 rounded-2xl border border-gray-200 bg-white/90 shadow-inner p-6 flex flex-col items-center">
              <div
                className={`text-lg font-semibold ${
                  result.label === "Diabetic - High Risk"
                    ? "text-red-600"
                    : result.label === "Borderline"
                    ? "text-yellow-600"
                    : "text-green-600"
                }`}
              >
                {result.label}
              </div>

              <div className="mt-2 text-sm text-gray-600">
                Probability:{" "}
                <span className="font-semibold">{(result.probability ?? 0).toFixed(3)}</span>
              </div>

              <div className="w-full bg-gray-200 rounded-full h-2 mt-3 overflow-hidden">
                <div
                  className={`h-2 rounded-full ${
                    result.probability >= 0.6
                      ? "bg-red-500"
                      : result.probability >= 0.4
                      ? "bg-yellow-400"
                      : "bg-green-500"
                  }`}
                  style={{
                    width: `${Math.min(Math.max(result.probability * 100, 0), 100)}%`,
                  }}
                ></div>
              </div>
              <p className="text-xs text-gray-400 mt-2">Model: Logistic Regression</p>
            </div>
          )}
        </div>

        {/* Footer Note */}
        <p className="text-xs text-gray-400 mt-8 text-center">
          ⚠ Demo purpose only. Use validated medical models for real diagnosis.
        </p>
      </div>
    </div>
  );
}
