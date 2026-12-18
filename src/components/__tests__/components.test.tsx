import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from '../Button';
import { TextField } from '../TextField';
import { Modal } from '../Modal';

describe('Button', () => {
  it('ignores clicks when disabled', async () => {
    const onClick = vi.fn();
    render(<Button variant="primary" disabled onClick={onClick}>Continue</Button>);
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(onClick).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled();
  });
  it('fires onClick when enabled', async () => {
    const onClick = vi.fn();
    render(<Button variant="primary" onClick={onClick}>Continue</Button>);
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe('TextField', () => {
  it('shows the error text and marks the input invalid', () => {
    render(<TextField label="Email" value="x" onChange={() => {}} error="Please enter a valid email address." />);
    expect(screen.getByText('Please enter a valid email address.')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
  });
  it('reports typed text through onChange', async () => {
    const onChange = vi.fn();
    render(<TextField label="Email" value="" onChange={onChange} />);
    await userEvent.type(screen.getByLabelText('Email'), 'a');
    expect(onChange).toHaveBeenCalledWith('a');
  });
});

describe('Modal', () => {
  it('renders children only when open', () => {
    const { rerender } = render(<Modal open={false} onClose={() => {}}>Hello</Modal>);
    expect(screen.queryByText('Hello')).not.toBeInTheDocument();
    rerender(<Modal open onClose={() => {}}>Hello</Modal>);
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });
});
