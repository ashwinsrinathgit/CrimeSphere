import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Shield, Lock, User, Fingerprint, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { Particles } from "@/components/Particles";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CrimeSphere AI — Secure Sign In" },
      {
        name: "description",
        content: "Government-grade intelligence platform for law enforcement.",
      },
    ],
  }),
  component: Login,
});

function Login() {
  const [show, setShow] = useState(false);
  const nav = useNavigate();

  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 overflow-hidden">
      <Particles count={40} />
      <div className="relative z-10 grid lg:grid-cols-2 gap-10 w-full max-w-6xl items-center">
        {/* Left brand panel */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
          className="hidden lg:flex flex-col gap-6"
        >
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary to-cyan grid place-items-center glow-primary">
              <Shield className="w-7 h-7 text-background" />
            </div>
            <div>
              <div className="text-3xl font-semibold tracking-tight text-gradient">
                CRIMESPHERE AI
              </div>
              <div className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
                Intelligence Command Platform
              </div>
            </div>
          </div>
          <h1 className="text-4xl xl:text-5xl font-semibold leading-tight">
            See every <span className="text-gradient">signal</span>.
            <br />
            Solve every <span className="text-gradient">case</span>.
          </h1>
          <p className="text-muted-foreground max-w-md">
            A futuristic intelligence command center for investigators, analysts and supervisors —
            unifying FIRs, financial trails, criminal networks and predictive analytics into one
            secure workspace.
          </p>

          <div className="grid grid-cols-3 gap-3 max-w-md mt-4">
            {[
              ["48,273", "FIRs Indexed"],
              ["1,284", "Active Cases"],
              ["97.4%", "Model Acc."],
            ].map(([v, l]) => (
              <div key={l} className="glass rounded-lg p-3">
                <div className="text-lg font-semibold text-gradient">{v}</div>
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  {l}
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-4 font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
            CJIS / ISO 27001 / MEITY compliant · End-to-end encrypted
          </div>
        </motion.div>

        {/* Right login card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="glass-strong rounded-2xl p-8 md:p-10 relative scanline overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-40 h-40 bg-primary/20 blur-3xl rounded-full" />
          <div className="lg:hidden flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-cyan grid place-items-center glow-primary">
              <Shield className="w-5 h-5 text-background" />
            </div>
            <span className="text-xl font-semibold text-gradient">CRIMESPHERE AI</span>
          </div>
          <div className="relative">
            <div className="text-xs uppercase tracking-[0.25em] text-muted-foreground mb-2">
              Authorized Personnel Only
            </div>
            <h2 className="text-2xl font-semibold mb-1">Secure Sign In</h2>
            <p className="text-sm text-muted-foreground mb-6">
              Karnataka State Police · Intelligence Wing
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                nav({ to: "/dashboard" });
              }}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <Label className="text-xs">Officer ID / Username</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    className="pl-9 bg-white/5 border-white/10"
                    placeholder="ksp.karthik.r"
                    defaultValue="ksp.karthik.r"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type={show ? "text" : "password"}
                    className="pl-9 pr-9 bg-white/5 border-white/10"
                    placeholder="••••••••••••"
                    defaultValue="demoPassword"
                  />
                  <button
                    type="button"
                    onClick={() => setShow((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  >
                    {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center gap-2 text-muted-foreground">
                  <Checkbox defaultChecked /> Remember this device
                </label>
                <a className="text-primary hover:underline" href="#">
                  Need help?
                </a>
              </div>

              <div className="glass rounded-lg p-3 flex items-center gap-3">
                <Fingerprint className="w-5 h-5 text-primary" />
                <div className="flex-1">
                  <div className="text-xs font-medium">Multi-factor Authentication</div>
                  <div className="text-[10px] text-muted-foreground">
                    Token will be sent to ******1247
                  </div>
                </div>
                <span className="text-[10px] font-mono text-success">READY</span>
              </div>

              <Button
                type="submit"
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90 glow-primary h-11"
              >
                Access Command Center
              </Button>
            </form>

            <div className="mt-6 text-[10px] text-center text-muted-foreground font-mono">
              SESSION ID · {Math.random().toString(36).slice(2, 10).toUpperCase()} · MONITORED
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
