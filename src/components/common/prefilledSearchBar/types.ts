export type TPrefilledSearchBarProps = {
	query: string;
	/**
	 * `block`: standalone in-page bar (mobile search results).
	 * `overlay`: fills the desktop header search box, covering the input.
	 */
	variant?: 'block' | 'overlay';
	/**
	 * Overrides the default behaviour (opening the search modal prefilled with
	 * the query). The desktop header uses this to focus its inline dropdown.
	 */
	onClick?: () => void;
};
