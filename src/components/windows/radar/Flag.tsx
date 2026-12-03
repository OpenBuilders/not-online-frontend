import { AE, AT, BE, BR, CA, CH, CN, DE, DK, EE, ES, FR, GB, GE, GR, HK, ID, IE, IN, IT, JP, KR, MA, MX, NL, PL, PT, QA, RS, RU, SA, SE, SG, SN, TH, TR, TW, UA, US, ZA } from 'country-flag-icons/react/3x2';
import { cx } from '@/lib/cx';
import styles from './Flag.module.css';

/** Named one by one, so only these flags reach the bundle, not all 250. */
const FLAGS: Record<string, typeof FR> = {
  Austria: AT,
  Belgium: BE,
  Brazil: BR,
  Canada: CA,
  China: CN,
  Denmark: DK,
  Estonia: EE,
  France: FR,
  Georgia: GE,
  Germany: DE,
  Greece: GR,
  'Hong Kong': HK,
  India: IN,
  Indonesia: ID,
  Ireland: IE,
  Italy: IT,
  Japan: JP,
  Mexico: MX,
  Morocco: MA,
  Netherlands: NL,
  Poland: PL,
  Portugal: PT,
  Qatar: QA,
  Russia: RU,
  'Saudi Arabia': SA,
  Senegal: SN,
  Serbia: RS,
  Singapore: SG,
  'South Africa': ZA,
  'South Korea': KR,
  Spain: ES,
  Sweden: SE,
  Switzerland: CH,
  Taiwan: TW,
  Thailand: TH,
  Turkey: TR,
  UAE: AE,
  UK: GB,
  Ukraine: UA,
  USA: US,
};

/**
 * A country's flag as a little sticker, by the country name the data uses.
 * Draws nothing for an empty or unknown country (online listings have
 * none). The name near it is the city, so the country goes in the tooltip.
 */
export function Flag({ country, className }: { country: string; className?: string }) {
  const Svg = FLAGS[country];
  if (!Svg) return null;
  return <Svg className={cx(styles.flag, className)} title={country} />;
}
