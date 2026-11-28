import { Link } from 'react-router-dom'
import { BRAND } from '../config/brand'
import { Logo } from '../components/Logo'
import { Icon } from '../components/Icon'

// Números da pesquisa "TECE: pesquisa e validação do problema" (Recife e PE).
const FACTS = [
  { value: '62,5%', text: 'dos donos de negócio em Pernambuco são pessoas negras (681,7 mil pessoas).' },
  { value: 'R$ 2.261', text: 'é a renda média do empreendedor negro, contra R$ 4.210 do empreendedor branco.' },
  { value: '20,3%', text: 'é a parcela de negócios liderados por pretos e pardos que é formalizada.' },
]

const PILLARS = [
  { icon: 'search', title: 'Ser encontrado', text: 'Perfil permanente, agenda e busca por bairro, categoria, data, preço e acessibilidade.' },
  { icon: 'verified', title: 'Ser reconhecido', text: 'Selo de verificação, avaliações e a seção Raiz → Presente, que conta a origem de cada prática.' },
  { icon: 'money', title: 'Ser remunerado', text: 'Pedidos de interesse e orçamento que chegam direto ao produtor e viram trabalho.' },
]

export default function About() {
  return (
    <div className="about">
      <section className="about-hero">
        <Logo height={110} variant="dark" />
        <div>
          <span className="hero-tag">Sobre nós</span>
          <h1>Um lugar para a cultura negra ser encontrada, reconhecida e remunerada.</h1>
          <p>
            A TECE nasceu no hackathon <strong>Vibe Hack Black</strong>, com o tema "Inovação negra: das nossas raízes aos desafios do presente". O nome
            significa <strong>{BRAND.meaning}</strong> e vem do verbo tecer: tranças, tecidos e redes que ligam pessoas.
          </p>
        </div>
      </section>

      <section className="about-block">
        <div>
          <span className="eyebrow">Nosso objetivo</span>
          <h2>Transformar produção cultural em circulação, reconhecimento e renda</h2>
        </div>
        <div>
          <p>
            Trancistas, ateliês, grupos de dança, nações de maracatu, mestres e feiras da cultura afro-brasileira dependem do boca a boca, de stories que
            somem e de grupos de WhatsApp para serem vistos. Do outro lado, quem quer viver essa cultura não sabe onde estão os eventos nem como
            diferenciar quem faz de quem só usa a estética.
          </p>
          <p>
            A TECE conecta esses dois lados numa rede social no estilo das redes profissionais: o público é gratuito, comenta, segue e contrata; os
            produtores publicam eventos, mostram seu trabalho e recebem pedidos.
          </p>
        </div>
      </section>

      <section>
        <span className="eyebrow">O problema em números</span>
        <h2 style={{ marginTop: 4 }}>Pernambuco não tem falta de empreendedorismo negro</h2>
        <div className="about-facts">
          {FACTS.map((f) => (
            <div key={f.value} className="card">
              <strong>{f.value}</strong>
              <p>{f.text}</p>
            </div>
          ))}
        </div>
        <p className="small muted" style={{ marginTop: 10 }}>
          Fontes: DataSebrae / PNAD Contínua, Sebrae Pernambuco, Ministério da Cultura e Ministério do Turismo.
        </p>
      </section>

      <section>
        <span className="eyebrow">O que fazemos</span>
        <h2 style={{ marginTop: 4 }}>Três passos entre a raiz e o presente</h2>
        <div className="about-pillars">
          {PILLARS.map((p) => (
            <div key={p.title} className="card feature-card">
              <span className="feature-icon">
                <Icon name={p.icon} size={22} />
              </span>
              <h3>{p.title}</h3>
              <p className="muted">{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="about-block">
        <div>
          <span className="eyebrow">Para onde vamos</span>
          <h2>Uma trama para muitas culturas</h2>
        </div>
        <div>
          <p>
            Começamos pela cultura afro-brasileira no Recife. A plataforma foi pensada para crescer, sem ser refeita, para comunidades indígenas,
            quilombolas, ciganas e periféricas, cada uma com suas categorias e seus produtores.
          </p>
          <div className="row" style={{ marginTop: 16 }}>
            <Link to="/eventos" className="btn">
              Explorar eventos
            </Link>
            <Link to="/cadastro" className="btn btn-outline">
              Criar conta
            </Link>
          </div>
        </div>
      </section>

      <blockquote className="about-quote">"{BRAND.manifesto}"</blockquote>
    </div>
  )
}
