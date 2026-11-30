import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { ReactNode } from 'react'

/**
 * Pengujian halaman Lengkapi Identitas.
 *
 * Cacat yang melatarbelakanginya: isian Nama Lengkap tidak terhubung ke
 * penyimpanan, sehingga yang tersimpan selalu nama akun Google. Nama akun
 * Google sering berupa nama panggilan, sedangkan laporan memerlukan nama
 * sesuai data akademik.
 */

const navigate = vi.fn()
const linkNimToAccount = vi.fn()
const refreshProfile = vi.fn()

vi.mock('react-router', () => ({
  useNavigate: () => navigate,
  Link: ({ children }: { children: ReactNode }) => children,
}))

vi.mock('../components/AuthShell', () => ({
  AuthShell: ({ children }: { children: ReactNode }) => children,
}))

vi.mock('../../../shared/lib/auth-context', () => ({
  useAuth: () => ({
    mode: 'firebase',
    user: { uid: 'uid-1', email: 'sidiqcihuyyy@gmail.com', displayName: 'sidiq cihuyyy' },
    profile: null,
    refreshProfile,
  }),
}))

vi.mock('../lib/user-profile', () => ({
  linkNimToAccount: (params: unknown) => linkNimToAccount(params),
}))

const { IdentitySetupScreen } = await import('./IdentitySetupScreen')

function isiFormulir(nama: string) {
  const nameInput = screen.getByPlaceholderText('Masukkan nama lengkap')
  fireEvent.change(nameInput, { target: { value: nama } })
  fireEvent.change(screen.getByPlaceholderText('Masukkan NIM'), { target: { value: '048798217' } })
  fireEvent.change(screen.getByRole('combobox'), {
    target: { value: 'Fakultas Sains dan Teknologi' },
  })
  fireEvent.change(screen.getByPlaceholderText('Masukkan program studi'), {
    target: { value: 'Sistem Informasi' },
  })
  fireEvent.change(screen.getByPlaceholderText('Masukkan UT Daerah'), {
    target: { value: 'UT Jakarta' },
  })
}

describe('IdentitySetupScreen', () => {
  beforeEach(() => {
    navigate.mockReset()
    linkNimToAccount.mockReset().mockResolvedValue(undefined)
    refreshProfile.mockReset().mockResolvedValue(null)
  })

  it('mengusulkan nama akun Google sebagai isian awal', () => {
    render(<IdentitySetupScreen />)
    expect(screen.getByPlaceholderText('Masukkan nama lengkap')).toHaveValue('sidiq cihuyyy')
  })

  it('menyimpan nama yang diketik pengguna, bukan nama akun Google', async () => {
    render(<IdentitySetupScreen />)
    isiFormulir('  Sidiq Muhammad Toha  ')
    fireEvent.click(screen.getByRole('button', { name: 'Lanjutkan' }))

    await waitFor(() => expect(linkNimToAccount).toHaveBeenCalledTimes(1))
    expect(linkNimToAccount).toHaveBeenCalledWith(
      expect.objectContaining({
        uid: 'uid-1',
        nim: '048798217',
        displayName: 'Sidiq Muhammad Toha',
      }),
    )
    await waitFor(() => expect(navigate).toHaveBeenCalledWith('/'))
  })
})
