import { ActionTypes } from './actions';
import { PAGE_TYPES } from 'Constants/constants';

/**
 * Action that changes the page type.
 * This is not a hard dependency to change a page (Ex: you can just change the browserHistory) so people will miss it.
 * But its extremely important to do this on every 'major' page change since components like header depend on it.
 *
 * @param newPage
 */
export const changePage = (newPage = PAGE_TYPES.NON_CITY_FEED) => ({
	newPage,
	type: ActionTypes.CHANGE_PAGE,
});
