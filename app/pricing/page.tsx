import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, Crown, Star, Zap, Bot, ArrowRight } from "lucide-react";
import Navbar from '@/components/Navbar';

export default function PricingPage() {
  const plans = [
    {
      name: "Free",
      price: "$0",
      period: "forever",
      description: "Perfect for getting started",
      icon: <Zap className="h-6 w-6 text-gray-600" />,
      color: "border-gray-200 bg-white",
      buttonClass: "bg-gray-900 hover:bg-gray-800",
      features: [
        "5 invoices per month",
        "10 clients",
        "Basic templates",
        "Email support",
        "Basic dashboard",
      ],
      limitations: [
        "No email automation",
        "No AI assistant",
        "No analytics",
        "No API access",
      ]
    },
    {
      name: "Basic",
      price: "$29",
      period: "per month",
      description: "Great for small businesses",
      icon: <Star className="h-6 w-6 text-primary" />,
      color: "border-primary/20 bg-primary/5",
      buttonClass: "bg-primary hover:bg-primary/90",
      features: [
        "50 invoices per month",
        "100 clients",
        "Email automation",
        "Custom templates",
        "Analytics dashboard",
        "Priority email support",
      ],
      limitations: [
        "No AI assistant",
        "No API access",
      ]
    },
    {
      name: "Pro",
      price: "$99",
      period: "per month",
      description: "Perfect for growing businesses",
      icon: <Crown className="h-6 w-6 text-primary" />,
      color: "border-primary bg-primary/10 ring-2 ring-primary/20",
      buttonClass: "bg-primary hover:bg-primary/90",
      popular: true,
      features: [
        "500 invoices per month",
        "1,000 clients",
        "Advanced email automation",
        "AI Assistant",
        "Advanced analytics",
        "API access",
        "Priority support",
        "Custom integrations",
      ],
      limitations: []
    },
    {
      name: "Enterprise",
      price: "$299",
      period: "per month",
      description: "For large organizations",
      icon: <Crown className="h-6 w-6 text-primary" />,
      color: "border-primary/30 bg-gradient-to-b from-primary/5 to-primary/10",
      buttonClass: "bg-primary hover:bg-primary/90",
      features: [
        "Unlimited invoices",
        "Unlimited clients",
        "Advanced AI features",
        "Custom workflows",
        "Advanced integrations",
        "Dedicated support",
        "Custom onboarding",
        "SLA guarantee",
      ],
      limitations: []
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      <Navbar />

      {/* Hero Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
            Choose Your Perfect Plan
          </h1>
          <p className="mt-6 text-lg leading-8 text-gray-600 max-w-3xl mx-auto">
            Scale your business automation with plans designed for every stage of growth. 
            Start free and upgrade as you grow.
          </p>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {plans.map((plan, index) => (
              <Card key={plan.name} className={`relative ${plan.color} shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1`}>
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-purple-600 text-white px-4 py-1 rounded-full text-sm font-medium">
                      Most Popular
                    </span>
                  </div>
                )}
                
                <CardHeader className="text-center pb-4">
                  <div className="flex justify-center mb-4">
                    <div className={`h-12 w-12 rounded-lg flex items-center justify-center ${
                      plan.name === 'Free' ? 'bg-gray-100' :
                      plan.name === 'Basic' ? 'bg-blue-100' :
                      plan.name === 'Pro' ? 'bg-purple-100' :
                      'bg-yellow-100'
                    }`}>
                      {plan.icon}
                    </div>
                  </div>
                  <CardTitle className="text-xl font-bold">{plan.name}</CardTitle>
                  <div className="mt-4">
                    <span className="text-4xl font-bold text-gray-900">{plan.price}</span>
                    <span className="text-gray-600 ml-1">/{plan.period}</span>
                  </div>
                  <p className="text-gray-600 text-sm mt-2">{plan.description}</p>
                </CardHeader>

                <CardContent className="space-y-4">
                  <Link href="/register">
                    <Button className={`w-full ${plan.buttonClass} text-white`}>
                      {plan.name === 'Free' ? 'Start Free' : 'Get Started'}
                    </Button>
                  </Link>

                  <div className="space-y-3">
                    <p className="text-sm font-medium text-gray-900">What's included:</p>
                    <ul className="space-y-2">
                      {plan.features.map((feature, featureIndex) => (
                        <li key={featureIndex} className="flex items-start space-x-2">
                          <Check className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                          <span className="text-sm text-gray-700">{feature}</span>
                        </li>
                      ))}
                    </ul>

                    {plan.limitations.length > 0 && (
                      <div className="pt-3 border-t border-gray-100">
                        <p className="text-sm font-medium text-gray-600 mb-2">Not included:</p>
                        <ul className="space-y-1">
                          {plan.limitations.map((limitation, limitIndex) => (
                            <li key={limitIndex} className="flex items-start space-x-2">
                              <span className="text-gray-400 text-sm">•</span>
                              <span className="text-sm text-gray-500">{limitation}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Additional Services */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Additional Services
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Take your business to the next level with our specialized services
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Bot className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">Custom AI Chatbots</h3>
                  <p className="text-primary font-medium">For Your Website</p>
                </div>
              </div>

              <p className="text-lg text-gray-600 mb-6">
                Transform your website visitors into customers with a personalized AI assistant trained specifically for your business. Perfect for businesses that already have a website and want to add intelligent customer support.
              </p>

              <div className="space-y-4 mb-8">
                <div className="flex items-start space-x-3">
                  <Check className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Custom training on your business data and products</span>
                </div>
                <div className="flex items-start space-x-3">
                  <Check className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">24/7 customer support automation</span>
                </div>
                <div className="flex items-start space-x-3">
                  <Check className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Lead generation and qualification</span>
                </div>
                <div className="flex items-start space-x-3">
                  <Check className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Easy integration with any website</span>
                </div>
                <div className="flex items-start space-x-3">
                  <Check className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Analytics and conversation insights</span>
                </div>
                <div className="flex items-start space-x-3">
                  <Check className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Professional website creation—just provide your design and features, and we'll build it for you.</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button asChild size="lg" className="bg-primary hover:bg-primary/90">
                  <Link href="/website-quote">Get Website Quote</Link>
                </Button>
                <Button variant="outline" size="lg" className="border-primary/20 text-primary hover:bg-primary/5">
                  View Demo
                </Button>
              </div>
            </div>

            <div className="relative">
              <div className="bg-gray-50 rounded-2xl p-8 shadow-xl">
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                      <Bot className="h-4 w-4 text-white" />
                    </div>
                    <div className="bg-white rounded-2xl px-4 py-3 shadow-sm max-w-xs">
                      <p className="text-sm text-gray-800">Hi! I'm your AI assistant. How can I help you today?</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3 justify-end">
                    <div className="bg-primary text-white rounded-2xl px-4 py-3 shadow-sm max-w-xs">
                      <p className="text-sm">What are your pricing plans?</p>
                    </div>
                    <div className="w-8 h-8 bg-gray-300 rounded-full"></div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                      <Bot className="h-4 w-4 text-white" />
                    </div>
                    <div className="bg-white rounded-2xl px-4 py-3 shadow-sm max-w-xs">
                      <p className="text-sm text-gray-800">We offer three plans: Starter ($29/mo), Professional ($99/mo), and Enterprise ($299/mo). Would you like me to show you a detailed comparison?</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 justify-end">
                    <div className="bg-primary text-white rounded-2xl px-4 py-3 shadow-sm max-w-xs">
                      <p className="text-sm">Yes, please!</p>
                    </div>
                    <div className="w-8 h-8 bg-gray-300 rounded-full"></div>
                  </div>
                </div>
              </div>
              
              <div className="absolute -top-4 -right-4 bg-primary text-white px-4 py-2 rounded-full text-sm font-medium">
                Live Demo
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Frequently Asked Questions
          </h2>
          
          <div className="space-y-8">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Can I change my plan anytime?
              </h3>
              <p className="text-gray-600">
                Yes! You can upgrade or downgrade your plan at any time. Changes take effect immediately.
              </p>
            </div>
            
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                What happens if I exceed my limits?
              </h3>
              <p className="text-gray-600">
                We'll notify you when you're approaching your limits. You can upgrade your plan to continue using all features.
              </p>
            </div>
            
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Is there a free trial?
              </h3>
              <p className="text-gray-600">
                Our Free plan gives you full access to core features. You can upgrade anytime to unlock advanced features.
              </p>
            </div>
            
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Do you offer refunds?
              </h3>
              <p className="text-gray-600">
                Yes, we offer a 30-day money-back guarantee on all paid plans.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            Ready to Start Automating?
          </h2>
          <p className="mt-4 text-lg text-primary-foreground/90 max-w-2xl mx-auto">
            Join thousands of businesses already using AutoFlow to streamline their operations.
          </p>
          <div className="mt-8">
            <Link href="/register">
              <Button size="lg" className="bg-white text-primary hover:bg-primary-foreground hover:text-primary">
                Start Your Free Account
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex items-center justify-center mb-4">
              <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">AF</span>
              </div>
              <span className="ml-3 text-xl font-semibold text-white">AutoFlow</span>
            </div>
            <p className="text-gray-400">
              Streamlining business operations with intelligent automation.
            </p>
            <p className="text-gray-500 text-sm mt-4">
              © 2024 AutoFlow. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
} 