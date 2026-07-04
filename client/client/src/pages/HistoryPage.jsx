import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx'
import { api } from '../lib/api.js'

export default function HistoryPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['analysis-history'],
    queryFn: async () => {
      const response = await api.get('/analysis')
      return response.data.items
    },
    retry: false,
  })

  return (
    <main className="page">
      <header className="page-header compact">
        <div>
          <p className="eyebrow">PostgreSQL History</p>
          <h1>Saved analyses</h1>
          <p>Log in, analyze resumes, and each result is stored locally through Prisma.</p>
        </div>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Recent Results</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? <p>Loading history...</p> : null}
          {error ? <p className="form-error">Log in to view saved analysis history.</p> : null}
          <div className="history-list">
            {(data || []).map((item) => (
              <article className="history-item" key={item.id}>
                <div>
                  <strong>{item.targetRole}</strong>
                  <span>{new Date(item.createdAt).toLocaleString()}</span>
                </div>
                <b>{item.overallScore}</b>
              </article>
            ))}
          </div>
        </CardContent>
      </Card>
    </main>
  )
}
