import Stack from "@mui/material/Stack";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { BrandIcon } from "./brand-icon";

const meta = {
	title: "ext-wxt/elements/BrandIcon",
	component: BrandIcon,
} satisfies Meta<typeof BrandIcon>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Sizes: Story = {
	render: () => (
		<Stack
			direction="row"
			spacing={2}
			sx={{
				alignItems: "center",
			}}
		>
			<BrandIcon fontSize="small" />
			<BrandIcon fontSize="medium" />
			<BrandIcon fontSize="large" />
		</Stack>
	),
};
