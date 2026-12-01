import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Wheat,
  CheckCircle2,
  Scale,
  Banknote,
  Truck,
  Upload,
  Phone,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useAgriMart } from '../../contexts/AgriMartContext';
import { IMAGES } from '../../data/mockData';
import { FormInput } from '../../components/forms/FormInput';
import { SelectInput } from '../../components/forms/SelectInput';
import { AgriImage } from '../../components/ui/AgriImage';
import { Breadcrumbs } from '../../components/ui/Breadcrumbs';
import { formatPKR } from '../../lib/utils';

const cropRequestSchema = z.object({
  farmerName: z.string().min(3, 'Farmer name is required'),
  phone: z.string().min(10, 'Valid phone number is required'),
  cnic: z.string().optional(),
  cropType: z.string().min(2, 'Crop type is required'),
  quantity: z.number({ message: 'Quantity is required' }).positive('Quantity must be greater than 0'),
  unit: z.enum(['Maund', 'Kg', 'Ton']),
  expectedPricePerUnit: z.number({ message: 'Expected price is required' }).positive('Expected price must be greater than 0'),
  district: z.string().min(2, 'District is required'),
  village: z.string().min(2, 'City or village is required'),
  quality: z.enum(['Grade A', 'Grade B', 'Standard']),
  moisturePercentage: z.number().min(0).max(50).optional(),
  notes: z.string().optional(),
});

type CropRequestFormValues = z.infer<typeof cropRequestSchema>;

export const CropPurchasePage: React.FC = () => {
  const { submitCropRequest, settings } = useAgriMart();
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CropRequestFormValues>({
    resolver: zodResolver(cropRequestSchema),
    defaultValues: {
      cropType: 'Wheat',
      unit: 'Maund',
      quality: 'Grade A',
      moisturePercentage: 11.5,
    },
  });

  const watchedQty = Number(watch('quantity') || 0);
  const watchedPrice = Number(watch('expectedPricePerUnit') || 0);
  const estimatedValue = watchedQty * watchedPrice;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setUploadedImages((prev) => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const onSubmit = (data: CropRequestFormValues) => {
    const created = submitCropRequest({
      farmerName: data.farmerName,
      phone: data.phone,
      cnic: data.cnic,
      cropType: data.cropType,
      quantity: data.quantity,
      unit: data.unit,
      expectedPricePerUnit: data.expectedPricePerUnit,
      district: data.district,
      village: data.village,
      quality: data.quality,
      moisturePercentage: data.moisturePercentage,
      images: uploadedImages.length > 0 ? uploadedImages : [IMAGES.cropPurchaseWheat],
      notes: data.notes,
    });
    setSubmittedId(created.id);
    reset();
    setUploadedImages([]);
  };

  const cropsPurchased = [
    { name: 'Wheat (گندم)', rate: 'PKR 3,800 – 4,100 / Maund', moisture: 'Max 12% Moisture' },
    { name: 'Basmati Rice (چاول)', rate: 'PKR 4,400 – 4,900 / Maund', moisture: 'Max 14% Moisture' },
    { name: 'Maize / Corn (مکئی)', rate: 'PKR 2,850 – 3,150 / Maund', moisture: 'Max 14% Moisture' },
    { name: 'Seed Cotton (کپاس)', rate: 'PKR 8,200 – 9,000 / Maund', moisture: 'Clean & Dry Lint' },
  ];

  return (
    <div className="bg-[#F7FAF7] min-h-screen pb-12">
      {/* Hero Banner */}
      <section className="relative bg-[#064E2B] text-white overflow-hidden">
        <AgriImage
          src={IMAGES.cropPurchaseWheat}
          alt="Golden wheat grain sacks at AgriMart procurement center"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="relative max-w-[1400px] mx-auto px-4 sm:px-6 py-14 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-bold text-[#FACC15] uppercase tracking-wider">
              Direct Farm-to-Market Procurement
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight text-balance">
              Sell Your Crops to AgriMart
            </h1>
            <p className="text-sm sm:text-base text-[#EAF7EC] max-w-2xl leading-relaxed">
              Skip middlemen and commission agents. AgriMart purchases Wheat, Basmati Rice, Maize, and Cotton directly from Pakistani farmers at transparent digital weighbridge rates with instant bank or cash settlement.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="#farmer-form"
                className="px-6 py-3 rounded-[10px] bg-[#FACC15] hover:bg-yellow-300 text-[#17251C] text-sm font-bold transition-colors"
              >
                Submit Crop Lot Now
              </a>
              <a
                href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                className="px-6 py-3 rounded-[10px] bg-white/10 hover:bg-white/20 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <Phone className="w-4 h-4" />
                <span className="tabular-nums">{settings.phone}</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white text-[#17251C] rounded-[16px] p-6 border border-[#E5E7EB] space-y-3">
            <h2 className="text-base font-bold text-[#064E2B]">Today&rsquo;s Procurement Rates</h2>
            <div className="divide-y divide-[#E5E7EB]">
              {cropsPurchased.map((c) => (
                <div key={c.name} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                  <div>
                    <p className="font-bold text-[#17251C]">{c.name}</p>
                    <p className="text-xs text-[#64748B]">{c.moisture}</p>
                  </div>
                  <span className="text-xs font-bold text-[#087A35] tabular-nums text-right">
                    {c.rate}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 pt-6 space-y-10">
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Crop Purchase' }]} />

        {/* How It Works */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              step: '01. Submit Crop Lot',
              icon: Wheat,
              desc: 'Fill out the farmer form below with crop type, estimated Maund/Kg weight, and sample photos.',
            },
            {
              step: '02. Quality & Weighbridge',
              icon: Scale,
              desc: 'Our procurement team inspects moisture & grain quality and weighs your lot on certified digital scales.',
            },
            {
              step: '03. Instant Settlement',
              icon: Banknote,
              desc: 'Receive full payment via bank transfer or cash counter receipt on the same day with zero hidden cuts.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="bg-white border border-[#E5E7EB] rounded-[14px] p-6 space-y-2.5"
              >
                <div className="w-11 h-11 rounded-[10px] bg-[#EAF7EC] text-[#087A35] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-[#17251C]">{item.step}</h3>
                <p className="text-sm text-[#64748B] leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </section>

        {/* Form + Quality Standards Split */}
        <section id="farmer-form" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Farmer Registration Form */}
          <div className="lg:col-span-8 bg-white border border-[#E5E7EB] rounded-[16px] p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="text-2xl font-extrabold text-[#17251C]">
                Farmer Crop Submission Form
              </h2>
              <p className="text-sm text-[#64748B] mt-1">
                Your submission goes directly to our Admin Procurement Desk for immediate review.
              </p>
            </div>

            {submittedId && (
              <div className="p-4 rounded-[12px] bg-[#EAF7EC] border border-[#BBF7D0] flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#087A35] shrink-0 mt-0.5" />
                <div className="text-sm text-[#064E2B]">
                  <p className="font-bold">Request {submittedId} Received!</p>
                  <p className="mt-0.5">
                    Our Crop Procurement Officer will call you shortly to confirm pickup or godown delivery. You can also view it in Admin → Crop Purchasing.
                  </p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <FormInput
                  label="Farmer Name"
                  placeholder="e.g., Bashir Ahmed"
                  required
                  error={errors.farmerName?.message}
                  {...register('farmerName')}
                />
                <FormInput
                  label="Phone Number"
                  placeholder="+92 300 1234567"
                  required
                  error={errors.phone?.message}
                  {...register('phone')}
                />
                <FormInput
                  label="CNIC (Optional)"
                  placeholder="35302-1234567-1"
                  error={errors.cnic?.message}
                  {...register('cnic')}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <SelectInput
                  label="Crop Type"
                  required
                  options={[
                    { label: 'Wheat (گندم)', value: 'Wheat' },
                    { label: 'Basmati Rice (چاول)', value: 'Basmati Rice' },
                    { label: 'Maize / Corn (مکئی)', value: 'Maize' },
                    { label: 'Cotton (کپاس)', value: 'Cotton' },
                    { label: 'Sugarcane', value: 'Sugarcane' },
                    { label: 'Mustard / Canola', value: 'Mustard' },
                  ]}
                  error={errors.cropType?.message}
                  {...register('cropType')}
                />
                <FormInput
                  label="Crop Quantity"
                  type="number"
                  step="any"
                  placeholder="e.g., 100"
                  required
                  error={errors.quantity?.message}
                  {...register('quantity', { valueAsNumber: true })}
                />
                <SelectInput
                  label="Weight Unit"
                  required
                  options={[
                    { label: 'Maund (40 Kg)', value: 'Maund' },
                    { label: 'Kilogram (Kg)', value: 'Kg' },
                    { label: 'Metric Ton (1000 Kg)', value: 'Ton' },
                  ]}
                  error={errors.unit?.message}
                  {...register('unit')}
                />
                <FormInput
                  label="Expected Price / Unit (PKR)"
                  type="number"
                  placeholder="e.g., 3950"
                  required
                  error={errors.expectedPricePerUnit?.message}
                  {...register('expectedPricePerUnit', { valueAsNumber: true })}
                />
              </div>

              {estimatedValue > 0 && (
                <div className="p-3.5 rounded-[10px] bg-[#EAF7EC] border border-[#BBF7D0] flex items-center justify-between text-sm">
                  <span className="font-semibold text-[#064E2B]">Estimated Lot Value:</span>
                  <span className="font-extrabold text-[#087A35] tabular-nums">
                    {formatPKR(estimatedValue)}
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <FormInput
                  label="District"
                  placeholder="e.g., Okara"
                  required
                  error={errors.district?.message}
                  {...register('district')}
                />
                <FormInput
                  label="City / Village / Chak"
                  placeholder="e.g., Renala Khurd"
                  required
                  error={errors.village?.message}
                  {...register('village')}
                />
                <SelectInput
                  label="Crop Quality"
                  required
                  options={[
                    { label: 'Grade A (Clean & Dry)', value: 'Grade A' },
                    { label: 'Grade B (Standard)', value: 'Grade B' },
                    { label: 'Standard', value: 'Standard' },
                  ]}
                  error={errors.quality?.message}
                  {...register('quality')}
                />
                <FormInput
                  label="Moisture % (Optional)"
                  type="number"
                  step="0.1"
                  placeholder="11.5"
                  error={errors.moisturePercentage?.message}
                  {...register('moisturePercentage', {
                    setValueAs: (v) => (v === '' || Number.isNaN(Number(v)) ? undefined : Number(v)),
                  })}
                />
              </div>

              {/* Image Upload Preview */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-[#17251C]">
                  Upload Crop Images (Optional)
                </label>
                <div className="border-2 border-dashed border-[#E5E7EB] rounded-[12px] p-4 bg-[#F7FAF7] text-center">
                  <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-[8px] bg-white border border-[#E5E7EB] text-sm font-semibold text-[#087A35] hover:bg-[#EAF7EC] transition-colors">
                    <Upload className="w-4 h-4" />
                    <span>Choose Crop Photos</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                  <p className="text-xs text-[#64748B] mt-1.5">
                    Attach clear daylight photos of grain or sacks for faster rate approval.
                  </p>

                  {uploadedImages.length > 0 && (
                    <div className="flex flex-wrap gap-3 mt-4 justify-center">
                      {uploadedImages.map((src, idx) => (
                        <div key={idx} className="relative w-20 h-20 rounded-[8px] overflow-hidden border border-[#E5E7EB]">
                          <img src={src} alt={`Uploaded crop ${idx + 1}`} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() =>
                              setUploadedImages((prev) => prev.filter((_, i) => i !== idx))
                            }
                            aria-label="Remove uploaded image"
                            className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 text-white flex items-center justify-center"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-[#17251C]">
                  Additional Notes
                </label>
                <textarea
                  rows={3}
                  placeholder="Harvest date, storage location, loader access..."
                  className="w-full px-3.5 py-2.5 text-sm text-[#17251C] bg-white border border-[#E5E7EB] rounded-[10px] outline-none focus:border-[#087A35]"
                  {...register('notes')}
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto px-8 py-3.5 rounded-[10px] bg-[#087A35] hover:bg-[#064E2B] text-white text-sm font-semibold transition-colors"
              >
                {isSubmitting ? 'Submitting Request...' : 'Submit Crop Sale Request'}
              </button>
            </form>
          </div>

          {/* Quality Standards & Procurement Contact */}
          <aside className="lg:col-span-4 space-y-5">
            <div className="bg-white border border-[#E5E7EB] rounded-[14px] p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-[#087A35]" />
                <h3 className="text-base font-bold text-[#17251C]">Quality Standards</h3>
              </div>
              <ul className="space-y-2.5 text-sm text-[#64748B]">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                  <span>Moisture below 12% for Wheat and 14% for Basmati Rice &amp; Maize.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                  <span>Foreign matter &amp; chaff under 1.5% for Grade A pricing.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                  <span>Free from insect infestation or mold discoloration.</span>
                </li>
              </ul>
            </div>

            <div className="bg-[#064E2B] text-white rounded-[14px] p-6 space-y-3">
              <div className="flex items-center gap-2.5">
                <Truck className="w-5 h-5 text-[#FACC15]" />
                <h3 className="text-base font-bold">Need Farm Pickup?</h3>
              </div>
              <p className="text-xs text-[#EAF7EC]/85 leading-relaxed">
                For lots exceeding 50 Maund, AgriMart arranges loader transport directly from your Chak or farm gate across Punjab.
              </p>
              <div className="pt-2 border-t border-white/15 text-xs space-y-1">
                <p className="font-semibold text-[#FACC15]">Procurement Desk</p>
                <p className="tabular-nums">{settings.phone}</p>
                <p>{settings.address}</p>
              </div>
            </div>
          </aside>
        </section>
      </div>
    </div>
  );
};
