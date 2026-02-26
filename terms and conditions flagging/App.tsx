
import React, { useState, useEffect } from 'react';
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
  LocationIcon,
  DocumentIcon,
  ScanIcon,
  AlertTriangle,
  RobotIcon,
  SendIcon,
  CheckCircle,
  CopyIcon,
  SparklesIcon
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
    <button onClick={onClick} className={`${baseStyles} ${variants[variant]} ${className}`}>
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

const LandingPage = ({ onSignup, onLogin, onContractShield }: { onSignup: () => void, onLogin: () => void, onContractShield: () => void }) => (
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
            <a href="#" className="hover:text-[#c5a059] transition-colors">Home</a>
            <a href="#" className="hover:text-[#c5a059] transition-colors">Services</a>
            <button onClick={onContractShield} className="hover:text-[#c5a059] transition-colors flex items-center gap-1">
              <SparklesIcon className="w-4 h-4" />
              Contract Shield
            </button>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={onLogin} className="hidden sm:block text-[#64748b] font-medium hover:text-[#0a192f]">Login</button>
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

        {/* Featured: Contract Shield */}
        <div
          onClick={onContractShield}
          className="mb-12 bg-gradient-to-br from-[#0a192f] to-[#1a2a4f] p-8 md:p-12 rounded-[2.5rem] shadow-2xl border border-white/10 cursor-pointer hover:shadow-[0_0_60px_rgba(197,160,89,0.15)] transition-all duration-500 group relative overflow-hidden"
        >
          <div className="absolute inset-0 grid-pattern opacity-10 pointer-events-none" />
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-[#c5a059]/10 rounded-full blur-[100px] -mr-32 -mt-32" />
          <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
            <div className="bg-[#c5a059]/20 w-24 h-24 rounded-3xl flex items-center justify-center shrink-0 group-hover:bg-[#c5a059] transition-all duration-500">
              <SparklesIcon className="w-12 h-12 text-[#c5a059] group-hover:text-[#0a192f] transition-colors duration-500" />
            </div>
            <div className="text-center md:text-left flex-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#c5a059]/20 text-[#c5a059] text-sm font-bold mb-4">
                <RobotIcon className="w-4 h-4" />
                NEW — AI-Powered Protection
              </div>
              <h3 className="text-3xl md:text-4xl font-bold text-white mb-4">Agentic Contract Shield</h3>
              <p className="text-gray-400 text-lg leading-relaxed max-w-2xl">
                Our Multi-Agent AI scans Terms of Service for hidden dangers and automatically drafts GDPR-compliant opt-out requests. Stop signing away your rights blindly.
              </p>
            </div>
            <div className="shrink-0">
              <div className="bg-[#c5a059] text-[#0a192f] px-8 py-4 rounded-2xl font-bold flex items-center gap-2 group-hover:translate-x-2 transition-transform">
                Try Now
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
              </div>
            </div>
          </div>
        </div>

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
                  <li key={link}><a href="#" className="hover:text-white transition-colors">{link}</a></li>
                ))}
              </ul>
            </div>
            <div>
              <h5 className="text-[#c5a059] font-bold text-xl mb-8">Services</h5>
              <ul className="space-y-5 text-gray-400 text-lg">
                {['Personal Banking', 'Business Banking', 'Loans & Credit', 'Investments'].map(link => (
                  <li key={link}><a href="#" className="hover:text-white transition-colors">{link}</a></li>
                ))}
              </ul>
            </div>
            <div>
              <h5 className="text-[#c5a059] font-bold text-xl mb-8">Legal</h5>
              <ul className="space-y-5 text-gray-400 text-lg">
                {['Privacy Policy', 'Terms of Service', 'Security', 'Cookie Policy'].map(link => (
                  <li key={link}><a href="#" className="hover:text-white transition-colors">{link}</a></li>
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

const SignUpPage = ({ onBack, onLogin }: { onBack: () => void, onLogin: () => void }) => (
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
          <div className="space-y-2 relative"><label className="text-sm font-bold text-[#0a192f] uppercase tracking-wider">Create password</label><div className="relative"><input type="password" placeholder="Min. 8 characters" className="w-full px-5 py-4 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#c5a059]/20 focus:border-[#c5a059] outline-none transition-all" /><button className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#0a192f]"><Eye className="w-5 h-5" /></button></div></div>
          <div className="flex items-center gap-3 py-2"><input type="checkbox" className="w-5 h-5 rounded border-gray-300 text-[#c5a059] focus:ring-[#c5a059]" /><span className="text-sm text-gray-600">I agree to the <a href="#" className="text-[#c5a059] font-semibold hover:underline">Terms of Service</a> and <a href="#" className="text-[#c5a059] font-semibold hover:underline">Privacy Policy</a></span></div>
          <Button variant="beige" className="w-full !py-5 !text-lg !rounded-xl !tracking-tight">Create Account</Button>
          <div className="bg-[#f1f5f9]/50 p-6 rounded-2xl border border-gray-100 flex items-start gap-4"><div className="p-1.5 rounded-lg text-[#c5a059]"><Shield className="w-5 h-5" /></div><p className="text-sm text-[#64748b] leading-relaxed">Your personal information is encrypted and secure. We never share your data with third parties.</p></div>
          <p className="text-center text-[#64748b] font-medium pt-4">Already have an account? <button onClick={onLogin} className="text-[#c5a059] font-bold hover:underline">Sign in</button></p>
        </form>
      </div>
    </div>
  </div>
);

const LoginPage = ({ onBack, onSignup }: { onBack: () => void, onSignup: () => void }) => (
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
        <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
          <div className="space-y-2">
            <label className="text-sm font-bold text-[#0a192f] uppercase tracking-wider">Email address</label>
            <input type="email" placeholder="name@example.com" className="w-full px-5 py-4 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#c5a059]/20 focus:border-[#c5a059] outline-none transition-all placeholder:text-gray-300" />
          </div>
          <div className="space-y-2 relative">
            <div className="flex justify-between">
              <label className="text-sm font-bold text-[#0a192f] uppercase tracking-wider">Password</label>
              <a href="#" className="text-sm text-[#c5a059] font-semibold hover:underline">Forgot password?</a>
            </div>
            <div className="relative">
              <input type="password" placeholder="Enter your password" className="w-full px-5 py-4 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#c5a059]/20 focus:border-[#c5a059] outline-none transition-all placeholder:text-gray-300" /><button className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#0a192f]"><Eye className="w-5 h-5" /></button>
            </div>
          </div>
          <Button variant="beige" className="w-full !py-5 !text-lg !rounded-xl !tracking-tight">Sign In</Button>
          <div className="bg-[#f1f5f9]/50 p-6 rounded-2xl border border-gray-100 flex items-start gap-4"><div className="p-1.5 rounded-lg text-[#c5a059]"><Shield className="w-5 h-5" /></div><p className="text-sm text-[#64748b] leading-relaxed">Your information is protected with bank-level security. We use 256-bit encryption to keep your data safe.</p></div>
          <p className="text-center text-[#64748b] font-medium pt-4">Don't have an account? <button onClick={onSignup} className="text-[#c5a059] font-bold hover:underline">Open an account</button></p>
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

// --- Contract Shield Page ---

interface RedFlag {
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
  gdprArticle: string | null;
}

const ContractShieldPage = ({ onBack, onApplyLoan }: { onBack: () => void; onApplyLoan?: (loanType: string, contractText: string, flags: RedFlag[]) => void }) => {
  const [tosText, setTosText] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [scanComplete, setScanComplete] = useState(false);
  const [redFlags, setRedFlags] = useState<RedFlag[]>([]);
  const [generatedEmail, setGeneratedEmail] = useState('');
  const [activeAgent, setActiveAgent] = useState<'scanner' | 'negotiator' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [inputMode, setInputMode] = useState<'paste' | 'upload' | 'loan'>('paste');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [recipientEmail, setRecipientEmail] = useState('');
  const [selectedLoanType, setSelectedLoanType] = useState('');
  const [loanContractText, setLoanContractText] = useState('');
  const [availableLoans, setAvailableLoans] = useState<string[]>([]);

  // Fetch available loan types from API on mount
  useEffect(() => {
    fetch('http://localhost:8000/loans')
      .then(res => res.json())
      .then((data: { loan_type: string }[]) => {
        setAvailableLoans(data.map(d => d.loan_type));
      })
      .catch(() => {
        // Fallback if backend unavailable
        setAvailableLoans(['home_loan', 'car_loan', 'personal_loan', 'education_loan']);
      });
  }, []);

  const handleScan = async () => {
    if (inputMode === 'paste' && !tosText.trim()) return;
    if (inputMode === 'upload' && !selectedFile) return;
    if (inputMode === 'loan' && !selectedLoanType) return;

    setIsScanning(true);
    setActiveAgent('scanner');
    setScanComplete(false);
    setRedFlags([]);
    setGeneratedEmail('');
    setLoanContractText('');
    setError(null);

    try {
      let response: Response;

      if (inputMode === 'loan') {
        response = await fetch(`http://localhost:8000/analyze-loan/${encodeURIComponent(selectedLoanType)}`, {
          method: 'POST',
        });
      } else if (inputMode === 'upload' && selectedFile) {
        const formData = new FormData();
        formData.append('file', selectedFile);
        response = await fetch('http://localhost:8000/analyze-file', {
          method: 'POST',
          body: formData,
        });
      } else {
        response = await fetch('http://localhost:8000/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ document: tosText }),
        });
      }

      setActiveAgent('negotiator');

      if (!response.ok) {
        const errData = await response.json().catch(() => null);
        let errorMsg = `Server error (HTTP ${response.status})`;
        if (errData) {
          if (typeof errData.detail === 'string') {
            errorMsg = errData.detail;
          } else if (Array.isArray(errData.detail)) {
            errorMsg = errData.detail.map((e: any) => e.msg || String(e)).join('; ');
          }
        }
        throw new Error(errorMsg);
      }

      const data = await response.json();

      setRedFlags(data.flags || []);
      setGeneratedEmail(data.email || '');
      if (data.contractText) setLoanContractText(data.contractText);
      setScanComplete(true);
    } catch (err: any) {
      setError(typeof err?.message === 'string' ? err.message : 'Failed to connect to the analysis server. Is the backend running?');
    } finally {
      setIsScanning(false);
      setActiveAgent(null);
    }
  };

  const handleSendViaGmail = () => {
    const to = recipientEmail.trim() || 'dpo@company.com';
    const subject = 'Formal Objection to GDPR Non-Compliance';
    const body = generatedEmail.replace(/^Subject:\s*.+\n?/m, '').trim();

    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(gmailUrl, '_blank');
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && (file.name.endsWith('.txt') || file.name.endsWith('.pdf') || file.name.endsWith('.docx'))) {
      setSelectedFile(file);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedFile(e.target.files?.[0] || null);
  };

  const canScan = inputMode === 'paste' ? tosText.trim().length > 0 : inputMode === 'upload' ? selectedFile !== null : selectedLoanType !== '';

  const severityColors: Record<string, { bg: string; border: string; text: string; label: string }> = {
    high: { bg: 'bg-red-500/10', border: 'border-red-500/30', text: 'text-red-500', label: 'HIGH' },
    medium: { bg: 'bg-amber-500/10', border: 'border-amber-500/30', text: 'text-amber-500', label: 'MEDIUM' },
    low: { bg: 'bg-blue-500/10', border: 'border-blue-500/30', text: 'text-blue-500', label: 'LOW' }
  };

  return (
    <div className="min-h-screen bg-[#0a192f]">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0a192f]/90 backdrop-blur-md border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-2 cursor-pointer" onClick={onBack}>
              <div className="bg-white/5 p-1.5 rounded-lg border border-white/10">
                <Shield className="w-6 h-6 text-[#c5a059]" />
              </div>
              <span className="text-2xl font-bold text-white">Apex<span className="text-[#c5a059]">Bank</span></span>
            </div>
            <button onClick={onBack} className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
              Back to Home
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="pt-32 pb-16 relative overflow-hidden">
        <div className="absolute inset-0 grid-pattern opacity-20 pointer-events-none" />
        <div className="absolute top-20 right-0 w-[600px] h-[600px] bg-[#c5a059]/5 rounded-full blur-[150px] -mr-48" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-500/5 rounded-full blur-[120px] -ml-24" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#c5a059]/30 bg-[#c5a059]/10 text-sm mb-8 text-[#c5a059]">
              <SparklesIcon className="w-4 h-4" />
              <span>AI-Powered Legal Protection</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
              Agentic <span className="text-[#c5a059]">Contract Shield</span>
            </h1>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
              Our Multi-Agent AI system scans Terms of Service for hidden dangers and automatically drafts GDPR-compliant opt-out requests to protect your rights.
            </p>
          </div>

          {/* Agent Cards */}
          <div className="grid md:grid-cols-2 gap-6 mt-16 max-w-4xl mx-auto">
            <div className={`relative p-8 rounded-3xl border transition-all duration-500 ${activeAgent === 'scanner' ? 'bg-[#c5a059]/20 border-[#c5a059] shadow-lg shadow-[#c5a059]/20' : 'bg-white/5 border-white/10'}`}>
              <div className={`absolute -top-3 -right-3 w-6 h-6 rounded-full ${activeAgent === 'scanner' ? 'bg-[#c5a059] animate-pulse' : 'bg-white/10'}`} />
              <div className="flex items-center gap-4 mb-4">
                <div className={`p-3 rounded-2xl ${activeAgent === 'scanner' ? 'bg-[#c5a059]' : 'bg-white/10'}`}>
                  <ScanIcon className={`w-8 h-8 ${activeAgent === 'scanner' ? 'text-[#0a192f]' : 'text-[#c5a059]'}`} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Scanner Agent</h3>
                  <p className="text-gray-400 text-sm">Red Flag Detection</p>
                </div>
              </div>
              <p className="text-gray-400 leading-relaxed">Analyzes Terms of Service to identify clauses that violate your privacy rights and GDPR protections.</p>
            </div>

            <div className={`relative p-8 rounded-3xl border transition-all duration-500 ${activeAgent === 'negotiator' ? 'bg-[#c5a059]/20 border-[#c5a059] shadow-lg shadow-[#c5a059]/20' : 'bg-white/5 border-white/10'}`}>
              <div className={`absolute -top-3 -right-3 w-6 h-6 rounded-full ${activeAgent === 'negotiator' ? 'bg-[#c5a059] animate-pulse' : 'bg-white/10'}`} />
              <div className="flex items-center gap-4 mb-4">
                <div className={`p-3 rounded-2xl ${activeAgent === 'negotiator' ? 'bg-[#c5a059]' : 'bg-white/10'}`}>
                  <RobotIcon className={`w-8 h-8 ${activeAgent === 'negotiator' ? 'text-[#0a192f]' : 'text-[#c5a059]'}`} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Negotiator Agent</h3>
                  <p className="text-gray-400 text-sm">Legal Email Drafter</p>
                </div>
              </div>
              <p className="text-gray-400 leading-relaxed">Auto-drafts formal GDPR opt-out requests to the company's legal department or DPO on your behalf.</p>
            </div>
          </div>
        </div>
      </header>

      {/* Scanner Section */}
      <section className="py-16 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white/5 rounded-[2.5rem] border border-white/10 p-8 md:p-12">
            <div className="flex items-center gap-4 mb-8">
              <div className="bg-[#c5a059]/20 p-3 rounded-2xl">
                <DocumentIcon className="w-8 h-8 text-[#c5a059]" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">Analyze Document</h2>
                <p className="text-gray-400">Paste text, upload a file, or select a loan type to scan for GDPR violations</p>
              </div>
            </div>

            {/* Input Mode Tabs */}
            <div className="flex gap-2 mb-6">
              <button
                onClick={() => setInputMode('paste')}
                className={`px-6 py-3 rounded-xl text-sm font-semibold transition-all ${inputMode === 'paste' ? 'bg-[#c5a059] text-[#0a192f]' : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-white/10'}`}
              >
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                  Paste Text
                </span>
              </button>
              <button
                onClick={() => setInputMode('upload')}
                className={`px-6 py-3 rounded-xl text-sm font-semibold transition-all ${inputMode === 'upload' ? 'bg-[#c5a059] text-[#0a192f]' : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-white/10'}`}
              >
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                  Upload File
                </span>
              </button>
              <button
                onClick={() => setInputMode('loan')}
                className={`px-6 py-3 rounded-xl text-sm font-semibold transition-all ${inputMode === 'loan' ? 'bg-[#c5a059] text-[#0a192f]' : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-white/10'}`}
              >
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                  Select Loan Type
                </span>
              </button>
            </div>

            {/* Paste Text Mode */}
            {inputMode === 'paste' && (
              <textarea
                value={tosText}
                onChange={(e) => setTosText(e.target.value)}
                placeholder="Paste the Terms of Service document here..."
                className="w-full h-64 bg-[#0a192f] border border-white/10 rounded-2xl p-6 text-white placeholder:text-gray-500 focus:outline-none focus:border-[#c5a059]/50 focus:ring-2 focus:ring-[#c5a059]/20 resize-none font-mono text-sm"
              />
            )}

            {/* Upload File Mode */}
            {inputMode === 'upload' && (
              <div
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleFileDrop}
                className={`w-full h-64 bg-[#0a192f] border-2 border-dashed rounded-2xl flex flex-col items-center justify-center transition-all cursor-pointer ${isDragging ? 'border-[#c5a059] bg-[#c5a059]/5' : selectedFile ? 'border-[#c5a059]/50' : 'border-white/10 hover:border-white/30'}`}
                onClick={() => document.getElementById('file-input')?.click()}
              >
                <input
                  id="file-input"
                  type="file"
                  accept=".txt,.pdf,.docx"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                {selectedFile ? (
                  <div className="text-center">
                    <div className="bg-[#c5a059]/20 p-4 rounded-2xl inline-block mb-4">
                      <DocumentIcon className="w-10 h-10 text-[#c5a059]" />
                    </div>
                    <p className="text-white font-semibold text-lg">{selectedFile.name}</p>
                    <p className="text-gray-400 text-sm mt-1">{(selectedFile.size / 1024).toFixed(1)} KB</p>
                    <button
                      onClick={(e) => { e.stopPropagation(); setSelectedFile(null); }}
                      className="mt-3 text-red-400 hover:text-red-300 text-sm font-medium transition-colors"
                    >
                      ✕ Remove file
                    </button>
                  </div>
                ) : (
                  <div className="text-center">
                    <svg className={`w-12 h-12 mx-auto mb-4 ${isDragging ? 'text-[#c5a059]' : 'text-gray-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                    </svg>
                    <p className="text-gray-300 font-medium">Drag and drop your file here</p>
                    <p className="text-gray-500 text-sm mt-1">or click to browse</p>
                    <p className="text-gray-600 text-xs mt-3">Supports .txt, .pdf, .docx</p>
                  </div>
                )}
              </div>
            )}

            {/* Loan Type Mode */}
            {inputMode === 'loan' && (
              <div className="w-full h-64 bg-[#0a192f] border border-white/10 rounded-2xl p-6 flex flex-col items-center justify-center">
                <div className="bg-[#c5a059]/20 p-4 rounded-2xl inline-block mb-6">
                  <svg className="w-10 h-10 text-[#c5a059]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                </div>
                <p className="text-gray-300 font-medium mb-4">Select a loan type to analyze its terms</p>
                <select
                  value={selectedLoanType}
                  onChange={(e) => setSelectedLoanType(e.target.value)}
                  className="bg-[#0a192f] border border-white/20 rounded-xl px-6 py-3 text-white focus:outline-none focus:border-[#c5a059]/50 focus:ring-2 focus:ring-[#c5a059]/20 min-w-[280px] text-center appearance-none cursor-pointer"
                >
                  <option value="" disabled>Choose loan type...</option>
                  {availableLoans.map(lt => (
                    <option key={lt} value={lt}>{lt}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex justify-between items-center mt-6">
              <p className="text-gray-500 text-sm">
                {inputMode === 'paste'
                  ? `${tosText.length} characters · ${tosText.split(/\s+/).filter(Boolean).length} words`
                  : inputMode === 'upload'
                    ? selectedFile
                      ? `${selectedFile.name} · ${(selectedFile.size / 1024).toFixed(1)} KB`
                      : 'No file selected'
                    : selectedLoanType || 'No loan type selected'
                }
              </p>
              <div className="flex items-center gap-3">
                {/* Show Document — only when a loan is selected */}
                {inputMode === 'loan' && selectedLoanType && (
                  <Button
                    variant="outline"
                    onClick={() => window.open(`http://localhost:8000/loan-document/${encodeURIComponent(selectedLoanType)}`, '_blank')}
                    className="!px-8 !py-4"
                    icon={DocumentIcon}
                  >
                    Show Document
                  </Button>
                )}
                <Button
                  variant="primary"
                  onClick={handleScan}
                  className={`!px-8 !py-4 ${!canScan && !isScanning ? 'opacity-50 cursor-not-allowed' : ''}`}
                  icon={isScanning ? undefined : ScanIcon}
                >
                  {isScanning ? (
                    <span className="flex items-center gap-3">
                      <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Analyzing...
                    </span>
                  ) : 'Scan Document'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Error Display */}
      {error && (
        <section className="py-4">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6 flex items-start gap-4">
              <AlertTriangle className="w-6 h-6 text-red-500 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-lg font-bold text-red-400 mb-1">Analysis Failed</h3>
                <p className="text-gray-300">{error}</p>
                <p className="text-gray-500 text-sm mt-2">Make sure the backend server is running: <code className="bg-white/10 px-2 py-0.5 rounded">cd agentic-shield && uvicorn main:app --port 8000</code></p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Results Section */}
      {scanComplete && (
        <section className="py-16 relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Red Flags */}
            <div className="mb-16">
              <div className="flex items-center gap-4 mb-8">
                <div className="bg-red-500/20 p-3 rounded-2xl">
                  <AlertTriangle className="w-8 h-8 text-red-500" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">Red Flags Detected</h2>
                  <p className="text-gray-400">{redFlags.length} potential GDPR violations found</p>
                </div>
              </div>

              <div className="space-y-4">
                {redFlags.map((flag, idx) => {
                  const colors = severityColors[flag.severity] || severityColors.medium;
                  return (
                    <div
                      key={idx}
                      className={`${colors.bg} ${colors.border} border rounded-2xl p-6`}
                    >
                      <div className="flex items-start justify-between gap-4 mb-4">
                        <div className="flex items-center gap-3">
                          <span className={`${colors.text} ${colors.bg} px-3 py-1 rounded-full text-xs font-bold`}>
                            {colors.label}
                          </span>
                          <h3 className="text-lg font-bold text-white">{flag.title}</h3>
                        </div>
                        {flag.gdprArticle && (
                          <span className="text-sm text-gray-400 bg-white/5 px-3 py-1 rounded-full shrink-0">{flag.gdprArticle}</span>
                        )}
                      </div>
                      <p className="text-gray-300 leading-relaxed">{flag.description}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Generated Email */}
            <div className="bg-gradient-to-br from-[#c5a059]/20 to-[#c5a059]/5 rounded-[2.5rem] border border-[#c5a059]/30 p-8 md:p-12">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                  <div className="bg-[#c5a059] p-3 rounded-2xl">
                    <SendIcon className="w-8 h-8 text-[#0a192f]" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white">Generated GDPR Opt-Out Email</h2>
                    <p className="text-gray-400">Ready to send to the company's Data Protection Officer</p>
                  </div>
                </div>
                <Button
                  variant="primary"
                  onClick={handleSendViaGmail}
                  className="!px-6"
                  icon={SendIcon}
                >
                  Open in Gmail
                </Button>
              </div>

              {/* Recipient Email Input */}
              <div className="mb-6">
                <label className="text-sm text-gray-400 mb-2 block">Recipient Email (leave empty for default: dpo@company.com)</label>
                <input
                  type="email"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  placeholder="e.g. dpo@company.com"
                  className="w-full bg-[#0a192f] border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-gray-500 focus:outline-none focus:border-[#c5a059]/50 focus:ring-2 focus:ring-[#c5a059]/20 text-sm"
                />
              </div>

              <div className="bg-[#0a192f] rounded-2xl p-6 border border-white/10">
                <pre className="text-gray-300 text-sm whitespace-pre-wrap font-mono leading-relaxed">{generatedEmail}</pre>
              </div>

              <div className="mt-8 flex items-center gap-3 text-gray-400">
                <Shield className="w-5 h-5 text-[#c5a059]" />
                <p className="text-sm">This email is based on GDPR Articles 6, 7, 12, 13, 14, 17, 21, 22, and 44-49. Customize the bracketed sections before sending.</p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Proceed to Apply — only for loan mode after scan */}
      {scanComplete && inputMode === 'loan' && selectedLoanType && onApplyLoan && (
        <section className="py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <Button
              variant="primary"
              onClick={() => onApplyLoan(selectedLoanType, loanContractText, redFlags)}
              className="!px-12 !py-5 !text-lg"
            >
              <span className="flex items-center gap-3">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                Proceed to Apply for {selectedLoanType}
              </span>
            </Button>
          </div>
        </section>
      )}

      {/* GDPR Info Section */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">Your <span className="text-[#c5a059]">GDPR Rights</span></h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">Understanding the rights that protect your personal data in the European Union</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: <Eye className="w-6 h-6" />, title: 'Right to Access', desc: 'Request a copy of all personal data a company holds about you.' },
              { icon: <Lock className="w-6 h-6" />, title: 'Right to Erasure', desc: 'Request deletion of your data when no longer necessary.' },
              { icon: <Shield className="w-6 h-6" />, title: 'Right to Object', desc: 'Object to processing for marketing or profiling purposes.' },
              { icon: <DocumentIcon className="w-6 h-6" />, title: 'Right to Portability', desc: 'Receive your data in a portable, machine-readable format.' },
            ].map((right, i) => (
              <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-8 hover:border-[#c5a059]/30 transition-all group">
                <div className="bg-[#c5a059]/20 w-14 h-14 rounded-2xl flex items-center justify-center mb-6 text-[#c5a059] group-hover:bg-[#c5a059] group-hover:text-[#0a192f] transition-all">
                  {right.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{right.title}</h3>
                <p className="text-gray-400 leading-relaxed">{right.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Shield className="w-6 h-6 text-[#c5a059]" />
            <span className="text-xl font-bold text-white">Apex<span className="text-[#c5a059]">Bank</span></span>
          </div>
          <p className="text-gray-500">© 2026 ApexBank. Agentic Contract Shield — Protecting your digital rights.</p>
        </div>
      </footer>
    </div>
  );
};

// --- Loan Application Page ---

interface LoanFormData {
  fullName: string;
  email: string;
  address: string;
  annualIncome: string;
  loanAmount: string;
  loanDuration: string;
}

const LoanApplicationPage = ({ loanType, onBack, onPreview }: { loanType: string; onBack: () => void; onPreview: (formData: LoanFormData) => void }) => {
  const [form, setForm] = useState<LoanFormData>({
    fullName: '',
    email: '',
    address: '',
    annualIncome: '',
    loanAmount: '',
    loanDuration: '',
  });

  const updateField = (field: keyof LoanFormData, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const isValid = Object.values(form).every(v => v.trim() !== '');

  const fields: { key: keyof LoanFormData; label: string; type: string; placeholder: string; icon: string }[] = [
    { key: 'fullName', label: 'Full Name', type: 'text', placeholder: 'John Doe', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
    { key: 'email', label: 'Email Address', type: 'email', placeholder: 'john@example.com', icon: 'M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z' },
    { key: 'address', label: 'Address', type: 'text', placeholder: '123 Main St, City, Country', icon: 'M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z' },
    { key: 'annualIncome', label: 'Annual Income', type: 'text', placeholder: '75,000', icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
    { key: 'loanAmount', label: 'Loan Amount', type: 'text', placeholder: '250,000', icon: 'M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z' },
    { key: 'loanDuration', label: 'Loan Duration (years)', type: 'text', placeholder: '15', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
  ];

  return (
    <div className="min-h-screen bg-[#0a192f]">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0a192f]/90 backdrop-blur-md border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-2">
              <div className="bg-white/5 p-1.5 rounded-lg border border-white/10">
                <Shield className="w-6 h-6 text-[#c5a059]" />
              </div>
              <span className="text-2xl font-bold text-white">Apex<span className="text-[#c5a059]">Bank</span></span>
            </div>
            <button onClick={onBack} className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
              Back to Shield
            </button>
          </div>
        </div>
      </nav>

      <div className="pt-32 pb-16 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#c5a059]/30 bg-[#c5a059]/10 text-sm mb-6 text-[#c5a059]">
            <SparklesIcon className="w-4 h-4" />
            <span>{loanType}</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Loan <span className="text-[#c5a059]">Application</span>
          </h1>
          <p className="text-gray-400 text-lg">Fill in your details to proceed with the {loanType} application</p>
        </div>

        <div className="bg-white/5 rounded-[2.5rem] border border-white/10 p-8 md:p-12">
          <div className="space-y-6">
            {fields.map(({ key, label, type, placeholder, icon }) => (
              <div key={key}>
                <label className="text-sm text-gray-400 mb-2 block font-medium">{label}</label>
                <div className="relative">
                  <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={icon} />
                  </svg>
                  <input
                    type={type}
                    value={form[key]}
                    onChange={(e) => updateField(key, e.target.value)}
                    placeholder={placeholder}
                    className="w-full bg-[#0a192f] border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-white placeholder:text-gray-600 focus:outline-none focus:border-[#c5a059]/50 focus:ring-2 focus:ring-[#c5a059]/20 text-sm transition-all"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Button
              variant="primary"
              onClick={() => isValid && onPreview(form)}
              className={`!px-12 !py-4 !text-lg ${!isValid ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <span className="flex items-center gap-3">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                Preview Contract
              </span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};


// --- Loan Preview Page ---

const LoanPreviewPage = ({ loanType, userData, contractText, onBack, onSuccess }: {
  loanType: string;
  userData: LoanFormData;
  contractText: string;
  onBack: () => void;
  onSuccess: () => void;
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Build personalized header
  const personalizedContract = `
BORROWER DETAILS
─────────────────────────────────────
Full Name:      ${userData.fullName}
Email:          ${userData.email}
Address:        ${userData.address}
Annual Income:  $${userData.annualIncome}
Loan Amount:    $${userData.loanAmount}
Loan Duration:  ${userData.loanDuration} years
─────────────────────────────────────

${contractText}`;

  const handleConfirm = async () => {
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const response = await fetch('http://localhost:8000/submit-loan-application', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          loanType,
          userData,
          generatedContractText: personalizedContract,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => null);
        throw new Error(errData?.detail || `Server error (HTTP ${response.status})`);
      }

      onSuccess();
    } catch (err: any) {
      setSubmitError(err.message || 'Failed to submit application');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a192f]">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0a192f]/90 backdrop-blur-md border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-2">
              <div className="bg-white/5 p-1.5 rounded-lg border border-white/10">
                <Shield className="w-6 h-6 text-[#c5a059]" />
              </div>
              <span className="text-2xl font-bold text-white">Apex<span className="text-[#c5a059]">Bank</span></span>
            </div>
            <button onClick={onBack} className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
              Back to Application
            </button>
          </div>
        </div>
      </nav>

      <div className="pt-32 pb-16 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#c5a059]/30 bg-[#c5a059]/10 text-sm mb-6 text-[#c5a059]">
            <DocumentIcon className="w-4 h-4" />
            <span>Contract Preview — {loanType}</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Review Your <span className="text-[#c5a059]">Contract</span>
          </h1>
          <p className="text-gray-400 text-lg">Please review the personalized contract below before confirming</p>
        </div>

        {/* PDF Preview (iframe) */}
        <div className="bg-white/5 rounded-[2.5rem] border border-white/10 p-8 md:p-12 mb-8">
          <div className="mb-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <DocumentIcon className="w-5 h-5 text-[#c5a059]" />
              Original Loan Document
            </h3>
            <iframe
              src={`http://localhost:8000/loan-document/${encodeURIComponent(loanType)}`}
              className="w-full h-[500px] rounded-2xl border border-white/10 bg-white"
              title="Loan Document PDF"
            />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white mb-4">Personalized Contract Preview</h3>
            <div className="bg-[#0a192f] rounded-2xl p-6 border border-white/10 max-h-[400px] overflow-y-auto">
              <pre className="text-gray-300 text-sm whitespace-pre-wrap font-mono leading-relaxed">{personalizedContract}</pre>
            </div>
          </div>
        </div>

        {/* Error */}
        {submitError && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6 mb-8 flex items-start gap-4">
            <AlertTriangle className="w-6 h-6 text-red-500 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-lg font-bold text-red-400 mb-1">Submission Failed</h3>
              <p className="text-gray-300">{submitError}</p>
            </div>
          </div>
        )}

        {/* Confirm Button */}
        <div className="text-center">
          <Button
            variant="primary"
            onClick={handleConfirm}
            className="!px-12 !py-5 !text-lg"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-3">
                <svg className="animate-spin w-6 h-6" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Submitting...
              </span>
            ) : (
              <span className="flex items-center gap-3">
                <CheckCircle className="w-6 h-6" />
                Confirm & Submit Application
              </span>
            )}
          </Button>
          <p className="text-gray-500 text-sm mt-4">By confirming, you agree to the terms outlined in the contract above.</p>
        </div>
      </div>
    </div>
  );
};


// --- Loan Success Page ---

const LoanSuccessPage = ({ onHome }: { onHome: () => void }) => (
  <div className="min-h-screen bg-[#0a192f] flex items-center justify-center">
    <div className="text-center max-w-lg mx-auto px-4">
      <div className="bg-green-500/20 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8">
        <CheckCircle className="w-14 h-14 text-green-400" />
      </div>
      <h1 className="text-4xl font-bold text-white mb-4">Application <span className="text-[#c5a059]">Submitted!</span></h1>
      <p className="text-gray-400 text-lg mb-8">Your loan application has been successfully submitted. Our team will review it and get back to you within 2-3 business days.</p>
      <Button variant="primary" onClick={onHome} className="!px-10 !py-4">
        <span className="flex items-center gap-2">
          <Shield className="w-5 h-5" />
          Return to Home
        </span>
      </Button>
    </div>
  </div>
);


export default function App() {
  const [view, setView] = useState<'home' | 'signup' | 'login' | 'contract-shield' | 'loan-application' | 'loan-preview' | 'loan-success'>('home');
  const [loanContext, setLoanContext] = useState<{
    loanType: string;
    contractText: string;
    flags: RedFlag[];
    formData?: LoanFormData;
  } | null>(null);

  return (
    <div className="min-h-screen bg-white">
      {view === 'home' && (
        <LandingPage onSignup={() => setView('signup')} onLogin={() => setView('login')} onContractShield={() => setView('contract-shield')} />
      )}
      {view === 'signup' && (
        <SignUpPage onBack={() => setView('home')} onLogin={() => setView('login')} />
      )}
      {view === 'login' && (
        <LoginPage onBack={() => setView('home')} onSignup={() => setView('signup')} />
      )}
      {view === 'contract-shield' && (
        <ContractShieldPage
          onBack={() => setView('home')}
          onApplyLoan={(loanType, contractText, flags) => {
            setLoanContext({ loanType, contractText, flags });
            setView('loan-application');
          }}
        />
      )}
      {view === 'loan-application' && loanContext && (
        <LoanApplicationPage
          loanType={loanContext.loanType}
          onBack={() => setView('contract-shield')}
          onPreview={(formData) => {
            setLoanContext(prev => prev ? { ...prev, formData } : null);
            setView('loan-preview');
          }}
        />
      )}
      {view === 'loan-preview' && loanContext?.formData && (
        <LoanPreviewPage
          loanType={loanContext.loanType}
          userData={loanContext.formData}
          contractText={loanContext.contractText}
          onBack={() => setView('loan-application')}
          onSuccess={() => setView('loan-success')}
        />
      )}
      {view === 'loan-success' && (
        <LoanSuccessPage onHome={() => { setLoanContext(null); setView('home'); }} />
      )}
    </div>
  );
}
