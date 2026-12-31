import type { Meta, StoryObj } from '@storybook/react'

function StatusBadge({ status }: { status: string }) {
  return <span className={`status ${status.toLowerCase()}`}>{status}</span>
}

const meta: Meta<typeof StatusBadge> = {
  title: 'PayOps/StatusBadge',
  component: StatusBadge,
}

export default meta
type Story = StoryObj<typeof StatusBadge>

export const Success: Story = { args: { status: 'SUCCESS' } }
export const Failed: Story = { args: { status: 'FAILED' } }
export const Pending: Story = { args: { status: 'PENDING' } }
