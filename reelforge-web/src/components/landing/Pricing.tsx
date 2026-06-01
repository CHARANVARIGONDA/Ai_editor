"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Pricing() {
  const plans = [
    {
      name: "Free",
      price: "$0",
      desc: "Perfect for trying out ReelForge",
      features: ["3 watermark-free exports/month", "Auto-captions", "Basic transitions", "720p export"],
      cta: "Start Free",
      popular: false,
    },
    {
      name: "Pro",
      price: "$19",
      period: "/mo",
      desc: "For serious content creators",
      features: ["Unlimited exports", "Advanced AI edits", "Premium music library", "1080p/4K export", "Priority rendering"],
      cta: "Get Pro",
      popular: true,
    },
    {
      name: "Team",
      price: "$49",
      period: "/mo",
      desc: "For agencies and large teams",
      features: ["Everything in Pro", "5 team members", "Brand kit integration", "Custom fonts", "Dedicated support"],
      cta: "Contact Sales",
      popular: false,
    },
  ];

  return (
    <section className="py-24 bg-gray-50" id="pricing">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-gray-900 mb-4">Simple, transparent pricing</h2>
          <p className="text-xl text-gray-600">Choose the plan that fits your creative journey.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 items-center">
          {plans.map((plan, idx) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.5 }}
              className={`bg-white rounded-3xl p-8 ${
                plan.popular 
                  ? "ring-4 ring-purple-600 shadow-2xl scale-105 relative z-10" 
                  : "border border-gray-200 shadow-sm"
              }`}
            >
              {plan.popular && (
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-purple-600 text-white px-4 py-1 rounded-full text-sm font-bold uppercase tracking-wide">
                  Most Popular
                </div>
              )}
              <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
              <p className="text-gray-500 mb-6">{plan.desc}</p>
              <div className="mb-8">
                <span className="text-5xl font-extrabold text-gray-900">{plan.price}</span>
                {plan.period && <span className="text-gray-500 font-medium">{plan.period}</span>}
              </div>
              <ul className="space-y-4 mb-8">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-3">
                    <Check className="w-5 h-5 text-purple-600 flex-shrink-0" />
                    <span className="text-gray-700">{f}</span>
                  </li>
                ))}
              </ul>
              <Button 
                className={`w-full py-6 text-lg font-semibold rounded-xl ${
                  plan.popular 
                    ? "bg-purple-600 hover:bg-purple-700 text-white" 
                    : "bg-gray-100 hover:bg-gray-200 text-gray-900"
                }`}
              >
                {plan.cta}
              </Button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
