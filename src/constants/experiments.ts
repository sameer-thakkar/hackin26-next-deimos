/*eslint sort-keys: ["error", "asc", {natural: true}]*/
import Experiment from 'Utils/experiments/experiment';

export const VARIANTS = {
	CITY_PAGE_OLD: 'Control',
	CITY_PAGE_REVAMPED: 'Treatment',
	CONTROL: 'Control',
	HIDE_SCARCITY_BOOSTERS: 'Control',
	SHOW_GUIDE_PROFILES: 'Treatment',
	SHOW_SCARCITY_BOOSTERS: 'Treatment',
	TREATMENT: 'Treatment',
};
const GUIDE_PROFILES_EXPERIMENT = 'guide_profiles_experiment';
const SCARCITY_BOOSTERS = 'Scarcity Boosters Experiment';
const SEARCH_SORT_CAT_SUB_CAT = 'search-sort-cat-subcat';
const UK_EXTRA_CHARGE_EXPERIMENT = 'uk-extra-charge-experiment';
const USER_RECORDING_SCRIPT_RANDOMIZATION =
	'user-recording-script-randomization';
const USER_FIELDS_REVAMP = 'User Fields Revamp';
const CARD_CURRENCY_CHARGE_EXPERIMENT = 'card-currency-charge';
const CALENDAR_OPEN_ON_SELECT_PAGE = 'calendar-open-on-select-page';
const SRP_REVAMP_EXPERIMENT = 'srp-revamp-experiment';
const TTD_GRID = 'ttd-grid-experiment';

export const EXPERIMENT_NAMES = {
	CALENDAR_OPEN_ON_SELECT_PAGE,
	CARD_CURRENCY_CHARGE_EXPERIMENT,
	GUIDE_PROFILES_EXPERIMENT,
	SCARCITY_BOOSTERS,
	SEARCH_SORT_CAT_SUB_CAT,
	SRP_REVAMP_EXPERIMENT,
	TTD_GRID,
	UK_EXTRA_CHARGE_EXPERIMENT,
	USER_FIELDS_REVAMP,
	USER_RECORDING_SCRIPT_RANDOMIZATION,
};

export const EXPERIMENTS = {
	[SCARCITY_BOOSTERS]: new Experiment(
		SCARCITY_BOOSTERS,
		[VARIANTS.HIDE_SCARCITY_BOOSTERS, VARIANTS.SHOW_SCARCITY_BOOSTERS],
		[100, 0],
	),
	[USER_FIELDS_REVAMP]: new Experiment(
		USER_FIELDS_REVAMP,
		[VARIANTS.CONTROL, VARIANTS.TREATMENT],
		[0, 100],
	),
};
