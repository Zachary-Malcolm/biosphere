import { Link } from 'react-router';
import './FidelityBadge.css';

export type Fidelity = 'illustrative' | 'qualitative' | 'quantitative';

const TEXT: Record<Fidelity, { label: string; meaning: string }> = {
  illustrative: { label: 'Illustrative', meaning: 'A visual explanation, not a prediction.' },
  qualitative: {
    label: 'Qualitative',
    meaning: 'Shows directions and relationships, not calibrated numbers.',
  },
  quantitative: {
    label: 'Quantitative',
    meaning: 'Parameterised with units and checked against reference data.',
  },
};

/** Fidelity label: text + distinct border style, so it never relies on colour alone. */
export function FidelityBadge({
  fidelity,
  showMeaning = true,
}: {
  fidelity: Fidelity;
  showMeaning?: boolean;
}) {
  const t = TEXT[fidelity];
  return (
    <p className="fidelity">
      <Link to="/about-models#fidelity" className={`fidelity__chip fidelity__chip--${fidelity}`}>
        <span className="sr-only">Model fidelity: </span>
        {t.label}
      </Link>
      {showMeaning && <span className="fidelity__meaning">{t.meaning}</span>}
    </p>
  );
}

export const FIDELITY_TEXT = TEXT;
