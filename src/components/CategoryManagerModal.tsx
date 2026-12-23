import React, { useState } from 'react';
import { X, Plus, Edit2, Trash2, Check, RotateCcw, Tags } from 'lucide-react';
import { BlogCategory } from '../types/journal';
import { DEFAULT_CATEGORIES } from '../lib/storage';

interface CategoryManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: BlogCategory[];
  onSaveCategories: (updated: BlogCategory[]) => void;
}

export const CategoryManagerModal: React.FC<CategoryManagerModalProps> = ({
  isOpen,
  onClose,
  categories,
  onSaveCategories,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingLabel, setEditingLabel] = useState('');
  const [newLabel, setNewLabel] = useState('');

  if (!isOpen) return null;

  const handleStartEdit = (cat: BlogCategory) => {
    setEditingId(cat.id);
    setEditingLabel(cat.label);
  };

  const handleSaveEdit = (id: string) => {
    if (!editingLabel.trim()) return;
    const updated = categories.map((c) =>
      c.id === id ? { ...c, label: editingLabel.trim() } : c
    );
    onSaveCategories(updated);
    setEditingId(null);
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim()) return;

    const safeId = newLabel
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/(^_|_$)/g, '');

    // Avoid duplicate IDs
    const finalId = safeId || `cat_${Date.now()}`;
    if (categories.some((c) => c.id === finalId)) {
      alert('Ya existe una categoría con ese nombre.');
      return;
    }

    const updated = [...categories, { id: finalId, label: newLabel.trim() }];
    onSaveCategories(updated);
    setNewLabel('');
  };

  const handleDeleteCategory = (id: string) => {
    if (categories.length <= 1) {
      alert('Debes tener al menos una categoría en tu blog.');
      return;
    }
    if (window.confirm('¿Deseas eliminar esta categoría?')) {
      const updated = categories.filter((c) => c.id !== id);
      onSaveCategories(updated);
    }
  };

  const handleResetDefaults = () => {
    if (window.confirm('¿Restablecer las categorías originales (Pensamientos, Ideas, Diario, Ensayos)?')) {
      onSaveCategories(DEFAULT_CATEGORIES);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/60 backdrop-blur-xs p-4 flex items-center justify-center">
      <div className="w-full max-w-md bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-xl p-5 sm:p-6 space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-800 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
              <Tags className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-stone-900 dark:text-stone-100 font-editorial-display">
                Editar Categorías y Títulos
              </h2>
              <p className="text-xs text-stone-500">
                Personaliza las secciones de tu blog personal
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Existing Categories List */}
        <div className="space-y-2">
          <span className="text-xs font-semibold text-stone-600 dark:text-stone-400">
            Tus categorías activas:
          </span>
          <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200/80 dark:border-stone-700/80"
              >
                {editingId === cat.id ? (
                  <div className="flex items-center gap-2 flex-1">
                    <input
                      type="text"
                      value={editingLabel}
                      onChange={(e) => setEditingLabel(e.target.value)}
                      className="text-xs px-2 py-1 bg-white dark:bg-stone-800 border border-amber-500 rounded font-medium flex-1 focus:outline-none text-stone-900 dark:text-stone-100"
                      autoFocus
                    />
                    <button
                      onClick={() => handleSaveEdit(cat.id)}
                      className="p-1 text-emerald-600 hover:text-emerald-700"
                      title="Guardar cambio"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="p-1 text-stone-400 hover:text-stone-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <>
                    <span className="text-xs font-medium text-stone-800 dark:text-stone-200">
                      {cat.label}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleStartEdit(cat)}
                        title="Cambiar título"
                        className="p-1 text-stone-400 hover:text-stone-800 dark:hover:text-stone-200 rounded"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteCategory(cat.id)}
                        title="Eliminar"
                        className="p-1 text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 rounded"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Add New Category Form */}
        <form onSubmit={handleAddCategory} className="space-y-1.5 pt-2 border-t border-stone-100 dark:border-stone-800">
          <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
            Añadir nuevo título o categoría:
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Ej. Poesía, Proyectos, Lecturas..."
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              className="flex-1 text-xs px-3 py-2 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
            <button
              type="submit"
              disabled={!newLabel.trim()}
              className="flex items-center gap-1 px-3 py-2 text-xs font-medium text-white bg-stone-900 dark:bg-stone-100 dark:text-stone-900 rounded-lg hover:bg-stone-800 dark:hover:bg-stone-200 disabled:opacity-40 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Añadir</span>
            </button>
          </div>
        </form>

        {/* Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-stone-100 dark:border-stone-800 text-xs">
          <button
            onClick={handleResetDefaults}
            className="flex items-center gap-1 text-stone-500 hover:text-stone-800 dark:hover:text-stone-300"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Restablecer originales</span>
          </button>

          <button
            onClick={onClose}
            className="px-4 py-1.5 font-medium text-white bg-amber-700 hover:bg-amber-800 dark:bg-amber-600 dark:hover:bg-amber-500 rounded-lg transition-colors"
          >
            Listo
          </button>
        </div>
      </div>
    </div>
  );
};
