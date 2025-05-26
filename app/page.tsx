import Link from "next/link";
import { ArrowRight, Check, Mail, FileText, Bot, BarChart3, Users, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Navbar from '@/components/Navbar';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      <Navbar />

      {/* Hero Section */}
      <section className="relative px-4 pt-16 pb-20 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl">
              Streamline Your Business with
              <span className="text-primary"> AutoFlow</span>
            </h1>
            <p className="mt-6 text-lg leading-8 text-gray-700 max-w-3xl mx-auto">
              Complete business automation platform with AI-powered invoice management, 
              email automation, and workflow optimization. Transform your business operations today.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Link href="/register">
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-white">
                  Get Started
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/pricing">
                <Button variant="outline" size="lg" className="border-primary/20 text-primary hover:bg-primary/5">
                  View Pricing
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 sm:text-4xl">
              Powerful Business Solutions
            </h2>
            <p className="mt-4 text-lg text-gray-600">
              Everything you need to automate and optimize your business processes
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="bg-white border border-gray-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <CardContent className="p-8">
                <div className="h-12 w-12 bg-primary/10 rounded-lg flex items-center justify-center mb-6">
                  <FileText className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Invoice Automation</h3>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  Automated invoice generation, tracking, and management with smart templates and AI assistance.
                </p>
                <ul className="space-y-3">
                  <li className="flex items-center text-sm text-gray-700">
                    <Check className="h-4 w-4 text-primary mr-3 flex-shrink-0" />
                    Automated invoice creation
                  </li>
                  <li className="flex items-center text-sm text-gray-700">
                    <Check className="h-4 w-4 text-primary mr-3 flex-shrink-0" />
                    Payment tracking
                  </li>
                  <li className="flex items-center text-sm text-gray-700">
                    <Check className="h-4 w-4 text-primary mr-3 flex-shrink-0" />
                    Custom templates
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="bg-white border border-gray-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <CardContent className="p-8">
                <div className="h-12 w-12 bg-primary/10 rounded-lg flex items-center justify-center mb-6">
                  <Mail className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Email Automation</h3>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  Smart email campaigns, automated follow-ups, and personalized communication workflows.
                </p>
                <ul className="space-y-3">
                  <li className="flex items-center text-sm text-gray-700">
                    <Check className="h-4 w-4 text-primary mr-3 flex-shrink-0" />
                    Automated campaigns
                  </li>
                  <li className="flex items-center text-sm text-gray-700">
                    <Check className="h-4 w-4 text-primary mr-3 flex-shrink-0" />
                    Smart scheduling
                  </li>
                  <li className="flex items-center text-sm text-gray-700">
                    <Check className="h-4 w-4 text-primary mr-3 flex-shrink-0" />
                    Personalization
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="bg-white border border-gray-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <CardContent className="p-8">
                <div className="h-12 w-12 bg-primary/10 rounded-lg flex items-center justify-center mb-6">
                  <Bot className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">AI Assistant</h3>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  Intelligent AI-powered assistance for content generation, data analysis, and workflow optimization.
                </p>
                <ul className="space-y-3">
                  <li className="flex items-center text-sm text-gray-700">
                    <Check className="h-4 w-4 text-primary mr-3 flex-shrink-0" />
                    Content generation
                  </li>
                  <li className="flex items-center text-sm text-gray-700">
                    <Check className="h-4 w-4 text-primary mr-3 flex-shrink-0" />
                    Data insights
                  </li>
                  <li className="flex items-center text-sm text-gray-700">
                    <Check className="h-4 w-4 text-primary mr-3 flex-shrink-0" />
                    Process optimization
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="bg-white border border-gray-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <CardContent className="p-8">
                <div className="h-12 w-12 bg-primary/10 rounded-lg flex items-center justify-center mb-6">
                  <BarChart3 className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Analytics & Reporting</h3>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  Comprehensive analytics dashboard with real-time insights and custom reporting capabilities.
                </p>
                <ul className="space-y-3">
                  <li className="flex items-center text-sm text-gray-700">
                    <Check className="h-4 w-4 text-primary mr-3 flex-shrink-0" />
                    Real-time dashboard
                  </li>
                  <li className="flex items-center text-sm text-gray-700">
                    <Check className="h-4 w-4 text-primary mr-3 flex-shrink-0" />
                    Custom reports
                  </li>
                  <li className="flex items-center text-sm text-gray-700">
                    <Check className="h-4 w-4 text-primary mr-3 flex-shrink-0" />
                    Performance metrics
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="bg-white border border-gray-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <CardContent className="p-8">
                <div className="h-12 w-12 bg-primary/10 rounded-lg flex items-center justify-center mb-6">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Client Management</h3>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  Centralized client database with contact management, interaction history, and communication tools.
                </p>
                <ul className="space-y-3">
                  <li className="flex items-center text-sm text-gray-700">
                    <Check className="h-4 w-4 text-primary mr-3 flex-shrink-0" />
                    Contact database
                  </li>
                  <li className="flex items-center text-sm text-gray-700">
                    <Check className="h-4 w-4 text-primary mr-3 flex-shrink-0" />
                    Interaction history
                  </li>
                  <li className="flex items-center text-sm text-gray-700">
                    <Check className="h-4 w-4 text-primary mr-3 flex-shrink-0" />
                    Communication tools
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="bg-white border border-gray-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <CardContent className="p-8">
                <div className="h-12 w-12 bg-primary/10 rounded-lg flex items-center justify-center mb-6">
                  <Clock className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Scheduling & Booking</h3>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  Automated appointment scheduling, booking management, and calendar integration for seamless planning.
                </p>
                <ul className="space-y-3">
                  <li className="flex items-center text-sm text-gray-700">
                    <Check className="h-4 w-4 text-primary mr-3 flex-shrink-0" />
                    Automated scheduling
                  </li>
                  <li className="flex items-center text-sm text-gray-700">
                    <Check className="h-4 w-4 text-primary mr-3 flex-shrink-0" />
                    Calendar integration
                  </li>
                  <li className="flex items-center text-sm text-gray-700">
                    <Check className="h-4 w-4 text-primary mr-3 flex-shrink-0" />
                    Booking management
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Website Creation Service Section */}
      <section className="py-16 bg-white border-t border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="mx-auto mb-8 flex items-center justify-center w-16 h-16 rounded-full bg-primary/10">
            <FileText className="h-8 w-8 text-primary" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Website Creation for Your Business</h2>
          <p className="text-lg text-gray-700 mb-6 max-w-2xl mx-auto">
            Need a new website? We build professional, modern websites for businesses of all sizes. Simply provide your design and feature requirements—our team will handle the rest, from development to launch.
          </p>
          <Button asChild size="lg" className="bg-primary hover:bg-primary/90">
            <Link href="/website-quote">Get a Website Quote</Link>
          </Button>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            Ready to Transform Your Business?
          </h2>
          <p className="mt-4 text-lg text-primary-foreground/90 max-w-2xl mx-auto">
            Join thousands of businesses already using our automation platform to streamline operations and boost productivity.
          </p>
          <div className="mt-8">
            <Link href="/dashboard">
              <Button size="lg" className="bg-white text-primary hover:bg-primary-foreground hover:text-primary">
                Access Your Dashboard
                <ArrowRight className="ml-2 h-5 w-5" />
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
              <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center">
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
