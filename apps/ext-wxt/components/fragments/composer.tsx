import SendIcon from "@mui/icons-material/Send";
import StopIcon from "@mui/icons-material/Stop";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import InputBase from "@mui/material/InputBase";

export interface ComposerProps {
	/** A turn is in flight: the composer offers Stop instead of Send. */
	running: boolean;
	/** Text shown in the input. */
	draft: string;
	onDraftChange: (draft: string) => void;
	onSend: () => void;
	onStop: () => void;
	/** No session yet, or the agent is unreachable. */
	disabled?: boolean;
}

/** Bottom-pinned pill composer with embedded send/stop action for the open thread. */
export const Composer = ({
	running,
	draft,
	onDraftChange,
	onSend,
	onStop,
	disabled = false,
}: ComposerProps) => {
	const canSend = !(running || disabled) && draft.trim().length > 0;

	return (
		<Box
			sx={{
				px: 1.5,
				py: 1.25,
			}}
		>
			<Box
				sx={(theme) => ({
					display: "flex",
					alignItems: "flex-end",
					gap: 0.75,
					pl: 2,
					pr: 0.75,
					py: 0.75,
					borderRadius: "24px",
					border: 1,
					borderColor: "divider",
					bgcolor: "background.paper",
					transition: theme.transitions.create(
						[
							"border-color",
							"box-shadow",
						],
						{
							duration: theme.transitions.duration.shortest,
						},
					),
					"&:focus-within": {
						borderColor: "primary.main",
						boxShadow: `0 0 0 1px ${theme.vars?.palette.primary.main ?? theme.palette.primary.main}`,
					},
				})}
			>
				<InputBase
					fullWidth
					multiline
					maxRows={6}
					value={draft}
					placeholder={running ? "Agent is working…" : "Message the agent"}
					disabled={running || disabled}
					inputProps={{
						"aria-label": "Message the agent",
					}}
					onChange={(event) => onDraftChange(event.target.value)}
					onKeyDown={(event) => {
						if (event.key === "Enter" && !event.shiftKey) {
							event.preventDefault();
							if (canSend) {
								onSend();
							}
						}
					}}
					sx={{
						py: 0.5,
						fontSize: "0.9375rem",
						lineHeight: 1.5,
					}}
				/>
				{running ? (
					<IconButton
						size="small"
						aria-label="Stop"
						onClick={onStop}
						sx={{
							width: 34,
							height: 34,
							flexShrink: 0,
							bgcolor: "error.main",
							color: "error.contrastText",
							"&:hover": {
								bgcolor: "error.dark",
							},
						}}
					>
						<StopIcon
							sx={{
								fontSize: 18,
							}}
						/>
					</IconButton>
				) : (
					<IconButton
						size="small"
						disabled={!canSend}
						aria-label="Send"
						onClick={onSend}
						sx={{
							width: 34,
							height: 34,
							flexShrink: 0,
							bgcolor: "primary.main",
							color: "primary.contrastText",
							"&:hover": {
								bgcolor: "primary.dark",
							},
							"&.Mui-disabled": {
								bgcolor: "action.disabledBackground",
								color: "action.disabled",
							},
						}}
					>
						<SendIcon
							sx={{
								fontSize: 18,
							}}
						/>
					</IconButton>
				)}
			</Box>
		</Box>
	);
};
