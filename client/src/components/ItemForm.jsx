import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Lightbulb,
  Link2,
  Save,
} from 'lucide-react';
import { ApiError, fieldErrorsFrom } from '../api/client.js';
import { CATEGORIES, CONDITIONS } from '../constants/items.js';
import { Alert } from './ui/Feedback.jsx';

const EMPTY = {
  title: '',
  description: '',
  category: 'TOOLS',
  condition: 'GOOD',
  feeType: 'FREE',
  feePerDay: '',
  imageUrl: '',
};

export default function ItemForm({ initial, submitLabel, cancelTo = '/my-items', onSubmit }) {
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
  const [previewErrorUrl, setPreviewErrorUrl] = useState('');

  const trimmedImageUrl = values.imageUrl.trim();
  const isHttpsUrl = /^https:\/\/.+\..+/i.test(trimmedImageUrl);
  const previewFailed = previewErrorUrl === trimmedImageUrl;

  function setField(name, value) {
    setValues((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  }

  function validateClient() {
    const errors = {};
    const title = values.title.trim();
    const desc = values.description.trim();

    if (title.length < 3 || title.length > 100) {
      errors.title = 'Title must be between 3 and 100 characters.';
    }
    if (desc.length < 10 || desc.length > 1000) {
      errors.description = 'Description must be between 10 and 1000 characters.';
    }
    if (values.feeType === 'PAID') {
      const num = Number(values.feePerDay);
      if (!values.feePerDay || !Number.isInteger(num) || num < 1 || num > 100000) {
        errors.feePerDay = 'Enter a whole daily fee between Rs 1 and Rs 100,000.';
      }
    }
    if (trimmedImageUrl) {
      let validHttps = false;
      try {
        const parsed = new URL(trimmedImageUrl);
        validHttps = parsed.protocol === 'https:' && parsed.hostname.includes('.');
      } catch {
        // leave false
      }
      if (!validHttps) {
        errors.imageUrl = 'Enter a valid https:// image URL (or leave blank).';
      }
    }
    return errors;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');

    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setFormError('Please review the highlighted fields before saving.');
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    const paid = values.feeType === 'PAID';
    const payload = {
      title: values.title.trim(),
      description: values.description.trim(),
      category: values.category,
      condition: values.condition,
      feeType: values.feeType,
      feePerDay: paid ? Number(values.feePerDay) : 0,
      imageUrl: trimmedImageUrl || null,
    };

    try {
      await onSubmit(payload);
    } catch (err) {
      if (err instanceof ApiError && err.status === 400) {
        setFieldErrors(fieldErrorsFrom(err));
        setFormError('Please fix the highlighted fields and try again.');
      } else {
        setFormError(err.message || 'Could not save this listing. Please try again.');
      }
      setSubmitting(false);
    }
  }

  const selectedCondition = CONDITIONS.find((c) => c.value === values.condition);

  return (
    <div className="sc-form-layout">
      <form className="sc-form-card" onSubmit={handleSubmit} noValidate>
        {formError && <Alert variant="error">{formError}</Alert>}

        {/* Section 1: Item Basics */}
        <div className="sc-form-section">
          <div className="sc-form-section__head">
            <h2 className="sc-form-section__title">1. Item basics</h2>
            <p className="sc-form-section__desc">
              Use a clear, searchable name and describe what accessories or notes borrowers should know.
            </p>
          </div>

          <div className="sc-field">
            <div className="sc-field__label-row">
              <label className="sc-field__label" htmlFor="item-title">
                Item title
              </label>
              <span className="sc-field__counter">{values.title.length}/100</span>
            </div>
            <input
              id="item-title"
              className="sc-input"
              placeholder="e.g., 18V Cordless Drill with Bit Set"
              maxLength={100}
              value={values.title}
              onChange={(e) => setField('title', e.target.value)}
              aria-invalid={Boolean(fieldErrors.title)}
              required
            />
            {fieldErrors.title ? (
              <p className="sc-field__error" role="alert">
                <AlertCircle aria-hidden="true" />
                <span>{fieldErrors.title}</span>
              </p>
            ) : (
              <p className="sc-field__hint">Minimum 3 characters. Mention brand, model, or size if helpful.</p>
            )}
          </div>

          <div className="sc-field">
            <div className="sc-field__label-row">
              <label className="sc-field__label" htmlFor="item-description">
                Description
              </label>
              <span className="sc-field__counter">{values.description.length}/1000</span>
            </div>
            <textarea
              id="item-description"
              className="sc-textarea"
              rows={5}
              maxLength={1000}
              placeholder="Describe what is included, any care instructions, or ideal uses..."
              value={values.description}
              onChange={(e) => setField('description', e.target.value)}
              aria-invalid={Boolean(fieldErrors.description)}
              required
            />
            {fieldErrors.description ? (
              <p className="sc-field__error" role="alert">
                <AlertCircle aria-hidden="true" />
                <span>{fieldErrors.description}</span>
              </p>
            ) : (
              <p className="sc-field__hint">Minimum 10 characters. Clear expectations reduce back-and-forth.</p>
            )}
          </div>
        </div>

        {/* Section 2: Category & Condition */}
        <div className="sc-form-section">
          <div className="sc-form-section__head">
            <h2 className="sc-form-section__title">2. Category &amp; condition</h2>
            <p className="sc-form-section__desc">
              Helps members discover your item through filters and understand its current shape.
            </p>
          </div>

          <div className="sc-form-grid-2">
            <div className="sc-field">
              <label className="sc-field__label" htmlFor="item-category">
                Category
              </label>
              <select
                id="item-category"
                className="sc-select"
                value={values.category}
                onChange={(e) => setField('category', e.target.value)}
                aria-invalid={Boolean(fieldErrors.category)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
              {fieldErrors.category && (
                <p className="sc-field__error" role="alert">
                  <AlertCircle aria-hidden="true" />
                  <span>{fieldErrors.category}</span>
                </p>
              )}
            </div>

            <div className="sc-field">
              <label className="sc-field__label" htmlFor="item-condition">
                Condition
              </label>
              <select
                id="item-condition"
                className="sc-select"
                value={values.condition}
                onChange={(e) => setField('condition', e.target.value)}
                aria-invalid={Boolean(fieldErrors.condition)}
              >
                {CONDITIONS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
              {fieldErrors.condition ? (
                <p className="sc-field__error" role="alert">
                  <AlertCircle aria-hidden="true" />
                  <span>{fieldErrors.condition}</span>
                </p>
              ) : (
                selectedCondition && <p className="sc-field__hint">{selectedCondition.hint}</p>
              )}
            </div>
          </div>
        </div>

        {/* Section 3: Sharing Terms */}
        <div className="sc-form-section">
          <div className="sc-form-section__head">
            <h2 className="sc-form-section__title">3. Sharing terms</h2>
            <p className="sc-form-section__desc">
              Choose whether members can borrow this item for free or contribute a daily fee.
            </p>
          </div>

          <div className="sc-segment" role="radiogroup" aria-label="Sharing fee type">
            <button
              type="button"
              role="radio"
              aria-checked={values.feeType === 'FREE'}
              className={`sc-segment__option${values.feeType === 'FREE' ? ' sc-segment__option--active' : ''}`}
              onClick={() => setField('feeType', 'FREE')}
            >
              <span className="sc-segment__title">Free to borrow</span>
              <span className="sc-segment__hint">No charge — pure neighborly sharing</span>
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={values.feeType === 'PAID'}
              className={`sc-segment__option${values.feeType === 'PAID' ? ' sc-segment__option--active' : ''}`}
              onClick={() => setField('feeType', 'PAID')}
            >
              <span className="sc-segment__title">Paid per day</span>
              <span className="sc-segment__hint">Set a whole daily amount in Rs</span>
            </button>
          </div>

          {values.feeType === 'PAID' && (
            <div className="sc-field" style={{ maxWidth: 280 }}>
              <label className="sc-field__label" htmlFor="item-fee">
                Fee per day (Rs)
              </label>
              <input
                id="item-fee"
                type="number"
                min="1"
                max="100000"
                step="1"
                placeholder="e.g., 200"
                className="sc-input"
                value={values.feePerDay}
                onChange={(e) => setField('feePerDay', e.target.value)}
                aria-invalid={Boolean(fieldErrors.feePerDay)}
                required
              />
              {fieldErrors.feePerDay ? (
                <p className="sc-field__error" role="alert">
                  <AlertCircle aria-hidden="true" />
                  <span>{fieldErrors.feePerDay}</span>
                </p>
              ) : (
                <p className="sc-field__hint">Whole Pakistani Rupees (Rs 1 – Rs 100,000).</p>
              )}
            </div>
          )}
        </div>

        {/* Section 4: Photo URL */}
        <div className="sc-form-section">
          <div className="sc-form-section__head">
            <h2 className="sc-form-section__title">4. Photo link (optional)</h2>
            <p className="sc-form-section__desc">
              Add a direct HTTPS image link so borrowers can see your item before requesting.
            </p>
          </div>

          <div className="sc-field">
            <div className="sc-field__label-row">
              <label className="sc-field__label" htmlFor="item-image-url">
                Image URL
              </label>
              <span className="sc-field__optional">Optional · https://</span>
            </div>
            <div className="sc-input-wrap">
              <span className="sc-input-wrap__icon" aria-hidden="true">
                <Link2 />
              </span>
              <input
                id="item-image-url"
                type="url"
                className="sc-input sc-input--with-icon"
                placeholder="https://example.com/photo.jpg"
                value={values.imageUrl}
                onChange={(e) => setField('imageUrl', e.target.value)}
                aria-invalid={Boolean(fieldErrors.imageUrl)}
              />
            </div>
            {fieldErrors.imageUrl ? (
              <p className="sc-field__error" role="alert">
                <AlertCircle aria-hidden="true" />
                <span>{fieldErrors.imageUrl}</span>
              </p>
            ) : (
              <p className="sc-field__hint">
                Leave empty if you don’t have a photo link ready — a clean placeholder will be shown.
              </p>
            )}
          </div>

          {isHttpsUrl && (
            <div className="sc-image-preview">
              {!previewFailed ? (
                <img
                  src={trimmedImageUrl}
                  alt="Item preview"
                  className="sc-image-preview__thumb"
                  onError={() => setPreviewErrorUrl(trimmedImageUrl)}
                />
              ) : (
                <div className="sc-image-preview__thumb" style={{ display: 'grid', placeItems: 'center', color: 'var(--sc-danger)' }}>
                  <AlertCircle size={20} />
                </div>
              )}
              <div className="sc-image-preview__meta">
                {previewFailed ? (
                  <strong style={{ color: 'var(--sc-danger)' }}>
                    Could not load preview from this link. Check that it points directly to an image.
                  </strong>
                ) : (
                  <>
                    <strong style={{ color: 'var(--sc-text)', display: 'block', marginBottom: 2 }}>
                      Live photo preview
                    </strong>
                    <span>This is how your photo will crop on listing cards.</span>
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="sc-form-footer">
          <Link to={cancelTo} className="sc-btn sc-btn--secondary">
            Cancel
          </Link>
          <button type="submit" className="sc-btn sc-btn--brand" disabled={submitting}>
            {submitting ? (
              <>
                <span className="sc-spinner" aria-hidden="true" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save />
                <span>{submitLabel}</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Helpful Sidebar */}
      <aside className="sc-tips-card" aria-label="Tips for a great listing">
        <h3 className="sc-tips-card__title">
          <Lightbulb aria-hidden="true" />
          <span>Listing tips</span>
        </h3>
        <ul className="sc-tips-list">
          <li>
            <CheckCircle2 aria-hidden="true" />
            <span>Mention included accessories (chargers, batteries, cables, cases) in your description.</span>
          </li>
          <li>
            <CheckCircle2 aria-hidden="true" />
            <span>Be honest about condition so borrowers know what to expect before pickup.</span>
          </li>
          <li>
            <CheckCircle2 aria-hidden="true" />
            <span>You approve every borrowing request individually — nothing is reserved without your approval.</span>
          </li>
          <li>
            <CheckCircle2 aria-hidden="true" />
            <span>You can edit details or deactivate your listing anytime from My Items (when no requests are open).</span>
          </li>
        </ul>
      </aside>
    </div>
  );
}
