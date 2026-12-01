import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Sprout, CheckCircle2, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { useAgriMart } from '../../contexts/AgriMartContext';
import { FormInput } from '../../components/forms/FormInput';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(4, 'Password must be at least 4 characters'),
});

const registerSchema = z.object({
  name: z.string().min(3, 'Full name is required'),
  email: z.string().email('Enter a valid email address'),
  phone: z.string().min(10, 'Valid phone number is required'),
  city: z.string().min(2, 'City is required'),
  address: z.string().min(6, 'Address is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const LoginPage: React.FC = () => {
  const { loginUser } = useAgriMart();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: 'ahmed.raza@agrifarm.pk', password: 'password123' },
  });

  const onSubmit = (data: z.infer<typeof loginSchema>) => {
    loginUser(data.email);
    navigate('/account');
  };

  return (
    <div className="bg-[#F7FAF7] min-h-[75vh] py-12 px-4 flex items-center justify-center">
      <div className="w-full max-w-md bg-white border border-[#E5E7EB] rounded-[16px] p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-11 h-11 rounded-[12px] bg-[#087A35] text-white flex items-center justify-center mx-auto">
            <Sprout className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#17251C]">Welcome Back</h1>
          <p className="text-sm text-[#64748B]">Sign in to manage orders, wishlist, and crop sales</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormInput
            label="Email Address"
            type="email"
            required
            error={errors.email?.message}
            {...register('email')}
          />
          <FormInput
            label="Password"
            type="password"
            required
            error={errors.password?.message}
            {...register('password')}
          />

          <div className="flex items-center justify-between text-xs">
            <Link to="/forgot-password" className="font-semibold text-[#087A35] hover:underline">
              Forgot Password?
            </Link>
            <Link to="/admin" className="font-semibold text-[#64748B] hover:text-[#17251C]">
              Go to Admin Portal →
            </Link>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-[10px] bg-[#087A35] hover:bg-[#064E2B] text-white text-sm font-semibold transition-colors"
          >
            Sign In
          </button>
        </form>

        <p className="text-center text-sm text-[#64748B]">
          New to AgriMart?{' '}
          <Link to="/register" className="font-bold text-[#087A35] hover:underline">
            Create an Account
          </Link>
        </p>
      </div>
    </div>
  );
};

export const RegisterPage: React.FC = () => {
  const { registerUser } = useAgriMart();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = (data: z.infer<typeof registerSchema>) => {
    registerUser({
      name: data.name,
      email: data.email,
      phone: data.phone,
      city: data.city,
      address: data.address,
    });
    navigate('/account');
  };

  return (
    <div className="bg-[#F7FAF7] min-h-[75vh] py-12 px-4 flex items-center justify-center">
      <div className="w-full max-w-lg bg-white border border-[#E5E7EB] rounded-[16px] p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-1">
          <h1 className="text-2xl font-extrabold text-[#17251C]">Create Farmer / Customer Account</h1>
          <p className="text-sm text-[#64748B]">Order agri inputs faster with saved delivery addresses</p>
        </div>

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
              placeholder="ali@agrifarm.pk"
              required
              error={errors.email?.message}
              {...register('email')}
            />
            <FormInput
              label="City"
              placeholder="Okara"
              required
              error={errors.city?.message}
              {...register('city')}
            />
          </div>
          <FormInput
            label="Complete Address"
            placeholder="Chak / Street, Tehsil, District"
            required
            error={errors.address?.message}
            {...register('address')}
          />
          <FormInput
            label="Password"
            type="password"
            placeholder="Min 6 characters"
            required
            error={errors.password?.message}
            {...register('password')}
          />

          <button
            type="submit"
            className="w-full py-3 rounded-[10px] bg-[#087A35] hover:bg-[#064E2B] text-white text-sm font-semibold transition-colors"
          >
            Create Account
          </button>
        </form>

        <p className="text-center text-sm text-[#64748B]">
          Already registered?{' '}
          <Link to="/login" className="font-bold text-[#087A35] hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) {
      toast.error('Please enter a valid email address.');
      return;
    }
    setSent(true);
    toast.success('Reset link sent to your email.');
  };

  return (
    <div className="bg-[#F7FAF7] min-h-[70vh] py-12 px-4 flex items-center justify-center">
      <div className="w-full max-w-md bg-white border border-[#E5E7EB] rounded-[16px] p-6 sm:p-8 space-y-5">
        <h1 className="text-2xl font-extrabold text-[#17251C]">Forgot Password</h1>
        {sent ? (
          <div className="space-y-4">
            <div className="p-4 rounded-[12px] bg-[#EAF7EC] text-[#064E2B] text-sm flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-[#087A35] shrink-0" />
              <span>
                If an account exists for <strong>{email}</strong>, a password reset link has been prepared.
              </span>
            </div>
            <Link
              to="/reset-password"
              className="block w-full py-3 text-center rounded-[10px] bg-[#087A35] text-white text-sm font-semibold hover:bg-[#064E2B]"
            >
              Continue to Reset Password
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSend} className="space-y-4">
            <p className="text-sm text-[#64748B]">
              Enter your registered email address and we will help you reset your password.
            </p>
            <FormInput
              label="Email Address"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
            />
            <button
              type="submit"
              className="w-full py-3 rounded-[10px] bg-[#087A35] hover:bg-[#064E2B] text-white text-sm font-semibold"
            >
              Send Reset Instructions
            </button>
          </form>
        )}
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#64748B] hover:text-[#17251C]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Login</span>
        </Link>
      </div>
    </div>
  );
};

export const ResetPasswordPage: React.FC = () => {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const navigate = useNavigate();

  const handleReset = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirm) {
      toast.error('Passwords do not match.');
      return;
    }
    toast.success('Password updated! You can now sign in.');
    navigate('/login');
  };

  return (
    <div className="bg-[#F7FAF7] min-h-[70vh] py-12 px-4 flex items-center justify-center">
      <div className="w-full max-w-md bg-white border border-[#E5E7EB] rounded-[16px] p-6 sm:p-8 space-y-5">
        <h1 className="text-2xl font-extrabold text-[#17251C]">Reset Password</h1>
        <form onSubmit={handleReset} className="space-y-4">
          <FormInput
            label="New Password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 6 characters"
          />
          <FormInput
            label="Confirm New Password"
            type="password"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Re-enter new password"
          />
          <button
            type="submit"
            className="w-full py-3 rounded-[10px] bg-[#087A35] hover:bg-[#064E2B] text-white text-sm font-semibold"
          >
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
};
