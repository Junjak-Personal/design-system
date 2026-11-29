import type { ReactNode } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card'

export function StatCard({ label, value, description }: { label: string; value: ReactNode; description?: ReactNode }) {
  return <Card className="min-w-0 gap-2">
    <CardHeader><CardDescription>{label}</CardDescription><CardTitle className="text-3xl tabular-nums">{value}</CardTitle></CardHeader>
    {description && <CardContent className="text-sm text-muted-foreground">{description}</CardContent>}
  </Card>
}
