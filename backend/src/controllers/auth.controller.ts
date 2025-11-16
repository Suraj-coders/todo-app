import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import User from '../models/User.model';
import { AppError } from '../utils/AppError';
import { generateToken } from '../utils/jwt.utils';
import { sendEmail } from '../utils/email.utils';

// Register user
export const register = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { name, email, password } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(new AppError('Email already registered', 400));
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
    });

    // Generate token
    const token = generateToken((user._id as string).toString());

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id as string,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Login user
export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return next(new AppError('Please provide email and password', 400));
    }

    // Check for user
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return next(new AppError('Invalid credentials', 401));
    }

    // Check password
    const isPasswordMatch = await user.comparePassword(password);

    if (!isPasswordMatch) {
      return next(new AppError('Invalid credentials', 401));
    }

    // Generate token
    const token = generateToken((user._id as string).toString());

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id as string,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Forgot password - Send verification code
export const forgotPassword = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return next(new AppError('No user found with that email', 404));
    }

    // Generate 6-digit verification code
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

    // Save code to database with 10 minutes expiry
    user.resetPasswordCode = verificationCode;
    user.resetPasswordExpire = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    await user.save();

    // Send email with verification code
    const message = `Your password reset verification code is: ${verificationCode}\n\nThis code will expire in 10 minutes.\n\nIf you did not request this, please ignore this email.`;

    try {
      await sendEmail({
        email: user.email,
        subject: 'Password Reset Verification Code',
        message,
      });

      res.status(200).json({
        success: true,
        message: 'Verification code sent to email',
      });
    } catch (error) {
      user.resetPasswordCode = undefined;
      user.resetPasswordExpire = undefined;
      await user.save();

      return next(new AppError('Email could not be sent', 500));
    }
  } catch (error) {
    next(error);
  }
};

// Verify reset code
export const verifyResetCode = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { email, code } = req.body;

    if (!email || !code) {
      return next(new AppError('Please provide email and verification code', 400));
    }

    const user = await User.findOne({
      email,
      resetPasswordCode: code,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return next(new AppError('Invalid or expired verification code', 400));
    }

    res.status(200).json({
      success: true,
      message: 'Verification code is valid',
    });
  } catch (error) {
    next(error);
  }
};

// Reset password with verification code
export const resetPassword = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { email, code, password } = req.body;

    if (!email || !code || !password) {
      return next(new AppError('Please provide email, code, and new password', 400));
    }

    const user = await User.findOne({
      email,
      resetPasswordCode: code,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return next(new AppError('Invalid or expired verification code', 400));
    }

    // Set new password
    user.password = password;
    user.resetPasswordCode = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    // Generate token
    const token = generateToken((user._id as string).toString());

    res.status(200).json({
      success: true,
      token,
      message: 'Password reset successful',
      user: {
        id: user._id as string,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    next(error);
  }
};