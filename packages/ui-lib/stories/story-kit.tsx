import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";

export const Section = ({
	title,
	description,
	children,
}: {
	title: string;
	description?: ReactNode;
	children: ReactNode;
}) => (
	<Stack component="section" spacing={1.5}>
		<Box>
			<Typography variant="h6">{title}</Typography>
			{description && (
				<Typography
					variant="body2"
					sx={{
						opacity: 0.75,
					}}
				>
					{description}
				</Typography>
			)}
		</Box>
		{children}
	</Stack>
);

/** A wrapping row of demos. */
export const Row = ({ children }: { children: ReactNode }) => (
	<Stack
		direction="row"
		useFlexGap
		sx={{
			flexWrap: "wrap",
			gap: 1.5,
			alignItems: "center",
		}}
	>
		{children}
	</Stack>
);
