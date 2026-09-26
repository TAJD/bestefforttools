import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { HYROX_PACING_FAQS } from '@/viteapp/pages/hyroxPacingFaqs'
import { PROVISIONAL_DIVISIONS } from '@/lib/hyroxPacingData'
import { AthxQuickStart } from '@/viteapp/pages/AthxQuickStart'

const faqText = HYROX_PACING_FAQS.map((f) => `${f.question} ${f.answer}`).join('\n')

describe('IV-351: user-facing copy matches the code', () => {
  it('the pacing FAQ calls only the flagged divisions provisional', () => {
    for (const d of ['open', 'pro', 'doubles', 'adaptive'] as const) {
      const label = d.charAt(0).toUpperCase() + d.slice(1)
      const claimsProvisional = new RegExp(
        `${label}[^.]*provisional|provisional[^.]*${label}`,
        'i'
      ).test(faqText)
      expect(claimsProvisional, label).toBe(PROVISIONAL_DIVISIONS.has(d))
    }
  })

  it('the pacing FAQ discloses that some Pro multipliers are estimated', () => {
    const source = readFileSync(path.join(process.cwd(), 'lib/hyroxPacingData.ts'), 'utf-8')
    const proBlock = source.slice(source.indexOf("case 'pro'"), source.indexOf("case 'doubles'"))
    expect(proBlock).toMatch(/reasoned/)
    expect(faqText).toMatch(/Pro[^.]*(estimat|inferred|reasoned)/i)
    expect(faqText).not.toMatch(/Open\/Pro splits, which are based on a larger sample/)
  })

  it('the ATHX quick start does not promise rank-sum', () => {
    const { container } = render(<AthxQuickStart />)
    expect(container.textContent).not.toMatch(/rank-sum/i)
  })
})
