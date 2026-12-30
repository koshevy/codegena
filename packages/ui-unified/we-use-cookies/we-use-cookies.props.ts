import type { WeUseCookiesNoticeProps } from './we-use-cookies-notice.props';

export type WeUseCookiesProps = Omit<WeUseCookiesNoticeProps, 'consent' | 'onChoice'>;
