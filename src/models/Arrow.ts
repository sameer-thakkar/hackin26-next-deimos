import { Record } from 'immutable';

/**
 * Created by kunal on 12/8/16.
 */

class Arrow extends Record({
	height: 100,
	scaleX: 1,
	scaleY: 1,
	translateX: 0,
	translateY: 0,
	width: 100,
}) {
	public scaleX?: number;
	public scaleY?: number;
	public translateX?: number;
	public translateY?: number;
	public height?: number;
	public width?: number;

	constructor(props) {
		super(props);
	}
}

export default Arrow;
