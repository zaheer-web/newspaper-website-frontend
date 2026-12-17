import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
  FolderOpen,
  Search,
  RefreshCw,
  Tag,
  FileText,
  CheckCircle2
} from 'lucide-react';

import api from '../api';

export default function Categories() {
  const qc = useQueryClient();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  // Fetch Categories
  const {
    data: categories = [],
    isLoading,
    isError,
    refetch
  } = useQuery({
    queryKey: ['adminCategories'],
    queryFn: () =>
      api.get('/categories').then(r => r.data.items || [])
  });

  // Reset Form
  function resetForm() {
    setName('');
    setDescription('');
    setEditingId(null);
    setError('');
  }

  // Edit Category
  function startEdit(category) {
    setEditingId(category._id);
    setName(category.name || '');
    setDescription(category.description || '');

    setError('');
    setSuccess('');

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  // Add / Update Category
  async function handleSubmit(e) {
    e.preventDefault();

    if (!name.trim()) {
      setError('Category name is required.');
      return;
    }

    setSaving(true);
    setError('');
    setSuccess('');

    const payload = {
      name: name.trim(),
      description: description.trim()
    };

    try {
      if (editingId) {
        // Update Existing Category
        await api.put(`/categories/${editingId}`, payload);

        setSuccess('Category updated successfully!');
      } else {
        // Create New Category
        await api.post('/categories', payload);

        setSuccess('Category created successfully!');
      }

      resetForm();

      await Promise.all([
        qc.invalidateQueries({ queryKey: ['adminCategories'] }),
        qc.invalidateQueries({ queryKey: ['categories'] }),
        qc.invalidateQueries({ queryKey: ['homeCategories'] })
      ]);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Something went wrong. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  }

  // Delete Category
  async function removeCategory(id) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this category?'
    );

    if (!confirmed) return;

    setDeletingId(id);
    setError('');
    setSuccess('');

    try {
      await api.delete(`/categories/${id}`);

      if (editingId === id) {
        resetForm();
      }

      setSuccess('Category deleted successfully!');

      await Promise.all([
        qc.invalidateQueries({ queryKey: ['adminCategories'] }),
        qc.invalidateQueries({ queryKey: ['categories'] }),
        qc.invalidateQueries({ queryKey: ['homeCategories'] })
      ]);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Could not delete category.'
      );
    } finally {
      setDeletingId(null);
    }
  }

  // Search Filter
  const filteredCategories = categories.filter(category =>
    `${category.name} ${category.slug} ${category.description || ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#f7f7f8] p-4 md:p-7">

      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">

        <div>
          <div className="flex items-center gap-2 text-xs text-neutral-500 mb-2">
            <span>Admin</span>
            <span>/</span>
            <span>Content Management</span>
            <span>/</span>
            <span className="text-red-800 font-semibold">
              Categories
            </span>
          </div>

          <h1 className="serif text-3xl md:text-4xl font-bold text-neutral-900">
            Categories
          </h1>

          <p className="text-sm text-neutral-500 mt-2">
            Manage, organize and update your newsroom categories.
          </p>
        </div>

        <button
          onClick={() => {
            resetForm();
            document.getElementById('category-form')?.scrollIntoView({
              behavior: 'smooth'
            });
          }}
          className="flex items-center justify-center gap-2 bg-red-800 hover:bg-red-900 text-white px-5 py-3 text-sm font-bold transition"
        >
          <Plus size={18} />
          Add Category
        </button>

      </div>

      {/* NOTIFICATIONS */}
      {error && (
        <div className="mb-5 p-4 bg-red-50 border border-red-200 text-red-800 text-sm flex items-center justify-between gap-3">
          <span>{error}</span>
          <button onClick={() => setError('')}>
            <X size={18} />
          </button>
        </div>
      )}

      {success && (
        <div className="mb-5 p-4 bg-green-50 border border-green-200 text-green-800 text-sm flex items-center gap-2">
          <CheckCircle2 size={18} />
          {success}
          <button
            onClick={() => setSuccess('')}
            className="ml-auto"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* FORM SECTION */}
      <section
        id="category-form"
        className="bg-white border border-neutral-200 mb-8"
      >

        <div className="border-b border-neutral-200 px-5 md:px-7 py-5 flex items-center gap-3">

          <div className="w-10 h-10 bg-red-50 text-red-800 flex items-center justify-center">
            {editingId ? <Pencil size={19} /> : <Plus size={20} />}
          </div>

          <div>
            <h2 className="font-bold text-lg">
              {editingId ? 'Edit Category' : 'Create New Category'}
            </h2>

            <p className="text-xs text-neutral-500 mt-1">
              {editingId
                ? 'Update your category information.'
                : 'Add a new category to your newsroom.'}
            </p>
          </div>

          {editingId && (
            <span className="ml-auto text-xs font-bold text-red-800 bg-red-50 px-3 py-2">
              EDITING MODE
            </span>
          )}

        </div>

        <form onSubmit={handleSubmit} className="p-5 md:p-7">

          <div className="grid md:grid-cols-2 gap-5">

            {/* CATEGORY NAME */}
            <div>
              <label className="block text-sm font-bold mb-2">
                Category Name <span className="text-red-700">*</span>
              </label>

              <div className="relative">
                <Tag
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
                />

                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. Business, Technology, Lifestyle"
                  className="w-full border border-neutral-300 py-3 pl-10 pr-4 text-sm outline-none focus:border-red-800 transition"
                />
              </div>
            </div>

            {/* DESCRIPTION */}
            <div>
              <label className="block text-sm font-bold mb-2">
                Category Description
              </label>

              <div className="relative">
                <FileText
                  size={17}
                  className="absolute left-3 top-4 text-neutral-400"
                />

                <input
                  type="text"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Enter category description"
                  className="w-full border border-neutral-300 py-3 pl-10 pr-4 text-sm outline-none focus:border-red-800 transition"
                />
              </div>
            </div>

          </div>

          {/* BUTTONS */}
          <div className="flex flex-wrap items-center gap-3 mt-6">

            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 bg-red-800 hover:bg-red-900 disabled:opacity-60 text-white px-6 py-3 text-sm font-bold transition"
            >
              {saving ? (
                <RefreshCw size={17} className="animate-spin" />
              ) : editingId ? (
                <Save size={17} />
              ) : (
                <Plus size={18} />
              )}

              {saving
                ? 'Saving...'
                : editingId
                  ? 'Update Category'
                  : 'Create Category'}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="flex items-center gap-2 border border-neutral-300 px-6 py-3 text-sm font-bold hover:bg-neutral-100 transition"
              >
                <X size={17} />
                Cancel
              </button>
            )}

          </div>

        </form>
      </section>

      {/* CATEGORY LIST */}
      <section className="bg-white border border-neutral-200">

        {/* LIST HEADER */}
        <div className="p-5 md:p-7 border-b border-neutral-200">

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">

            <div>
              <h2 className="text-xl font-bold">
                All Categories
              </h2>

              <p className="text-xs text-neutral-500 mt-1">
                {categories.length} categories available
              </p>
            </div>

            <div className="flex items-center gap-3">

              <div className="relative w-full md:w-72">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search categories..."
                  className="w-full border border-neutral-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-red-800"
                />
              </div>

              <button
                onClick={() => refetch()}
                className="border border-neutral-300 p-2.5 hover:bg-neutral-100"
                title="Refresh categories"
              >
                <RefreshCw size={17} />
              </button>

            </div>

          </div>
        </div>

        {/* LOADING */}
        {isLoading && (
          <div className="py-16 text-center text-neutral-500 text-sm">
            <RefreshCw size={25} className="animate-spin mx-auto mb-3" />
            Loading categories...
          </div>
        )}

        {/* ERROR */}
        {isError && !isLoading && (
          <div className="py-12 text-center">
            <p className="text-red-700 text-sm mb-3">
              Could not load categories.
            </p>

            <button
              onClick={() => refetch()}
              className="text-sm font-bold text-red-800 underline"
            >
              Try Again
            </button>
          </div>
        )}

        {/* EMPTY STATE */}
        {!isLoading && !isError && filteredCategories.length === 0 && (
          <div className="py-16 text-center">

            <FolderOpen
              size={40}
              className="mx-auto text-neutral-300 mb-4"
            />

            <h3 className="font-bold text-lg">
              No Categories Found
            </h3>

            <p className="text-sm text-neutral-500 mt-2">
              {search
                ? 'Try another search term.'
                : 'Create your first category to get started.'}
            </p>

          </div>
        )}

        {/* CATEGORY ITEMS */}
        {!isLoading && !isError && filteredCategories.length > 0 && (

          <div className="divide-y divide-neutral-200">

            {filteredCategories.map((category, index) => (

              <div
                key={category._id}
                className={`p-5 md:px-7 flex flex-col md:flex-row md:items-center justify-between gap-5 transition ${
                  editingId === category._id
                    ? 'bg-red-50/60'
                    : 'hover:bg-neutral-50'
                }`}
              >

                {/* CATEGORY INFO */}
                <div className="flex items-start gap-4 min-w-0">

                  <div className="w-11 h-11 shrink-0 bg-neutral-100 flex items-center justify-center text-neutral-600 font-bold">
                    {String(index + 1).padStart(2, '0')}
                  </div>

                  <div className="min-w-0">

                    <div className="flex items-center flex-wrap gap-2">

                      <h3 className="font-bold text-base text-neutral-900">
                        {category.name}
                      </h3>

                      {editingId === category._id && (
                        <span className="text-[10px] font-bold text-red-800 bg-red-100 px-2 py-1">
                          CURRENTLY EDITING
                        </span>
                      )}

                    </div>

                    <p className="text-xs text-neutral-500 mt-1">
                      /{category.slug}
                    </p>

                    {category.description && (
                      <p className="text-sm text-neutral-600 mt-2 break-words">
                        {category.description}
                      </p>
                    )}

                  </div>

                </div>

                {/* ACTIONS */}
                <div className="flex items-center gap-2 md:shrink-0">

                  <button
                    onClick={() => startEdit(category)}
                    className="flex items-center gap-2 border border-neutral-300 px-4 py-2.5 text-sm font-bold hover:border-red-800 hover:text-red-800 transition"
                  >
                    <Pencil size={15} />
                    Edit
                  </button>

                  <button
                    onClick={() => removeCategory(category._id)}
                    disabled={deletingId === category._id}
                    className="flex items-center gap-2 border border-red-200 text-red-700 px-4 py-2.5 text-sm font-bold hover:bg-red-50 transition disabled:opacity-50"
                  >
                    {deletingId === category._id ? (
                      <RefreshCw size={15} className="animate-spin" />
                    ) : (
                      <Trash2 size={15} />
                    )}

                    Delete
                  </button>

                </div>

              </div>

            ))}

          </div>
        )}

        {/* FOOTER */}
        {!isLoading && !isError && categories.length > 0 && (
          <div className="border-t border-neutral-200 bg-neutral-50 px-5 md:px-7 py-4 text-xs text-neutral-500">
            Showing {filteredCategories.length} of {categories.length} categories
          </div>
        )}

      </section>

    </div>
  );
}