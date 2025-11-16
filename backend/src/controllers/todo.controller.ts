import { Response, NextFunction } from 'express';
import Todo from '../models/Todo.model';
import { AppError } from '../utils/AppError';
import { AuthRequest } from '../middleware/auth.middleware';

// Get all todos for authenticated user
export const getTodos = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const todos = await Todo.find({ user: req.user._id }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: todos.length,
      data: todos,
    });
  } catch (error) {
    next(error);
  }
};

// Get single todo
export const getTodo = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const todo = await Todo.findById(req.params.id);

    if (!todo) {
      return next(new AppError('Todo not found', 404));
    }

    // Make sure user owns the todo
    if (todo.user.toString() !== req.user._id.toString()) {
      return next(new AppError('Not authorized to access this todo', 403));
    }

    res.status(200).json({
      success: true,
      data: todo,
    });
  } catch (error) {
    next(error);
  }
};

// Create todo
export const createTodo = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { title, description } = req.body;

    if (!title) {
      return next(new AppError('Please provide a title', 400));
    }

    const todo = await Todo.create({
      title,
      description,
      user: req.user._id,
    });

    res.status(201).json({
      success: true,
      data: todo,
    });
  } catch (error) {
    next(error);
  }
};

// Update todo
export const updateTodo = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    let todo = await Todo.findById(req.params.id);

    if (!todo) {
      return next(new AppError('Todo not found', 404));
    }

    // Make sure user owns the todo
    if (todo.user.toString() !== req.user._id.toString()) {
      return next(new AppError('Not authorized to update this todo', 403));
    }

    todo = await Todo.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: todo,
    });
  } catch (error) {
    next(error);
  }
};

// Delete todo
export const deleteTodo = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const todo = await Todo.findById(req.params.id);

    if (!todo) {
      return next(new AppError('Todo not found', 404));
    }

    // Make sure user owns the todo
    if (todo.user.toString() !== req.user._id.toString()) {
      return next(new AppError('Not authorized to delete this todo', 403));
    }

    await todo.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Todo deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// Toggle todo completion
export const toggleTodoComplete = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const todo = await Todo.findById(req.params.id);

    if (!todo) {
      return next(new AppError('Todo not found', 404));
    }

    // Make sure user owns the todo
    if (todo.user.toString() !== req.user._id.toString()) {
      return next(new AppError('Not authorized to update this todo', 403));
    }

    todo.completed = !todo.completed;
    await todo.save();

    res.status(200).json({
      success: true,
      data: todo,
    });
  } catch (error) {
    next(error);
  }
};