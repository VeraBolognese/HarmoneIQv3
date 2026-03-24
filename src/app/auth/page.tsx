"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Eye, EyeOff, ArrowRight } from "lucide-react";

type Mode = "login" | "signup";

export default function AuthPage() {
  const { login, signup } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setError("");
    setLoading(true);
    const result = mode === "signup"
      ? await signup(name, email, password)
      : await login(email, password);
    setLoading(false);
    if (result.error) { setError(result.error); return; }
    router.push("/");
  };

  const inputClass = "w-full px-4 py-3.5 rounded-2xl text-sm font-body border outline-none transition-all";
  const inputStyle = { background: "#fdf5f5", borderColor: "#ddbcc3", color: "#593254" };
  const inputFocusStyle = { borderColor: "#f27373" };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 py-12" style={{ background: "#f7e9e6" }}>

      {/* Logo */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col items-center mb-10"
      >
        <Image src="/logo.png" alt="HormoneIQ" width={72} height={72} className="rounded-2xl mb-4" />
        <h1 className="font-display text-4xl font-semibold" style={{ color: "#593254" }}>HormoneIQ</h1>
        <p className="text-sm font-body mt-1" style={{ color: "#9a7090" }}>Your hormonal journey companion</p>
      </motion.div>

      {/* Tab switcher */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.15 }}
        className="flex gap-1 p-1 rounded-2xl mb-8 w-full max-w-sm"
        style={{ background: "#edd5d0" }}
      >
        {(["login", "signup"] as Mode[]).map(m => (
          <button
            key={m}
            onClick={() => { setMode(m); setError(""); }}
            className="flex-1 py-2.5 rounded-xl text-sm font-body font-medium transition-all relative"
          >
            {mode === m && (
              <motion.div
                layoutId="authTab"
                className="absolute inset-0 rounded-xl shadow-sm"
                style={{ background: "white" }}
                transition={{ type: "spring", stiffness: 400, damping: 28 }}
              />
            )}
            <span className="relative z-10" style={{ color: mode === m ? "#593254" : "#9a7090" }}>
              {m === "login" ? "Sign in" : "Create account"}
            </span>
          </button>
        ))}
      </motion.div>

      {/* Form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="w-full max-w-sm space-y-4"
      >
        <AnimatePresence mode="wait">
          {mode === "signup" && (
            <motion.div
              key="name"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
            >
              <label className="block text-xs font-medium mb-1.5 font-body" style={{ color: "#9a7090" }}>Your name</label>
              <input
                type="text"
                placeholder="e.g. Sarah"
                value={name}
                onChange={e => setName(e.target.value)}
                className={inputClass}
                style={inputStyle}
                onFocus={e => Object.assign(e.target.style, inputFocusStyle)}
                onBlur={e => Object.assign(e.target.style, { borderColor: "#ddbcc3" })}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <div>
          <label className="block text-xs font-medium mb-1.5 font-body" style={{ color: "#9a7090" }}>Email address</label>
          <input
            type="email"
            placeholder="your@email.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className={inputClass}
            style={inputStyle}
            onFocus={e => Object.assign(e.target.style, inputFocusStyle)}
            onBlur={e => Object.assign(e.target.style, { borderColor: "#ddbcc3" })}
          />
        </div>

        <div>
          <label className="block text-xs font-medium mb-1.5 font-body" style={{ color: "#9a7090" }}>Password</label>
          <div className="relative">
            <input
              type={showPw ? "text" : "password"}
              placeholder={mode === "signup" ? "At least 8 characters" : "Your password"}
              value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === "Enter" && submit()}
              className={inputClass}
              style={{ ...inputStyle, paddingRight: "3rem" }}
              onFocus={e => Object.assign(e.target.style, inputFocusStyle)}
              onBlur={e => Object.assign(e.target.style, { borderColor: "#ddbcc3", paddingRight: "3rem" })}
            />
            <button
              type="button"
              onClick={() => setShowPw(v => !v)}
              className="absolute right-4 top-1/2 -translate-y-1/2"
              style={{ color: "#9a7090" }}
            >
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        {/* Error */}
        <AnimatePresence>
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-xs font-body px-4 py-3 rounded-xl"
              style={{ background: "#fde0e0", color: "#c04040" }}
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>

        {/* Submit */}
        <motion.button
          onClick={submit}
          disabled={loading}
          whileTap={{ scale: 0.97 }}
          whileHover={{ scale: 1.01 }}
          className="w-full py-4 rounded-2xl text-white font-body font-semibold text-sm flex items-center justify-center gap-2 mt-2"
          style={{ background: loading ? "#ddbcc3" : "linear-gradient(135deg, #f27373, #d45a5a)" }}
        >
          {loading ? "Please wait..." : (
            <>
              {mode === "login" ? "Sign in to HormoneIQ" : "Create my account"}
              <ArrowRight size={16} />
            </>
          )}
        </motion.button>

        {/* Privacy note */}
        {mode === "signup" && (
          <p className="text-xs text-center font-body leading-relaxed" style={{ color: "#9a7090" }}>
            Your health data is encrypted and private. We never sell your data. GDPR & HIPAA compliant.
          </p>
        )}
      </motion.div>

      {/* Tagline */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="mt-12 text-center font-display text-lg italic"
        style={{ color: "#c4a0b8" }}
      >
        &ldquo;Finally, an app that understands this chapter.&rdquo;
      </motion.p>
    </div>
  );
}
