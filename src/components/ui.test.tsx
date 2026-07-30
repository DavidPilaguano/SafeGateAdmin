import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Badge, EmptyState, LoadingScreen, Modal, PageHeading, SearchBox, UserAvatar } from './ui'

describe('shared UI components', () => {
  it('shows inferred badge tones for known states', () => {
    const { container, rerender } = render(<Badge value="activo" />)

    expect(container.firstChild).toHaveClass('badge--success')
    expect(screen.getByText('activo')).toBeInTheDocument()

    rerender(<Badge value="rechazado" />)
    expect(container.firstChild).toHaveClass('badge--danger')

    rerender(<Badge value="pendiente" />)
    expect(container.firstChild).toHaveClass('badge--warning')

    rerender(<Badge value="manual" tone="info" />)
    expect(container.firstChild).toHaveClass('badge--info')
  })

  it('uses initials when the avatar has no safe remote image', () => {
    render(<UserAvatar name="David Pilaguano" photoUrl="http://unsafe.local/avatar.png" />)

    expect(screen.getByLabelText('Foto de David Pilaguano')).toHaveTextContent('DP')
  })

  it('falls back to initials when a remote avatar fails to load', () => {
    const { container } = render(<UserAvatar name="Ana Mora" photoUrl="https://cdn.local/avatar.png" large soft />)

    const image = container.querySelector('img.avatar__image')
    expect(image).toBeInTheDocument()
    if (!image) throw new Error('Expected remote avatar image')
    fireEvent.error(image)

    expect(screen.getByLabelText('Foto de Ana Mora')).toHaveTextContent('AM')
  })

  it('renders headings with optional actions', () => {
    const { rerender } = render(
      <PageHeading
        eyebrow="Panel"
        title="Usuarios"
        description="Gestiona residentes y guardias"
        actions={<button type="button">Nuevo</button>}
      />,
    )

    expect(screen.getByRole('heading', { name: 'Usuarios' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Nuevo' })).toBeInTheDocument()

    rerender(<PageHeading eyebrow="Panel" title="Auditoria" description="Eventos del sistema" />)
    expect(screen.queryByRole('button', { name: 'Nuevo' })).not.toBeInTheDocument()
  })

  it('emits search input changes', () => {
    const onChange = vi.fn()
    render(<SearchBox value="" onChange={onChange} placeholder="Buscar usuarios" />)

    fireEvent.change(screen.getByPlaceholderText('Buscar usuarios'), {
      target: { value: 'guardia' },
    })

    expect(onChange).toHaveBeenCalledWith('guardia')
  })

  it('closes the modal from the close button and keeps inner clicks open', () => {
    const onClose = vi.fn()
    render(
      <Modal title="Editar usuario" subtitle="Datos principales" onClose={onClose}>
        <button type="button">Guardar</button>
      </Modal>,
    )

    fireEvent.mouseDown(screen.getByText('Guardar'))
    expect(onClose).not.toHaveBeenCalled()

    fireEvent.click(screen.getByLabelText('Cerrar'))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('closes the modal when the backdrop is pressed', () => {
    const onClose = vi.fn()
    render(
      <Modal title="Confirmar" onClose={onClose}>
        <span>Contenido</span>
      </Modal>,
    )

    fireEvent.mouseDown(screen.getByRole('presentation'))

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('renders empty and loading states', () => {
    const { rerender } = render(<EmptyState title="Sin datos" description="No hay registros disponibles" />)

    expect(screen.getByText('Sin datos')).toBeInTheDocument()
    expect(screen.getByText('No hay registros disponibles')).toBeInTheDocument()

    rerender(<LoadingScreen />)
    expect(screen.getByText(/Preparando panel seguro/)).toBeInTheDocument()

    rerender(<LoadingScreen compact />)
    expect(screen.getByText(/Actualizando/)).toBeInTheDocument()
  })
})
