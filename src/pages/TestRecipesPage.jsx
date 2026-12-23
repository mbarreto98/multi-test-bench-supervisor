import { useState, useCallback } from 'react';
import recipeStore from '../services/recipeStore';
import motorStore from '../services/motorStore';
import RecipeForm from '../components/RecipeForm';
import { useLanguage } from '../hooks/useLanguage';

export default function TestRecipesPage() {
  const [recipes, setRecipes] = useState(() => recipeStore.getAll());
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const { t } = useLanguage();

  const refresh = () => setRecipes(recipeStore.getAll());

  const handleSave = useCallback((recipe) => {
    recipeStore.save(recipe);
    refresh();
    setEditing(null);
    setShowForm(false);
  }, []);

  const handleDelete = useCallback((id) => {
    recipeStore.remove(id);
    refresh();
  }, []);

  const handleEdit = useCallback((recipe) => {
    setEditing(recipe);
    setShowForm(true);
  }, []);

  const handleNew = () => {
    setEditing(null);
    setShowForm(true);
  };

  const handleCancel = () => {
    setEditing(null);
    setShowForm(false);
  };

  if (showForm) {
    return (
      <div className="max-w-2xl">
        <RecipeForm recipe={editing} onSave={handleSave} onCancel={handleCancel} />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">{t.recipes.title}</h2>
        <button
          onClick={handleNew}
          className="bg-brand-blue hover:bg-blue-600 text-white px-4 py-2 rounded
                     font-medium transition-colors text-sm"
        >
          {t.recipes.addNewRecipe}
        </button>
      </div>

      {recipes.length === 0 ? (
        <div className="bg-surface-1 rounded-lg p-8 text-center border border-border">
          <p className="text-tx-muted">{t.recipes.noRecipes}</p>
          <p className="text-tx-faint text-sm mt-1">
            {t.recipes.noRecipesHint}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {recipes.map((r) => (
            <RecipeCard
              key={r.id}
              recipe={r}
              onEdit={handleEdit}
              onDelete={handleDelete}
              t={t}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function formatDuration(totalSeconds) {
  if (totalSeconds < 60) return `${totalSeconds}s`;
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m ${s}s`;
}

function RecipeCard({ recipe, onEdit, onDelete, t }) {
  const motor = motorStore.getById(recipe.motor_id);
  const isCycled = recipe.mode === 'cycled' && recipe.segments?.length > 0;

  return (
    <div className="bg-surface-1 rounded-lg p-4 border border-border hover:border-tx-faint transition-colors">
      <div className="flex items-center justify-between mb-1">
        <h3 className="font-semibold text-tx-primary">{recipe.name}</h3>
        <div className="flex items-center gap-1">
          {recipe.with_load === false && (
            <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded
                              bg-blue-900/40 text-blue-400">
              {t.recipes.speedOnly}
            </span>
          )}
          <span className={`text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded ${
            isCycled
              ? 'bg-violet-900/40 text-violet-400'
              : 'bg-surface-2 text-tx-muted'
          }`}>
            {isCycled ? t.recipes.cycles : t.recipes.continuous}
          </span>
        </div>
      </div>
      <p className="text-xs text-brand-blue mb-3">
        {motor ? motor.name : <span className="text-brand-red">{t.recipes.motorNotFound}</span>}
      </p>

      {isCycled ? (
        <div className="space-y-1 text-sm">
          {recipe.segments.map((seg, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="text-xs font-mono text-tx-faint w-4">{i + 1}</span>
              <span className="text-tx-secondary">{seg.speed_rpm || recipe.target_rpm || (motor?.rpm ?? '--')} RPM</span>
              <span className="text-tx-faintest">/</span>
              <span className="text-tx-secondary">{formatDuration(seg.duration_s)}</span>
              {recipe.with_load !== false && (
                <>
                  <span className="text-tx-faintest">@</span>
                  <span className={seg.load_percent > 75 ? 'text-brand-yellow' : 'text-tx-primary'}>
                    {seg.load_percent}%
                  </span>
                </>
              )}
            </div>
          ))}
          <div className="text-xs text-tx-faint pt-1 border-t border-border/50">
            {t.recipes.total} {formatDuration(recipe.time_seconds)}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-y-1 text-sm">
          <span className="text-tx-muted">{t.recipes.speed}</span>
          <span className="text-right">{recipe.target_rpm || (motor?.rpm ?? '--')} RPM</span>
          <span className="text-tx-muted">{t.recipes.duration}</span>
          <span className="text-right">{formatDuration(recipe.time_seconds)}</span>
          {recipe.with_load !== false && (
            <>
              <span className="text-tx-muted">{t.recipes.load}</span>
              <span className={`text-right ${recipe.load_percent > 75 ? 'text-brand-yellow' : ''}`}>
                {recipe.load_percent}%
              </span>
            </>
          )}
        </div>
      )}

      {motor && (
        <div className="mt-2 pt-2 border-t border-border/50 text-xs text-tx-faint">
          {motor.power_kw} kW / {motor.voltage_v} V / {motor.current_a} A
        </div>
      )}

      <div className="flex gap-2 mt-4">
        <button
          onClick={() => onEdit(recipe)}
          className="flex-1 bg-surface-2 hover:bg-surface-3 text-tx-secondary px-3 py-1.5
                     rounded text-sm transition-colors"
        >
          {t.common.edit}
        </button>
        <button
          onClick={() => onDelete(recipe.id)}
          className="flex-1 bg-red-900/30 hover:bg-red-900/50 text-brand-red px-3 py-1.5
                     rounded text-sm transition-colors"
        >
          {t.common.delete}
        </button>
      </div>
    </div>
  );
}
