import { plates } from '../illustrations';

/** First plate of an incidence, used as a thumbnail. */
export function Thumb({ id }: { id: string }) {
  const P = plates[id]?.[0];
  return P ? <P /> : null;
}
