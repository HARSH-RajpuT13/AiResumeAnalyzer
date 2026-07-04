import { useMemo, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { UploadCloud, Wand2 } from 'lucide-react'
import ScoreChart from '../components/ScoreChart.jsx'
import { Button } from '../components/ui/Button.jsx'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx'
import { Input } from '../components/ui/Input.jsx'
import { Textarea } from '../components/ui/Textarea.jsx'
import { api } from '../lib/api.js'
import { analysisFormSchema } from '../lib/schemas.js'

const sampleResume = `Maya Sharma
Frontend Developer

SUMMARY
Frontend developer with 3 years of experience building React dashboards, design systems, and accessible web apps.

EXPERIENCE
Frontend Developer, NovaPay
- Improved dashboard load time by 38% by splitting bundles and removing unused dependencies.
- Built reusable React components used by 7 product teams.
- Partnered with product and design to ship payment dispute workflows for 120k monthly users.

SKILLS
React, JavaScript, TypeScript, CSS, HTML, REST APIs, Git, Accessibility, Vite`

const sampleJob = `We are hiring a React Frontend Developer to build responsive dashboards and reusable UI components. The role requires JavaScript, TypeScript, CSS, API integration, accessibility, performance optimization, Git, and collaboration with product teams.`

const starterAnalysis = {
  overall: 78,
  metrics: [
    { label: 'Keywords', value: 82 },
    { label: 'Structure', value: 80 },
    { label: 'Impact', value: 74 },
    { label: 'ATS', value: 76 },
  ],
  matchedKeywords: ['react', 'javascript', 'typescript', 'css', 'accessibility', 'git'],
  missingKeywords: ['testing', 'analytics', 'performance'],
  strengths: ['Clear frontend positioning.', 'Good quantified impact.', 'Strong technology match.'],
  improvements: ['Add testing keywords.', 'Include more business outcomes.', 'Mirror the job title in the summary.'],
  rewrites: ['Improved dashboard load time by 38% through bundle splitting and dependency cleanup.'],
}

export default function Dashboard() {
  const [form, setForm] = useState({
    targetRole: 'React Frontend Developer',
    resumeText: sampleResume,
    jobDescription: sampleJob,
  })
  const [file, setFile] = useState(null)
  const [analysis, setAnalysis] = useState(starterAnalysis)
  const [error, setError] = useState('')

  const validation = useMemo(() => analysisFormSchema.safeParse(form), [form])

  const analyzeMutation = useMutation({
    mutationFn: async () => {
      const payload = new FormData()
      payload.append('targetRole', form.targetRole)
      if (form.resumeText.trim()) payload.append('resumeText', form.resumeText)
      payload.append('jobDescription', form.jobDescription)
      if (file) payload.append('resume', file)

      const { data } = await api.post('/analysis', payload)
      return data
    },
    onSuccess: (data) => {
      setAnalysis(data.analysis)
      setError('')
    },
    onError: (requestError) => {
      setError(requestError.response?.data?.message || 'Could not analyze resume. Check that the API is running.')
    },
  })

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function handleFileChange(event) {
    const selectedFile = event.target.files?.[0] || null
    setFile(selectedFile)

    if (selectedFile && form.resumeText === sampleResume) {
      updateField('resumeText', '')
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    const result = analysisFormSchema.safeParse(form)
    if (!result.success) {
      setError(result.error.issues[0].message)
      return
    }
    if (!file && form.resumeText.trim().length < 80) {
      setError('Paste more resume content or upload a PDF')
      return
    }
    analyzeMutation.mutate()
  }

  return (
    <main className="page">
      <motion.header className="page-header" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div>
          <p className="eyebrow">AI Resume Analyzer</p>
          <h1>Match your resume to a job description.</h1>
          <p>Upload a PDF or paste text, then get Gemini-powered feedback, ATS scoring, and rewrite ideas.</p>
        </div>
        <div className="score-tile">
          <strong>{analysis.overall}</strong>
          <span>overall score</span>
        </div>
      </motion.header>

      <div className="dashboard-grid">
        <Card>
          <CardHeader>
            <CardTitle>Resume Inputs</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="analysis-form" onSubmit={handleSubmit}>
              <label>
                <span>Target role</span>
                <Input value={form.targetRole} onChange={(event) => updateField('targetRole', event.target.value)} />
              </label>

              <label className="upload-box">
                <UploadCloud size={22} />
                <span>{file ? file.name : 'Upload resume PDF'}</span>
                <input type="file" accept="application/pdf,.pdf,.txt,.md" onChange={handleFileChange} />
              </label>

              <label>
                <span>Resume text</span>
                <Textarea rows={13} value={form.resumeText} onChange={(event) => updateField('resumeText', event.target.value)} />
              </label>

              <label>
                <span>Job description</span>
                <Textarea rows={9} value={form.jobDescription} onChange={(event) => updateField('jobDescription', event.target.value)} />
              </label>

              {error ? <p className="form-error">{error}</p> : null}

              <Button type="submit" disabled={!validation.success || analyzeMutation.isPending}>
                <Wand2 size={18} />
                {analyzeMutation.isPending ? 'Analyzing...' : 'Analyze resume'}
              </Button>
            </form>
          </CardContent>
        </Card>

        <section className="result-stack">
          <Card>
            <CardHeader>
              <CardTitle>Score Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <ScoreChart metrics={analysis.metrics} />
            </CardContent>
          </Card>

          <div className="two-col">
            <Card>
              <CardHeader>
                <CardTitle>Matched Keywords</CardTitle>
              </CardHeader>
              <CardContent className="tag-list">
                {analysis.matchedKeywords.map((item) => (
                  <span className="tag good" key={item}>{item}</span>
                ))}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Missing Keywords</CardTitle>
              </CardHeader>
              <CardContent className="tag-list">
                {analysis.missingKeywords.map((item) => (
                  <span className="tag warn" key={item}>{item}</span>
                ))}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Recommendations</CardTitle>
            </CardHeader>
            <CardContent className="insight-grid">
              <Insight title="Strengths" items={analysis.strengths} />
              <Insight title="Improvements" items={analysis.improvements} />
              <Insight title="Rewrite Ideas" items={analysis.rewrites} />
            </CardContent>
          </Card>
        </section>
      </div>
    </main>
  )
}

function Insight({ title, items }) {
  return (
    <div>
      <h3>{title}</h3>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  )
}
