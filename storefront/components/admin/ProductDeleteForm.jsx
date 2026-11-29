'use client';

import { useFormState } from 'react-dom';
import { deleteProductAction } from '@/lib/admin/actions';
import { Notice, Submit } from '@/components/account/Field';

export default function ProductDeleteForm({ product }) {
  const [state, action] = useFormState(deleteProductAction, {});

  function confirmDelete(event) {
    if (!window.confirm(`Delete "${product.title}"? This cannot be undone.`)) {
      event.preventDefault();
    }
  }

  return (
    <div className="admin-product-delete-form">
      <form action={action} onSubmit={confirmDelete}>
        <input type="hidden" name="id" value={product.id} />
        <Submit className="link-btn admin-delete-button">Delete</Submit>
      </form>
      <Notice state={state} />
    </div>
  );
}
