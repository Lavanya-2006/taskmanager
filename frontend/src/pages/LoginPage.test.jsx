import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import LoginPage from './LoginPage'

vi.mock('../hooks/useAuth', () => ({
  default: vi.fn(),
}))

const signIn = vi.fn()

function renderLoginPage() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<p>Dashboard loaded</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('LoginPage', () => {
  beforeEach(() => {
    useAuth.mockReturnValue({ user: null, signIn })
    signIn.mockResolvedValue({ id: 'user-id' })
  })

  it('submits credentials and navigates to the dashboard', async () => {
    const user = userEvent.setup()
    renderLoginPage()

    await user.type(screen.getByLabelText('Email address'), 'person@example.com')
    await user.type(screen.getByLabelText('Password'), 'a-valid-password')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByText('Dashboard loaded')).toBeInTheDocument()
    expect(signIn).toHaveBeenCalledWith({
      email: 'person@example.com',
      password: 'a-valid-password',
    })
  })

  it('shows a useful API error when sign-in fails', async () => {
    const user = userEvent.setup()
    signIn.mockRejectedValue({
      response: { data: { error: { message: 'Invalid email or password.' } } },
    })
    renderLoginPage()

    await user.type(screen.getByLabelText('Email address'), 'person@example.com')
    await user.type(screen.getByLabelText('Password'), 'incorrect-password')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password.')
  })
})
