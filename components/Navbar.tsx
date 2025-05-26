"use client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import { useState } from "react";

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <nav className="border-b bg-white/95 backdrop-blur-sm sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center">
            <Link href="/" className="flex items-center">
              <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">AF</span>
              </div>
              <span className="ml-3 text-xl font-semibold text-gray-900">AutoFlow</span>
            </Link>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-6">
            <Link href="/" className="text-gray-700 hover:text-primary font-medium">Home</Link>
            <Link href="/pricing" className="text-gray-700 hover:text-primary font-medium">Pricing</Link>
            <Link href="/custom-chatbot" className="text-gray-700 hover:text-primary font-medium">Custom Chatbot</Link>
            <Link href="/website-quote" className="text-gray-700 hover:text-primary font-medium">Website Quote</Link>
            <Link href="/login">
              <Button variant="outline" size="sm">Sign In</Button>
            </Link>
            <Link href="/register">
              <Button size="sm" className="bg-primary hover:bg-primary/90 text-white">Get Started</Button>
            </Link>
          </div>

          {/* Mobile Nav Toggle */}
          <div className="md:hidden flex items-center">
            <button onClick={() => setOpen(!open)} className="p-2 rounded-md text-gray-700 hover:bg-gray-100 focus:outline-none">
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>
        {/* Mobile Nav Menu */}
        {open && (
          <div className="md:hidden pb-4">
            <div className="flex flex-col space-y-2">
              <Link href="/" className="text-gray-700 hover:text-primary font-medium" onClick={() => setOpen(false)}>Home</Link>
              <Link href="/pricing" className="text-gray-700 hover:text-primary font-medium" onClick={() => setOpen(false)}>Pricing</Link>
              <Link href="/custom-chatbot" className="text-gray-700 hover:text-primary font-medium" onClick={() => setOpen(false)}>Custom Chatbot</Link>
              <Link href="/website-quote" className="text-gray-700 hover:text-primary font-medium" onClick={() => setOpen(false)}>Website Quote</Link>
              <Link href="/login" onClick={() => setOpen(false)}>
                <Button variant="outline" size="sm" className="w-full">Sign In</Button>
              </Link>
              <Link href="/register" onClick={() => setOpen(false)}>
                <Button size="sm" className="bg-primary hover:bg-primary/90 text-white w-full">Get Started</Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
} 