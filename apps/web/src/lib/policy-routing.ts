export type PolicyView =
  | 'landing'
  | 'login'
  | 'dashboard'
  | 'signed-in'
  | 'faq'
  | 'support'
  | 'privacy-policy'
  | 'terms-of-service';

export function viewFromPathname(pathname: string): PolicyView {
  switch (pathname) {
    case '/login': return 'login';
    case '/dashboard':
    case '/dashboard/': return 'dashboard';
    case '/faq': return 'faq';
    case '/support': return 'support';
    case '/privacy-policy': return 'privacy-policy';
    case '/terms-of-service': return 'terms-of-service';
    default: return 'landing';
  }
}
