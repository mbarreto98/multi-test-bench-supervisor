const STORAGE_KEY = 'recipes';

function getAll() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : [];
}

function getById(id) {
  return getAll().find((r) => r.id === id) || null;
}

function save(recipe) {
  const recipes = getAll();
  if (recipe.id) {
    const idx = recipes.findIndex((r) => r.id === recipe.id);
    if (idx >= 0) {
      recipes[idx] = recipe;
    } else {
      recipes.push(recipe);
    }
  } else {
    recipe.id = crypto.randomUUID();
    recipes.push(recipe);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
  return recipe;
}

function remove(id) {
  const recipes = getAll().filter((r) => r.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
}

export default { getAll, getById, save, remove };
