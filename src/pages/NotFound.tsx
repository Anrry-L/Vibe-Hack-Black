import { Link } from 'react-router-dom'
import { EmptyState } from '../components/ui'

export default function NotFound() {
  return (
    <EmptyState icon="link" title="Esse fio se soltou">
      <p>A página que você procura não existe.</p>
      <Link to="/" className="btn">
        Voltar ao início
      </Link>
    </EmptyState>
  )
}
