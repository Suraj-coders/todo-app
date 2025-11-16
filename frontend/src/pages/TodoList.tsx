import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  Edit2,
  LogOut,
  Calendar,
} from 'lucide-react';
import { todoSchema, TodoInput, Todo } from '../lib/schemas';
import {
  useTodos,
  useCreateTodo,
  useUpdateTodo,
  useDeleteTodo,
  useToggleTodo,
} from '../hooks/useApi';
import { useAuthStore } from '../store/authStore';

export default function TodoList() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { data: todos, isLoading } = useTodos();
  const createTodo = useCreateTodo();
  const updateTodo = useUpdateTodo();
  const deleteTodo = useDeleteTodo();
  const toggleTodo = useToggleTodo();

  const [editingId, setEditingId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TodoInput>({
    resolver: zodResolver(todoSchema),
  });

  const {
    register: registerEdit,
    handleSubmit: handleSubmitEdit,
    setValue: setEditValue,
    formState: { errors: editErrors },
  } = useForm<TodoInput>({
    resolver: zodResolver(todoSchema),
  });

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const onCreateTodo = (data: TodoInput) => {
    createTodo.mutate(data, {
      onSuccess: () => {
        reset({
        title: '',
        description: '',
      });
      },
    });
  };

  const onUpdateTodo = (id: string, data: TodoInput) => {
    updateTodo.mutate(
      { id, data },
      {
        onSuccess: () => {
          setEditingId(null);
        },
      }
    );
  };

  const startEdit = (todo: Todo) => {
    setEditingId(todo._id);
    setEditValue('title', todo.title);
    setEditValue('description', todo.description || '');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading todos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <nav className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">My Todos</h1>
              <p className="text-sm text-gray-600">Welcome, {user?.name}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center space-x-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <div className="flex space-x-3">
            <input
              {...register('title')}
              type="text"
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleSubmit(onCreateTodo)();
                }
              }}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition"
              placeholder="What needs to be done?"
            />
            <button
              onClick={handleSubmit(onCreateTodo)}
              disabled={createTodo.isPending}
              className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition flex items-center space-x-2 disabled:opacity-50"
            >
              <Plus className="w-5 h-5" />
              <span>Add</span>
            </button>
          </div>
          {errors.title && (
            <p className="mt-2 text-sm text-red-600">{errors.title.message}</p>
          )}
        </div>

        <div className="space-y-3">
          {todos?.map((todo) => (
            <div
              key={todo._id}
              className="bg-white rounded-xl shadow-md p-5 hover:shadow-lg transition"
            >
              {editingId === todo._id ? (
                <div className="space-y-3">
                  <input
                    {...registerEdit('title')}
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="Title"
                  />
                  {editErrors.title && (
                    <p className="text-sm text-red-600">{editErrors.title.message}</p>
                  )}
                  <textarea
                    {...registerEdit('description')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="Description (optional)"
                    rows={2}
                  />
                  <div className="flex space-x-2">
                    <button
                      onClick={handleSubmitEdit((data) => onUpdateTodo(todo._id, data))}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-start space-x-4">
                  <button
                    onClick={() => toggleTodo.mutate(todo._id)}
                    className="mt-1 focus:outline-none"
                  >
                    {todo.completed ? (
                      <CheckCircle2 className="w-6 h-6 text-green-500" />
                    ) : (
                      <Circle className="w-6 h-6 text-gray-400 hover:text-indigo-500 transition" />
                    )}
                  </button>

                  <div className="flex-1">
                    <h3
                      className={`text-lg font-medium ${
                        todo.completed ? 'text-gray-400 line-through' : 'text-gray-800'
                      }`}
                    >
                      {todo.title}
                    </h3>
                    {todo.description && (
                      <p className="text-sm text-gray-600 mt-1">{todo.description}</p>
                    )}
                    <div className="flex items-center space-x-2 mt-2 text-sm text-gray-500">
                      <Calendar className="w-4 h-4" />
                      <span>{new Date(todo.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="flex space-x-2">
                    <button
                      onClick={() => startEdit(todo)}
                      className="p-2 text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                    >
                      <Edit2 className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => deleteTodo.mutate(todo._id)}
                      className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {todos?.length === 0 && (
          <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">No todos yet</h3>
            <p className="text-gray-600">Add your first todo to get started!</p>
          </div>
        )}

        {todos && todos.length > 0 && (
          <div className="mt-6 text-center text-sm text-gray-600">
            <p>
              {todos.filter((t) => !t.completed).length} active •{' '}
              {todos.filter((t) => t.completed).length} completed
            </p>
          </div>
        )}
      </div>
    </div>
  );
}