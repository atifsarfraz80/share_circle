import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ImageOff, User } from 'lucide-react';
import { categoryLabel, conditionLabel, formatFeeShort } from '../constants/items.js';
import { Badge } from './ui/Feedback.jsx';

export default function ItemCard({ item, children, showOwner = true }) {
  const [imgError, setImgError] = useState(false);
  const showImage = Boolean(item.imageUrl) && !imgError;

  return (
    <article className={`sc-item-card${item.isActive ? '' : ' sc-item-card--inactive'}`}>
      <Link to={`/items/${item.id}`} className="sc-item-card__link">
        <div className="sc-item-card__media">
          {showImage ? (
            <img
              className="sc-item-card__img"
              src={item.imageUrl}
              alt={item.title}
              loading="lazy"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="sc-item-card__placeholder" aria-hidden="true">
              <ImageOff />
              <span>No photo provided</span>
            </div>
          )}

          <div className="sc-item-card__top-badges">
            <span className="sc-item-card__cat-pill">{categoryLabel(item.category)}</span>
            {!item.isActive ? (
              <Badge variant="neutral">Inactive</Badge>
            ) : item.feeType === 'FREE' ? (
              <Badge variant="success">Free</Badge>
            ) : null}
          </div>
        </div>

        <div className="sc-item-card__body">
          <h3 className="sc-item-card__title">{item.title}</h3>

          <div className="sc-item-card__meta">
            <span>{conditionLabel(item.condition)}</span>
            {showOwner && item.owner?.name && (
              <>
                <span className="sc-item-card__dot" aria-hidden="true">·</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <User size={13} aria-hidden="true" />
                  {item.isMine ? 'Your listing' : item.owner.name}
                </span>
              </>
            )}
          </div>

          <div className="sc-item-card__footer">
            <span
              className={`sc-item-card__fee${item.feeType === 'FREE' ? ' sc-item-card__fee--free' : ''}`}
            >
              {formatFeeShort(item)}
            </span>
            <span className="sc-item-card__cta-hint">
              <span>View details</span>
              <ArrowUpRight aria-hidden="true" />
            </span>
          </div>
        </div>
      </Link>

      {children && <div className="sc-item-card__actions">{children}</div>}
    </article>
  );
}
