
import React, { useState, useCallback, useRef, useEffect } from 'react';

declare const axios: any;
declare const Html5Qrcode: any;
import {
  Shield,
  Lightning,
  PiggyBank,
  CreditCardIcon,
  Headset,
  Globe,
  Lock,
  Eye,
  Badge,
  Contactless,
  EmailIcon,
  PhoneIcon,
  LocationIcon
} from './components/Icons';

// --- Shared Components ---

const Button = ({
  children,
  variant = 'primary',
  className = '',
  onClick,
  icon: Icon
}: {
  children?: React.ReactNode;
  variant?: 'primary' | 'outline' | 'ghost' | 'beige' | 'dark-outline';
  className?: string;
  onClick?: () => void;
  icon?: React.FC<{ className?: string }>;
}) => {
  const baseStyles = "px-6 py-3 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2";
  const variants = {
    primary: "bg-[#c5a059] hover:bg-[#b38e4a] text-[#0a192f] shadow-lg",
    outline: "border border-[#c5a059]/30 text-white hover:bg-[#c5a059]/10",
    ghost: "text-[#64748b] hover:text-[#c5a059]",
    beige: "bg-[#e3d0ae] hover:bg-[#d4c19d] text-[#786a4e] font-bold",
    'dark-outline': "border border-white/20 text-white hover:bg-white/10"
  };

  return (
    <button type="button" onClick={onClick} className={`${baseStyles} ${variants[variant]} ${className}`}>
      {children}
      {Icon && <Icon className="w-4 h-4" />}
    </button>
  );
};

const SectionTitle = ({
  title,
  highlight,
  subtitle,
  align = 'center',
  light = false
}: {
  title: string;
  highlight?: string;
  subtitle?: string;
  align?: 'left' | 'center';
  light?: boolean;
}) => (
  <div className={`mb-12 ${align === 'center' ? 'text-center' : 'text-left'}`}>
    <h2 className={`text-3xl md:text-5xl font-bold mb-4 ${light ? 'text-white' : 'text-[#0a192f]'}`}>
      {title} <span className="text-[#c5a059]">{highlight}</span>
    </h2>
    {subtitle && <p className="text-[#64748b] max-w-2xl mx-auto text-lg leading-relaxed">{subtitle}</p>}
  </div>
);

// --- Sub-Components ---

const CreditCardGold = () => (
  <div className="relative w-[340px] h-[210px] sm:w-[380px] sm:h-[240px] bg-gradient-to-br from-[#c5a059] via-[#d4af37] to-[#b38e4a] rounded-2xl p-8 card-shadow animate-float z-20 overflow-hidden">
    <div className="absolute inset-0 opacity-10 pointer-events-none">
      <Globe className="w-full h-full scale-150 translate-x-1/4" />
    </div>
    <div className="relative z-10 h-full flex flex-col justify-between">
      <div className="flex justify-between items-start">
        <div className="flex flex-col">
          <Shield className="w-8 h-8 text-[#0a192f]/40 mb-2" />
          <span className="text-[10px] uppercase tracking-widest text-[#0a192f]/60 font-bold">Apex Platinum</span>
        </div>
        <Contactless className="w-6 h-6 text-[#0a192f]/30" />
      </div>
      <div className="flex items-center gap-4 mb-4">
        <div className="w-12 h-9 card-chip rounded-md border border-black/10 flex items-center justify-center">
          <div className="w-8 h-6 border-x border-y border-black/10"></div>
        </div>
      </div>
      <div className="space-y-1">
        <p className="text-[9px] uppercase text-[#0a192f]/40 font-bold tracking-widest">Card Number</p>
        <p className="text-xl sm:text-2xl tracking-[0.15em] font-mono text-[#0a192f]">•••• •••• •••• 4892</p>
      </div>
      <div className="flex justify-between items-end">
        <div className="flex flex-col">
          <p className="text-[8px] uppercase text-[#0a192f]/40 font-bold">Card Holder</p>
          <p className="text-xs uppercase text-[#0a192f] font-bold">Alex Rivera</p>
        </div>
        <div className="w-10 h-10 rounded-full bg-[#0a192f]/10 flex items-center justify-center font-bold italic text-[#0a192f]">V</div>
      </div>
    </div>
  </div>
);

const CreditCardGlass = () => (
  <div className="relative w-[340px] h-[210px] sm:w-[380px] sm:h-[240px] glass rounded-2xl p-8 card-shadow animate-float-delayed z-10 rotate-[-8deg] overflow-hidden">
    <div className="relative z-10 h-full flex flex-col justify-between">
      <div className="flex justify-between items-start">
        <div className="flex flex-col">
          <Shield className="w-8 h-8 text-white/20 mb-2" />
          <span className="text-[10px] uppercase tracking-widest text-white/30 font-bold">Virtual Access</span>
        </div>
        <Contactless className="w-6 h-6 text-white/20" />
      </div>
      <div className="w-12 h-9 bg-white/10 rounded-md border border-white/5" />
      <div className="space-y-1">
        <p className="text-[9px] uppercase text-white/20 font-bold tracking-widest">Digital Only</p>
        <p className="text-xl sm:text-2xl tracking-[0.15em] font-mono text-white/60">•••• •••• •••• 1024</p>
      </div>
      <div className="flex justify-between items-end">
        <p className="text-xs uppercase text-white/40 font-bold">Apex Cloud</p>
        <div className="flex -space-x-3">
          <div className="w-8 h-8 rounded-full bg-red-500/40 backdrop-blur-sm border border-white/10" />
          <div className="w-8 h-8 rounded-full bg-yellow-500/40 backdrop-blur-sm border border-white/10" />
        </div>
      </div>
    </div>
  </div>
);

// --- Page Views ---

const LandingPage = ({ onSignup, onLogin }: { onSignup: () => void, onLogin: () => void }) => (
  <div className="min-h-screen bg-[#f8fafc]">
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <div className="flex items-center gap-2 cursor-pointer">
            <div className="bg-[#0a192f] p-1.5 rounded-lg">
              <Shield className="w-6 h-6 text-[#c5a059]" />
            </div>
            <span className="text-2xl font-bold text-[#0a192f]">Apex<span className="text-[#c5a059]">Bank</span></span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-[#64748b] font-medium">
            <button type="button" className="hover:text-[#c5a059] transition-colors">Home</button>
            <button type="button" className="hover:text-[#c5a059] transition-colors">Services</button>
            <button type="button" className="hover:text-[#c5a059] transition-colors">Dashboard</button>
          </div>
          <div className="flex items-center gap-4">
            <button type="button" onClick={onLogin} className="hidden sm:block text-[#64748b] font-medium hover:text-[#0a192f]">Login</button>
            <Button onClick={onSignup} variant="primary" className="!px-5 !py-2.5">Open Account</Button>
          </div>
        </div>
      </div>
    </nav>

    {/* Hero Section */}
    <header className="relative min-h-screen pt-32 pb-20 flex items-center overflow-hidden bg-[#0a192f] text-white">
      <div className="absolute inset-0 grid-pattern opacity-20 pointer-events-none" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div className="text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/5 text-sm mb-8 text-[#c5a059] mx-auto lg:mx-0">
              <Shield className="w-4 h-4" />
              <span>Trusted by over 2.4M members</span>
            </div>
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.1] mb-6 tracking-tight">
              Secure. Simple. <br />
              <span className="text-[#c5a059]">Smarter Banking.</span>
            </h1>
            <p className="text-gray-400 text-lg md:text-xl mb-10 max-w-lg leading-relaxed mx-auto lg:mx-0">
              Experience banking reimagined. Instant transfers, intelligent savings, and complete control over your finances.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Button onClick={onSignup} variant="primary" className="!px-8 !py-4 text-lg">Open an Account</Button>
              <Button onClick={onLogin} variant="outline" className="!px-8 !py-4 text-lg">Login to Portal</Button>
            </div>
          </div>
          <div className="relative flex items-center justify-center h-[400px] sm:h-[500px] lg:h-[600px] scale-75 sm:scale-90 lg:scale-100">
            <div className="absolute w-[400px] h-[400px] bg-blue-500/10 rounded-full blur-[120px] -z-10" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"><CreditCardGold /></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/4 -translate-y-1/3"><CreditCardGlass /></div>
          </div>
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#f8fafc] to-transparent" />
    </header>

    {/* Services Section (Matching Screenshot 1) */}
    <section className="py-32 bg-[#f8fafc]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle
          title="Everything You Need,"
          highlight="Nothing You Don't"
          subtitle="Modern banking tools designed for the way you actually live and work. Simple, powerful, and always secure."
        />
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            { icon: <Shield className="w-6 h-6 text-[#c5a059]" />, title: "Secure Online Banking", desc: "Military-grade encryption protects every transaction. Your data stays private and secure, always." },
            { icon: <Lightning className="w-6 h-6 text-[#c5a059]" />, title: "Instant Transfers", desc: "Send money anywhere in seconds. Real-time payments to friends, family, or businesses worldwide." },
            { icon: <PiggyBank className="w-6 h-6 text-[#c5a059]" />, title: "Smart Savings", desc: "Automated savings tools and high-yield accounts help your money grow faster." },
            { icon: <CreditCardIcon className="w-6 h-6 text-[#c5a059]" />, title: "Premium Cards", desc: "Exclusive credit and debit cards with premium rewards, no foreign fees, and luxury perks." },
            { icon: <Headset className="w-6 h-6 text-[#c5a059]" />, title: "24/7 Support", desc: "Expert help whenever you need it. Real humans available around the clock." },
            { icon: <Globe className="w-6 h-6 text-[#c5a059]" />, title: "Global Access", desc: "Bank from anywhere in the world. Multi-currency accounts and competitive exchange rates." },
          ].map((s, idx) => (
            <div key={idx} className="bg-white p-12 rounded-[2rem] shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 group">
              <div className="bg-gray-50 w-16 h-16 rounded-2xl flex items-center justify-center mb-8 group-hover:bg-[#c5a059]/10 transition-colors">
                {s.icon}
              </div>
              <h3 className="text-2xl font-bold text-[#0a192f] mb-4 tracking-tight">{s.title}</h3>
              <p className="text-[#64748b] leading-relaxed text-lg">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* Security & Stats Section (Matching Screenshot 2) */}
    <section className="py-32 bg-[#f8fafc]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-center mb-8">
          <div className="bg-white border border-gray-200 px-6 py-2 rounded-full flex items-center gap-2 text-sm font-semibold text-[#0a192f]">
            <Shield className="w-4 h-4 text-[#c5a059]" />
            Your Security is Our Priority
          </div>
        </div>
        <SectionTitle
          title="Built on Trust,"
          highlight="Backed by Technology"
          subtitle="We employ the most advanced security measures in the industry to keep your money and information safe."
        />

        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto mb-20">
          {[
            { icon: <Lock className="w-6 h-6 text-[#c5a059]" />, title: "Bank-Grade Encryption", desc: "256-bit AES encryption protects all your data in transit and at rest." },
            { icon: <Eye className="w-6 h-6 text-[#c5a059]" />, title: "Real-Time Fraud Detection", desc: "AI-powered monitoring catches suspicious activity before it becomes a problem." },
            { icon: <Shield className="w-6 h-6 text-[#c5a059]" />, title: "Privacy First", desc: "We never sell your data. Your financial information belongs to you alone." },
            { icon: <Badge className="w-6 h-6 text-[#c5a059]" />, title: "Regulatory Compliant", desc: "Fully licensed and regulated by leading financial authorities worldwide." },
          ].map((f, i) => (
            <div key={i} className="bg-white p-8 rounded-3xl border border-gray-100 flex items-center gap-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="bg-gray-50 w-16 h-16 rounded-2xl shrink-0 flex items-center justify-center">{f.icon}</div>
              <div>
                <h4 className="font-bold text-xl text-[#0a192f] mb-1">{f.title}</h4>
                <p className="text-[#64748b] leading-relaxed">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Stats Bar */}
        <div className="bg-[#0a192f] rounded-[3rem] p-16 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 rounded-full blur-[100px] -mr-48 -mt-48" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-12 relative z-10 text-center">
            <div>
              <p className="text-5xl font-bold text-[#c5a059] mb-3">2M+</p>
              <p className="text-gray-400 font-medium">Active Customers</p>
            </div>
            <div>
              <p className="text-5xl font-bold text-[#c5a059] mb-3">$50B+</p>
              <p className="text-gray-400 font-medium">Assets Protected</p>
            </div>
            <div>
              <p className="text-5xl font-bold text-[#c5a059] mb-3">99.99%</p>
              <p className="text-gray-400 font-medium">Uptime</p>
            </div>
            <div>
              <p className="text-5xl font-bold text-[#c5a059] mb-3">4.9★</p>
              <p className="text-gray-400 font-medium">App Store Rating</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    {/* CTA Section (Matching Screenshot 3) */}
    <section className="py-32 bg-[#f8fafc]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#0a192f] rounded-[4rem] p-16 md:p-32 text-center relative overflow-hidden shadow-2xl">
          <div className="absolute inset-0 grid-pattern opacity-10" />
          <div className="relative z-10 max-w-4xl mx-auto">
            <h2 className="text-4xl md:text-7xl font-bold text-white mb-8 leading-tight">
              Ready to Experience <span className="text-[#c5a059]">Better Banking?</span>
            </h2>
            <p className="text-gray-400 text-xl md:text-2xl mb-16 max-w-3xl mx-auto leading-relaxed">
              Join millions who've already made the switch to smarter, more secure banking. Open your account in minutes.
            </p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <Button onClick={onSignup} variant="primary" className="!px-12 !py-6 !text-xl !rounded-[1.5rem]" icon={() => (
                <svg className="w-6 h-6 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
              )}>Get Started Free</Button>
              <Button variant="dark-outline" className="!px-12 !py-6 !text-xl !rounded-[1.5rem]">Explore Services</Button>
            </div>
          </div>
        </div>
      </div>
    </section>

    {/* Footer Section (Matching Screenshot 4) */}
    <footer className="bg-[#0a192f] pt-32 pb-16 text-white border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-16 mb-24">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3 mb-10">
              <div className="bg-white/5 p-2 rounded-xl border border-white/10"><Shield className="w-8 h-8 text-[#c5a059]" /></div>
              <span className="text-3xl font-bold">Apex<span className="text-[#c5a059]">Bank</span></span>
            </div>
            <p className="text-gray-400 text-lg leading-relaxed mb-12 max-w-md">
              Secure, simple, and smarter banking for everyone. Trusted by millions worldwide for personal and business financial needs.
            </p>
            <div className="space-y-6">
              <div className="flex items-center gap-4 text-gray-400 hover:text-white transition-colors cursor-pointer group">
                <EmailIcon className="w-6 h-6 text-[#c5a059]" />
                <span className="text-lg">support@apexbank.com</span>
              </div>
              <div className="flex items-center gap-4 text-gray-400 hover:text-white transition-colors cursor-pointer group">
                <PhoneIcon className="w-6 h-6 text-[#c5a059]" />
                <span className="text-lg">1-800-APEX-BANK</span>
              </div>
              <div className="flex items-center gap-4 text-gray-400 hover:text-white transition-colors cursor-pointer group">
                <LocationIcon className="w-6 h-6 text-[#c5a059]" />
                <span className="text-lg">New York, NY 10001</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-12">
            <div>
              <h5 className="text-[#c5a059] font-bold text-xl mb-8">Company</h5>
              <ul className="space-y-5 text-gray-400 text-lg">
                {['About Us', 'Careers', 'Press', 'Contact'].map(link => (
                  <li key={link}><button type="button" className="hover:text-white transition-colors">{link}</button></li>
                ))}
              </ul>
            </div>
            <div>
              <h5 className="text-[#c5a059] font-bold text-xl mb-8">Services</h5>
              <ul className="space-y-5 text-gray-400 text-lg">
                {['Personal Banking', 'Business Banking', 'Loans & Credit', 'Investments'].map(link => (
                  <li key={link}><button type="button" className="hover:text-white transition-colors">{link}</button></li>
                ))}
              </ul>
            </div>
            <div>
              <h5 className="text-[#c5a059] font-bold text-xl mb-8">Legal</h5>
              <ul className="space-y-5 text-gray-400 text-lg">
                {['Privacy Policy', 'Terms of Service', 'Security', 'Cookie Policy'].map(link => (
                  <li key={link}><button type="button" className="hover:text-white transition-colors">{link}</button></li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="pt-12 border-t border-white/5 flex flex-col md:row justify-between items-center gap-8 text-gray-500">
          <div className="text-lg">© 2026 ApexBank. All rights reserved.</div>
          <div className="flex items-center gap-12 text-lg">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Bank-grade encryption
            </div>
            <div className="font-bold">FDIC Insured</div>
          </div>
        </div>
      </div>
    </footer>
  </div>
);

const SignUpPage = ({ onBack, onLogin, onSignup }: { onBack: () => void, onLogin: () => void, onSignup: () => void }) => (
  <div className="min-h-screen flex flex-col lg:flex-row bg-[#f8fafc]">
    <div className="hidden lg:flex w-2/5 bg-[#0a192f] flex-col justify-center p-20 text-white relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 rounded-full blur-[120px] -mr-48 -mt-48" />
      <div className="relative z-10">
        <div className="w-16 h-16 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center mb-10 shadow-xl">
          <Shield className="w-8 h-8 text-[#c5a059]" />
        </div>
        <h2 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">Start Banking <br />in Minutes</h2>
        <p className="text-gray-400 text-lg mb-12 max-w-sm">Open your account today and experience the future of banking. No hidden fees, no hassle.</p>
        <ul className="space-y-6">
          {["No monthly fees", "Instant account setup", "FDIC insured deposits", "24/7 customer support"].map((item, i) => (
            <li key={i} className="flex items-center gap-4 group">
              <div className="w-6 h-6 rounded-full border border-[#c5a059]/30 flex items-center justify-center text-[#c5a059] group-hover:bg-[#c5a059] group-hover:text-[#0a192f] transition-all">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
              </div>
              <span className="text-gray-300 font-medium">{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>

    <div className="w-full lg:w-3/5 flex flex-col items-center justify-center p-6 md:p-16">
      <div className="w-full max-w-[540px]">
        <button onClick={onBack} className="flex items-center gap-2 text-[#64748b] hover:text-[#0a192f] font-medium mb-12 transition-colors">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          Back to home
        </button>
        <div className="flex items-center gap-2 mb-8">
          <div className="bg-[#0a192f] p-1.5 rounded-lg shadow-lg">
            <Shield className="w-6 h-6 text-[#c5a059]" />
          </div>
          <span className="text-2xl font-bold text-[#0a192f]">Apex<span className="text-[#c5a059]">Bank</span></span>
        </div>
        <h1 className="text-4xl font-bold text-[#0a192f] mb-2 tracking-tight">Open your account</h1>
        <p className="text-[#64748b] text-lg mb-10">Join millions who trust ApexBank for their financial needs.</p>
        <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-[#0a192f] uppercase tracking-wider">First name</label>
              <input type="text" placeholder="John" className="w-full px-5 py-4 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#c5a059]/20 focus:border-[#c5a059] outline-none transition-all" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-[#0a192f] uppercase tracking-wider">Last name</label>
              <input type="text" placeholder="Doe" className="w-full px-5 py-4 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#c5a059]/20 focus:border-[#c5a059] outline-none transition-all" />
            </div>
          </div>
          <div className="space-y-2"><label className="text-sm font-bold text-[#0a192f] uppercase tracking-wider">Email address</label><input type="email" placeholder="name@example.com" className="w-full px-5 py-4 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#c5a059]/20 focus:border-[#c5a059] outline-none transition-all" /></div>
          <div className="space-y-2 relative"><label className="text-sm font-bold text-[#0a192f] uppercase tracking-wider">Create password</label><div className="relative"><input type="password" placeholder="Min. 8 characters" className="w-full px-5 py-4 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#c5a059]/20 focus:border-[#c5a059] outline-none transition-all" /><button type="button" className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#0a192f]"><Eye className="w-5 h-5" /></button></div></div>
          <div className="flex items-center gap-3 py-2"><input type="checkbox" className="w-5 h-5 rounded border-gray-300 text-[#c5a059] focus:ring-[#c5a059]" /><span className="text-sm text-gray-600">I agree to the <button type="button" className="text-[#c5a059] font-semibold hover:underline">Terms of Service</button> and <button type="button" className="text-[#c5a059] font-semibold hover:underline">Privacy Policy</button></span></div>
          <Button variant="beige" className="w-full !py-5 !text-lg !rounded-xl !tracking-tight" onClick={onSignup}>Create Account</Button>
          <div className="bg-[#f1f5f9]/50 p-6 rounded-2xl border border-gray-100 flex items-start gap-4"><div className="p-1.5 rounded-lg text-[#c5a059]"><Shield className="w-5 h-5" /></div><p className="text-sm text-[#64748b] leading-relaxed">Your personal information is encrypted and secure. We never share your data with third parties.</p></div>
          <p className="text-center text-[#64748b] font-medium pt-4">Already have an account? <button type="button" onClick={onLogin} className="text-[#c5a059] font-bold hover:underline">Sign in</button></p>
        </form>
      </div>
    </div>
  </div>
);

const LoginPage = ({ onBack, onSignup, onLogin }: { onBack: () => void, onSignup: () => void, onLogin: () => void }) => (
  <div className="min-h-screen flex flex-col lg:flex-row bg-[#f8fafc]">
    <div className="w-full lg:w-3/5 flex flex-col items-center justify-center p-6 md:p-16 bg-white">
      <div className="w-full max-w-[540px]">
        <button onClick={onBack} className="flex items-center gap-2 text-[#64748b] hover:text-[#0a192f] font-medium mb-12 transition-colors">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          Back to home
        </button>
        <div className="flex items-center gap-2 mb-8">
          <div className="bg-[#0a192f] p-1.5 rounded-lg shadow-lg">
            <Shield className="w-6 h-6 text-[#c5a059]" />
          </div>
          <span className="text-2xl font-bold text-[#0a192f]">Apex<span className="text-[#c5a059]">Bank</span></span>
        </div>
        <h1 className="text-4xl font-bold text-[#0a192f] mb-2 tracking-tight">Welcome back</h1>
        <p className="text-[#64748b] text-lg mb-10">Sign in to access your account and manage your finances.</p>
        <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); onLogin(); }}>
          <div className="space-y-2">
            <label className="text-sm font-bold text-[#0a192f] uppercase tracking-wider">Email address</label>
            <input type="email" placeholder="name@example.com" className="w-full px-5 py-4 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#c5a059]/20 focus:border-[#c5a059] outline-none transition-all placeholder:text-gray-300" />
          </div>
          <div className="space-y-2 relative">
            <div className="flex justify-between">
              <label className="text-sm font-bold text-[#0a192f] uppercase tracking-wider">Password</label>
              <button type="button" className="text-sm text-[#c5a059] font-semibold hover:underline">Forgot password?</button>
            </div>
            <div className="relative">
              <input type="password" placeholder="Enter your password" className="w-full px-5 py-4 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#c5a059]/20 focus:border-[#c5a059] outline-none transition-all placeholder:text-gray-300" /><button type="button" className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#0a192f]"><Eye className="w-5 h-5" /></button>
            </div>
          </div>
          <Button variant="beige" className="w-full !py-5 !text-lg !rounded-xl !tracking-tight">Sign In</Button>
          <div className="bg-[#f1f5f9]/50 p-6 rounded-2xl border border-gray-100 flex items-start gap-4"><div className="p-1.5 rounded-lg text-[#c5a059]"><Shield className="w-5 h-5" /></div><p className="text-sm text-[#64748b] leading-relaxed">Your information is protected with bank-level security. We use 256-bit encryption to keep your data safe.</p></div>
          <p className="text-center text-[#64748b] font-medium pt-4">Don't have an account? <button type="button" onClick={onSignup} className="text-[#c5a059] font-bold hover:underline">Open an account</button></p>
        </form>
      </div>
    </div>
    <div className="hidden lg:flex w-2/5 bg-[#0a192f] flex-col justify-center items-center p-20 text-white text-center relative overflow-hidden">
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-500/5 rounded-full blur-[120px] -ml-48 -mt-48" />
      <div className="relative z-10 flex flex-col items-center">
        <div className="w-24 h-24 bg-white/5 border border-white/10 rounded-[2rem] flex items-center justify-center mb-12 shadow-2xl"><Shield className="w-12 h-12 text-[#c5a059]" /></div>
        <h2 className="text-4xl font-bold mb-6 leading-tight">Secure Banking at Your Fingertips</h2>
        <p className="text-gray-400 text-lg max-w-sm leading-relaxed">Access your accounts, make transfers, and manage your finances from anywhere, anytime. Your security is our top priority.</p>
      </div>
    </div>
  </div>
);

// --- QR Camera Scanner Sub-Component ---

const QRCameraScanner: React.FC<{ onScanSuccess: (text: string) => void; onError: (msg: string) => void }> = ({ onScanSuccess, onError }) => {
  const scannerRef = useRef<any>(null);
  const containerRef = useRef<string>('qr-reader-' + Math.random().toString(36).slice(2, 9));
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const scanCompleteRef = useRef(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    const elementId = containerRef.current;

    const startScanner = async () => {
      try {
        if (typeof Html5Qrcode === 'undefined') {
          if (isMountedRef.current) setCameraError('QR scanner library not loaded. Please refresh the page.');
          return;
        }

        const scanner = new Html5Qrcode(elementId);
        scannerRef.current = scanner;

        await scanner.start(
          { facingMode: 'environment' },
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
            aspectRatio: 1.0,
          },
          (decodedText: string) => {
            if (scanCompleteRef.current) return;
            scanCompleteRef.current = true;
            // Stop scanner after successful decode
            scanner.stop().then(() => {
              if (isMountedRef.current) {
                setCameraActive(false);
                onScanSuccess(decodedText);
              }
            }).catch(() => {
              if (isMountedRef.current) onScanSuccess(decodedText);
            });
          },
          () => { /* ignore scan failures (each frame that doesn't detect) */ }
        );

        if (isMountedRef.current) setCameraActive(true);
      } catch (err: any) {
        if (!isMountedRef.current) return;
        const msg = err?.message || String(err);
        if (msg.includes('Permission') || msg.includes('NotAllowed')) {
          setCameraError('Camera access denied. Please allow camera permission in your browser settings and try again.');
        } else if (msg.includes('NotFound') || msg.includes('DevicesNotFound')) {
          setCameraError('No camera found on this device. Please use the Paste QR mode instead.');
        } else {
          setCameraError(`Camera error: ${msg}`);
        }
        onError(msg);
      }
    };

    // Small delay to ensure DOM element is rendered
    const timer = setTimeout(startScanner, 150);

    return () => {
      isMountedRef.current = false;
      clearTimeout(timer);

      const scanner = scannerRef.current;
      scannerRef.current = null;

      if (!scanner) return;

      try {
        if (scanner.isScanning) {
          scanner.stop().catch(() => { });
        }
      } catch (_) { }

      try {
        scanner.clear();
      } catch (_) { }
    };

  }, []);

  return (
    <div className="space-y-4">
      {cameraError ? (
        <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-5 flex items-start gap-3">
          <span className="text-xl">📷</span>
          <div>
            <p className="font-semibold text-red-400 mb-1">Camera Unavailable</p>
            <p className="text-red-300/80 text-sm">{cameraError}</p>
          </div>
        </div>
      ) : (
        <>
          {!cameraActive && (
            <div className="flex items-center justify-center gap-3 py-8">
              <svg className="animate-spin w-6 h-6 text-[#c5a059]" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span className="text-[#c5a059] font-medium">Starting camera...</span>
            </div>
          )}
          <div
            id={containerRef.current}
            className="rounded-2xl overflow-hidden border border-[#c5a059]/20"
            style={{ minHeight: cameraActive ? undefined : '0px' }}
          />
          {cameraActive && (
            <p className="text-center text-gray-400 text-sm">Point your camera at a QR code to scan automatically</p>
          )}
        </>
      )}
    </div>
  );
};

// --- Dashboard Page ---

const QR_API_URL = 'http://localhost:8000/scan-qr';

interface ScanResult {
  qr_safe: boolean;
  risk_level: 'LOW' | 'MEDIUM' | 'HIGH';
  explanation: string;
  recommended_action: 'ALLOW' | 'WARN' | 'BLOCK';
  source: 'PATTERN' | 'SAFE_BROWSING' | 'UPI_CHECK' | 'AI';
}

type ScanMode = 'paste' | 'camera';

const DashboardPage = ({ onLogout }: { onLogout: () => void }) => {
  const [qrContent, setQrContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState('');
  const [mode, setMode] = useState<ScanMode>('paste');
  const [cameraKey, setCameraKey] = useState(0);

  // Shared scan function — used by both paste and camera modes
  const handleScanContent = useCallback(async (content: string) => {
    if (!content.trim()) {
      setError('Please enter QR content to scan.');
      return;
    }
    setLoading(true);
    setResult(null);
    setError('');
    try {
      const res = await axios.post(QR_API_URL, { qr_content: content.trim() });
      setResult(res.data);
    } catch (err: any) {
      const msg = err?.response?.data?.detail || err?.message || 'Failed to connect to QR Shield backend.';
      setError(typeof msg === 'string' ? msg : JSON.stringify(msg));
    } finally {
      setLoading(false);
    }
  }, []);

  // Paste mode scan
  const handlePasteScan = useCallback(() => {
    handleScanContent(qrContent);
  }, [qrContent, handleScanContent]);

  // Camera scan success callback
  const handleCameraScan = useCallback((decodedText: string) => {
    setQrContent(decodedText);
    handleScanContent(decodedText);
  }, [handleScanContent]);

  // Mode toggle — reset state cleanly
  const switchMode = useCallback((newMode: ScanMode) => {
    if (newMode === mode) return;
    setMode(newMode);
    setResult(null);
    setError('');
    if (newMode === 'camera') {
      setCameraKey((k) => k + 1); // force fresh camera instance
    }
  }, [mode]);

  const handleClear = useCallback(() => {
    setResult(null);
    setError('');
    setQrContent('');

    if (mode === 'camera') {
      setTimeout(() => {
        setCameraKey(prev => prev + 1);
      }, 100);
    }
  }, [mode]);


  const riskConfig = {
    LOW: {
      border: 'border-emerald-500/40',
      bg: 'bg-emerald-500/10',
      text: 'text-emerald-400',
      icon: '✅',
      label: 'Secure QR Code',
      glow: 'shadow-emerald-500/10',
    },
    MEDIUM: {
      border: 'border-[#c5a059]/40',
      bg: 'bg-[#c5a059]/10',
      text: 'text-[#c5a059]',
      icon: '⚠️',
      label: 'Suspicious — Proceed with Caution',
      glow: 'shadow-[#c5a059]/10',
    },
    HIGH: {
      border: 'border-red-500/40',
      bg: 'bg-red-500/10',
      text: 'text-red-400',
      icon: '🚫',
      label: 'Malicious QR Detected — BLOCKED',
      glow: 'shadow-red-500/10',
    },
  };

  return (
    <div className="min-h-screen bg-[#0a192f] text-white">
      {/* Dashboard Nav */}
      <nav className="border-b border-white/5 bg-[#0a192f]/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-2">
              <div className="bg-white/5 p-1.5 rounded-lg border border-white/10">
                <Shield className="w-6 h-6 text-[#c5a059]" />
              </div>
              <span className="text-2xl font-bold">Apex<span className="text-[#c5a059]">Bank</span></span>
            </div>
            <div className="flex items-center gap-6">
              <span className="hidden sm:inline text-gray-400 text-sm">Welcome, Alex</span>
              <Button variant="outline" className="!px-4 !py-2 !text-sm" onClick={onLogout}>Logout</Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Dashboard Header */}
        <div className="mb-10">
          <h1 className="text-3xl md:text-4xl font-bold mb-2 tracking-tight">Security <span className="text-[#c5a059]">Dashboard</span></h1>
          <p className="text-gray-400 text-lg">Monitor and protect your transactions with AI-powered security tools.</p>
        </div>


        {/* AI QR Shield Card */}
        <div className="bg-white/[0.03] border border-[#c5a059]/20 rounded-3xl p-8 md:p-10 backdrop-blur-xl shadow-2xl relative overflow-hidden">
          {/* Decorative glow */}
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-[#c5a059]/5 rounded-full blur-[80px] pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-blue-500/5 rounded-full blur-[60px] pointer-events-none" />

          <div className="relative z-10">
            {/* Card Header */}
            <div className="flex items-center gap-4 mb-6">
              <div className="bg-[#c5a059]/10 border border-[#c5a059]/20 p-3 rounded-2xl">
                <Shield className="w-7 h-7 text-[#c5a059]" />
              </div>
              <div>
                <h2 className="text-2xl font-bold tracking-tight">AI QR <span className="text-[#c5a059]">Shield</span></h2>
                <p className="text-gray-400 text-sm">Malicious QR Code Detection Engine · Powered by Groq AI</p>
              </div>
            </div>

            {/* Mode Toggle */}
            <div className="flex gap-1 p-1 bg-white/5 rounded-xl border border-white/10 mb-6 w-fit">
              <button
                onClick={() => switchMode('paste')}
                className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 flex items-center gap-2 ${mode === 'paste'
                  ? 'bg-[#c5a059] text-[#0a192f] shadow-lg'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                Paste QR
              </button>
              <button
                onClick={() => switchMode('camera')}
                className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 flex items-center gap-2 ${mode === 'camera'
                  ? 'bg-[#c5a059] text-[#0a192f] shadow-lg'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                Scan with Camera
              </button>
            </div>

            {/* Paste Mode */}
            {mode === 'paste' && (
              <div className="space-y-4 mb-6">
                <label className="text-xs font-bold uppercase tracking-widest text-gray-400">QR Content / URL / UPI Payload</label>
                <div className="relative">
                  <textarea
                    value={qrContent}
                    onChange={(e) => setQrContent(e.target.value)}
                    placeholder="Paste QR code content, URL, or UPI payment link here...\n\nExamples:\nhttps://example.com\nupi://pay?pa=merchant@upi&pn=Store&am=500\njavascript:alert(1)"
                    className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder:text-gray-500 focus:border-[#c5a059]/50 focus:ring-2 focus:ring-[#c5a059]/10 outline-none transition-all resize-none font-mono text-sm leading-relaxed"
                    rows={4}
                  />
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Button
                    variant="primary"
                    className="!px-8 !py-3.5 !rounded-xl !text-base"
                    onClick={handlePasteScan}
                  >
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Analyzing with AI...
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        <Shield className="w-5 h-5" />
                        Scan QR
                      </span>
                    )}
                  </Button>
                  {(result || error) && (
                    <Button
                      variant="outline"
                      className="!px-6 !py-3.5 !rounded-xl !text-base"
                      onClick={handleClear}
                    >
                      Clear
                    </Button>
                  )}
                </div>
              </div>
            )}

            {/* Camera Mode */}
            {mode === 'camera' && (
              <div className="space-y-4 mb-6">
                <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Live Camera QR Scanner</label>
                <div className="bg-black/30 border border-[#c5a059]/15 rounded-2xl p-4 overflow-hidden">
                  <QRCameraScanner
                    key={cameraKey}
                    onScanSuccess={handleCameraScan}
                    onError={(msg) => setError(msg)}
                  />
                </div>
                {qrContent && (
                  <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                    <p className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-1">Decoded Content</p>
                    <p className="text-white font-mono text-sm break-all">{qrContent}</p>
                  </div>
                )}
                {(result || error) && (
                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      className="!px-6 !py-3.5 !rounded-xl !text-base"
                      onClick={handleClear}
                    >
                      Scan Another
                    </Button>
                  </div>
                )}
              </div>
            )}

            {/* Loading State (for camera mode) */}
            {loading && mode === 'camera' && (
              <div className="flex items-center justify-center gap-3 py-6 mb-4">
                <svg className="animate-spin w-6 h-6 text-[#c5a059]" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span className="text-[#c5a059] font-semibold">Analyzing QR with AI...</span>
              </div>
            )}

            {/* Error Display */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-5 flex items-start gap-3 mb-4">
                <span className="text-xl">❌</span>
                <div>
                  <p className="font-semibold text-red-400 mb-1">Scan Failed</p>
                  <p className="text-red-300/80 text-sm">{error}</p>
                </div>
              </div>
            )}

            {/* Result Display */}
            {result && (() => {
              const cfg = riskConfig[result.risk_level];
              return (
                <div className={`${cfg.bg} ${cfg.border} border rounded-2xl p-6 shadow-xl ${cfg.glow}`}>
                  {/* Result Header */}
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-3xl">{cfg.icon}</span>
                    <div>
                      <p className={`font-bold text-xl ${cfg.text}`}>{cfg.label}</p>
                      <p className="text-gray-400 text-sm">Risk Level: <span className={`font-bold ${cfg.text}`}>{result.risk_level}</span> · Action: <span className="font-bold">{result.recommended_action}</span></p>
                    </div>
                  </div>

                  {/* Source Badge */}
                  {result.source === 'SAFE_BROWSING' && (
                    <div className="flex items-center gap-2 mb-3 px-3 py-2 bg-red-500/10 border border-red-500/20 rounded-xl w-fit">
                      <svg className="w-4 h-4 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" /></svg>
                      <span className="text-xs font-bold text-red-400 uppercase tracking-wider">Flagged by Google Safe Browsing</span>
                    </div>
                  )}

                  {/* Explanation */}
                  <div className="bg-black/20 rounded-xl p-4 mb-4">
                    <p className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Analysis</p>
                    <p className="text-gray-300 text-sm leading-relaxed">{result.explanation}</p>
                  </div>

                  {/* Action Badge */}
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-gray-500" />
                    <span className="text-xs text-gray-500">Analyzed by ApexBank AI QR Shield · 5-Layer Security Engine · Source: {result.source}</span>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [view, setView] = useState<'home' | 'signup' | 'login' | 'dashboard'>('home');

  return (
    <div className="min-h-screen bg-white">
      {view === 'home' && (
        <LandingPage onSignup={() => setView('signup')} onLogin={() => setView('login')} />
      )}
      {view === 'signup' && (
        <SignUpPage onBack={() => setView('home')} onLogin={() => setView('login')} onSignup={() => setView('dashboard')} />
      )}
      {view === 'login' && (
        <LoginPage onBack={() => setView('home')} onSignup={() => setView('signup')} onLogin={() => setView('dashboard')} />
      )}
      {view === 'dashboard' && (
        <DashboardPage onLogout={() => setView('home')} />
      )}
    </div>
  );
}
