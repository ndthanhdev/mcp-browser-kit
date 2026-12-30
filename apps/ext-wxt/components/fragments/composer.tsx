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
	/** Taller Gemini-style hero height for empty threads; smoothly contracts when active. */
	expanded?: boolean;
}

/** Pill composer with embedded send/stop action for empty and active threads. */
export const Composer = ({
	running,
	draft,
	onDraftChange,
	onSend,
	onStop,
	disabled = false,
	expanded = false,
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
					const expandedShadow = `0 4px 20px color-mix(in srgb, ${textPrimary} 8%, transparent)`;

					return {
						display: "flex",
						alignItems: "stretch",
						gap: 1,
						minHeight: expanded ? 112 : 60,
						pl: 2.5,
						pr: 1.25,
						pt: expanded ? 1.75 : 1.25,
						pb: 1.25,
						borderRadius: "28px",
						border: 1,
						borderColor: "divider",
						bgcolor: "background.paper",
						boxShadow: expanded ? expandedShadow : "none",
						cursor: inputDisabled ? "default" : "text",
						transition: theme.transitions.create(
							[
								"min-height",
								"padding-top",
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
							boxShadow: expanded
								? `0 0 0 1px ${primaryMain}, ${expandedShadow}`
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
						alignSelf: "flex-start",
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
							alignSelf: "flex-end",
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
							alignSelf: "flex-end",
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
