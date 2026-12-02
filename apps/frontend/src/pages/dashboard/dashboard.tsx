import { useState } from 'react'
import { post, type Role, type User } from '../../api.ts'

const ROLE_LABELS: Record<Role, string> = {
    org_admin: 'Président',
    org_member: 'Membre',
    org_viewer: 'Follower',
}

function Dashboard({ user, onLogout }: { user: User; onLogout: () => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function logout() {
    setBusy(true)
    setError('')
    try {
      await post('/auth/logout')
      onLogout()
    } catch {
      setError('Serveur injoignable, réessayez.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <h2 className="capitalize">Bonjour {user.first_name}</h2>

      <section className="boxes">
        <div>
          <h3>Identité</h3>
          <p className="capitalize">
            {user.first_name} {user.last_name}
          </p>
        </div>
        <div>
          <h3>Adresse mail</h3>
          <p>{user.email}</p>
        </div>
        <div>
          <h3>Session</h3>
          <p>Connecté</p>
          <button type="button" className="counter" onClick={logout} disabled={busy}>
            Se déconnecter
          </button>
          {error && <p className="login-error">{error}</p>}
        </div>
        <div>
          <h3>Clubs</h3>
          {user.roles.length === 0 ? (
            <p>Aucun club</p>
          ) : (
            <ul>
              {user.roles.map((r) => (
                <li key={r.asso_id}>
                  {r.asso_name} : {ROLE_LABELS[r.role]}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  )
}

export default Dashboard