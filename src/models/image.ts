import { Record } from 'immutable';

class Image extends Record({
	alt: null,
	title: null,
	url: null,
}) {
	public url: string;
	public alt?: string;
	public title?: string;

	constructor(props) {
		super(props);
	}
}

export default Image;
