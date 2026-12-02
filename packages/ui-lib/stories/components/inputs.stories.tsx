import AddIcon from "@mui/icons-material/Add";
import AlignCenterIcon from "@mui/icons-material/FormatAlignCenter";
import AlignLeftIcon from "@mui/icons-material/FormatAlignLeft";
import AlignRightIcon from "@mui/icons-material/FormatAlignRight";
import KeyIcon from "@mui/icons-material/Key";
import SendIcon from "@mui/icons-material/Send";
import Autocomplete from "@mui/material/Autocomplete";
import Button from "@mui/material/Button";
import ButtonBase from "@mui/material/ButtonBase";
import ButtonGroup from "@mui/material/ButtonGroup";
import Checkbox from "@mui/material/Checkbox";
import Fab from "@mui/material/Fab";
import FilledInput from "@mui/material/FilledInput";
import FormControl from "@mui/material/FormControl";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormGroup from "@mui/material/FormGroup";
import FormHelperText from "@mui/material/FormHelperText";
import FormLabel from "@mui/material/FormLabel";
import IconButton from "@mui/material/IconButton";
import Input from "@mui/material/Input";
import InputAdornment from "@mui/material/InputAdornment";
import InputBase from "@mui/material/InputBase";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import NativeSelect from "@mui/material/NativeSelect";
import OutlinedInput from "@mui/material/OutlinedInput";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import Rating from "@mui/material/Rating";
import Select from "@mui/material/Select";
import Slider from "@mui/material/Slider";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import TextareaAutosize from "@mui/material/TextareaAutosize";
import TextField from "@mui/material/TextField";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Row, Section } from "../story-kit";

const models = [
	"gpt-5",
	"gpt-5-mini",
	"claude-sonnet-4.5",
	"llama3.1",
	"qwen3",
];

const meta = {
	title: "ui-lib/Components/Inputs",
	parameters: {
		layout: "padded",
	},
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

export const Buttons: Story = {
	render: () => (
		<Stack spacing={3}>
			<Section title="Button">
				<Row>
					<Button variant="contained" endIcon={<SendIcon />}>
						Send
					</Button>
					<Button variant="outlined">Cancel</Button>
					<Button variant="text">Learn more</Button>
					<Button variant="contained" size="small">
						Small
					</Button>
					<Button variant="contained" size="large">
						Large
					</Button>
					<Button variant="contained" loading>
						Loading
					</Button>
				</Row>
			</Section>
			<Section title="ButtonGroup">
				<Row>
					<ButtonGroup variant="contained" aria-label="Contained group">
						<Button>One</Button>
						<Button>Two</Button>
						<Button>Three</Button>
					</ButtonGroup>
					<ButtonGroup variant="outlined" aria-label="Outlined group">
						<Button>One</Button>
						<Button>Two</Button>
						<Button>Three</Button>
					</ButtonGroup>
				</Row>
			</Section>
			<Section title="IconButton">
				<Row>
					<IconButton aria-label="Add">
						<AddIcon />
					</IconButton>
					<IconButton aria-label="Send" color="primary">
						<SendIcon />
					</IconButton>
					<IconButton aria-label="Add" disabled>
						<AddIcon />
					</IconButton>
				</Row>
			</Section>
			<Section title="Fab">
				<Row>
					<Fab color="primary" aria-label="Add">
						<AddIcon />
					</Fab>
					<Fab color="secondary" size="small" aria-label="Add">
						<AddIcon />
					</Fab>
					<Fab variant="extended">
						<SendIcon
							sx={{
								mr: 1,
							}}
						/>
						Extended
					</Fab>
				</Row>
			</Section>
			<Section
				title="ButtonBase"
				description="The unstyled primitive behind every button."
			>
				<Row>
					<ButtonBase
						sx={{
							px: 2,
							py: 1,
							borderRadius: 1,
							border: "1px dashed",
							borderColor: "divider",
						}}
					>
						Ripple only
					</ButtonBase>
				</Row>
			</Section>
		</Stack>
	),
};

const ToggleButtonsDemo = () => {
	const [alignment, setAlignment] = useState<string | null>("left");
	return (
		<ToggleButtonGroup
			value={alignment}
			exclusive
			onChange={(_, value: string | null) => setAlignment(value)}
			aria-label="Text alignment"
		>
			<ToggleButton value="left" aria-label="Left aligned">
				<AlignLeftIcon />
			</ToggleButton>
			<ToggleButton value="center" aria-label="Centered">
				<AlignCenterIcon />
			</ToggleButton>
			<ToggleButton value="right" aria-label="Right aligned">
				<AlignRightIcon />
			</ToggleButton>
		</ToggleButtonGroup>
	);
};

export const Selection: Story = {
	render: () => (
		<Stack spacing={3}>
			<Section title="Checkbox · FormGroup · FormControlLabel">
				<FormGroup row>
					<FormControlLabel control={<Checkbox defaultChecked />} label="On" />
					<FormControlLabel control={<Checkbox />} label="Off" />
					<FormControlLabel
						control={<Checkbox indeterminate />}
						label="Indeterminate"
					/>
					<FormControlLabel control={<Checkbox disabled />} label="Disabled" />
				</FormGroup>
			</Section>
			<Section title="Radio · RadioGroup · FormLabel">
				<FormControl>
					<FormLabel id="radio-provider">Provider</FormLabel>
					<RadioGroup
						row
						aria-labelledby="radio-provider"
						defaultValue="openai"
					>
						<FormControlLabel
							value="openai"
							control={<Radio />}
							label="OpenAI"
						/>
						<FormControlLabel
							value="ollama"
							control={<Radio />}
							label="Ollama"
						/>
						<FormControlLabel
							value="other"
							control={<Radio />}
							label="Other"
							disabled
						/>
					</RadioGroup>
				</FormControl>
			</Section>
			<Section title="Switch">
				<Row>
					<FormControlLabel control={<Switch defaultChecked />} label="On" />
					<FormControlLabel control={<Switch />} label="Off" />
					<FormControlLabel control={<Switch disabled />} label="Disabled" />
				</Row>
			</Section>
			<Section title="Slider">
				<Stack
					spacing={2}
					sx={{
						width: 320,
					}}
				>
					<Slider defaultValue={40} aria-label="Temperature" />
					<Slider
						defaultValue={[
							20,
							60,
						]}
						marks
						step={10}
						valueLabelDisplay="auto"
						aria-label="Range"
					/>
				</Stack>
			</Section>
			<Section title="Rating">
				<Rating defaultValue={3.5} precision={0.5} />
			</Section>
			<Section title="ToggleButton · ToggleButtonGroup">
				<ToggleButtonsDemo />
			</Section>
		</Stack>
	),
};

export const TextInputs: Story = {
	render: () => (
		<Stack
			spacing={3}
			sx={{
				width: 360,
			}}
		>
			<Section title="TextField">
				<Stack spacing={2}>
					<TextField label="Outlined" defaultValue="OpenAI" />
					<TextField label="Filled" variant="filled" />
					<TextField label="Standard" variant="standard" />
					<TextField
						label="API key"
						error
						defaultValue="not-a-key"
						helperText="The provider rejected this key."
					/>
					<TextField label="Prompt" multiline minRows={2} />
				</Stack>
			</Section>
			<Section title="Autocomplete">
				<Autocomplete
					options={models}
					renderInput={(params) => <TextField {...params} label="Model" />}
				/>
			</Section>
			<Section title="Select · NativeSelect">
				<Stack spacing={2}>
					<FormControl fullWidth>
						<InputLabel id="select-model">Model</InputLabel>
						<Select labelId="select-model" label="Model" defaultValue="gpt-5">
							{models.map((model) => (
								<MenuItem key={model} value={model}>
									{model}
								</MenuItem>
							))}
						</Select>
					</FormControl>
					<FormControl fullWidth>
						<InputLabel variant="standard" htmlFor="native-select-model">
							Model (native)
						</InputLabel>
						<NativeSelect
							defaultValue="gpt-5"
							inputProps={{
								id: "native-select-model",
							}}
						>
							{models.map((model) => (
								<option key={model} value={model}>
									{model}
								</option>
							))}
						</NativeSelect>
					</FormControl>
				</Stack>
			</Section>
			<Section
				title="Input primitives"
				description="OutlinedInput, FilledInput, Input, InputBase, InputAdornment, InputLabel, FormHelperText."
			>
				<Stack spacing={2}>
					<FormControl fullWidth>
						<InputLabel htmlFor="outlined-input">OutlinedInput</InputLabel>
						<OutlinedInput
							id="outlined-input"
							label="OutlinedInput"
							startAdornment={
								<InputAdornment position="start">
									<KeyIcon fontSize="small" />
								</InputAdornment>
							}
						/>
					</FormControl>
					<FormControl fullWidth variant="filled">
						<InputLabel htmlFor="filled-input">FilledInput</InputLabel>
						<FilledInput
							id="filled-input"
							endAdornment={<InputAdornment position="end">ms</InputAdornment>}
						/>
					</FormControl>
					<FormControl fullWidth variant="standard">
						<InputLabel htmlFor="standard-input">Input</InputLabel>
						<Input id="standard-input" />
						<FormHelperText>With a FormHelperText.</FormHelperText>
					</FormControl>
					<InputBase
						placeholder="InputBase (unstyled)"
						inputProps={{
							"aria-label": "InputBase",
						}}
					/>
				</Stack>
			</Section>
			<Section title="TextareaAutosize">
				<TextareaAutosize
					aria-label="Notes"
					minRows={3}
					placeholder="Grows with its content"
				/>
			</Section>
		</Stack>
	),
};
