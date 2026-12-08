import { useI18n } from '@/shared/i18n/I18nProvider';
import type { Portfolio } from '../data/schema';
import { Copy } from '@/shared/i18n/Copy';
import { assetUrl } from '@/shared/lib/assets';
export function Footer({ profile }: { profile: Portfolio['profile'] }) {
  const { locale } = useI18n();
  const name = profile.name;
  return <footer className="wrap"><a className="brand" href="#"><span className="brand-mark" aria-hidden="true">m.</span><span>{name}<small><Copy message="brandSub" /></small></span></a><p><Copy message="footerNote" /></p><div className="footer-actions"><a className="text-link footer-cv-download" href={assetUrl(profile.cvAsset)} download><span><Copy message="downloadCv" /></span><span aria-hidden="true">↓</span></a><a className="text-link" href="#"><span><Copy message="backTop" /></span><span aria-hidden="true">↑</span></a></div><div className="footer-bottom"><span>© 2026 {name}</span><span><Copy message="footerStatus" /> · {profile.location[locale]}</span></div></footer>;
}
