import { expect } from 'vitest'
import { screen } from '@testing-library/react'

/**
 * Asserts the interactive tool (data-testid="tool") renders before the SEO
 * copy block (data-testid="seo-copy") in DOM order — locks in IV-150.
 */
export function expectToolBeforeSeoCopy() {
  const tool = screen.getByTestId('tool')
  const copy = screen.getByTestId('seo-copy')
  const position = tool.compareDocumentPosition(copy)
  expect(position & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  expect(position & Node.DOCUMENT_POSITION_CONTAINED_BY).toBeFalsy()
}
