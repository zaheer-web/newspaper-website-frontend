import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  Plus, Search, Filter, FileText, Pencil, Trash2, ChevronDown,
  X, FolderOpen, RefreshCw
} from 'lucide-react';
import api from '../api';
import './Articles.css';

const getCategoryIds = article => (article.categories || []).map(category =>
  typeof category === 'string' ? category : category?._id
).filter(Boolean);

const getCategoryNames = article => (article.categories || []).map(category =>
  typeof category === 'string' ? '' : category?.name
).filter(Boolean);

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric'
  });
}

function StatusBadge({ status }) {
  const value = status || 'draft';
  return <span className={`articles-status articles-status-${value}`}>{value}</span>;
}

export default function Articles() {
  const queryClient = useQueryClient();
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data: articleData, isLoading, isError, refetch } = useQuery({
    queryKey: ['adminArticles'],
    queryFn: () => api.get('/articles').then(response => response.data),
  });

  const { data: categoryData = [], isLoading: categoriesLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.get('/categories').then(response => response.data.items || []),
  });

  const articles = articleData?.items || [];

  const filteredArticles = useMemo(() => {
    const term = search.trim().toLowerCase();
    return articles.filter(article => {
      const categoryIds = getCategoryIds(article);
      const categoryMatches = categoryFilter === 'all' || categoryIds.includes(categoryFilter);
      const statusMatches = statusFilter === 'all' || (article.status || 'draft') === statusFilter;
      const searchMatches = !term || [
        article.title,
        article.slug,
        article.shortDescription,
        ...(article.tags || []),
        ...getCategoryNames(article)
      ].filter(Boolean).join(' ').toLowerCase().includes(term);
      return categoryMatches && statusMatches && searchMatches;
    });
  }, [articles, categoryFilter, statusFilter, search]);

  const deleteMutation = useMutation({
    mutationFn: id => api.delete(`/articles/${id}`),
    onSuccess: async () => {
      setDeleteTarget(null);
      await queryClient.invalidateQueries({ queryKey: ['adminArticles'] });
      await queryClient.invalidateQueries({ queryKey: ['homeArticles'] });
      await queryClient.invalidateQueries({ queryKey: ['homepageCategorySections'] });
    },
  });

  const counts = useMemo(() => ({
    all: articles.length,
    published: articles.filter(article => article.status === 'published').length,
    draft: articles.filter(article => article.status === 'draft').length,
    scheduled: articles.filter(article => article.status === 'scheduled').length,
  }), [articles]);

  const clearFilters = () => {
    setCategoryFilter('all');
    setStatusFilter('all');
    setSearch('');
  };

  return (
    <div className="articles-admin-page">
      <div className="articles-page-top">
        <div>
          <div className="articles-eyebrow">CONTENT MANAGEMENT / LIBRARY</div>
          <h1>Articles</h1>
          <p>Manage, search and organise all stories from one place.</p>
        </div>
        <Link to="/admin/articles/new" className="articles-add-button">
          <Plus size={17}/> Add Article
        </Link>
      </div>

      <div className="articles-summary-grid">
        <button type="button" className={`articles-summary-card ${statusFilter === 'all' ? 'active' : ''}`} onClick={() => setStatusFilter('all')}>
          <span className="articles-summary-icon"><FileText size={18}/></span>
          <span><small>ALL ARTICLES</small><strong>{counts.all}</strong></span>
        </button>
        <button type="button" className={`articles-summary-card ${statusFilter === 'published' ? 'active' : ''}`} onClick={() => setStatusFilter('published')}>
          <span className="articles-summary-icon published"><FileText size={18}/></span>
          <span><small>PUBLISHED</small><strong>{counts.published}</strong></span>
        </button>
        <button type="button" className={`articles-summary-card ${statusFilter === 'draft' ? 'active' : ''}`} onClick={() => setStatusFilter('draft')}>
          <span className="articles-summary-icon draft"><FileText size={18}/></span>
          <span><small>DRAFTS</small><strong>{counts.draft}</strong></span>
        </button>
        <button type="button" className={`articles-summary-card ${statusFilter === 'scheduled' ? 'active' : ''}`} onClick={() => setStatusFilter('scheduled')}>
          <span className="articles-summary-icon scheduled"><FileText size={18}/></span>
          <span><small>SCHEDULED</small><strong>{counts.scheduled}</strong></span>
        </button>
      </div>

      <section className="articles-library-panel">
        <div className="articles-library-heading">
          <div>
            <h2>All stories</h2>
            <p>
              {categoryFilter === 'all'
                ? 'Choose a category to view only the articles assigned to it.'
                : `Showing stories in ${categoryData.find(category => category._id === categoryFilter)?.name || 'selected category'}.`}
            </p>
          </div>
          <span className="articles-result-count">{filteredArticles.length} {filteredArticles.length === 1 ? 'article' : 'articles'}</span>
        </div>

        <div className="articles-filter-toolbar">
          <label className="articles-search-box">
            <Search size={17}/>
            <input
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search article title, slug or tag…"
              aria-label="Search articles"
            />
            {search && <button type="button" onClick={() => setSearch('')} aria-label="Clear search"><X size={15}/></button>}
          </label>

          <label className="articles-select-wrap">
            <FolderOpen size={16}/>
            <select value={categoryFilter} onChange={event => setCategoryFilter(event.target.value)} disabled={categoriesLoading}>
              <option value="all">All categories</option>
              {categoryData.map(category => (
                <option value={category._id} key={category._id}>{category.name}</option>
              ))}
            </select>
            <ChevronDown size={15}/>
          </label>

          <label className="articles-select-wrap status-select">
            <Filter size={16}/>
            <select value={statusFilter} onChange={event => setStatusFilter(event.target.value)}>
              <option value="all">All statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="scheduled">Scheduled</option>
              <option value="archived">Archived</option>
            </select>
            <ChevronDown size={15}/>
          </label>

          <button type="button" className="articles-reset-button" onClick={clearFilters} title="Clear all filters">
            <RefreshCw size={15}/> Reset
          </button>
        </div>

        {categoryFilter !== 'all' && (
          <div className="articles-active-filter">
            <span>Category filter:</span>
            <strong>{categoryData.find(category => category._id === categoryFilter)?.name}</strong>
            <button type="button" onClick={() => setCategoryFilter('all')} aria-label="Remove category filter"><X size={14}/></button>
          </div>
        )}

        {isLoading ? (
          <div className="articles-empty-state">Loading articles…</div>
        ) : isError ? (
          <div className="articles-empty-state">
            <p>Could not load articles. Check that the backend is running.</p>
            <button type="button" onClick={() => refetch()}>Try again</button>
          </div>
        ) : filteredArticles.length === 0 ? (
          <div className="articles-empty-state">
            <span><FileText size={25}/></span>
            <h3>No articles found</h3>
            <p>{categoryFilter !== 'all' ? 'There are no articles in this category for the selected filters.' : 'Try changing your search or filters.'}</p>
            <button type="button" onClick={clearFilters}>Clear filters</button>
          </div>
        ) : (
          <div className="articles-table-wrap">
            <table className="articles-table">
              <thead>
                <tr>
                  <th>ARTICLE</th>
                  <th>CATEGORY</th>
                  <th>STATUS</th>
                  <th>LAST UPDATED</th>
                  <th className="articles-actions-heading">ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filteredArticles.map(article => (
                  <tr key={article._id}>
                    <td>
                      <div className="articles-title-cell">
                        {article.featuredImage?.url
                          ? <img src={article.featuredImage.url} alt="" loading="lazy"/>
                          : <span className="articles-thumbnail-placeholder"><FileText size={17}/></span>}
                        <div>
                          <strong>{article.title}</strong>
                          <small>/article/{article.slug}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="articles-category-pills">
                        {getCategoryNames(article).length
                          ? getCategoryNames(article).map(name => <span key={name}>{name}</span>)
                          : <span className="uncategorised">Uncategorised</span>}
                      </div>
                    </td>
                    <td><StatusBadge status={article.status}/></td>
                    <td className="articles-date-cell">{formatDate(article.updatedAt || article.createdAt)}</td>
                    <td>
                      <div className="articles-row-actions">
                        <Link to={`/admin/articles/${article._id}`} title="Edit article"><Pencil size={15}/> Edit</Link>
                        <button type="button" onClick={() => setDeleteTarget(article)} title="Delete article"><Trash2 size={15}/> Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {deleteTarget && (
        <div className="articles-modal-backdrop" role="presentation" onMouseDown={event => event.target === event.currentTarget && setDeleteTarget(null)}>
          <div className="articles-confirm-modal" role="dialog" aria-modal="true" aria-labelledby="delete-article-title">
            <span className="articles-delete-icon"><Trash2 size={21}/></span>
            <h2 id="delete-article-title">Delete this article?</h2>
            <p><strong>{deleteTarget.title}</strong> will be permanently deleted. This action cannot be undone.</p>
            {deleteMutation.isError && <p className="articles-delete-error">{deleteMutation.error?.response?.data?.message || 'Unable to delete article. Please try again.'}</p>}
            <div>
              <button type="button" onClick={() => setDeleteTarget(null)} className="articles-cancel-delete">Cancel</button>
              <button type="button" onClick={() => deleteMutation.mutate(deleteTarget._id)} disabled={deleteMutation.isPending} className="articles-confirm-delete">
                {deleteMutation.isPending ? 'Deleting…' : 'Delete article'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
