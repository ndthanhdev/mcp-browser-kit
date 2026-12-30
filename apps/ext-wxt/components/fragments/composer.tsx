import SendIcon from "@mui/icons-material/Send";
import StopIcon from "@mui/icons-material/Stop";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import InputBase from "@mui/material/InputBase";
import { useRef } from "react";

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
	/** Soft Gemini-style elevation shadow when centered on an empty thread. */
	elevated?: boolean;
}

/** Single-row Gemini-style pill composer with embedded send/stop action. */
export const Composer = ({
	running,
	draft,
	onDraftChange,
	onSend,
	onStop,
	disabled = false,
	elevated = false,
}: ComposerProps) => {
	const inputRef = useRef<HTMLTextAreaElement | HTMLInputElement>(null);
	const canSend = !(running || disabled) && draft.trim().length > 0;
	const inputDisabled = running || disabled;

	return (
		<Box
			sx={{
				px: 1.5,
				py: 1.25,
			}}
		>
			<Box
				onClick={(event) => {
					if (
						!inputDisabled &&
						!(
							event.target instanceof HTMLElement &&
							event.target.closest("button")
						)
					) {
						inputRef.current?.focus();
					}
				}}
				sx={(theme) => {
					const textPrimary =
						theme.vars?.palette.text.primary ?? theme.palette.text.primary;
					const primaryMain =
						theme.vars?.palette.primary.main ?? theme.palette.primary.main;
					const elevatedShadow = `0 4px 20px color-mix(in srgb, ${textPrimary} 8%, transparent)`;

					return {
						display: "flex",
						alignItems: "flex-end",
						gap: 1,
						minHeight: 64,
						pl: 3,
						pr: 1.5,
						py: 1.5,
						borderRadius: "32px",
						border: 1,
						borderColor: "divider",
						bgcolor: "background.paper",
						boxShadow: elevated ? elevatedShadow : "none",
						cursor: inputDisabled ? "default" : "text",
						transition: theme.transitions.create(
							[
								"border-color",
								"box-shadow",
							],
							{
								duration: theme.transitions.duration.standard,
								easing: theme.transitions.easing.easeInOut,
							},
						),
						"&:focus-within": {
							borderColor: "primary.main",
							boxShadow: elevated
								? `0 0 0 1px ${primaryMain}, ${elevatedShadow}`
								: `0 0 0 1px ${primaryMain}`,
						},
					};
				}}
			>
				<InputBase
					inputRef={inputRef}
					fullWidth
					multiline
					maxRows={8}
					value={draft}
					placeholder={running ? "Agent is working…" : "Message the agent"}
					disabled={inputDisabled}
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
						flex: 1,
						py: 0.85,
						fontSize: "1.0625rem",
						lineHeight: 1.55,
					}}
				/>
				{running ? (
					<IconButton
						size="small"
						aria-label="Stop"
						onClick={onStop}
						sx={{
							width: 40,
							height: 40,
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
								fontSize: 20,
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
							width: 40,
							height: 40,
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
								fontSize: 20,
							}}
						/>
					</IconButton>
				)}
			</Box>
		</Box>
	);
};
