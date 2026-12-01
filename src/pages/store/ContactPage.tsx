import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Phone, Mail, MapPin, Clock, Send } from 'lucide-react';
import { toast } from 'sonner';
import { useAgriMart } from '../../contexts/AgriMartContext';
import { FormInput } from '../../components/forms/FormInput';
import { Breadcrumbs } from '../../components/ui/Breadcrumbs';

const contactSchema = z.object({
  name: z.string().min(3, 'Your name is required'),
  phone: z.string().min(10, 'Valid phone number is required'),
  email: z.string().email('Valid email is required'),
  subject: z.string().min(3, 'Subject is required'),
  message: z.string().min(10, 'Please enter your message (at least 10 characters)'),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export const ContactPage: React.FC = () => {
  const { settings } = useAgriMart();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = (data: ContactFormValues) => {
    toast.success(`Thank you ${data.name}! Our agri support desk will reply within 2 hours.`);
    reset();
  };

  return (
    <div className="bg-[#F7FAF7] min-h-screen py-8">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 space-y-8">
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Contact Us' }]} />

        <div>
          <h1 className="text-3xl font-extrabold text-[#17251C]">Contact AgriMart</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Have questions about seed rates, bulk fertilizer orders, or selling your harvest? Reach our team anytime.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Contact Form */}
          <div className="lg:col-span-7 bg-white border border-[#E5E7EB] rounded-[14px] p-6 sm:p-8 space-y-5">
            <h2 className="text-xl font-bold text-[#17251C]">Send Us a Message</h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormInput
                  label="Full Name"
                  placeholder="e.g., Ali Raza"
                  required
                  error={errors.name?.message}
                  {...register('name')}
                />
                <FormInput
                  label="Phone Number"
                  placeholder="+92 300 1234567"
                  required
                  error={errors.phone?.message}
                  {...register('phone')}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormInput
                  label="Email Address"
                  type="email"
                  placeholder="name@example.com"
                  required
                  error={errors.email?.message}
                  {...register('email')}
                />
                <FormInput
                  label="Subject"
                  placeholder="Order / Crop Rate Inquiry"
                  required
                  error={errors.subject?.message}
                  {...register('subject')}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-[#17251C]">
                  Message <span className="text-[#DC2626]">*</span>
                </label>
                <textarea
                  rows={4}
                  placeholder="Write your inquiry..."
                  className="w-full px-3.5 py-2.5 text-sm text-[#17251C] bg-white border border-[#E5E7EB] rounded-[10px] outline-none focus:border-[#087A35]"
                  {...register('message')}
                />
                {errors.message && (
                  <p className="text-xs font-medium text-[#DC2626]">{errors.message.message}</p>
                )}
              </div>
              <button
                type="submit"
                className="px-6 py-3 rounded-[10px] bg-[#087A35] hover:bg-[#064E2B] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <Send className="w-4 h-4" />
                <span>Send Message</span>
              </button>
            </form>
          </div>

          {/* Contact Info + Map Card */}
          <aside className="lg:col-span-5 space-y-5">
            <div className="bg-white border border-[#E5E7EB] rounded-[14px] p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#17251C]">Head Office &amp; Godown</h2>
              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#087A35] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#17251C]">Phone &amp; WhatsApp</p>
                    <p className="text-[#64748B] tabular-nums">{settings.phone}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-[#087A35] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#17251C]">Email Support</p>
                    <p className="text-[#64748B]">{settings.email}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#087A35] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#17251C]">Address</p>
                    <p className="text-[#64748B]">{settings.address}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-[#087A35] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#17251C]">Business Hours</p>
                    <p className="text-[#64748B]">{settings.hours}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Clean Map Card */}
            <div className="bg-[#EAF7EC] border border-[#BBF7D0] rounded-[14px] p-6 space-y-3">
              <div className="flex items-center gap-2 text-[#064E2B]">
                <MapPin className="w-5 h-5 text-[#087A35]" />
                <h3 className="text-base font-bold">Renala Khurd Procurement Hub</h3>
              </div>
              <p className="text-xs text-[#17251C]/80 leading-relaxed">
                Located right on Main GT Road near Ghalla Mandi, Renala Khurd, District Okara—accessible for tractors, trolleys, and freight loaders.
              </p>
              <div className="h-36 rounded-[10px] bg-white border border-[#BBF7D0] flex flex-col items-center justify-center text-center p-4">
                <p className="text-sm font-bold text-[#064E2B]">30.8789° N, 73.5985° E</p>
                <p className="text-xs text-[#64748B] mt-1">
                  Main GT Road, Renala Khurd, District Okara, Punjab
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
