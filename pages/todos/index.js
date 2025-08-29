import { useState, useEffect, useCallback } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import TodoItem from '../../components/TodoItem';
import TodoForm from '../../components/TodoForm';
import Pagination from '../../components/Pagination';
import ConfirmationModal from '../../components/ConfirmationModal';

export default function TodosPage({ initialTodos, initialCounts, initialPage = 1 }) {
  const [todos, setTodos] = useState(initialTodos?.data || []);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [totalPages, setTotalPages] = useState(initialTodos?.totalPages || 1);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const [todoCounts, setTodoCounts] = useState(initialCounts || { all: 0, pending: 0, completed: 0 });
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, todoId: null, todoTitle: '' });

  const fetchTodos = useCallback(async (page = 1, status = 'all') => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`/api/todos?page=${page}&limit=10&status=${status}`);
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch todos');
      }
      
      setTodos(data.data);
      setTotalPages(data.totalPages);
      setCurrentPage(data.page);
    } catch (err) {
      setError('Failed to fetch todos');
      console.error('Error fetching todos:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchTodoCounts = useCallback(async () => {
    try {
      const response = await fetch('/api/todos/counts');
      const counts = await response.json();
      setTodoCounts(counts);
    } catch (err) {
      console.error('Error fetching todo counts:', err);
    }
  }, []);

  const handleCreateTodo = async (title, description) => {
    try {
      setCreating(true);
      const response = await fetch('/api/todos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title, description }),
      });

      if (!response.ok) {
        throw new Error('Failed to create todo');
      }

      // Refreshing the current page to show the new todo
      await fetchTodos(currentPage, activeTab);
      await fetchTodoCounts();
    } catch (err) {
      setError('Failed to create todo');
      console.error('Error creating todo:', err);
    } finally {
      setCreating(false);
    }
  };

  const handleToggleTodo = async (id, completed) => {
    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ completed }),
      });

      if (!response.ok) {
        throw new Error('Failed to update todo');
      }

      setTodos(prev => prev.map(todo => 
        todo.id === id ? { ...todo, completed } : todo
      ));
      await fetchTodoCounts();
    } catch (err) {
      setError('Failed to update todo');
      console.error('Error updating todo:', err);
    }
  };

  const handleUpdateTodo = async (id, title, description) => {
    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title, description }),
      });

      if (!response.ok) {
        throw new Error('Failed to update todo');
      }

      setTodos(prev => prev.map(todo => 
        todo.id === id ? { ...todo, title, description } : todo
      ));
      await fetchTodoCounts();
    } catch (err) {
      setError('Failed to update todo');
      console.error('Error updating todo:', err);
    }
  };

  const handleDeleteTodo = async (id) => {
    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete todo');
      }

      setTodos(prev => prev.filter(todo => todo.id !== id));
      await fetchTodoCounts();
      setDeleteModal({ isOpen: false, todoId: null, todoTitle: '' });
    } catch (err) {
      setError('Failed to delete todo');
      console.error('Error deleting todo:', err);
    }
  };

  const openDeleteModal = (id, title) => {
    setDeleteModal({ isOpen: true, todoId: id, todoTitle: title });
  };

  const closeDeleteModal = () => {
    setDeleteModal({ isOpen: false, todoId: null, todoTitle: '' });
  };

  const confirmDelete = () => {
    if (deleteModal.todoId) {
      handleDeleteTodo(deleteModal.todoId);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    fetchTodos(1, tab);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    fetchTodos(page, activeTab);
  };

  const getTabCount = (tabId) => {
    switch (tabId) {
      case 'all': return todoCounts.all;
      case 'pending': return todoCounts.pending;
      case 'completed': return todoCounts.completed;
      default: return 0;
    }
  };

  const tabs = [
    { id: 'all', name: 'All', icon: 'M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2' },
    { id: 'pending', name: 'Pending', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
    { id: 'completed', name: 'Completed', icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' },
  ];

  return (
    <>
      <Head>
        <title>My Todos - Todo App</title>
        <meta name="description" content="Manage your todos efficiently" />
      </Head>

      <div className="min-h-screen bg-gray-50">
        {/* Navigation */}
        <nav className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex items-center">
                <Link href="/" className="flex items-center space-x-2">
                  <svg className="h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  <span className="text-xl font-bold text-gray-900">TodoApp</span>
                </Link>
              </div>
              <div className="flex items-center space-x-4">
                <Link
                  href="/"
                  className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  Home
                </Link>
              </div>
            </div>
          </div>
        </nav>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">My Todos</h1>
            <p className="text-gray-600">Organize your tasks and boost your productivity</p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-md p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-red-800">{error}</p>
                </div>
              </div>
            </div>
          )}

          {/* Add Todo Form */}
          <TodoForm onSubmit={handleCreateTodo} loading={creating} />

          {/* Tabs */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
            <div className="border-b border-gray-200">
              <nav className="-mb-px flex space-x-8 px-6" aria-label="Tabs">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => handleTabChange(tab.id)}
                    className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={tab.icon} />
                    </svg>
                    <span>{tab.name}</span>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        activeTab === tab.id
                          ? 'bg-blue-100 text-blue-600'
                          : 'bg-gray-100 text-gray-900'
                      }`}
                    >
                      {getTabCount(tab.id)}
                    </span>
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Todos List */}
          <div className="space-y-4">
            {loading ? (
              <div className="text-center py-12">
                <svg className="animate-spin h-8 w-8 text-blue-600 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <p className="mt-2 text-gray-600">Loading todos...</p>
              </div>
            ) : todos.length === 0 ? (
              <div className="text-center py-12">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                <h3 className="mt-2 text-sm font-medium text-gray-900">
                  {activeTab === 'all' && 'No todos yet'}
                  {activeTab === 'pending' && 'No pending todos'}
                  {activeTab === 'completed' && 'No completed todos'}
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  {activeTab === 'all' && 'Get started by creating a new todo.'}
                  {activeTab === 'pending' && 'All your todos are completed! Great job!'}
                  {activeTab === 'completed' && 'Complete some todos to see them here.'}
                </p>
              </div>
            ) : (
              todos.map((todo) => (
                <TodoItem
                  key={todo.id}
                  todo={todo}
                  onToggle={handleToggleTodo}
                  onDelete={openDeleteModal}
                  onUpdate={handleUpdateTodo}
                />
              ))
            )}
          </div>

          {/* Pagination - Only show for "All" tab */}
          {activeTab === 'all' && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          )}

          {/* Confirmation Modal */}
          <ConfirmationModal
            isOpen={deleteModal.isOpen}
            onClose={closeDeleteModal}
            onConfirm={confirmDelete}
            title="Delete Todo"
            message={`Are you sure you want to delete "${deleteModal.todoTitle}"? This action cannot be undone.`}
            confirmText="Delete"
            cancelText="Cancel"
          />
        </div>
      </div>
    </>
  );
}

// Server Side Rendering
export async function getServerSideProps({ query }) {
  try {
    const { page = 1, status = 'all' } = query;
    
    // Fetch initial todos data on the server
    const todosResponse = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/todos?page=${page}&limit=10&status=${status}`);
    const initialTodos = await todosResponse.json();

    // Fetch initial counts
    const countsResponse = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/todos/counts`);
    const initialCounts = await countsResponse.json();

    return {
      props: {
        initialTodos,
        initialCounts,
        initialPage: parseInt(page)
      }
    };
  } catch (error) {
    console.error('Error in getServerSideProps:', error);
    return {
      props: {
        initialTodos: { data: [], total: 0, page: 1, totalPages: 1 },
        initialCounts: { all: 0, pending: 0, completed: 0 },
        initialPage: 1
      }
    };
  }
}
