import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <main className="centered-page">
      <div className="empty-state">
        <p className="eyebrow">404</p>
        <h1>We couldn't find that page.</h1>
        <Link className="button button-primary" to="/">Back to TaskFlow</Link>
      </div>
    </main>
  )
}
