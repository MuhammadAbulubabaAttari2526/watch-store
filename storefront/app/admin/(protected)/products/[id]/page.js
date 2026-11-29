import ProductEditorForm from '@/components/admin/ProductEditorForm';
import { getAdminProduct, requireAdmin } from '@/lib/admin/server';
import { getSupabaseServer } from '@/lib/supabase/server';

export const metadata = { title: 'Edit product | RAZA HOURS', robots: { index: false } };

export default async function EditProductPage({ params }) {
  await requireAdmin();
  const [product, supabase] = await Promise.all([getAdminProduct(params.id), Promise.resolve(getSupabaseServer())]);
  if (!product) return <section className="admin-page"><p>Product not found.</p></section>;
  const [{ data: categories, error: categoryError }, { data: collections, error: collectionError }] = await Promise.all([
    supabase.from('categories').select('id,name').order('name'),
    supabase.from('collections').select('id,name').order('name'),
  ]);
  if (categoryError || collectionError) throw new Error(`Could not load catalog options: ${categoryError?.message || collectionError?.message}`);
  return <section className="admin-page"><ProductEditorForm product={product} categories={categories || []} collections={collections || []} /></section>;
}
