import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { forgotPasswordSchema, verifyCodeSchema, ForgotPasswordInput, VerifyCodeInput } from '../lib/schemas';
import { useForgotPassword, useVerifyResetCode } from '../hooks/useApi';
import { useState } from 'react';
import axios from 'axios';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  
  const { mutate: sendCode, isPending: isSending, error: sendError } = useForgotPassword();
  const { mutate: verifyCode, isPending: isVerifying, error: verifyError } = useVerifyResetCode();
  
  const {
    register: registerEmail,
    handleSubmit: handleSubmitEmail,
    formState: { errors: emailErrors },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const {
    register: registerCode,
    handleSubmit: handleSubmitCode,
    formState: { errors: codeErrors },
  } = useForm<VerifyCodeInput>({
    resolver: zodResolver(verifyCodeSchema),
  });

  const onSubmitEmail = (data: ForgotPasswordInput) => {
    sendCode(data, {
      onSuccess: () => {
        setEmail(data.email);
        setStep('code');
      },
    });
  };

  const onSubmitCode = (data: VerifyCodeInput) => {
    verifyCode(
      { email, code: data.code },
      {
        onSuccess: () => {
          navigate('/reset-password', { state: { email, code: data.code } });
        },
      }
    );
  };

  if (step === 'code') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-gray-800">Check Your Email</h1>
            <p className="text-gray-600 mt-2">
            Please enter the 6-digit code sent to your email
            </p>
            <p className="text-indigo-600 font-medium">{email}</p>
          </div>

          {verifyError && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
             
        {axios.isAxiosError(verifyError)
      ? verifyError.response?.data?.error || 'Invalid verification code'
      : 'Invalid verification code'}
            </div>
          )}

          <div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Verification Code
                </label>
                <input
                  {...registerCode('code')}
                  type="number"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete="one-time-code"
                  maxLength={6}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition text-center text-2xl tracking-widest font-semibold"
                  placeholder="000000"
                  value={undefined}
                />
                {codeErrors.code && (
                  <p className="mt-1 text-sm text-red-600">{codeErrors.code.message}</p>
                )}
              </div>

              <button
                onClick={handleSubmitCode(onSubmitCode)}
                disabled={isVerifying}
                className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isVerifying ? 'Verifying...' : 'Verify Code'}
              </button>
            </div>
          </div>

          <div className="mt-6 text-center space-y-2">
            <button
              onClick={() => setStep('email')}
              className="text-indigo-600 hover:text-indigo-700 text-sm font-medium"
            >
              Use different email
            </button>
            <div className="text-gray-600 text-sm">
              Didn't receive code?{' '}
              <button
                onClick={handleSubmitEmail(onSubmitEmail)}
                disabled={isSending}
                className="text-indigo-600 hover:text-indigo-700 font-medium"
              >
                Resend
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Reset Password</h1>
          <p className="text-gray-600 mt-2">
            Enter your email to receive a verification code
          </p>
        </div>

        {sendError && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
           
            {axios.isAxiosError(sendError)
      ? sendError.response?.data?.error || 'Failed to send verification code'
      : 'Failed to send verification code'}
            </div>
          )}
         

        <div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <input
                {...registerEmail('email')}
                type="email"
                autoComplete="email"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition"
                placeholder="your@email.com"
              />
              {emailErrors.email && (
                <p className="mt-1 text-sm text-red-600">{emailErrors.email.message}</p>
              )}
            </div>

            <button
              onClick={handleSubmitEmail(onSubmitEmail)}
              disabled={isSending}
              className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSending ? 'Sending...' : 'Send Verification Code'}
            </button>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link
            to="/login"
            className="text-indigo-600 hover:text-indigo-700 text-sm font-medium"
          >
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}