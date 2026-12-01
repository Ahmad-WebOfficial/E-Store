import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock, Sprout, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useAgriMart } from '../../contexts/AgriMartContext';

export const UserFooter: React.FC = () => {
  const { settings } = useAgriMart();
  const [email, setEmail] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      toast.error('Please enter a valid email address.');
      return;
    }
    toast.success('Subscribed! You will receive seasonal AgriMart updates and crop rates.');
    setEmail('');
  };

  return (
    <>
      <footer className="bg-[#064E2B] text-white mt-16">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
            {/* Brand Info */}
            <div className="lg:col-span-1 space-y-3">
              <Link to="/" className="inline-flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-[10px] bg-[#087A35] flex items-center justify-center">
                  <Sprout className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-lg font-extrabold leading-none">{settings.businessName}</p>
                  <p className="text-[11px] text-[#EAF7EC]/80 mt-0.5">{settings.tagline}</p>
                </div>
              </Link>
              <p className="text-xs text-[#EAF7EC]/80 leading-relaxed">
                Your trusted partner in agriculture. Certified seeds, fertilizers, and sprays for a prosperous harvest across Pakistan.
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-sm font-bold mb-3.5 text-white">Quick Links</h4>
              <ul className="space-y-2 text-xs text-[#EAF7EC]/85">
                <li>
                  <Link to="/" className="hover:text-[#FACC15] transition-colors">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/shop" className="hover:text-[#FACC15] transition-colors">
                    Shop All Products
                  </Link>
                </li>
                <li>
                  <Link to="/crop-purchase" className="hover:text-[#FACC15] transition-colors">
                    Crop Purchase
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="hover:text-[#FACC15] transition-colors">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-[#FACC15] transition-colors">
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>

            {/* Our Services */}
            <div>
              <h4 className="text-sm font-bold mb-3.5 text-white">Our Services</h4>
              <ul className="space-y-2 text-xs text-[#EAF7EC]/85">
                <li>
                  <Link to="/shop?category=Seeds" className="hover:text-[#FACC15] transition-colors">
                    Certified Seeds
                  </Link>
                </li>
                <li>
                  <Link to="/shop?category=Fertilizers" className="hover:text-[#FACC15] transition-colors">
                    Soil Fertilizers
                  </Link>
                </li>
                <li>
                  <Link to="/shop?category=Sprays" className="hover:text-[#FACC15] transition-colors">
                    Crop Protection Sprays
                  </Link>
                </li>
                <li>
                  <Link to="/account" className="hover:text-[#FACC15] transition-colors">
                    Track Orders
                  </Link>
                </li>
                <li>
                  <Link to="/admin/pos" className="hover:text-[#FACC15] transition-colors">
                    POS & Admin Portal
                  </Link>
                </li>
              </ul>
            </div>

            {/* Contact Us */}
            <div>
              <h4 className="text-sm font-bold mb-3.5 text-white">Contact Us</h4>
              <ul className="space-y-2.5 text-xs text-[#EAF7EC]/85">
                <li className="flex items-start gap-2">
                  <Phone className="w-3.5 h-3.5 mt-0.5 text-[#FACC15] shrink-0" />
                  <span className="tabular-nums">{settings.phone}</span>
                </li>
                <li className="flex items-start gap-2">
                  <Mail className="w-3.5 h-3.5 mt-0.5 text-[#FACC15] shrink-0" />
                  <span>{settings.email}</span>
                </li>
                <li className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 mt-0.5 text-[#FACC15] shrink-0" />
                  <span>{settings.address}</span>
                </li>
                <li className="flex items-start gap-2">
                  <Clock className="w-3.5 h-3.5 mt-0.5 text-[#FACC15] shrink-0" />
                  <span>{settings.hours}</span>
                </li>
              </ul>
            </div>

            {/* Subscribe Newsletter */}
            <div>
              <h4 className="text-sm font-bold mb-2 text-white">Subscribe Newsletter</h4>
              <p className="text-xs text-[#EAF7EC]/80 mb-3">
                Get latest seasonal offers, mandi crop rates & agri tips.
              </p>
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your Email Address"
                  aria-label="Newsletter email address"
                  className="flex-1 min-w-0 px-3 py-2 rounded-[8px] bg-white text-[#17251C] text-xs outline-none placeholder:text-[#64748B]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-[8px] bg-[#087A35] hover:bg-[#159447] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  Subscribe
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="border-t border-white/10">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#EAF7EC]/75">
            <p>© {new Date().getFullYear()} {settings.businessName}. All Rights Reserved.</p>
            <div className="flex items-center gap-4">
              <Link to="/about" className="hover:text-white transition-colors">
                Quality Policy
              </Link>
              <span>|</span>
              <Link to="/contact" className="hover:text-white transition-colors">
                Terms &amp; Conditions
              </Link>
              <span>|</span>
              <Link to="/contact" className="hover:text-white transition-colors">
                Refund Policy
              </Link>
            </div>
          </div>
        </div>
      </footer>

      {/* WhatsApp Floating Support Button */}
      <button
        type="button"
        onClick={() =>
          toast.info(`WhatsApp Farmer Support: Message ${settings.phone} for instant agri assistance.`)
        }
        aria-label="WhatsApp Farmer Support"
        className="fixed bottom-5 right-5 z-30 h-12 px-4 rounded-full bg-[#16A34A] hover:bg-[#087A35] text-white shadow-lg flex items-center gap-2 font-semibold text-sm transition-transform hover:scale-105"
      >
        <MessageCircle className="w-5 h-5" />
        <span className="hidden sm:inline">WhatsApp Support</span>
      </button>
    </>
  );
};
