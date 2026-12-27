const styles = {
  primary: 'bg-white text-black hover:bg-white/85',
  ghost: 'border border-line text-white hover:border-white/40 hover:bg-white/5',
}
export default function Button({ href, variant = 'primary', icon: Icon, children, className = '', ...rest }) {
  const cls = `inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition active:scale-95 ${styles[variant]} ${className}`
  const content = <>{Icon && <Icon size={16} aria-hidden />}{children}</>
  if (href) {
    const ext = href.startsWith('http')
    return <a href={href} className={cls} {...(ext ? { target: '_blank', rel: 'noreferrer' } : {})} {...rest}>{content}</a>
  }
  return <button className={cls} {...rest}>{content}</button>
}
