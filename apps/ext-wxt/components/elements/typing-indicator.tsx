import Box from "@mui/material/Box";
import { keyframes } from "@mui/material/styles";
import Typography from "@mui/material/Typography";

const bounce = keyframes`
	0%, 80%, 100% { opacity: 0.25; transform: translateY(0); }
	40% { opacity: 1; transform: translateY(-3px); }
`;

const dots = [
	0,
	1,
	2,
];

/** Gap between neighbouring dots, as a fraction of one loop cycle. */
const dotStagger = 2 / 15;

/** Shown between `turn-started` and the first assistant text of a turn. */
export const TypingIndicator = () => (
	<Box
		sx={{
			display: "flex",
			alignItems: "center",
			gap: 1,
			px: 1,
		}}
	>
		<Box
			sx={{
				display: "flex",
				gap: 0.5,
			}}
		>
			{dots.map((dot) => (
				<Box
					key={dot}
					sx={({ motion: { loop } }) => ({
						width: 6,
						height: 6,
						borderRadius: "50%",
						bgcolor: "text.secondary",
						// Reduced motion zeroes the loop; the dots then simply stay put.
						animation:
							loop.duration > 0
								? `${bounce} ${loop.duration}ms ${loop.easing} infinite`
								: "none",
						animationDelay: `${loop.delay + loop.duration * dotStagger * dot}ms`,
					})}
				/>
			))}
		</Box>
		<Typography variant="caption" color="text.secondary">
			Working…
		</Typography>
	</Box>
);
