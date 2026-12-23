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
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#0D1522]/65 backdrop-blur-xs p-4 flex items-center justify-center">
      <div className="w-full max-w-md bg-[#FFFDF9] dark:bg-[#131E2E] border border-[#DFD8CB] dark:border-[#24364F] rounded-3xl shadow-xl p-5 sm:p-6 space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#EBE5DA] dark:border-[#21324B] pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-[#EDF2F6] text-[#2C425B] dark:bg-[#1A293D] dark:text-[#C5D5E6]">
              <Tags className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#16243B] dark:text-[#EDF2F7] font-lora">
                Editar Categorías y Títulos
              </h2>
              <p className="text-xs text-[#546E89] dark:text-[#8FA8C3]">
                Personaliza las secciones de tu blog personal
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#6B8098] hover:text-[#16243B] dark:hover:text-[#E9EFF6] rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Existing Categories List */}
        <div className="space-y-2">
          <span className="text-xs font-semibold text-[#334861] dark:text-[#B5C6D8]">
            Tus categorías activas:
          </span>
          <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#F7F3EB] dark:bg-[#19273B] border border-[#DFD8CB] dark:border-[#273B56]"
              >
                {editingId === cat.id ? (
                  <div className="flex items-center gap-2 flex-1">
                    <input
                      type="text"
                      value={editingLabel}
                      onChange={(e) => setEditingLabel(e.target.value)}
                      className="text-xs px-2 py-1 bg-[#FFFDF9] dark:bg-[#131E2E] border border-[#4F6A85] rounded-lg font-medium flex-1 focus:outline-none text-[#16243B] dark:text-[#E9EFF6]"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveEdit(cat.id)}
                      className="p-1 text-[#2D6A56] dark:text-[#8FD1B8] cursor-pointer"
                      title="Guardar cambio"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="p-1 text-[#6B8098] hover:text-[#16243B] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <>
                    <span className="text-xs font-medium text-[#16243B] dark:text-[#E9EFF6]">
                      {cat.label}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleStartEdit(cat)}
                        title="Cambiar título"
                        className="p-1 text-[#6B8098] hover:text-[#16243B] dark:hover:text-[#E9EFF6] rounded cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(cat.id)}
                        title="Eliminar"
                        className="p-1 text-[#6B8098] hover:text-[#16243B] dark:hover:text-[#E9EFF6] rounded cursor-pointer"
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
        <form onSubmit={handleAddCategory} className="space-y-1.5 pt-2 border-t border-[#EBE5DA] dark:border-[#21324B]">
          <label className="text-xs font-semibold text-[#334861] dark:text-[#B5C6D8]">
            Añadir nuevo título o categoría:
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Ej. Poesía, Proyectos, Lecturas..."
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              className="flex-1 text-xs px-3 py-2 bg-[#F7F3EB] dark:bg-[#19273B] border border-[#DFD8CB] dark:border-[#273B56] rounded-xl text-[#16243B] dark:text-[#E9EFF6] focus:outline-none focus:ring-2 focus:ring-[#4F6A85]/40"
            />
            <button
              type="submit"
              disabled={!newLabel.trim()}
              className="flex items-center gap-1 px-3 py-2 text-xs font-medium text-[#F7F3EB] dark:text-[#0D1522] bg-[#16243B] dark:bg-[#DCE6F0] rounded-xl hover:opacity-90 disabled:opacity-40 transition-opacity cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Añadir</span>
            </button>
          </div>
        </form>

        {/* Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-[#EBE5DA] dark:border-[#21324B] text-xs">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="flex items-center gap-1 text-[#546E89] hover:text-[#16243B] dark:hover:text-[#E9EFF6] cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Restablecer originales</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 font-semibold text-[#F7F3EB] dark:text-[#0D1522] bg-[#2C425B] hover:bg-[#16243B] dark:bg-[#DCE6F0] dark:hover:bg-[#EBF1F7] rounded-xl transition-colors cursor-pointer"
          >
            Listo
          </button>
        </div>
      </div>
    </div>
  );
};
