import { useState } from 'react';
import { ApiError, fieldErrorsFrom } from '../api/client.js';
import { CATEGORIES, CONDITIONS } from '../constants/items.js';

const EMPTY = {
  title: '',
  description: '',
  category: 'TOOLS',
  condition: 'GOOD',
  feeType: 'FREE',
  feePerDay: '',
  imageUrl: '',
};

// Shared by AddItem and EditItem. `onSubmit(payload)` must return a promise;
// if it throws an ApiError the messages are shown next to the fields.
export default function ItemForm({ initial, submitLabel, onSubmit }) {
  const [values, setValues] = useState(() =>
    initial
      ? {
          title: initial.title,
          description: initial.description,
          category: initial.category,
          condition: initial.condition,
          feeType: initial.feeType,
          feePerDay: initial.feeType === 'PAID' ? String(initial.feePerDay) : '',
          imageUrl: initial.imageUrl ?? '',
        }
      : EMPTY,
  );
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const set = (name) => (e) => setValues((v) => ({ ...v, [name]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setFieldErrors({});
    setFormError('');
    setSubmitting(true);

    const paid = values.feeType === 'PAID';
    const payload = {
      title: values.title,
      description: values.description,
      category: values.category,
      condition: values.condition,
      feeType: values.feeType,
      feePerDay: paid ? Number(values.feePerDay) : 0,
      imageUrl: values.imageUrl.trim() || null,
    };

    try {
      await onSubmit(payload);
    } catch (err) {
      if (err instanceof ApiError && err.status === 400) {
        setFieldErrors(fieldErrorsFrom(err));
        setFormError('Please fix the highlighted fields.');
      } else {
        setFormError(err.message || 'Something went wrong');
      }
      setSubmitting(false);
    }
  }

  const field = (name, label, control) => (
    <label className="form-field">
      <span>{label}</span>
      {control}
      {fieldErrors[name] && <small className="form-field__error">{fieldErrors[name]}</small>}
    </label>
  );

  return (
    <form className="item-form" onSubmit={handleSubmit} noValidate>
      {field('title', 'Title', <input value={values.title} onChange={set('title')} maxLength={100} />)}
      {field(
        'description',
        'Description',
        <textarea rows={5} value={values.description} onChange={set('description')} maxLength={1000} />,
      )}
      {field(
        'category',
        'Category',
        <select value={values.category} onChange={set('category')}>
          {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>,
      )}
      {field(
        'condition',
        'Condition',
        <select value={values.condition} onChange={set('condition')}>
          {CONDITIONS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>,
      )}
      {field(
        'feeType',
        'Fee',
        <select value={values.feeType} onChange={set('feeType')}>
          <option value="FREE">Free</option>
          <option value="PAID">Paid (per day)</option>
        </select>,
      )}
      {values.feeType === 'PAID' &&
        field(
          'feePerDay',
          'Fee per day (Rs)',
          <input type="number" min="1" step="1" value={values.feePerDay} onChange={set('feePerDay')} />,
        )}
      {field(
        'imageUrl',
        'Image URL (optional, https)',
        <input type="url" placeholder="https://..." value={values.imageUrl} onChange={set('imageUrl')} />,
      )}

      {formError && <p className="status status--error">{formError}</p>}
      <button type="submit" className="btn" disabled={submitting}>
        {submitting ? 'Saving...' : submitLabel}
      </button>
    </form>
  );
}
