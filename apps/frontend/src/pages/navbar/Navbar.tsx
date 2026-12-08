type NavbarProps = {
  path: string
  isLogged: boolean
  onNavigate: (to: string) => void
}

function Navbar({ path, isLogged, onNavigate }: NavbarProps) {
  const tab = (href: string, label: string, active: boolean) => (
    <a
      href={href}
      className={active ? 'tab active' : 'tab'}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey) return
        e.preventDefault()
        onNavigate(href)
      }}
    >
      {label}
    </a>
  )
  return (
    <nav className="navbar">
      <b>PrestINT</b>
      {tab('/', 'Clubs', path === '/' || (path.startsWith('/club/') && !path.endsWith('/gestion')))}
      {tab('/services', 'Prestations', path === '/services')}
      {tab('/account', isLogged ? 'Compte' : 'Connexion', path === '/account')}
    </nav>
  )
}

export default Navbar