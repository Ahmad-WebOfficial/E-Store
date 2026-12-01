import React from 'react';
import { Link } from 'react-router-dom';
import { Sprout, ShieldCheck, Users, Award, ArrowRight } from 'lucide-react';
import { IMAGES } from '../../data/mockData';
import { AgriImage } from '../../components/ui/AgriImage';
import { Breadcrumbs } from '../../components/ui/Breadcrumbs';

export const AboutPage: React.FC = () => {
  return (
    <div className="bg-[#F7FAF7] min-h-screen py-8">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 space-y-10">
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'About Us' }]} />

        {/* Intro Split */}
        <section className="bg-white border border-[#E5E7EB] rounded-[16px] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs font-bold text-[#087A35] uppercase tracking-wider">
              About AgriMart Pakistan
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#17251C] leading-tight text-balance">
              Empowering Farmers From Sowing to Harvest
            </h1>
            <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
              AgriMart was built in the heart of Punjab&rsquo;s agricultural belt in Renala Khurd, Okara with one clear purpose: give Pakistani farmers direct access to genuine certified seeds, authentic fertilizers, and crop protection sprays—while offering fair, transparent procurement rates when harvest arrives.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/shop"
                className="px-5 py-2.5 rounded-[10px] bg-[#087A35] hover:bg-[#064E2B] text-white text-sm font-semibold inline-flex items-center gap-2"
              >
                <span>Browse Products</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/crop-purchase"
                className="px-5 py-2.5 rounded-[10px] border border-[#E5E7EB] text-[#17251C] text-sm font-semibold hover:bg-[#EAF7EC]"
              >
                Sell Crops to Us
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6 rounded-[14px] overflow-hidden border border-[#E5E7EB] aspect-[4/3]">
            <AgriImage
              src={IMAGES.heroFarmer}
              alt="Pakistani farmer in green wheat field"
              className="w-full h-full object-cover"
            />
          </div>
        </section>

        {/* Mission & Vision */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-[#E5E7EB] rounded-[14px] p-7 space-y-3">
            <h2 className="text-xl font-bold text-[#064E2B]">Our Mission</h2>
            <p className="text-sm text-[#64748B] leading-relaxed">
              To eliminate counterfeit agri-inputs and unfair middleman deductions by connecting farmers directly to laboratory-verified seeds, authentic fertilizers, and transparent digital grain procurement.
            </p>
          </div>
          <div className="bg-white border border-[#E5E7EB] rounded-[14px] p-7 space-y-3">
            <h2 className="text-xl font-bold text-[#064E2B]">Our Vision</h2>
            <p className="text-sm text-[#64748B] leading-relaxed">
              A prosperous agricultural ecosystem across Pakistan where every grower achieves higher per-acre yields and receives immediate, fair value for every maund harvested.
            </p>
          </div>
        </section>

        {/* Values & Why Choose AgriMart */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: ShieldCheck,
              title: '100% Genuine Batches',
              desc: 'Every seed bag, fertilizer sack, and spray bottle carries verified batch numbers and expiry tracking.',
            },
            {
              icon: Sprout,
              title: 'Agronomy Guidance',
              desc: 'Clear dosage and crop-stage instructions tailored for Pakistani soil and climate conditions.',
            },
            {
              icon: Users,
              title: 'Direct Crop Buying',
              desc: 'We purchase Wheat, Rice, Maize, and Cotton directly from farmers with instant payment.',
            },
            {
              icon: Award,
              title: 'Reliable Dispatch',
              desc: 'Same-day retail POS service and tracked nationwide Cash on Delivery.',
            },
          ].map((val) => {
            const Icon = val.icon;
            return (
              <div
                key={val.title}
                className="bg-white border border-[#E5E7EB] rounded-[14px] p-6 space-y-2.5"
              >
                <div className="w-10 h-10 rounded-[10px] bg-[#EAF7EC] text-[#087A35] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-[#17251C]">{val.title}</h3>
                <p className="text-sm text-[#64748B] leading-relaxed">{val.desc}</p>
              </div>
            );
          })}
        </section>
      </div>
    </div>
  );
};
