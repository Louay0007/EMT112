"use client"

import { Twitter, Github, Linkedin } from "lucide-react"

export function FooterSection() {
  return (
    <footer className="w-full max-w-[1320px] mx-auto px-5">
      {/* White Horizontal Line */}
      <div className="w-full h-px bg-gradient-to-r from-transparent via-white/50 to-transparent mb-8 md:mb-[70px]" />

      <div className="flex flex-col md:flex-row justify-between items-start gap-8 md:gap-0 py-10 md:py-8">
      {/* Left Section: Logo, Description, Social Links */}
      <div className="flex flex-col justify-start items-start gap-8 p-4 md:p-8">
        <div className="flex gap-3 items-stretch justify-center">
          <img src="/ieeelogo.png" alt="IEEE Logo" className="h-20 w-auto" />
        </div>
        <p className="text-white text-sm font-medium leading-[18px] text-left">
          Event Toolbox is your all-in-one IEEE event management platform—empowering organizers, engaging attendees, and connecting the global IEEE community.
        </p>
        <div className="flex justify-start items-start gap-3">
          <a href="#" aria-label="Twitter" className="w-4 h-4 flex items-center justify-center">
            <Twitter className="w-full h-full text-white" />
          </a>
          <a href="#" aria-label="GitHub" className="w-4 h-4 flex items-center justify-center">
            <Github className="w-full h-full text-white" />
          </a>
          <a href="#" aria-label="LinkedIn" className="w-4 h-4 flex items-center justify-center">
            <Linkedin className="w-full h-full text-white" />
          </a>
        </div>
      </div>
      {/* Right Section: Product, Company, Resources */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-8 md:gap-12 p-4 md:p-8 w-full md:w-auto">
        <div className="flex flex-col justify-start items-start gap-3">
          <h3 className="text-white text-sm font-medium leading-5">Quick Links</h3>
          <div className="flex flex-col justify-end items-start gap-2">
            <a href="/" className="text-white text-sm font-normal leading-5 hover:underline">Home</a>
            <a href="/features" className="text-white text-sm font-normal leading-5 hover:underline">Features Overview</a>
            <a href="/faq" className="text-white text-sm font-normal leading-5 hover:underline">FAQ</a>
            <a href="/team" className="text-white text-sm font-normal leading-5 hover:underline">Our Team</a>
            <a href="/contact" className="text-white text-sm font-normal leading-5 hover:underline">Contact</a>
          </div>
        </div>
        <div className="flex flex-col justify-start items-start gap-3">
          <h3 className="text-white text-sm font-medium leading-5">Account</h3>
          <div className="flex flex-col justify-center items-start gap-2">
            <a href="/auth/login" className="text-white text-sm font-normal leading-5 hover:underline">Login</a>
            <a href="/auth/register" className="text-white text-sm font-normal leading-5 hover:underline">Register</a>
          </div>
        </div>
        <div className="flex flex-col justify-start items-start gap-3">
          <h3 className="text-white text-sm font-medium leading-5">References</h3>
          <div className="flex flex-col justify-center items-start gap-2">
            <a href="/docs" className="text-white text-sm font-normal leading-5 hover:underline">Documentation</a>
            <a href="/api" className="text-white text-sm font-normal leading-5 hover:underline">API Reference</a>
            <a href="/support" className="text-white text-sm font-normal leading-5 hover:underline">Support</a>
            <a href="/community" className="text-white text-sm font-normal leading-5 hover:underline">Community</a>
          </div>
        </div>
        </div>
      </div>
    </footer>
  )
}
