import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FormFieldHelper, WorkoutFormHelpers } from '@/components/FormFieldHelper'

describe('FormFieldHelper', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should render form field helper with label and children', () => {
    render(
      <FormFieldHelper label="Test Label" helpText="Test help text">
        <input type="text" />
      </FormFieldHelper>
    )
    
    expect(screen.getByText('Test Label')).toBeInTheDocument()
    expect(screen.getByRole('textbox')).toBeInTheDocument()
  })

  it('should render help tooltip with provided help text', async () => {
    const user = userEvent.setup()
    render(
      <FormFieldHelper label="Test Label" helpText="This is helpful text">
        <input type="text" />
      </FormFieldHelper>
    )
    
    const helpButton = screen.getByRole('button')
    await user.hover(helpButton)
    
    expect(screen.getByText('This is helpful text')).toBeInTheDocument()
  })

  it('should render children components properly', () => {
    render(
      <FormFieldHelper label="Test Label" helpText="Test help text">
        <select>
          <option>Option 1</option>
          <option>Option 2</option>
        </select>
      </FormFieldHelper>
    )
    
    expect(screen.getByRole('combobox')).toBeInTheDocument()
    expect(screen.getByText('Option 1')).toBeInTheDocument()
    expect(screen.getByText('Option 2')).toBeInTheDocument()
  })

  it('should handle complex children elements', () => {
    render(
      <FormFieldHelper label="Complex Field" helpText="Complex help text">
        <div>
          <input type="text" placeholder="Text input" />
          <button>Button</button>
        </div>
      </FormFieldHelper>
    )
    
    expect(screen.getByText('Complex Field')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Text input')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Button' })).toBeInTheDocument()
  })

  it('should have proper styling classes', () => {
    render(
      <FormFieldHelper label="Test Label" helpText="Test help text">
        <input type="text" />
      </FormFieldHelper>
    )
    
    const label = screen.getByText('Test Label')
    expect(label).toHaveClass('text-sm', 'font-medium')
  })

  it('should handle empty label gracefully', () => {
    render(
      <FormFieldHelper label="" helpText="Test help text">
        <input type="text" />
      </FormFieldHelper>
    )
    
    expect(screen.getByRole('textbox')).toBeInTheDocument()
    expect(screen.getByRole('button')).toBeInTheDocument()
  })

  it('should handle empty help text gracefully', async () => {
    const user = userEvent.setup()
    render(
      <FormFieldHelper label="Test Label" helpText="">
        <input type="text" />
      </FormFieldHelper>
    )
    
    const helpButton = screen.getByRole('button')
    await user.hover(helpButton)
    
    // Should still render but with empty help text
    expect(screen.getByText('Test Label')).toBeInTheDocument()
  })
})

describe('WorkoutFormHelpers', () => {
  it('should contain all required form helper configurations', () => {
    expect(WorkoutFormHelpers).toHaveProperty('focus')
    expect(WorkoutFormHelpers).toHaveProperty('type')
    expect(WorkoutFormHelpers).toHaveProperty('time')
    expect(WorkoutFormHelpers).toHaveProperty('equipment')
  })

  it('should have proper focus configuration', () => {
    const focusHelper = WorkoutFormHelpers.focus
    
    expect(focusHelper.label).toBe('Workout Focus')
    expect(focusHelper.helpText).toContain('Choose which muscle groups')
    expect(focusHelper.helpText).toContain('Upper Body')
    expect(focusHelper.helpText).toContain('Lower Body')
    expect(focusHelper.helpText).toContain('Full Body')
    expect(focusHelper.helpText).toContain('Cardio')
  })

  it('should have proper type configuration', () => {
    const typeHelper = WorkoutFormHelpers.type
    
    expect(typeHelper.label).toBe('Workout Type')
    expect(typeHelper.helpText).toContain('Select the style and intensity')
    expect(typeHelper.helpText).toContain('WOD')
    expect(typeHelper.helpText).toContain('Warm-up')
    expect(typeHelper.helpText).toContain('Finisher')
    expect(typeHelper.helpText).toContain('Strength')
  })

  it('should have proper time configuration', () => {
    const timeHelper = WorkoutFormHelpers.time
    
    expect(timeHelper.label).toBe('Target Time')
    expect(timeHelper.helpText).toContain('Choose how long you want')
    expect(timeHelper.helpText).toContain('10-15 min')
    expect(timeHelper.helpText).toContain('20-30 min')
    expect(timeHelper.helpText).toContain('45+ min')
  })

  it('should have proper equipment configuration', () => {
    const equipmentHelper = WorkoutFormHelpers.equipment
    
    expect(equipmentHelper.label).toBe('Available Equipment')
    expect(equipmentHelper.helpText).toContain('Select only the equipment you have')
    expect(equipmentHelper.helpText).toContain('workout will be generated')
    expect(equipmentHelper.helpText).toContain('More equipment options')
    expect(equipmentHelper.helpText).toContain('bodyweight only')
  })

  it('should have all helpers with non-empty labels', () => {
    Object.values(WorkoutFormHelpers).forEach(helper => {
      expect(helper.label).toBeTruthy()
      expect(helper.label.length).toBeGreaterThan(0)
    })
  })

  it('should have all helpers with non-empty help text', () => {
    Object.values(WorkoutFormHelpers).forEach(helper => {
      expect(helper.helpText).toBeTruthy()
      expect(helper.helpText.length).toBeGreaterThan(0)
    })
  })

  it('should have descriptive and helpful text content', () => {
    Object.values(WorkoutFormHelpers).forEach(helper => {
      // Each help text should be descriptive (at least 20 characters)
      expect(helper.helpText.length).toBeGreaterThan(20)
      // Should contain actionable language
      expect(helper.helpText.toLowerCase()).toMatch(/choose|select|set|check/i)
    })
  })
})