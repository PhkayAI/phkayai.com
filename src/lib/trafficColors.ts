// Brand palette shared with the hero starfield and provider accents.
export const TRAFFIC_COLORS = [
  '#fff2e4', // spark cream
  '#ffb996', // petal
  '#ff925c', // ember
  '#f7b7cc', // brand pink
  '#8fb2ff', // cool starlight
  '#f5f1ea', // warm white
];

export function trafficColor(index: number): string {
  const value = Math.abs(Math.sin((index + 1) * 12.9898) * 43758.5453) % 1;
  if (value < 0.28) return TRAFFIC_COLORS[2];
  if (value < 0.54) return TRAFFIC_COLORS[1];
  if (value < 0.74) return TRAFFIC_COLORS[0];
  if (value < 0.89) return TRAFFIC_COLORS[3];
  if (value < 0.96) return TRAFFIC_COLORS[4];
  return TRAFFIC_COLORS[5];
}
