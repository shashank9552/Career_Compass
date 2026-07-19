import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  Check, HelpCircle, ArrowRight, ShieldCheck, CreditCard, Sparkles, AlertCircle
} from "lucide-react";
import { User } from "../types";

interface PricingSectionProps {
  user: User | null;
  onUpgradeSuccess: (user: any) => void;
  onOpenAuth: () => void;
  token: string | null;
}

export default function PricingSection({ user, onUpgradeSuccess, onOpenAuth, token }: PricingSectionProps) {
  const [isYearly, setIsYearly] = useState(false);
  const [loading, setLoading] = useState<string | null>(null);
  const [selectedGateway, setSelectedGateway] = useState<"stripe" | "razorpay">("stripe");
  const [checkoutResult, setCheckoutResult] = useState<string | null>(null);

  const handleCheckout = async (tier: "PRO" | "CAREER+") => {
    if (!user) {
      onOpenAuth();
      return;
    }

    setLoading(tier);
    setCheckoutResult(null);

    try {
      const response = await fetch("/api/subscription/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          tier,
          billingCycle: isYearly ? "yearly" : "monthly",
          gateway: selectedGateway
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Payment processing failed.");

      onUpgradeSuccess(data.user);
      setCheckoutResult(`Upgrade Completed! Transaction: ${data.transactionId}. Invoice: ${data.invoiceAmount}.`);
    } catch (err: any) {
      console.error("Checkout failed:", err);
      setCheckoutResult(`Error: ${err.message || "Failed to process payment."}`);
    } finally {
      setLoading(null);
    }
  };

  const pricingTiers = [
    {
      name: "FREE",
      priceMonthly: 0,
      priceYearly: 0,
      badge: "Essential",
      description: "Fundamental career mapping diagnostics for entry-level aspirants.",
      features: [
        "Standard Skill Gap Evaluation",
        "3 LangGraph career roadmap queries",
        "3 Mock interview formulation runs",
        "Community learning recommendations",
        "Indian Local Job search tools"
      ],
      cta: "Current Tier",
      actionable: false
    },
    {
      name: "PRO",
      priceMonthly: 199,
      priceYearly: 1990,
      badge: "Popular Selection",
      description: "Advanced resume builders and customized placement pathways.",
      features: [
        "999+ LangGraph career roadmaps",
        "999+ Mock interview formulations",
        "Premium ATS Resume scanner access",
        "STAR Bullet-point optimization reviews",
        "MNC screening probability checks",
        "Curated certifications roadmap finder"
      ],
      cta: "Upgrade to Pro",
      actionable: true,
      popular: true
    },
    {
      name: "CAREER+",
      priceMonthly: 499,
      priceYearly: 4990,
      badge: "Ultimate Placement",
      description: "Unlimited premium ATS analysis with simulated executive coaches.",
      features: [
        "Everything in Pro Tier Included",
        "Unlimited custom job role alignments",
        "Premium ATS multi-format file uploads",
        "Unlimited simulated interview rounds",
        "Comprehensive payment receipt history",
        "24/7 dedicated candidate counselor support"
      ],
      cta: "Get Career+",
      actionable: true
    }
  ];

  return (
    <div className="space-y-12" id="pricing-module">
      
      {/* Toggle Header */}
      <div className="text-center space-y-4">
        <h3 className="text-2xl font-display font-bold text-brand-text">Flexible Premium Subscriptions</h3>
        <p className="text-xs text-brand-muted max-w-sm mx-auto">
          Choose a tailored CareerCompass tier. Upgrade securely via local payment gateways.
        </p>

        {/* Toggle Switch */}
        <div className="inline-flex items-center space-x-3 bg-brand-bg/30 dark:bg-brand-bg/20 p-1 border border-brand-border/80 rounded-xl backdrop-blur-md">
          <button
            onClick={() => setIsYearly(false)}
            className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase transition-all cursor-pointer ${
              !isYearly ? "bg-brand-primary text-white shadow-md shadow-brand-primary/20" : "text-brand-muted hover:text-brand-text"
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setIsYearly(true)}
            className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase transition-all flex items-center space-x-1 cursor-pointer ${
              isYearly ? "bg-brand-primary text-white shadow-md shadow-brand-primary/20" : "text-brand-muted hover:text-brand-text"
            }`}
          >
            <span>Yearly</span>
            <span className="bg-emerald-500/15 text-emerald-500 text-[8px] px-1.5 py-0.5 rounded font-bold">Save 20%</span>
          </button>
        </div>
      </div>

      {/* Gateway choice */}
      {user && (
        <div className="glass-card rounded-[20px] p-4.5 max-w-md mx-auto space-y-3.5 text-center shadow-lg">
          <span className="text-[9px] uppercase font-bold text-brand-accent font-mono tracking-wider">Select Secure Billing Gateway</span>
          <div className="flex items-center justify-center space-x-3.5">
            <button
              onClick={() => setSelectedGateway("stripe")}
              className={`px-4 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                selectedGateway === "stripe" 
                  ? "border-brand-primary/80 bg-brand-primary/10 text-brand-primary" 
                  : "border-brand-border/60 text-brand-muted hover:text-brand-text bg-brand-bg/20"
              }`}
            >
              💳 Credit/Debit Card (Stripe)
            </button>
            <button
              onClick={() => setSelectedGateway("razorpay")}
              className={`px-4 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                selectedGateway === "razorpay" 
                  ? "border-brand-accent/80 bg-brand-accent/10 text-brand-accent" 
                  : "border-brand-border/60 text-brand-muted hover:text-brand-text bg-brand-bg/20"
              }`}
            >
              🇮🇳 UPI / Netbanking (Razorpay)
            </button>
          </div>
        </div>
      )}

      {/* Checkout Results Toast message */}
      {checkoutResult && (
        <div className="max-w-md mx-auto p-3.5 rounded-xl border border-brand-primary/20 bg-brand-primary/5 text-xs text-brand-text flex items-start space-x-2.5">
          <ShieldCheck className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
          <span>{checkoutResult}</span>
        </div>
      )}

      {/* Pricing Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {pricingTiers.map((tier, idx) => {
          const isActive = user && user.plan === tier.name;
          const price = isYearly ? tier.priceYearly : tier.priceMonthly;
          
          return (
            <div 
              key={idx}
              className={`glass-card rounded-[24px] p-6 shadow-xl flex flex-col justify-between space-y-6 relative overflow-hidden transition-all duration-300 ${
                tier.popular ? "border-brand-primary/50 ring-1 ring-brand-primary/20 scale-102" : ""
              }`}
            >
              {tier.popular && (
                <div className="absolute top-4 right-4 bg-brand-primary/15 text-brand-accent border border-brand-primary/20 px-2.5 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-widest font-mono">
                  {tier.badge}
                </div>
              )}

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase tracking-widest font-mono font-bold text-brand-muted">{tier.name}</span>
                  <div className="flex items-baseline space-x-1">
                    <span className="text-3xl font-display font-black text-brand-text">₹{price}</span>
                    <span className="text-xs text-brand-muted font-semibold">/{isYearly ? "yr" : "mo"}</span>
                  </div>
                  <p className="text-xs text-brand-muted leading-relaxed font-medium">{tier.description}</p>
                </div>

                <div className="border-t border-brand-border/60 pt-4 space-y-3">
                  {tier.features.map((feat, fIdx) => (
                    <div key={fIdx} className="flex items-start space-x-2 text-xs text-brand-text">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span className="font-medium text-brand-muted leading-snug">{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                {isActive ? (
                  <button
                    disabled
                    className="w-full py-3 rounded-xl border border-brand-border text-brand-muted text-xs font-bold uppercase font-mono tracking-wider cursor-not-allowed bg-brand-bg/60"
                  >
                    Your Current Tier
                  </button>
                ) : tier.actionable ? (
                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => handleCheckout(tier.name as "PRO" | "CAREER+")}
                    disabled={loading !== null}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-brand-primary to-brand-accent text-white text-xs font-bold uppercase tracking-wider shadow-md hover:opacity-95 transition-all flex items-center justify-center space-x-2 cursor-pointer"
                  >
                    <span>{loading === tier.name ? "Validating Secure Payment..." : tier.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </motion.button>
                ) : (
                  <button
                    disabled
                    className="w-full py-3 rounded-xl border border-brand-border text-brand-text text-xs font-bold uppercase tracking-wider bg-brand-bg/60 cursor-not-allowed"
                  >
                    Free Trial Active
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Feature Comparison Table */}
      <div className="glass-card rounded-[24px] p-6 shadow-lg space-y-4">
        <h4 className="text-sm font-bold text-brand-text font-display uppercase tracking-wider border-b border-brand-border/60 pb-3">
          Detailed Feature Comparison matrix
        </h4>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-brand-border/60 text-brand-muted">
                <th className="py-2.5 font-bold uppercase tracking-wider font-mono">Platform Capabilities</th>
                <th className="py-2.5 font-bold uppercase tracking-wider font-mono text-center">Free Plan</th>
                <th className="py-2.5 font-bold uppercase tracking-wider font-mono text-center text-brand-primary">Pro Plan</th>
                <th className="py-2.5 font-bold uppercase tracking-wider font-mono text-center text-brand-accent">Career+</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-brand-border/40 text-brand-text font-medium">
                <td className="py-3 font-semibold">LangGraph Roadmap Queries</td>
                <td className="py-3 text-center">3 Limit</td>
                <td className="py-3 text-center text-emerald-500 font-bold">999 (Virtually Unlim)</td>
                <td className="py-3 text-center text-emerald-500 font-bold">Infinite</td>
              </tr>
              <tr className="border-b border-brand-border/40 text-brand-text font-medium">
                <td className="py-3 font-semibold">Custom Interview Rounds formulations</td>
                <td className="py-3 text-center">3 Limit</td>
                <td className="py-3 text-center text-emerald-500 font-bold">999 (Virtually Unlim)</td>
                <td className="py-3 text-center text-emerald-500 font-bold">Infinite</td>
              </tr>
              <tr className="border-b border-brand-border/40 text-brand-text font-medium">
                <td className="py-3 font-semibold">Premium ATS Scan with PDF uploads</td>
                <td className="py-3 text-center">❌ Locked</td>
                <td className="py-3 text-center text-emerald-500 font-bold">✓ Included</td>
                <td className="py-3 text-center text-emerald-500 font-bold">✓ Included</td>
              </tr>
              <tr className="border-b border-brand-border/40 text-brand-text font-medium">
                <td className="py-3 font-semibold">STAR Bullet points comparative rewrite</td>
                <td className="py-3 text-center">❌ Locked</td>
                <td className="py-3 text-center text-emerald-500 font-bold">✓ Included</td>
                <td className="py-3 text-center text-emerald-500 font-bold">✓ Included</td>
              </tr>
              <tr className="border-b border-brand-border/40 text-brand-text font-medium">
                <td className="py-3 font-semibold">MNC compatibility score matching</td>
                <td className="py-3 text-center">❌ Locked</td>
                <td className="py-3 text-center text-emerald-500 font-bold">✓ Included</td>
                <td className="py-3 text-center text-emerald-500 font-bold">✓ Included</td>
              </tr>
              <tr className="text-brand-text font-medium">
                <td className="py-3 font-semibold">24/7 Placement counseling support</td>
                <td className="py-3 text-center">❌ Locked</td>
                <td className="py-3 text-center">❌ Locked</td>
                <td className="py-3 text-center text-emerald-500 font-bold">✓ Included</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* FAQ block */}
      <div className="glass-card rounded-[24px] p-6 shadow-lg space-y-4">
        <h4 className="text-sm font-bold text-brand-text font-display uppercase tracking-wider border-b border-brand-border/60 pb-3">
          Frequently Asked Questions
        </h4>
        <div className="space-y-4 text-xs leading-relaxed">
          <div className="space-y-1.5">
            <span className="font-bold text-brand-text">Q: How do the resume scan credits get reset?</span>
            <p className="text-brand-muted font-semibold">A: Free credits are reset automatically on the 1st of every month. Pro and Career+ members enjoy infinite active scans throughout their billing tenure.</p>
          </div>
          <div className="space-y-1.5">
            <span className="font-bold text-brand-text">Q: Is the Stripe / Razorpay gateway checkout fully secure?</span>
            <p className="text-brand-muted font-semibold">A: Yes! Our checkout utilizes certified client-server sandboxes to issue secure transaction identifiers and generate formal billing invoices instantly.</p>
          </div>
        </div>
      </div>

    </div>
  );
}
