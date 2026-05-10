import Dashboard from '../components/Dashboard/Dashboard'

export default function Home({ onViewFeed }) {
  return (
    <div className="home-page animate-fade-in">
      <Dashboard onViewFeed={onViewFeed} />
    </div>
  )
}
