import { Link } from 'react-router-dom';
import { categoryLabel, conditionLabel, formatFee } from '../constants/items.js';

// One item in a grid. `children` is for extra actions (used by My Items).
export default function ItemCard({ item, children }) {
  return (
    <article className={`item-card${item.isActive ? '' : ' item-card--inactive'}`}>
      <Link to={`/items/${item.id}`} className="item-card__link">
        {item.imageUrl ? (
          <img className="item-card__image" src={item.imageUrl} alt="" loading="lazy" />
        ) : (
          <div className="item-card__image item-card__image--empty">No photo</div>
        )}
        <div className="item-card__body">
          <h3 className="item-card__title">{item.title}</h3>
          <p className="item-card__meta">
            {categoryLabel(item.category)} · {conditionLabel(item.condition)}
          </p>
          <p className="item-card__fee">{formatFee(item)}</p>
          {!item.isActive && <span className="badge">Inactive</span>}
        </div>
      </Link>
      {children && <div className="item-card__actions">{children}</div>}
    </article>
  );
}
