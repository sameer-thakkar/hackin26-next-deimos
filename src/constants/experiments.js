import Experiment from 'Utils/experiments/experiment';

export const VARIANTS = {
	NEGLECT_USER_RECORDING_SCRIPT: 'NEGLECT',
	LOAD_USER_RECORDING_SCRIPT: 'LOAD',
	HIDE_AUDIO_GUIDE: 'HIDE',
	SHOW_AUDIO_GUIDE: 'SHOW',
};

export const EXPERIMENT_NAMES = {};

export const EXPERIMENTS = {
	USER_RECORDING_SCRIPT_RANDOMIZATION: new Experiment(
		'user_recording_script_randomization',
		[
			VARIANTS.NEGLECT_USER_RECORDING_SCRIPT,
			VARIANTS.LOAD_USER_RECORDING_SCRIPT,
		],
		[30, 70],
	),
};
