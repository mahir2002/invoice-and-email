"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function WebsiteQuotePage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    requirements: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsSubmitted(true);
    setIsSubmitting(false);
    setTimeout(() => {
      setIsSubmitted(false);
      setFormData({ name: "", email: "", company: "", requirements: "" });
    }, 3000);
  };

  const features = [
    "Custom design based on your vision",
    "Mobile responsive and fast",
    "SEO optimized",
    "Easy content management",
    "Integration with your favorite tools",
    "Ongoing support and updates"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">AF</span>
            </div>
            <span className="text-xl font-bold text-gray-900">AutoFlow</span>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 text-center">
        <div className="max-w-3xl mx-auto px-4">
          <h1 className="text-4xl lg:text-6xl font-bold text-gray-900 mb-6">
            Professional Website Creation for Your Business
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            We build beautiful, high-performing websites tailored to your brand. Just provide your design ideas and feature requirements—our team will handle the rest.
          </p>
          <Button size="lg" className="text-lg px-8 py-4" onClick={() => document.getElementById('website-inquiry-form')?.scrollIntoView({ behavior: 'smooth' })}>
            Enquire Now
          </Button>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-5xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-8">
          {features.map((feature, idx) => (
            <Card key={idx} className="shadow-md border-0">
              <CardHeader>
                <CardTitle className="text-lg">{feature}</CardTitle>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      {/* Inquiry Form */}
      <section id="website-inquiry-form" className="py-20 bg-gray-50">
        <div className="max-w-2xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Get Your Website Quote</h2>
            <p className="text-lg text-gray-600">Tell us about your project and we'll get back to you within 24 hours with a personalized proposal.</p>
          </div>
          <Card className="border-0 shadow-xl">
            <CardContent className="p-8">
              {isSubmitted ? (
                <div className="text-center py-12">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Thank You!</h3>
                  <p className="text-gray-600">We'll review your inquiry and get back to you within 24 hours.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
                      <Input id="name" required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="John Smith" />
                    </div>
                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">Email Address *</label>
                      <Input id="email" type="email" required value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} placeholder="john@company.com" />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="company" className="block text-sm font-medium text-gray-700 mb-2">Company Name</label>
                    <Input id="company" value={formData.company} onChange={e => setFormData({ ...formData, company: e.target.value })} placeholder="Your Company Ltd" />
                  </div>
                  <div>
                    <label htmlFor="requirements" className="block text-sm font-medium text-gray-700 mb-2">Website Requirements *</label>
                    <Textarea id="requirements" required rows={4} value={formData.requirements} onChange={e => setFormData({ ...formData, requirements: e.target.value })} placeholder="Describe your ideal website, features, and any design inspiration..." />
                  </div>
                  <Button type="submit" size="lg" className="w-full text-lg py-4" disabled={isSubmitting}>
                    {isSubmitting ? "Sending Inquiry..." : "Send Inquiry"}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">AF</span>
              </div>
              <span className="text-xl font-bold">AutoFlow</span>
            </div>
            <p className="text-gray-400 mb-4">Transforming businesses with intelligent automation and web solutions.</p>
            <div className="flex justify-center space-x-6 text-sm text-gray-400">
              <a href="/" className="hover:text-white transition-colors">Home</a>
              <a href="/pricing" className="hover:text-white transition-colors">Pricing</a>
              <a href="mailto:support@autoflow.com" className="hover:text-white transition-colors">Contact</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
} 