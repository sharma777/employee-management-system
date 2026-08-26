import type { Meta, StoryObj } from "@storybook/react-vite";

import InputField from "../components/InputField";

const meta = {
  title: "Forms/Input Field",
  component: InputField,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
  },
  decorators: [
    (Story) => (
      <div className="w-[min(520px,calc(100vw-48px))]">
        <Story />
      </div>
    ),
  ],
  args: {
    id: "employee-name",
    label: "Employee Name",
    placeholder: "Enter employee name",
  },
} satisfies Meta<typeof InputField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};

export const Filled: Story = {
  args: {
    defaultValue: "Jane Doe",
  },
};

export const WithHint: Story = {
  args: {
    hint: "Use the employee's full name.",
  },
};

export const WithError: Story = {
  args: {
    error: "Employee name is required.",
    value: "",
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    defaultValue: "Imported employee",
  },
};
