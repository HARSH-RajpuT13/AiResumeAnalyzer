import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { KeyRound } from 'lucide-react'
import { Button } from '../components/ui/Button.jsx'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx'
import { Input } from '../components/ui/Input.jsx'
import { api } from '../lib/api.js'
import { authSchema } from '../lib/schemas.js'

export default function LoginPage() {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: 'Local User', email: 'demo@local.test', password: 'password123' })
  const [message, setMessage] = useState('')

  const authMutation = useMutation({
    mutationFn: async () => {
      authSchema.parse(form)
      const endpoint = mode === 'register' ? '/auth/register' : '/auth/login'
      const response = await api.post(endpoint, form)
      return response.data
    },
    onSuccess: (data) => {
      localStorage.setItem('resumeiq_token', data.token)
      setMessage('Signed in. History saving is enabled.')
    },
    onError: (error) => {
      setMessage(error.response?.data?.message || 'Authentication failed.')
    },
  })

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  return (
    <main className="page auth-page">
      <Card className="auth-card">
        <CardHeader>
          <CardTitle>{mode === 'register' ? 'Create Account' : 'Local Login'}</CardTitle>
          <p>JWT is used only against your local Express server.</p>
        </CardHeader>
        <CardContent>
          <div className="segmented">
            <button className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')} type="button">Login</button>
            <button className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')} type="button">Register</button>
          </div>

          <form className="analysis-form" onSubmit={(event) => { event.preventDefault(); authMutation.mutate() }}>
            {mode === 'register' ? (
              <label>
                <span>Name</span>
                <Input value={form.name} onChange={(event) => updateField('name', event.target.value)} />
              </label>
            ) : null}
            <label>
              <span>Email</span>
              <Input value={form.email} onChange={(event) => updateField('email', event.target.value)} />
            </label>
            <label>
              <span>Password</span>
              <Input type="password" value={form.password} onChange={(event) => updateField('password', event.target.value)} />
            </label>
            <Button type="submit" disabled={authMutation.isPending}>
              <KeyRound size={18} />
              {authMutation.isPending ? 'Working...' : 'Continue'}
            </Button>
          </form>
          {message ? <p className="status-message">{message}</p> : null}
        </CardContent>
      </Card>
    </main>
  )
}
