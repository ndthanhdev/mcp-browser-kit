import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import { MarkdownContent } from "@/components/elements/markdown-content";

export interface MessageBubbleProps {
	content: string;
	/**
	 * Right-aligned, filled bubble shown verbatim when true; unboxed full-width
	 * Markdown prose on the canvas when false.
	 */
	fromUser: boolean;
	/** Marks assistant text that is still arriving. */
	streaming?: boolean;
}

/** A single chat message (bubble for the user, unboxed prose for the agent). */
export const MessageBubble = ({
	content,
	fromUser,
	streaming,
}: MessageBubbleProps) => {
	if (!fromUser) {
		return (
			<Box
				sx={{
					width: "100%",
					minWidth: 0,
					py: 0.5,
					color: "text.primary",
				}}
			>
				<MarkdownContent content={content} streaming={streaming} />
			</Box>
		);
	}

	return (
		<Box
			sx={{
				display: "flex",
				justifyContent: "flex-end",
			}}
		>
			<Paper
				elevation={0}
				sx={{
					maxWidth: "85%",
					minWidth: 0,
					px: 1.75,
					py: 1,
					borderRadius: 3,
					bgcolor: "primary.main",
					color: "primary.contrastText",
				}}
			>
				<Typography
					variant="body2"
					sx={{
						whiteSpace: "pre-wrap",
						wordBreak: "break-word",
					}}
				>
					{content}
				</Typography>
			</Paper>
		</Box>
	);
};
