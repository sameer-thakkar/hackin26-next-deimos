import { AMP_SCROLLTO_POSITIONS } from 'Constants/constants';

/**
 * @param id selected element's ID
 * @param position could be top/bottom/center
 * @returns a on tap function which scrolls the selected element to the specified position
 */
export const getOnTapScrollEvent = (
	id = '',
	position = AMP_SCROLLTO_POSITIONS.TOP,
) => `tap:AMP.scrollTo(id='${id}', position='${position}')`;
